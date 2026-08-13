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

  bind('click');
  bind('input');
  bind('change');
  return { run: run };
}());
