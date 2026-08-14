function goTo(id, options) {
  options = options || {};
  var target = document.getElementById('screen-' + id);
  if (!target) {
    return false;
  }

  if (typeof closeSheet === 'function') closeSheet();
  if (typeof closeDetailModal === 'function') closeDetailModal();

  var currentScreen = PediAsistState.get('currentScreen');
  if (currentScreen !== id) {
    var history = (PediAsistState.get('history') || [currentScreen]).slice();
    if (options.resetHistory) {
      history = [id];
    } else if (!options.preserveHistory) {
      history.push(id);
    }
    PediAsistState.set('history', history);
    PediAsistState.set('previousScreen', history.length > 1 ? history[history.length - 2] : null);
    PediAsistState.set('currentScreen', id);
  }

  document.querySelectorAll('.screen').forEach(function (screen) { screen.classList.remove('active'); });
  target.classList.add('active');
  document.querySelectorAll('.navitem').forEach(function (item) { item.classList.remove('active'); });

  var navButton = document.querySelector('.navitem[data-nav="' + id + '"]');
  if (navButton) navButton.classList.add('active');

  var screensElement = document.getElementById('screens');
  if (screensElement) screensElement.scrollTop = 0;
  target.scrollTop = 0;

  var select = document.getElementById('harnessSelect');
  if (select) select.value = id;

  if (id === 'drugs') { renderDrugCatChips(); renderDrugList(); }
  if (id === 'home' && typeof renderHomeCollections === 'function') renderHomeCollections();
  if (id === 'search') renderGlobalSearch();
  if (id === 'calc-hub') {
    var calcSearchInput = document.getElementById('calcSearchInput');
    if (calcSearchInput) calcSearchInput.value = '';
    renderCalcList();
  }
  if (id === 'emergency-hub') renderEmergencyGrid();
  if (id === 'favorites') renderFavorites();
  if (id === 'growth') renderGrowthScreen();
  if (id === 'vaccines') renderVaccinationSchedule();
  if (id === 'newborn') renderNewbornList();
  if (id === 'scores') renderScoreList();
  if (id === 'orders') renderOrderList();
  if (id === 'diseases') renderDiseaseList();
  if (id === 'resources') renderResources();
  if (id === 'recent') renderRecent();
  if (id === 'settings' && typeof PediAsistPreferences !== 'undefined') PediAsistPreferences.renderSettingsPreferences();
  if (id === 'quick-tools-settings' && typeof renderQuickToolsEditor === 'function') renderQuickToolsEditor();
  if (id === 'patient-profile' && typeof PediAsistPatient !== 'undefined') PediAsistPatient.renderProfile();
  if (id === 'notes' && typeof PediAsistPatient !== 'undefined') PediAsistPatient.renderNotes();
  return true;
}

function goBack(fallbackScreen) {
  var history = (PediAsistState.get('history') || []).slice();
  if (history.length > 1) {
    history.pop();
    PediAsistState.set('history', history);
    PediAsistState.set('previousScreen', history.length > 1 ? history[history.length - 2] : null);
    return goTo(history[history.length - 1], { preserveHistory: true });
  }

  var fallback = fallbackScreen || 'home';
  if (PediAsistState.get('currentScreen') !== fallback) {
    return goTo(fallback, { resetHistory: true });
  }
  return false;
}
