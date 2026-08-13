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

    if (document.getElementById('growthAgeInput')) callIfAvailable('renderGrowthScreen');
    if (document.getElementById('vaccineFilterChips')) callIfAvailable('renderVaccinationSchedule');

    callIfAvailable('applyTheme');
    if (typeof window.goTo === 'function') window.goTo('home');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp, { once: true });
  } else {
    initializeApp();
  }

  return { initializeApp: initializeApp };
}());
