
    /* ---------- Drug detail: indication tabs + dose calculator ---------- */
    let currentDrugTab = 'arrest';
    function showDrugTab(tab, btn){
      currentDrugTab = tab;
      btn.parentElement.querySelectorAll('button').forEach(b=>b.classList.remove('active'));
      btn.classList.add('active');
      document.querySelectorAll('.drugtab-panel').forEach(p=>p.style.display='none');
      const panel = document.getElementById('drugtab-'+tab);
      if(panel) panel.style.display='block';
      const labelMap = {arrest:'Arrest', anafilaksi:'Anafilaksi', infuzyon:'İnfüzyon', nebul:'Nebül'};
      const lbl = document.getElementById('sheetTabLabel');
      if(lbl) lbl.textContent = labelMap[tab];
      calcAdrenalinDose();
    }
    function stepWeight(id, delta){
      const input = document.getElementById(id);
      if(!input) return;
      let v = parseFloat(input.value)||0;
      v = Math.max(0.5, +(v+delta).toFixed(1));
      input.value = v;
      input.dispatchEvent(new Event('input'));
    }
    function fmtTR(n, digits){ return n.toLocaleString('tr-TR', {minimumFractionDigits:digits, maximumFractionDigits:digits}); }
    function calcAdrenalinDose(){
      const wInput = document.getElementById('adrWeight');
      if(!wInput) return;
      const w = parseFloat(wInput.value) || 0;
      let doseMg, maxMg, conc, volume, route, exceeded=false, formula;
      if(currentDrugTab==='arrest'){
        const raw = w*0.01; maxMg=1; doseMg=Math.min(raw, maxMg); exceeded = raw>maxMg;
        conc='1:10.000 (0,1 mg/mL)'; volume = doseMg/0.1; route='IV/IO';
        formula = 'Doz (mg) = Kilo (kg) × 0,01 mg/kg, maksimum 1 mg ile sınırlıdır. Hacim (mL) = Doz (mg) ÷ 0,1 mg/mL.';
      } else if(currentDrugTab==='anafilaksi'){
        const raw = w*0.01; maxMg=0.5; doseMg=Math.min(raw, maxMg); exceeded = raw>maxMg;
        conc='1:1.000 (1 mg/mL)'; volume = doseMg/1; route='IM';
        formula = 'Doz (mg) = Kilo (kg) × 0,01 mg/kg, maksimum 0,5 mg ile sınırlıdır. Hacim (mL) = Doz (mg) ÷ 1 mg/mL.';
      } else if(currentDrugTab==='infuzyon'){
        const mcgMin = w*0.1; doseMg = mcgMin/1000; maxMg=null;
        conc='20 mcg/mL (1 mg / 50 mL SF)'; volume = (mcgMin*60)/20; route='mL/saat';
        formula = 'Hız (mL/sa) = Kilo (kg) × 0,1 mcg/kg/dk × 60 ÷ 20 mcg/mL konsantrasyon. Klinik yanıta göre titre edin.';
      } else {
        volume = Math.min(w*0.5, 5); maxMg=5; doseMg=volume; exceeded = (w*0.5)>5;
        conc='1:1.000 nebül solüsyonu'; route='Nebül';
        formula = 'Hacim (mL) = Kilo (kg) × 0,5 mL/kg, maksimum 5 mL ile sınırlıdır.';
      }
      const dv=document.getElementById('adrDoseValue'), cv=document.getElementById('adrConcValue'),
            vv=document.getElementById('adrVolValue'), rv=document.getElementById('adrRouteValue'),
            wb=document.getElementById('adrMaxWarning'), fb=document.getElementById('adrFormulaText');
      if(dv) dv.textContent = (currentDrugTab==='infuzyon' ? fmtTR(volume,1)+' mL/saat' : fmtTR(doseMg,2)+' mg');
      if(cv) cv.textContent = conc;
      if(vv) vv.textContent = (currentDrugTab==='infuzyon' ? fmtTR(doseMg,3)+' mg/dk eşdeğeri' : fmtTR(volume,2)+' mL');
      if(rv) rv.textContent = route;
      if(wb) wb.style.display = exceeded ? 'flex' : 'none';
      if(fb) fb.textContent = formula;
    }

    /* ---------- Holliday–Segar ---------- */
    let hsAdjustPct = 0;
    function setHsAdjust(pct, el){
      hsAdjustPct = pct;
      el.parentElement.querySelectorAll('.chip').forEach(c=>c.classList.remove('active'));
      el.classList.add('active');
      if(document.getElementById('calcResultWrap-holliday-segar')) runHollidayCalc();
      else calcHolliday();
    }
    function calcHolliday(){
      const wInput = document.getElementById('hsWeight');
      if(!wInput) return;
      const w = parseFloat(wInput.value) || 0;
      const first10 = Math.min(w,10)*100;
      const second10 = Math.max(0, Math.min(w-10,10))*50;
      const remaining = Math.max(0, w-20)*20;
      let daily = first10+second10+remaining;
      daily = daily * (1 + hsAdjustPct/100);
      const hourly = daily/24;
      const dv=document.getElementById('hsDailyValue'), hv=document.getElementById('hsHourlySub');
      if(dv) dv.textContent = fmtTR(Math.round(daily),0) + ' mL/gün';
      if(hv) hv.textContent = 'Saatlik Hız: ' + fmtTR(Math.round(hourly),0) + ' mL/saat';
      const s1=document.getElementById('hsStep1'), s2=document.getElementById('hsStep2'), s3=document.getElementById('hsStep3');
      if(s1) s1.textContent = fmtTR(Math.round(first10),0) + ' mL';
      if(s2) s2.textContent = fmtTR(Math.round(second10),0) + ' mL';
      if(s3) s3.textContent = fmtTR(Math.round(remaining),0) + ' mL';
    }
    function resetHolliday(){
      const wInput = document.getElementById('hsWeight');
      if(wInput) wInput.value = 16;
      hsAdjustPct = 0;
      document.querySelectorAll('#screen-calc-result .chiprow').forEach(row=>{
        row.querySelectorAll('.chip').forEach((c,i)=>c.classList.toggle('active', i===0));
      });
      calcHolliday();
      showToast('Hesaplama sıfırlandı');
    }

    /* ---------- Anafilaksi step-by-step algorithm ---------- */

    calcAdrenalinDose();
    calcHolliday();
    calcAnaDose();
    renderSteps();


    /* ================================================================
       GERÇEK VERİ ENTEGRASYONU
       ================================================================ */
    const COLOR_MAP = {red:'red', green:'green', purple:'purple', orange:'orange', navy:'navy', blue:'babyblue', pink:'pink', turquoise:'teal', amber:'amber', yellow:'amber'};
    function cv(c){ return COLOR_MAP[c] || 'navy'; }
    const ICON_MAP = {home:'🏠', pill:'💊', monitor:'🩺', calc:'🧮', siren:'🚨', star:'⭐', drop:'💧', lung:'🌬️', heart:'❤️', brain:'🧠', shield:'🛡️', baby:'👶', warn:'⚠️', check:'✅', triangle:'⚠️'};
    function ie(k){ return ICON_MAP[k] || '📄'; }
    const CAT_BY_ID = Object.create(null);
    const CATEGORY_ISSUES = [];
    CATEGORIES.forEach(c=>{
      if(!c || !c.id || !c.name){ CATEGORY_ISSUES.push('Geçersiz kategori tanımı'); return; }
      if(CAT_BY_ID[c.id]){ CATEGORY_ISSUES.push('Yinelenen kategori ID: '+c.id); return; }
      CAT_BY_ID[c.id] = c;
    });
    DRUGS.forEach(d=>{
      const categoryIds = Array.isArray(d.cat) ? d.cat : [];
      const duplicateIds = categoryIds.filter((id,index)=>categoryIds.indexOf(id)!==index);
      if(duplicateIds.length) CATEGORY_ISSUES.push('İlaçta yinelenen kategori: '+d.id);
      categoryIds.forEach(id=>{ if(!CAT_BY_ID[id]) CATEGORY_ISSUES.push('Bilinmeyen kategori: '+d.id+' → '+id); });
    });
    function isKnownDrugCategory(id){ return id === 'all' || Boolean(CAT_BY_ID[id]); }
    function getDrugCategoryCount(id){ return id === 'all' ? DRUGS.length : DRUGS.filter(d=>Array.isArray(d.cat) && d.cat.includes(id)).length; }

    function escapeHtml(s){ return (s==null?'':String(s)).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
    function fmt(s){ return escapeHtml(s).replace(/\n/g,'<br>'); }
    function escAttr(s){ return (s==null?'':String(s)).replace(/'/g,'&#39;').replace(/"/g,'&quot;'); }
    function trLower(s){ return (s||'').toLocaleLowerCase('tr-TR'); }
    function normalizeText(s){
      return (s || '')
        .toLocaleLowerCase('tr-TR')
        .replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9\s]/gi, ' ')
        .replace(/\s+/g, ' ')
        .trim();
    }
    function field(label, val, strong){ if(!val) return ''; return `<div class="dfield"><div class="dlabel">${label}</div><div class="dvalue ${strong?'strong':''}">${fmt(val)}</div></div>`; }

    /* ---- favori / son görüntülenen (bu önizlemede yalnızca bellekte tutulur) ---- */
    let favorites = PediAsistState.get('favorites');
    let recentItems = PediAsistState.get('recentItems');
    function isFavorite(type,id){ return favorites.some(f=>f.type===type && f.id===id); }
    function toggleFavorite(type,id,name,event){
      if(event) event.stopPropagation();
      const idx = favorites.findIndex(f=>f.type===type && f.id===id);
      if(idx>=0){ favorites.splice(idx,1); showToast('Favorilerden çıkarıldı'); }
      else { favorites.unshift({type,id,name,ts:Date.now()}); showToast('Favorilere eklendi'); }
      PediAsistState.set('favorites', favorites);
      renderDrugList(); renderCalcHub(); renderEmergencyGrid(); renderFavorites(); renderModalFavBtn();
    }
    function addRecent(type,id,name){
      recentItems = recentItems.filter(r=>!(r.type===type && r.id===id));
      recentItems.unshift({type,id,name,ts:Date.now()});
      if(recentItems.length>20) recentItems = recentItems.slice(0,20);
      PediAsistState.set('recentItems', recentItems);
    }
    function typeLabel(type){ return {drug:'İlaç', calc:'Hesaplama', emergency:'Acil Yaklaşım'}[type] || type; }
    function typeEmoji(type){ return {drug:'💊', calc:'🧮', emergency:'🚨'}[type] || '📄'; }
    function openFavItem(type, id){
      if(type==='drug') openDrugDetail(id);
      else if(type==='calc') openCalcDetail(id);
      else if(type==='emergency') openEmergencyDetail(id);
    }

    /* ================= İLAÇLAR (163 ilaç) ================= */
    let currentDrugCat = 'all';

    let currentSearchFilter = 'all';
    let recentSearches = PediAsistStorage.get('recentSearches', []);







    /* ================= HESAPLA (23 hesaplayıcı) ================= */
    const CALC_ICON_OVERRIDE = {
      'weight-dose': '💊',
      'infusion-rate': '💧',
      'holliday-segar': '💧',
      'corrected-sodium': '🧂',
      'anion-gap': '📐',
      'bsa': '📏',
      'schwartz-gfr': '🫘',
      'gir': '🍼',
      'dehydration-deficit': '💧',
      'dka-fluid': '🩸',
      'osmolality': '💉',
      'blood-product': '🩸',
      'hypoglycemia-dextrose': '🍬',
      'hyperkalemia': '⚡',
      'newborn-fluid': '👶',
      'tpn-basic': '🍽️',
      'seizure-loading': '🧠',
      'sedoanalgesia': '😴',
      'adrenalin-infusion': '💉',
      'noradrenalin-infusion': '💉',
      'dopamine-infusion': '💉',
      'dobutamine-infusion': '💉',
      'milrinone-infusion': '💉',
      'dka-dextrose-mix': '🧪',
      'insulin-scale': '📊',
    };
    function calcIcon(c){ return CALC_ICON_OVERRIDE[c.id] || ie(c.icon); }
    
    const WORKING_CALCS = ['weight-dose','infusion-rate','holliday-segar','corrected-sodium','anion-gap','schwartz-gfr','gir','dehydration-deficit','osmolality','adrenalin-infusion','noradrenalin-infusion','dopamine-infusion','dobutamine-infusion','milrinone-infusion'];
    /* ---- DKA Dekstroz + SF Karışımı (özel çok seçenekli hesaplayıcı) ---- */
    /* ---- Vücut Yüzey Alanı (ağırlık bazlı, Genel/Yenidoğan modu, 1.73 m² tavan) ---- */
    let bsaMode = 'general';
    /* ---- Pediatrik İnsülin Skala Hesaplayıcı ---- */
    let insulinRegime = 'humalog_lantus';
    let insulinBasalPct = 0.40;
    const CALC_FIELD_DEFS = {
      'weight-dose': [{id:'wd-weight', label:'Kilo (kg)'}, {id:'wd-dose', label:'Doz (mg/kg)'}, {id:'wd-max', label:'Maksimum Doz (mg, opsiyonel)'}],
      'infusion-rate': [{id:'ir-amount', label:'Toplam Miktar (mg veya ünite)'}, {id:'ir-volume', label:'Toplam Hacim (mL)'}, {id:'ir-target', label:'Hedef Doz (mg/saat veya ünite/saat)'}],
      'corrected-sodium': [{id:'cn-na', label:'Ölçülen Sodyum (mEq/L)'}, {id:'cn-glu', label:'Glukoz (mg/dL)'}],
      'anion-gap': [{id:'ag-na', label:'Sodyum (mEq/L)'}, {id:'ag-cl', label:'Klor (mEq/L)'}, {id:'ag-hco3', label:'Bikarbonat (mEq/L)'}],
      'schwartz-gfr': [{id:'sg-height', label:'Boy (cm)'}, {id:'sg-cr', label:'Serum Kreatinin (mg/dL)'}, {id:'sg-k', label:'K Katsayısı (varsayılan 0.413)', d:0.413}],
      'gir': [{id:'gir-weight', label:'Kilo (kg)'}, {id:'gir-conc', label:'Dekstroz Konsantrasyonu (%)'}, {id:'gir-rate', label:'İnfüzyon Hızı (mL/saat)'}],
      'dehydration-deficit': [{id:'dd-weight', label:'Mevcut Kilo (kg)'}, {id:'dd-percent', label:'Tahmini Dehidratasyon (%)'}],
      'osmolality': [{id:'osm-na', label:'Sodyum (mEq/L)'}, {id:'osm-glucose', label:'Glukoz (mg/dL)'}, {id:'osm-bun', label:'BUN (mg/dL)'}],
      'adrenalin-infusion': [{id:'vi-weight', label:'Kilo (kg)'}, {id:'vi-dose', label:'Hedef hız (mcg/kg/dk)'}, {id:'vi-amount', label:'Hazırlanan ilaç miktarı (mg)'}, {id:'vi-volume', label:'Toplam hacim (mL)'}],
      'noradrenalin-infusion': [{id:'vi-weight', label:'Kilo (kg)'}, {id:'vi-dose', label:'Hedef hız (mcg/kg/dk)'}, {id:'vi-amount', label:'Hazırlanan ilaç miktarı (mg)'}, {id:'vi-volume', label:'Toplam hacim (mL)'}],
      'dopamine-infusion': [{id:'vi-weight', label:'Kilo (kg)'}, {id:'vi-dose', label:'Hedef hız (mcg/kg/dk)'}, {id:'vi-amount', label:'Hazırlanan ilaç miktarı (mg)'}, {id:'vi-volume', label:'Toplam hacim (mL)'}],
      'dobutamine-infusion': [{id:'vi-weight', label:'Kilo (kg)'}, {id:'vi-dose', label:'Hedef hız (mcg/kg/dk)'}, {id:'vi-amount', label:'Hazırlanan ilaç miktarı (mg)'}, {id:'vi-volume', label:'Toplam hacim (mL)'}],
      'milrinone-infusion': [{id:'vi-weight', label:'Kilo (kg)'}, {id:'vi-dose', label:'Hedef hız (mcg/kg/dk)'}, {id:'vi-amount', label:'Hazırlanan ilaç miktarı (mg)'}, {id:'vi-volume', label:'Toplam hacim (mL)'}],
    };

    /* ================= ACİL (27 yaklaşım) ================= */

    /* ================= SERVİS/POLİKLİNİK, YENİDOĞAN, SKORLAR, ORDER ================= */

    /* ================= FAVORİLER / SON GÖRÜNTÜLENENLER ================= */
    let currentFavFilter = 'all';
    function setFavFilter(k, el){ currentFavFilter=k; renderFavorites(); }

    /* ================= GENEL DETAY MODALI ================= */






