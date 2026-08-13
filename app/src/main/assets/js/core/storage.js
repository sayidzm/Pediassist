var PediAsistStorage = (function () {
  function get(key, fallbackValue) {
    try {
      var rawValue = window.localStorage.getItem(key);
      return rawValue === null ? fallbackValue : JSON.parse(rawValue);
    } catch (error) {
      return fallbackValue;
    }
  }

  function set(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      return false;
    }
  }

  function remove(key) {
    try {
      window.localStorage.removeItem(key);
      return true;
    } catch (error) {
      return false;
    }
  }

  return { get: get, set: set, remove: remove };
}());
