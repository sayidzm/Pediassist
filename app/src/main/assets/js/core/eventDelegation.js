var PediAsistEvents = (function () {
  function splitArguments(source) {
    var values = [];
    var current = '';
    var quote = null;
    for (var index = 0; index < source.length; index += 1) {
      var character = source[index];
      if ((character === "'" || character === '"') && source[index - 1] !== '\\') {
        quote = quote === character ? null : (quote || character);
      }
      if (character === ',' && !quote) {
        values.push(current.trim());
        current = '';
      } else {
        current += character;
      }
    }
    if (current.trim() || source.trim()) values.push(current.trim());
    return values;
  }

  function resolveArgument(token, element, event) {
    if (token === 'this') return element;
    if (token === 'this.parentElement') return element.parentElement;
    if (token === 'event') return event;
    if ((token[0] === "'" && token[token.length - 1] === "'") || (token[0] === '"' && token[token.length - 1] === '"')) {
      return token.slice(1, -1);
    }
    if (token !== '' && !isNaN(token)) return Number(token);
    return token;
  }

  function run(expression, element, event) {
    if (expression === "this.classList.toggle('on')") {
      element.classList.toggle('on');
      return;
    }
    var match = /^([A-Za-z_$][\w$]*)\((.*)\)$/.exec(expression);
    if (!match || typeof window[match[1]] !== 'function') return;
    var args = splitArguments(match[2]).map(function (token) {
      return resolveArgument(token, element, event);
    });
    window[match[1]].apply(window, args);
  }

  function bind(eventName) {
    document.addEventListener(eventName, function (event) {
      var element = event.target.closest('[data-action-' + eventName + ']');
      if (!element) return;
      run(element.getAttribute('data-action-' + eventName), element, event);
    });
  }

  function prepareInteractiveElement(element) {
    if (!element || element.matches('button, a, input, select, textarea')) return;
    if (!element.hasAttribute('tabindex')) element.setAttribute('tabindex', '0');
    // Do not add a button role to a clickable wrapper which already contains a
    // real control (for example a favourite button). Nested buttons are invalid
    // semantics, but the card still remains keyboard-operable.
    if (!element.querySelector('button, a, input, select, textarea') && !element.hasAttribute('role')) {
      element.setAttribute('role', 'button');
    }
  }

  function prepareInteractiveElements(root) {
    if (!root || root.nodeType !== 1 && root.nodeType !== 9) return;
    if (root.nodeType === 1 && root.matches('[data-action-click]')) prepareInteractiveElement(root);
    root.querySelectorAll('[data-action-click]').forEach(prepareInteractiveElement);
  }

  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    var element = event.target.closest('[data-action-click]');
    if (!element || event.target !== element || element.matches('button, a, input, select, textarea')) return;
    event.preventDefault();
    run(element.getAttribute('data-action-click'), element, event);
  });

  function initialiseAccessibility() {
    prepareInteractiveElements(document);
    if (!document.body || !window.MutationObserver) return;
    new MutationObserver(function (records) {
      records.forEach(function (record) {
        record.addedNodes.forEach(function (node) {
          if (node.nodeType === 1) prepareInteractiveElements(node);
        });
      });
    }).observe(document.body, { childList: true, subtree: true });
  }

  bind('click');
  bind('input');
  bind('change');
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initialiseAccessibility);
  else initialiseAccessibility();
  return { run: run, prepareInteractiveElements: prepareInteractiveElements };
}());
