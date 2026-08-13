var PediAsistState = (function () {
  var values = {
    currentScreen: 'home',
    previousScreen: null,
    history: ['home'],
    favorites: [{ type: 'drug', id: 'adrenalin', name: 'Adrenalin (Epinefrin)', ts: Date.now() }],
    recentItems: [],
    searchQuery: '',
    theme: 'light'
  };

  function get(key) {
    return values[key];
  }

  function set(key, value) {
    values[key] = value;
    return value;
  }

  function snapshot() {
    return Object.assign({}, values);
  }

  return { get: get, set: set, snapshot: snapshot };
}());
