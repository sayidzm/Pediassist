var PediAsistApp = (function () {
  function callIfAvailable(name) {
    if (typeof window[name] === 'function') {
      window[name]();
    }
  }

  function initializeApp() {
    callIfAvailable('renderDrugCatChips');
    callIfAvailable('renderDrugList');
    callIfAvailable('renderCalcList');
    callIfAvailable('renderEmergencyGrid');
    callIfAvailable('renderFavorites');
    callIfAvailable('renderHomeCollections');

    if (document.getElementById('growthAgeInput')) callIfAvailable('renderGrowthScreen');
    if (document.getElementById('vaccineFilterChips')) callIfAvailable('renderVaccinationSchedule');

    callIfAvailable('applyTheme');
    if (typeof window.PediAsistPreferences !== 'undefined') window.PediAsistPreferences.apply();
    if (typeof window.goTo === 'function') window.goTo('home');
    bindViewportSafety();
  }

  function bindViewportSafety() {
    function syncKeyboardState() {
      if (!window.visualViewport) return;
      document.body.classList.toggle('keyboard-open', window.visualViewport.height < window.innerHeight - 120);
    }
    syncKeyboardState();
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', syncKeyboardState);
      window.visualViewport.addEventListener('scroll', syncKeyboardState);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp, { once: true });
  } else {
    initializeApp();
  }

  return { initializeApp: initializeApp };
}());
