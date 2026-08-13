
/* Theme state and presentation. */

    let themeMode = PediAsistState.get('theme');
    function applyTheme(){
      PediAsistState.set('theme', themeMode);
      const phone = document.getElementById('phone');
      let effective = themeMode;
      if(themeMode === 'system'){ effective = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'; }
      phone.setAttribute('data-theme', effective);
      const btn = document.getElementById('themeBtn');
      const labels = {light:'Açık', dark:'Koyu', system:'Sistem'};
      if(btn) btn.textContent = '🌗 Tema: ' + labels[themeMode];
      const fab = document.getElementById('themeFab');
      if(fab) fab.textContent = effective === 'dark' ? '🌙' : '☀️';
      ['light','dark','system'].forEach(m=>{ const el = document.getElementById('themeOpt-'+m); if(el) el.classList.toggle('active', themeMode===m); });
    }
    function cycleTheme(){ themeMode = themeMode==='light' ? 'dark' : themeMode==='dark' ? 'system' : 'light'; applyTheme(); }
    function setTheme(mode){ themeMode = mode; applyTheme(); }
    function quickToggleTheme(){
      let effective = themeMode;
      if(themeMode==='system'){ effective = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'; }
      themeMode = (effective === 'dark') ? 'light' : 'dark';
      applyTheme();
    }

