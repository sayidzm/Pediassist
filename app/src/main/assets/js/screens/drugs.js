/* Phase 6: drugs screen logic. */

    function renderDrugCatChipsLegacy(){
      const wrap = document.getElementById('drugCatChips');
      if(!wrap) return;
      if(!isKnownDrugCategory(currentDrugCat)) currentDrugCat = 'all';
      let html = `<div class="chip ${currentDrugCat==='all'?'active':''}" data-filter="all" data-action-click="setDrugCat('all',this)">Tümü · ${getDrugCategoryCount('all')}</div>`;
      CATEGORIES.forEach(c=>{
        const count = getDrugCategoryCount(c.id);
        html += `<div class="chip ${currentDrugCat===c.id?'active':''}" data-filter="${c.id}" data-action-click="setDrugCat('${c.id}',this)">${ie(c.icon)} ${escapeHtml(c.name)} · ${count}</div>`;
      });
      wrap.innerHTML = html;
    }

    function setDrugCatLegacy(catId, el){
      currentDrugCat = isKnownDrugCategory(catId) ? catId : 'all';
      const chips = document.getElementById('drugCatChips');
      if(chips){ chips.querySelectorAll('.chip').forEach(chip=>chip.classList.toggle('active', chip.dataset.filter===currentDrugCat)); }
      renderDrugList();
    }

    // Compact category selector. Category data and filtering remain centralised in CATEGORIES.
    function renderDrugCatChips(){
      const wrap = document.getElementById('drugCatChips');
      if(!wrap) return;
      if(!isKnownDrugCategory(currentDrugCat)) currentDrugCat = 'all';
      let html = `<button type="button" class="chip drug-category ${currentDrugCat==='all'?'active':''}" data-filter="all" aria-pressed="${currentDrugCat==='all'}" data-action-click="setDrugCat('all',this)"><span class="drug-category-dot drug-category-dot-all"></span><span class="drug-category-label">T&#252;m&#252;</span></button>`;
      CATEGORIES.forEach(c=>{
        html += `<button type="button" class="chip drug-category ${currentDrugCat===c.id?'active':''}" data-filter="${c.id}" aria-pressed="${currentDrugCat===c.id}" data-action-click="setDrugCat('${c.id}',this)"><span class="drug-category-dot" style="--category-dot:var(--${cv(c.color)})"></span><span class="drug-category-label">${escapeHtml(c.name)}</span></button>`;
      });
      wrap.innerHTML = html;
    }

    function setDrugCat(catId){
      currentDrugCat = isKnownDrugCategory(catId) ? catId : 'all';
      const chips = document.getElementById('drugCatChips');
      if(chips){
        chips.querySelectorAll('.drug-category').forEach(chip=>{
          const selected = chip.dataset.filter===currentDrugCat;
          chip.classList.toggle('active', selected);
          chip.setAttribute('aria-pressed', String(selected));
        });
      }
      renderDrugList();
    }

    let drugSearchIndex = null;
    let lastDrugFilterKey = '';
    let lastDrugRenderSignature = '';

    function getDrugSearchIndex(){
      if(drugSearchIndex) return drugSearchIndex;
      if(!Array.isArray(DRUGS)) throw new Error('İlaç verisi yüklenemedi.');
      drugSearchIndex = DRUGS.map(drug => ({
        drug: drug,
        searchable: normalizeText([drug.id, drug.name, drug.active, drug.group, drug.indication, drug.useArea].filter(Boolean).join(' '))
      }));
      return drugSearchIndex;
    }

    function renderDrugList(){
      const container = document.getElementById('drugListContainer');
      if(!container) return;
      if(!isKnownDrugCategory(currentDrugCat)) currentDrugCat = 'all';
      container.setAttribute('aria-busy', 'true');
      const searchEl = document.getElementById('drugSearchInput');
      const q = normalizeText(searchEl ? searchEl.value : '');
      const filterKey = currentDrugCat+'|'+q;
      try {
        lastDrugFilterKey = filterKey;
        let list = getDrugSearchIndex();
        if(currentDrugCat !== 'all') list = list.filter(entry=>entry.drug.cat.includes(currentDrugCat));
        if(q) list = list.filter(entry=>entry.searchable.includes(q));
        const visible = list.map(entry=>entry.drug);
        const sub = document.getElementById('drugsCountSub');
        if(sub) sub.textContent = (q||currentDrugCat!=='all' ? list.length + ' / ' : '') + DRUGS.length + ' ilaç · Çevrimdışı erişilebilir';
        if(list.length===0){
          const emptySignature = filterKey+'|empty';
          if(lastDrugRenderSignature !== emptySignature || !container.childElementCount){ container.innerHTML = emptyStateHTML('🔍','Sonuç bulunamadı','Farklı bir arama terimi veya kategori deneyin.'); lastDrugRenderSignature = emptySignature; }
          return;
        }
        const signature = filterKey+'|'+visible.map(d=>d.id+':'+(isFavorite('drug',d.id)?1:0)).join(',');
        if(lastDrugRenderSignature === signature && container.childElementCount > 0) return;
        container.innerHTML = visible.map(d=>drugCardHTML(d)).join('');
        lastDrugRenderSignature = signature;
      } catch (error) {
        container.innerHTML = `<div class="empty-state"><div class="ee">⚠️</div><h3>İlaçlar yüklenemedi</h3><p>Veri hazırlanırken bir hata oluştu.</p><button class="btn-secondary" data-action-click="retryDrugList()">Tekrar Dene</button></div>`;
        lastDrugRenderSignature = '';
      } finally {
        container.setAttribute('aria-busy', 'false');
      }
    }

    function retryDrugList(){ drugSearchIndex = null; lastDrugRenderSignature = ''; renderDrugList(); }

    function openDrugDetail(id){
      if(id==='adrenalin'){ addRecent('drug', id, 'Adrenalin (Epinefrin)'); goTo('drug-detail'); return; }
      const d = DRUGS.find(x=>x.id===id);
      if(!d) return;
      addRecent('drug', d.id, d.name);
      openDetailModal(d.name, drugDetailBodyHTML(d), {type:'drug', id:d.id, name:d.name});
    }

    function drugDetailBodyHTML(d){
      return `
        <div style="display:flex; gap:6px; padding:14px 18px 0; flex-wrap:wrap;">
          ${d.cat.map(cid=>{ const c=CAT_BY_ID[cid]; return c?`<span class="badge" style="background:var(--${cv(c.color)}-tint);color:var(--${cv(c.color)}-text);">${escapeHtml(c.name)}</span>`:''; }).join('')}
        </div>
        <div class="info-box c-blue" style="margin:12px 18px 0;"><b>Kullanım Alanı</b>${fmt(d.useArea||'')}</div>
        ${field('Endikasyon', d.indication)}
        ${field('Doz', d.dose, true)}
        ${field('Doz Tipi', d.doseType)}
        ${field('Maksimum Doz', d.maxDose)}
        ${field('Uygulama Yolu', d.route)}
        ${field('Uygulama Sıklığı', d.frequency)}
        ${field('Hazırlama', d.preparation)}
        ${field('Sulandırma', d.dilution)}
        ${field('Konsantrasyon', d.concentration)}
        ${field('İnfüzyon Süresi', d.infusionDuration)}
        ${field('İnfüzyon Hızı', d.infusionRate)}
        ${field('İdame Dozu', d.maintenanceDose)}
        ${field('Böbrek Yetmezliğinde Doz/Uyarı', d.renalWarning)}
        ${field('Karaciğer Yetmezliğinde Doz/Uyarı', d.hepaticWarning)}
        ${field('En Sık Yan Etkiler', d.sideEffects)}
        ${field('Kritik Yan Etkiler', d.criticalSideEffects)}
        ${field('Kontrendikasyonlar', d.contraindications)}
        ${field('İlaç Etkileşimleri', d.interactions)}
        ${field('Monitorizasyon', d.monitoring)}
        ${d.criticalWarnings ? `<div class="info-box c-red" style="margin:14px 18px 0;"><b>⚠️ Kritik Uyarı</b>${fmt(d.criticalWarnings)}</div>` : ''}
        ${d.safetyNote ? `<div class="info-box c-orange" style="margin:10px 18px 0;"><b>🛡️ Pediatrik Güvenlik Notu</b>${fmt(d.safetyNote)}</div>` : ''}
        ${d.clinicalTip ? `<div class="info-box c-turquoise" style="margin:10px 18px 0;"><b>💡 Klinik İpucu</b>${fmt(d.clinicalTip)}</div>` : ''}
        ${d.nurseOrder ? `<div class="dfield"><div class="dlabel">Hemşire Order Örneği</div><div class="order-box">${fmt(d.nurseOrder)}</div></div>` : ''}
        <div class="dsource">Kaynak / Son Güncelleme: ${escapeHtml(d.source||'')}</div>
      `;
    }

