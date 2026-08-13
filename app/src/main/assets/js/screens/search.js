/* Central, indexed global search. */

    let globalSearchIndex = null;
    let globalSearchLimit = 50;
    let lastGlobalSearchKey = '';
    let globalSearchTimer = null;

    function makeSearchEntry(type, item, options){
      const settings = options || {};
      const categoryNames = (settings.categories || []).map(id => (CAT_BY_ID[id] || {}).name).filter(Boolean);
      const entry = {
        type: type,
        id: item.id,
        name: item.name,
        subtitle: settings.subtitle || '',
        icon: settings.icon || '📄',
        tint: settings.tint || 'var(--navy-tint)',
        label: settings.label || typeLabel(type),
        keywords: settings.keywords || []
      };
      entry.normalizedName = normalizeText(entry.name);
      entry.searchable = normalizeText([entry.name, entry.subtitle, entry.label, entry.id].concat(categoryNames, entry.keywords).join(' '));
      return entry;
    }

    function getGlobalSearchIndex(){
      if(globalSearchIndex) return globalSearchIndex;
      const entries = [];
      DRUGS.forEach(d => {
        const category = CAT_BY_ID[d.cat[0]] || {name:'İlaç', icon:'pill', color:'navy'};
        entries.push(makeSearchEntry('drug', d, {
          subtitle: [d.active, d.group, d.useArea || d.indication].filter(Boolean).join(' · '),
          icon: ie(category.icon), tint:`var(--${cv(category.color)}-tint)`, label:'İlaç', categories:d.cat,
          keywords:[d.active, d.group, d.indication, d.useArea]
        }));
      });
      CALCULATORS.forEach(c => entries.push(makeSearchEntry('calc', c, {
        subtitle:c.sub, icon:calcIcon(c), tint:'var(--teal-tint)', label:'Hesaplama', keywords:[c.sub, c.template ? 'şablon' : '']
      })));
      EMERGENCY_TOPICS.forEach(t => entries.push(makeSearchEntry('emergency', t, {
        subtitle:(t.quick || []).join(' · '), icon:ie(t.icon), tint:'var(--red-tint)', label:'Acil algoritma', keywords:[t.whenICU, t.mistake].concat(t.first || [])
      })));
      DISEASE_TOPICS.forEach(t => entries.push(makeSearchEntry('disease', t, {
        subtitle:(t.points || []).join(' · '), icon:ie(t.icon), tint:`var(--${cv(t.color)}-tint)`, label:'Klinik konu', keywords:[t.tip].concat(t.points || [])
      })));
      NEWBORN_TOPICS.forEach(t => entries.push(makeSearchEntry('newborn', t, {
        subtitle:(t.steps || []).join(' · '), icon:ie(t.icon), tint:`var(--${cv(t.color)}-tint)`, label:'Yenidoğan', keywords:[t.tip].concat(t.steps || [])
      })));
      SCORES.forEach(s => entries.push(makeSearchEntry('score', s, {
        subtitle:s.interp || '', icon:'📊', tint:`var(--${cv(s.color)}-tint)`, label:'Skor / laboratuvar', keywords:[s.interp].concat((s.rows || []).reduce((all,row)=>all.concat(row), []))
      })));
      ORDER_TEMPLATES.forEach(o => entries.push(makeSearchEntry('order', o, {
        subtitle:'Klinik order şablonu', icon:'📋', tint:`var(--${cv(o.color)}-tint)`, label:'Order şablonu', keywords:[o.text]
      })));
      VACCINE_SCHEDULE.forEach(v => entries.push(makeSearchEntry('vaccine', v, {
        subtitle:[v.when, v.dose, v.details].filter(Boolean).join(' · '), icon:v.icon || '💉', tint:`var(--${cv(v.color)}-tint)`, label:'Aşı takvimi', keywords:[v.period, v.when, v.details]
      })));
      const seen = new Set();
      globalSearchIndex = entries.filter(entry => {
        const key = entry.type+'|'+entry.id;
        if(seen.has(key)) return false;
        seen.add(key);
        return true;
      });
      return globalSearchIndex;
    }

    function searchRank(entry, query){
      if(!query) return 100;
      if(entry.normalizedName === query) return 0;
      if(entry.normalizedName.startsWith(query)) return 1;
      if(entry.normalizedName.split(' ').some(word => word.startsWith(query))) return 2;
      if(entry.normalizedName.includes(query)) return 3;
      return 4;
    }

    function rememberSearchQuery(query){
      const value = (query || '').trim();
      if(!value) return;
      recentSearches = recentSearches.filter(item => normalizeText(item) !== normalizeText(value));
      recentSearches.unshift(value);
      recentSearches = recentSearches.slice(0, 6);
      PediAsistStorage.set('recentSearches', recentSearches);
    }

    function renderSearchHistory(recentWrap){
      const section = document.getElementById('searchRecentSection');
      if(section) section.style.display = recentSearches.length ? '' : 'none';
      if(!recentWrap) return;
      recentWrap.style.display = recentSearches.length ? '' : 'none';
      recentWrap.innerHTML = recentSearches.map(term => `<div class="chip search-history-chip" data-action-click="handleSearchTerm('${escAttr(term)}')">${escapeHtml(term)}<button class="search-history-remove" aria-label="Aramayı sil" data-action-click="removeSearchTerm('${escAttr(term)}', event)">×</button></div>`).join('') + (recentSearches.length ? '<button class="btn-ghost search-history-clear" data-action-click="clearSearchHistory()">Temizle</button>' : '');
    }

    function queueGlobalSearch(){
      clearTimeout(globalSearchTimer);
      globalSearchTimer = setTimeout(() => {
        const input = document.getElementById('globalSearchInput');
        const query = input ? input.value.trim() : '';
        renderGlobalSearch();
        if(query) { rememberSearchQuery(query); renderSearchHistory(document.getElementById('searchRecentChips')); }
      }, 220);
    }

    function renderGlobalSearch(){
      const input = document.getElementById('globalSearchInput');
      const resultsWrap = document.getElementById('globalSearchResults');
      const label = document.getElementById('searchResultsLabel');
      const recentWrap = document.getElementById('searchRecentChips');
      const filterWrap = document.getElementById('searchFilterChips');
      const query = (input ? input.value : '').trim();
      const normalizedQuery = normalizeText(query);
      const searchKey = currentSearchFilter+'|'+normalizedQuery;
      if(searchKey !== lastGlobalSearchKey){ globalSearchLimit = 50; lastGlobalSearchKey = searchKey; }
      if(filterWrap) filterWrap.querySelectorAll('.chip').forEach(chip => chip.classList.toggle('active', chip.dataset.filter === currentSearchFilter));
      renderSearchHistory(recentWrap);

      const filtered = getGlobalSearchIndex()
        .filter(entry => (currentSearchFilter === 'all' || entry.type === currentSearchFilter) && (!normalizedQuery || entry.searchable.includes(normalizedQuery)))
        .map(entry => ({entry:entry, rank:searchRank(entry, normalizedQuery)}))
        .sort((a,b) => a.rank-b.rank || a.entry.name.localeCompare(b.entry.name, 'tr-TR'))
        .map(result => result.entry);
      const defaults = normalizedQuery || currentSearchFilter !== 'all' ? filtered : filtered.slice(0, 12);
      if(label) label.textContent = 'Sonuçlar · ' + defaults.length;
      if(!resultsWrap) return;
      if(!defaults.length){ resultsWrap.innerHTML = emptyStateHTML('🔍','Sonuç bulunamadı','Arama terimini değiştirin veya farklı bir filtre seçin.'); return; }
      const visible = defaults.slice(0, globalSearchLimit);
      resultsWrap.innerHTML = visible.map(entry => `
        <div class="drug-card search-result-card" data-action-click="openGlobalSearchItem('${entry.type}', '${entry.id}')">
          <div class="ebadge md" style="background:${entry.tint};">${entry.icon}</div>
          <div class="drug-info"><div class="drug-name">${escapeHtml(entry.name)}</div><div class="drug-indic">${escapeHtml(entry.label)} · ${escapeHtml(entry.subtitle)}</div></div>
          <button class="star-btn ${isFavorite(entry.type, entry.id) ? 'on' : ''}" data-action-click="toggleFavorite('${entry.type}','${entry.id}','${escAttr(entry.name)}',event)">${isFavorite(entry.type, entry.id) ? '⭐' : '☆'}</button>
        </div>`).join('') + (visible.length < defaults.length ? `<div class="section" style="padding-top:12px;"><button class="btn-ghost" style="width:100%;" data-action-click="loadMoreGlobalSearch()">Daha fazla göster (${defaults.length-visible.length})</button></div>` : '');
    }

    function loadMoreGlobalSearch(){ globalSearchLimit += 50; renderGlobalSearch(); }
    function setSearchFilter(filterKey){ currentSearchFilter = filterKey; renderGlobalSearch(); }
    function handleSearchTerm(term){ const input=document.getElementById('globalSearchInput'); if(input) input.value=term; renderGlobalSearch(); }
    function removeSearchTerm(term, event){ if(event) event.stopPropagation(); recentSearches=recentSearches.filter(item=>normalizeText(item)!==normalizeText(term)); PediAsistStorage.set('recentSearches', recentSearches); renderGlobalSearch(); }
    function clearSearchHistory(){ recentSearches=[]; PediAsistStorage.remove('recentSearches'); renderGlobalSearch(); }
    function clearGlobalSearch(){ const input=document.getElementById('globalSearchInput'); if(input) input.value=''; currentSearchFilter='all'; renderGlobalSearch(); }
    function openGlobalSearchItem(type, id){
      const input=document.getElementById('globalSearchInput'); rememberSearchQuery(input ? input.value : '');
      if(type==='drug') openDrugDetail(id);
      else if(type==='calc') openCalcDetail(id);
      else if(type==='emergency') openEmergencyDetail(id);
      else if(['disease','newborn','score','order'].includes(type)) openLibrarySearchItem(type, id);
      else if(type==='vaccine') goTo('vaccines');
    }
