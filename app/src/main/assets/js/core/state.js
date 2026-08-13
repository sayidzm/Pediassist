var PediAsistState = (function () {
  var PERSISTED_KEYS = ['favorites', 'recentItems', 'theme'];
  function readPersisted(key, fallback) {
    return typeof PediAsistStorage !== 'undefined' ? PediAsistStorage.get('state.' + key, fallback) : fallback;
  }
  var values = {
    currentScreen: 'home',
    previousScreen: null,
    history: ['home'],
    favorites: readPersisted('favorites', []),
    recentItems: readPersisted('recentItems', []),
    searchQuery: '',
    theme: readPersisted('theme', 'light')
  };

  function get(key) {
    return values[key];
  }

  function set(key, value) {
    values[key] = value;
    if (PERSISTED_KEYS.indexOf(key) !== -1 && typeof PediAsistStorage !== 'undefined') {
      PediAsistStorage.set('state.' + key, value);
    }
    return value;
  }

  function snapshot() {
    return Object.assign({}, values);
  }

  return { get: get, set: set, snapshot: snapshot };
}());
