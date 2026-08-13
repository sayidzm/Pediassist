/* Local user-data backup. Clinical content is deliberately not included. */
var PediAsistUserData = (function () {
  var BACKUP_VERSION = 1;
  var STATE_KEYS = ['favorites', 'recentItems', 'theme'];

  function read(key, fallback) {
    return PediAsistStorage.get(key, fallback);
  }

  function validItem(item) {
    return item && typeof item.type === 'string' && typeof item.id === 'string' && typeof item.name === 'string';
  }

  function normaliseItems(value, limit) {
    if (!Array.isArray(value)) return [];
    return value.filter(validItem).slice(0, limit).map(function (item) {
      return { type: item.type, id: item.id, name: item.name, ts: Number(item.ts) || Date.now() };
    });
  }

  function createBackup() {
    return {
      app: 'PediAsist',
      version: BACKUP_VERSION,
      exportedAt: new Date().toISOString(),
      userData: {
        favorites: normaliseItems(read('state.favorites', []), 500),
        recentItems: normaliseItems(read('state.recentItems', []), 20),
        theme: ['light', 'dark', 'system'].indexOf(read('state.theme', 'light')) !== -1 ? read('state.theme', 'light') : 'light',
        vaccineCompletion: read('vaccineCompletion', {}),
        recentSearches: Array.isArray(read('recentSearches', [])) ? read('recentSearches', []).filter(function (term) { return typeof term === 'string'; }).slice(0, 20) : []
      }
    };
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    var area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    var copied = document.execCommand('copy');
    document.body.removeChild(area);
    return copied ? Promise.resolve() : Promise.reject(new Error('Clipboard unavailable'));
  }

  function exportUserData() {
    var text = JSON.stringify(createBackup());
    copyText(text).then(function () {
      showToast('Yedek panoya kopyalandı. Güvenli bir yerde saklayın.');
    }).catch(function () {
      window.prompt('Panoya erişilemedi. Aşağıdaki yedeği kopyalayın:', text);
    });
  }

  function parseBackup(text) {
    if (typeof text !== 'string' || text.length > 50000) throw new Error('Invalid backup length');
    var backup = JSON.parse(text);
    if (!backup || backup.app !== 'PediAsist' || backup.version !== BACKUP_VERSION || !backup.userData) throw new Error('Invalid backup format');
    return backup.userData;
  }

  function importUserData() {
    var text = window.prompt('Daha önce kopyaladığınız PediAsist yedeğini yapıştırın:');
    if (text === null || !text.trim()) return;
    try {
      var data = parseBackup(text.trim());
      if (!window.confirm('Mevcut favoriler, geçmiş, tema ve aşı tamamlanmaları bu yedekle değiştirilsin mi?')) return;
      PediAsistStorage.set('state.favorites', normaliseItems(data.favorites, 500));
      PediAsistStorage.set('state.recentItems', normaliseItems(data.recentItems, 20));
      PediAsistStorage.set('state.theme', ['light', 'dark', 'system'].indexOf(data.theme) !== -1 ? data.theme : 'light');
      PediAsistStorage.set('vaccineCompletion', data.vaccineCompletion && typeof data.vaccineCompletion === 'object' ? data.vaccineCompletion : {});
      PediAsistStorage.set('recentSearches', Array.isArray(data.recentSearches) ? data.recentSearches.filter(function (term) { return typeof term === 'string'; }).slice(0, 20) : []);
      showToast('Yedek geri yüklendi. Uygulama yenileniyor…');
      window.setTimeout(function () { window.location.reload(); }, 450);
    } catch (error) {
      showToast('Yedek okunamadı. PediAsist yedek biçimini kontrol edin.');
    }
  }

  function clearUserData() {
    if (!window.confirm('Favoriler, son görüntülenenler, arama geçmişi, tema tercihi ve aşı tamamlanmaları silinecek. Devam edilsin mi?')) return;
    STATE_KEYS.forEach(function (key) { PediAsistStorage.remove('state.' + key); });
    PediAsistStorage.remove('vaccineCompletion');
    PediAsistStorage.remove('recentSearches');
    showToast('Yerel veriler temizlendi. Uygulama yenileniyor…');
    window.setTimeout(function () { window.location.reload(); }, 450);
  }

  return { exportUserData: exportUserData, importUserData: importUserData, clearUserData: clearUserData };
}());

function exportUserData() { PediAsistUserData.exportUserData(); }
function importUserData() { PediAsistUserData.importUserData(); }
function clearUserData() { PediAsistUserData.clearUserData(); }
