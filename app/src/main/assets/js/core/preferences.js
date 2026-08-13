/* Persisted presentation and local workflow preferences. */
var PediAsistPreferences = (function () {
  var KEY = 'preferences';
  var defaults = { fontSize: 'medium', clinicUnit: 'Çocuk Acil', decimalPlaces: 2, quickToolOrder: [] };
  var values = Object.assign({}, defaults, PediAsistStorage.get(KEY, {}));
  var fontLabels = { small: 'Küçük', medium: 'Orta', large: 'Büyük' };
  var fontScales = { small: '0.93', medium: '1', large: '1.08' };
  var units = ['Çocuk Acil', 'Çocuk Servisi', 'Çocuk Yoğun Bakım', 'Poliklinik'];

  function save() { PediAsistStorage.set(KEY, values); }
  function get(key) { return values[key]; }
  function apply() {
    var shell = document.getElementById('phone');
    if (shell) {
      shell.style.setProperty('--user-font-scale', fontScales[values.fontSize] || '1');
      shell.setAttribute('data-font-size', values.fontSize);
    }
    applyQuickToolOrder();
    renderSettingsPreferences();
  }
  function setFontSize(value) { values.fontSize = fontScales[value] ? value : 'medium'; save(); apply(); showToast('Yazı boyutu: ' + fontLabels[values.fontSize]); }
  function cycleFontSize() { setFontSize(values.fontSize === 'small' ? 'medium' : values.fontSize === 'medium' ? 'large' : 'small'); }
  function cycleClinicUnit() { values.clinicUnit = units[(units.indexOf(values.clinicUnit) + 1) % units.length]; save(); renderSettingsPreferences(); showToast('Varsayılan birim: ' + values.clinicUnit); }
  function cycleDecimalPlaces() { values.decimalPlaces = values.decimalPlaces === 0 ? 1 : values.decimalPlaces === 1 ? 2 : 0; save(); renderSettingsPreferences(); showToast('Sonuçlar ' + values.decimalPlaces + ' ondalık basamakla gösterilecek'); }
  function formatNumber(value, fallbackDigits) { var digits = typeof values.decimalPlaces === 'number' ? values.decimalPlaces : fallbackDigits; return Number(value).toLocaleString('tr-TR', { minimumFractionDigits: digits, maximumFractionDigits: digits }); }
  function applyQuickToolOrder() {
    var container = document.getElementById('homeQuickTools');
    if (!container) return;
    var items = Array.prototype.slice.call(container.querySelectorAll('[data-quick-tool-id]'));
    var byId = {}; items.forEach(function (item) { byId[item.dataset.quickToolId] = item; });
    var order = values.quickToolOrder.filter(function (id) { return byId[id]; });
    items.forEach(function (item) { if (order.indexOf(item.dataset.quickToolId) === -1) order.push(item.dataset.quickToolId); });
    values.quickToolOrder = order;
    order.forEach(function (id) { container.appendChild(byId[id]); });
  }
  function moveQuickTool(id, direction) {
    applyQuickToolOrder();
    var index = values.quickToolOrder.indexOf(id), target = index + direction;
    if (index < 0 || target < 0 || target >= values.quickToolOrder.length) return;
    var swap = values.quickToolOrder[target]; values.quickToolOrder[target] = id; values.quickToolOrder[index] = swap;
    save(); applyQuickToolOrder(); renderQuickToolsEditor();
  }
  function renderQuickToolsEditor() {
    var list = document.getElementById('quickToolsEditorList'); if (!list) return;
    applyQuickToolOrder();
    var tools = Array.prototype.slice.call(document.querySelectorAll('#homeQuickTools [data-quick-tool-id]'));
    list.innerHTML = tools.map(function (item, index) {
      var id = item.dataset.quickToolId, label = item.querySelector('span').textContent;
      return '<div class="settings-row quick-order-row"><div class="sr-label">' + escapeHtml(label) + '</div><button class="mini-order-btn" ' + (index === 0 ? 'disabled' : '') + ' data-action-click="moveQuickTool(\'' + id + '\',-1)">↑</button><button class="mini-order-btn" ' + (index === tools.length - 1 ? 'disabled' : '') + ' data-action-click="moveQuickTool(\'' + id + '\',1)">↓</button></div>';
    }).join('');
  }
  function renderSettingsPreferences() {
    var font = document.getElementById('fontSizeValue'), unit = document.getElementById('clinicUnitValue'), homeUnit = document.getElementById('homeClinicUnit'), decimals = document.getElementById('decimalValue');
    if (font) font.textContent = fontLabels[values.fontSize];
    if (unit) unit.textContent = values.clinicUnit;
    if (homeUnit) homeUnit.textContent = values.clinicUnit;
    if (decimals) decimals.textContent = values.decimalPlaces + ' basamak';
  }
  return { apply: apply, get: get, cycleFontSize: cycleFontSize, cycleClinicUnit: cycleClinicUnit, cycleDecimalPlaces: cycleDecimalPlaces, formatNumber: formatNumber, moveQuickTool: moveQuickTool, renderQuickToolsEditor: renderQuickToolsEditor };
}());
function cycleFontSize(){ PediAsistPreferences.cycleFontSize(); }
function cycleClinicUnit(){ PediAsistPreferences.cycleClinicUnit(); }
function cycleDecimalPlaces(){ PediAsistPreferences.cycleDecimalPlaces(); }
function moveQuickTool(id, direction){ PediAsistPreferences.moveQuickTool(id, direction); }
function renderQuickToolsEditor(){ PediAsistPreferences.renderQuickToolsEditor(); }
