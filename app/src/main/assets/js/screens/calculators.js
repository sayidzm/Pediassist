/* Phase 6: calculator hub screen logic. */

    function renderCalcHub(){
      const pop = document.getElementById('calcPopularGrid');
      const all = document.getElementById('calcAllGrid');
      const count = document.getElementById('calcCountSub');
      if(count) count.textContent = CALCULATORS.length + ' klinik hesaplayıcı';
      if(!pop || !all) return;
      pop.innerHTML = CALCULATORS.filter(c=>c.popular).map(c=>calcCardHTML(c)).join('');
      all.innerHTML = CALCULATORS.map(c=>calcCardHTML(c)).join('');
    }

    function renderCalcList(){
      const searchInput = document.getElementById('calcSearchInput');
      const pop = document.getElementById('calcPopularGrid');
      const all = document.getElementById('calcAllGrid');
      const popTitle = document.getElementById('calcPopularTitle');
      const allTitle = document.getElementById('calcAllTitle');
      const count = document.getElementById('calcCountSub');
      if(count) count.textContent = CALCULATORS.length + ' klinik hesaplayıcı';
      
      if(!pop || !all) return;
      
      const q = trLower(searchInput ? searchInput.value : '');
      
      if(q.trim() === ''){
        // Arama boşsa normal görünüm
        if(popTitle) popTitle.style.display = 'block';
        if(allTitle) allTitle.style.display = 'block';
        pop.innerHTML = CALCULATORS.filter(c=>c.popular).map(c=>calcCardHTML(c)).join('');
        all.innerHTML = CALCULATORS.map(c=>calcCardHTML(c)).join('');
      } else {
        // Arama varsa filtreleme yap
        const filtered = CALCULATORS.filter(c => {
          return trLower(c.name).includes(q) || trLower(c.sub || '').includes(q);
        });
        
        if(popTitle) popTitle.style.display = 'none';
        if(allTitle) allTitle.style.display = filtered.length > 0 ? 'block' : 'none';
        if(allTitle && filtered.length > 0) allTitle.textContent = `🔍 Sonuçlar · ${filtered.length}`;
        
        pop.innerHTML = '';
        
        if(filtered.length === 0){
          all.innerHTML = emptyStateHTML('🔍','Sonuç bulunamadı','Farklı bir arama terimi deneyin.');
        } else {
          all.innerHTML = filtered.map(c=>calcCardHTML(c)).join('');
        }
      }
    }

    function openCalcDetail(id){
      if(id==='holliday-segar'){
        const holliday = CALCULATORS.find(x=>x.id===id);
        hsAdjustPct = 0;
        addRecent('calc', id, 'Holliday–Segar İdame Sıvısı');
        openDetailModal(holliday ? holliday.name : 'Holliday–Segar İdame Sıvısı', calcHollidayForm(), {type:'calc', id:id, name:'Holliday–Segar İdame Sıvısı'});
        return;
      }
      const c = CALCULATORS.find(x=>x.id===id);
      if(!c) return;
      addRecent('calc', c.id, c.name);
      openDetailModal(c.name, calcDetailBodyHTML(c), {type:'calc', id:c.id, name:c.name});
      setTimeout(function(){ if(PediAsistPatient.applyToCalculator()) showToast('Aktif Hasta Profilinden dolduruldu'); },0);
    }


/* Calculator detail forms and calculation interactions. */

    function calcDetailBodyHTML(c){
      if(c.id === 'dka-dextrose-mix'){ return calcDkaDextroseMixForm(); }
      if(c.id === 'bsa'){ return calcBsaForm(); }
      if(c.id === 'insulin-scale'){ return calcInsulinScaleForm(); }
      if(['adrenalin-infusion','noradrenalin-infusion','dopamine-infusion','dobutamine-infusion','milrinone-infusion'].includes(c.id)){
        return `<div class="warning-banner" style="margin:14px 18px 0;"><span>⚠️</span><p>Bu araç klinik doz önermez. Hedef hız ve hazırlama bilgileri yalnızca kurum protokolünüze göre girilmelidir.</p></div>${calcFormHTML(c.id)}`;
      }
      if(!WORKING_CALCS.includes(c.id)){
        return `<div class="info-box c-orange" style="margin:14px 18px 0;"><b>Genişletilebilir Modül</b>Bu hesaplama modülünün ekranı ve girdi alanları hazırdır; formül kurum protokolü ile doğrulanarak eklenmelidir.</div>
        <div class="dfield"><div class="dlabel">Açıklama</div><div class="dvalue">${escapeHtml(c.sub)}</div></div>`;
      }
      return calcFormHTML(c.id);
    }

    function calcHollidayForm(){
      return `
        <div class="calc-input-card" style="margin-top:14px;">
          <label>Hastanın Kilosu (kg)</label>
          <input class="calc-input" type="number" id="hsWeight" value="16" min="0" step="0.1">
        </div>
        <div class="calc-input-card" style="margin-top:10px;">
          <label>Klinik Ayarlama (opsiyonel)</label>
          <div class="chiprow" style="padding:0; margin:0;">
            <div class="chip active" data-action-click="setHsAdjust(0, this)">Standart</div>
            <div class="chip" data-action-click="setHsAdjust(-25, this)">Kısıtlı (−%25)</div>
            <div class="chip" data-action-click="setHsAdjust(25, this)">Artırılmış (+%25)</div>
          </div>
        </div>
        <div class="section" style="padding-top:10px;"><button class="btn-primary" data-action-click="runHollidayCalc()">🧮 Hesapla</button></div>
        <div id="calcResultWrap-holliday-segar"></div>`;
    }

    function runHollidayCalc(){
      const weightInput = document.getElementById('hsWeight');
      const weight = Number(weightInput ? weightInput.value : 0);
      if(!positiveNum(weight)){ calcErr('holliday-segar', 'Lütfen sıfırdan büyük, geçerli bir kilo girin.'); return; }
      const first10 = Math.min(weight,10)*100;
      const second10 = Math.max(0, Math.min(weight-10,10))*50;
      const remaining = Math.max(0, weight-20)*20;
      const baseDaily = first10 + second10 + remaining;
      const daily = baseDaily * (1 + hsAdjustPct/100);
      const hourly = daily / 24;
      calcRes('holliday-segar', Math.round(daily)+' mL/gün', 'saatlik hız: '+Math.round(hourly)+' mL/saat', 'Günlük İdame = ilk 10 kg × 100 + ikinci 10 kg × 50 + kalan kg × 20', false, `İlk 10 kg: ${Math.round(first10)} mL<br>İkinci 10 kg: ${Math.round(second10)} mL<br>Kalan kilo: ${Math.round(remaining)} mL${hsAdjustPct ? '<br>Ayarlama: '+hsAdjustPct+'%' : ''}`);
    }

    function calcDkaDextroseMixForm(){
      return `
        <div class="warning-banner" style="margin:0 0 14px; background:var(--orange-tint); border-left:4px solid var(--orange);"><span>⚠️</span><p><b>ISPAD 2022 Protokolü:</b> DKA tedavisinde dekstroz karışımı, hiperglisemi riski ve serebral ödemi engellemek amacıyla dikkatli şekilde uygulanmalıdır. Serum glukoz, sodyum ve kan gazı düzeylerinin sıklıkla kontrol edilmesi gerekir.</p></div>
        <div class="weight-box" style="margin-top:10px;">
          <label>💧 Toplam Mayi Hacmi (mL)</label>
          <input type="number" id="ddm-vol" value="3500" style="width:100%; box-sizing:border-box; text-align:left; font-size:16px; font-weight:700; border:1.5px solid var(--border-strong); border-radius:12px; padding:10px 12px; color:var(--text-900); background:var(--surface); font-family:var(--font);">
        </div>
        <div class="weight-box" style="margin-top:10px;">
          <label>🍬 Hedef Final Dekstroz (%)</label>
          <input type="number" id="ddm-dex" value="7.5" step="0.1" style="width:100%; box-sizing:border-box; text-align:left; font-size:16px; font-weight:700; border:1.5px solid var(--border-strong); border-radius:12px; padding:10px 12px; color:var(--text-900); background:var(--surface); font-family:var(--font);">
        </div>
        <div class="info-box c-orange" style="margin:12px 18px 0;"><b>Mantık</b>Toplam mayinin yarısı SF (%0,9 NaCl), diğer yarısı hedef toplam dekstrozu sağlayacak dekstroz karışımı kabul edilir. Sonuçta Na ≈ 77 mEq/L olur; bu değer %0,45 NaCl sodyum konsantrasyonuna eşdeğerdir.</div>
        <div class="info-box c-blue" style="margin:12px 18px 0;"><b>Önemli Not</b>ISPAD 2022 doğrultusunda, dekstroz karışımının uygulanması laboratuvar değerlerinin sürekli izlenmesi gerektirir. Özellikle serum sodyum ve glukoz seviyeleri düşünülerek kombinasyon hazırlanmalıdır.</div>
        <div class="section" style="padding-top:10px;"><button class="btn-primary" data-action-click="runDkaDextroseMix()">🧪 Hesapla</button></div>
        <div id="ddm-result"></div>
      `;
    }

    function dkaOptionScore(op){
      if(op.d1 && op.d2){
        if((op.d1.percent===10&&op.d2.percent===20)||(op.d1.percent===20&&op.d2.percent===10)) return 1;
        if((op.d1.percent===5&&op.d2.percent===10)||(op.d1.percent===10&&op.d2.percent===5)) return 2;
        if((op.d1.percent===20&&op.d2.percent===30)||(op.d1.percent===30&&op.d2.percent===20)) return 3;
      }
      return 10;
    }

    function runDkaDextroseMix(){
      const wrap = document.getElementById('ddm-result');
      if(!wrap) return;
      const vol = parseFloat(document.getElementById('ddm-vol').value);
      const targetDex = parseFloat(document.getElementById('ddm-dex').value);
      if(!vol || !targetDex || vol<=0 || targetDex<=0){
        wrap.innerHTML = `<div class="warning-banner critical"><span>⚠️</span><p>Lütfen geçerli (sıfırdan büyük) mayi hacmi ve hedef dekstroz değeri girin.</p></div>`;
        return;
      }
      const sfVol = vol/2;
      const dexPoolVol = vol/2;
      const targetTotalDexGram = vol*targetDex/100;
      const requiredDexPoolPercent = targetTotalDexGram/dexPoolVol*100;
      const totalNa = sfVol/1000*154;
      const finalNa = totalNa/(vol/1000);

      const dexSols = [{name:'%5 Dekstroz', percent:5},{name:'%10 Dekstroz', percent:10},{name:'%20 Dekstroz', percent:20},{name:'%30 Dekstroz', percent:30}];
      let options = [];
      for(let i=0;i<dexSols.length-1;i++){
        for(let j=i+1;j<dexSols.length;j++){
          const d1=dexSols[i], d2=dexSols[j];
          const c1=d1.percent, c2=d2.percent;
          if(requiredDexPoolPercent < Math.min(c1,c2) || requiredDexPoolPercent > Math.max(c1,c2)) continue;
          const v1 = dexPoolVol*(c2-requiredDexPoolPercent)/(c2-c1);
          const v2 = dexPoolVol - v1;
          if(v1<0.1 || v2<0.1) continue;
          const gram1=v1*c1/100, gram2=v2*c2/100;
          const totalGram=gram1+gram2;
          const finalDex=totalGram/vol*100;
          options.push({d1,d2,v1,v2,gram1,gram2,totalGram,finalDex});
        }
      }
      for(const d of dexSols){
        if(Math.abs(d.percent-requiredDexPoolPercent)<0.01){
          const totalGram = dexPoolVol*d.percent/100;
          const finalDex = totalGram/vol*100;
          options.push({d1:d,d2:null,v1:dexPoolVol,v2:0,gram1:totalGram,gram2:0,totalGram,finalDex});
        }
      }
      if(options.length===0){
        wrap.innerHTML = `<div class="warning-banner critical"><span>⚠️</span><p>Bu hedef için dekstroz karışımının %${requiredDexPoolPercent.toFixed(1)} olması gerekiyor. Mevcut %5, %10, %20 ve %30 dekstrozlarla uygun kombinasyon bulunamadı.</p></div>`;
        return;
      }
      options.sort((a,b)=>dkaOptionScore(a)-dkaOptionScore(b));

      let html = `
        <div class="dose-card" style="margin:14px 0 0;">
          <div class="dc-label">🎯 Dekstroz Havuzunda Gereken Konsantrasyon</div>
          <div class="dc-value">%${requiredDexPoolPercent.toFixed(1)}</div>
          <div class="dc-sub">Final Na ≈ ${finalNa.toFixed(1)} mEq/L (%0,45 NaCl eşdeğeri)</div>
          <div class="dc-row">
            <div class="dc-item"><small>SF Hacmi</small><strong>${sfVol.toFixed(0)} mL</strong></div>
            <div class="dc-item"><small>Dekstroz Havuzu</small><strong>${dexPoolVol.toFixed(0)} mL</strong></div>
            <div class="dc-item"><small>Toplam Dekstroz</small><strong>${targetTotalDexGram.toFixed(1)} g</strong></div>
          </div>
        </div>`;
      options.forEach((op, idx)=>{
        html += `
          <div class="expandable ${idx===0?'open':''}" style="margin:12px 18px 0;">
            <div class="exp-head" data-action-click="toggleExpand(this.parentElement)">
              <div class="ebadge sm" style="background:${idx===0?'var(--green-tint)':'var(--babyblue-tint)'};">${idx===0?'⭐':'🔁'}</div>
              <span class="exp-title">${idx===0?'En Pratik Seçenek':'Alternatif Seçenek'}</span>
              <span class="chev">›</span>
            </div>
            <div class="exp-body">
              <div class="dfield" style="margin:0 0 8px;"><div class="dlabel">🧂 SF (%0,9 NaCl)</div><div class="dvalue strong">${sfVol.toFixed(1)} mL</div></div>
              <div class="dfield" style="margin:0 0 8px;"><div class="dlabel">🍬 ${op.d1.name}</div><div class="dvalue strong">${op.v1.toFixed(1)} mL</div></div>
              ${op.d2 ? `<div class="dfield" style="margin:0 0 8px;"><div class="dlabel">🍬 ${op.d2.name}</div><div class="dvalue strong">${op.v2.toFixed(1)} mL</div></div>` : ''}
              <div class="info-box c-green" style="margin:10px 0 0;"><b>✅ Kontrol</b>Toplam dekstroz: ${op.totalGram.toFixed(1)} g · Final dekstroz: %${op.finalDex.toFixed(2)}<br>Toplam sodyum: ${totalNa.toFixed(1)} mEq · Final Na: ${finalNa.toFixed(1)} mEq/L</div>
              <div class="info-box c-blue" style="margin:8px 0 0;"><b>ℹ️ Not</b>%0,45 NaCl eşdeğeri ifadesi yalnızca sodyum konsantrasyonu içindir; dekstroz ayrı hesaplanır.</div>
            </div>
          </div>`;
      });
      wrap.innerHTML = html;
    }

    function setBsaMode(mode, el){
      bsaMode = mode;
      el.parentElement.querySelectorAll('button').forEach(b=>b.classList.remove('active'));
      el.classList.add('active');
      const result = document.getElementById('bsa-result');
      if(result) result.innerHTML = '';
    }

    function calcBsaForm(){
      bsaMode = 'general';
      return `
        <div class="segctl" style="margin:14px 18px 0;">
          <button class="active" data-action-click="setBsaMode('general', this)">Genel Pediatrik</button>
          <button data-action-click="setBsaMode('newborn', this)">Yenidoğan</button>
        </div>
        <div class="weight-box" style="margin-top:10px;">
          <label>⚖️ Kilo (kg)</label>
          <input type="number" id="bsa-weight" step="any" style="width:100%; box-sizing:border-box; text-align:left; font-size:16px; font-weight:700; border:1.5px solid var(--border-strong); border-radius:12px; padding:10px 12px; color:var(--text-900); background:var(--surface); font-family:var(--font);">
        </div>
        <div class="section" style="padding-top:10px;"><button class="btn-primary" data-action-click="runBsaCalc()">📏 Hesapla</button></div>
        <div id="bsa-result"></div>
      `;
    }

    function runBsaCalc(){
      const wrap = document.getElementById('bsa-result');
      if(!wrap) return;
      const w = Number(document.getElementById('bsa-weight').value);
      if(!positiveNum(w)){ wrap.innerHTML = `<div class="warning-banner critical"><span>⚠️</span><p>Lütfen geçerli (sıfırdan büyük) bir kilo değeri girin.</p></div>`; return; }
      let raw, formula, steps;
      if(bsaMode==='newborn'){
        raw = 0.05*w + 0.05;
        formula = 'Yenidoğan VYA (m²) = (0,05 × Kilo(kg)) + 0,05';
        steps = `(0,05 × ${w}) + 0,05 = ${raw.toFixed(3)} m²`;
      } else {
        raw = (4*w+7)/(90+w);
        formula = 'VYA (m²) = [4 × Kilo(kg) + 7] / [90 + Kilo(kg)]';
        steps = `[4 × ${w} + 7] / [90 + ${w}] = ${raw.toFixed(3)} m²`;
      }
      const capped = raw > 1.73;
      const finalVal = capped ? 1.73 : raw;
      wrap.innerHTML = `
        <div class="dose-card" style="margin:14px 0 0;">
          <div class="dc-label">Sonuç${bsaMode==='newborn' ? ' · Yenidoğan' : ''}</div>
          <div class="dc-value">${finalVal.toFixed(2)} m²</div>
          <div class="dc-sub">${capped ? 'Hesaplanan değer ('+raw.toFixed(2)+' m²) 1,73 m² üst sınırını aştığı için 1,73 m² olarak sınırlandırıldı' : 'Maksimum referans: 1,73 m²'}</div>
        </div>
        <div class="info-box c-blue" style="margin:12px 18px 0;">
          <b>ℹ️ Yöntem Seçimi:</b>
          ${bsaMode==='newborn' ? 'Yenidoğan Modu kullanılıyor: Basit ve hızlı hesaplama, özellikle ilk haftalar için uygun.' : 'Mosteller Formülü (standart pediatrik hesaplama): Tüm yaş gruplarında güvenilir, en yaygın kullanılan yöntem.'}
        </div>
        <div class="info-box c-orange" style="margin:12px 18px 0;">
          <b>⚠️ 1,73 m² Üst Sınırı Hakkında:</b>
          1,73 m² standart erişkin referans VYA değeridir. Pediatrik dozlama hesaplarında güvenlik amacıyla bu değer üst sınır olarak uygulanır. Çok büyük çocuklarda ve erişkinlerde kullanılan bu "cap" tedavi dozlarını sınırlandırarak doza bağlı toksisiteyi önler. Hematoloji ve kemoterapi uygulamalarında bu sınır özellikle önemlidir.
        </div>
        <div class="expandable open" style="margin:12px 0 0;">
          <div class="exp-head" data-action-click="toggleExpand(this.parentElement)"><div class="ebadge sm" style="background:var(--navy-tint);">📖</div><span class="exp-title">Formül & Adımlar</span><span class="chev">›</span></div>
          <div class="exp-body">
            <b>Kullanılan Formül:</b><br>${formula}<br><br>
            <b>Hesaplama Adımları:</b><br>${steps}<br><br>
            <b>Klinik Kullanım Notları:</b><br>
            • Kemoterapötik ajanların dozlanması için VYA temel parametredir<br>
            • Böbrek fonksiyon bozukluğunda doza VYA temelinde ayarlama yapılabilir<br>
            • Bazı ilaçlarda (örn: metotreksat) başka formüller veya kişisel parametreler kullanılabilir<br>
            • Kritik bakım hastaları: Her 7-10 günde bir yeniden değerlendirme önerilir
          </div>
        </div>
      `;
    }

    function setInsulinRegime(regime, el){
      insulinRegime = regime;
      el.parentElement.querySelectorAll('button').forEach(b=>b.classList.remove('active'));
      el.classList.add('active');
      const basalGroup = document.getElementById('ins-basal-group');
      const lantusGroup = document.getElementById('ins-lantus-time-group');
      const show = regime === 'humalog_lantus';
      if(basalGroup) basalGroup.style.display = show ? '' : 'none';
      if(lantusGroup) lantusGroup.style.display = show ? '' : 'none';
      const result = document.getElementById('ins-result');
      if(result) result.innerHTML = '';
    }

    function setInsulinBasalPct(v, el){
      insulinBasalPct = v;
      el.parentElement.querySelectorAll('.chip').forEach(c=>c.classList.remove('active'));
      el.classList.add('active');
    }

    function calcInsulinScaleForm(){
      insulinRegime = 'humalog_lantus';
      insulinBasalPct = 0.40;
      const numInputStyle = "width:100%; box-sizing:border-box; text-align:left; font-size:16px; font-weight:700; border:1.5px solid var(--border-strong); border-radius:12px; padding:10px 12px; color:var(--text-900); background:var(--surface); font-family:var(--font);";
      return `
        <div class="warning-banner critical" style="margin:0 0 14px; background:var(--red-tint); border-left:4px solid var(--red);"><span>⚠️</span><p><b>ÖNEMLİ</b> - Bu hesaplayıcı EĞİTİM VE PROTOTIP AMAÇLIDIR. Gerçek klinik kullanımda kurum protokolü, endokrinolog danışması ve hematoloji/patoloji laboratuvar değerleri mutlaka kontrol edilmelidir. Hastanın yaşı, boyu, kilo, önceki insülin tedavisi ve başka komorbiditeler göz önüne alınmalıdır.</p></div>
        <div class="segctl" style="margin:14px 18px 0;">
          <button class="active" data-action-click="setInsulinRegime('humalog_lantus', this)">Humalog + Lantus</button>
          <button data-action-click="setInsulinRegime('kristalize', this)">Kristalize / Regüle</button>
        </div>
        <div class="weight-box" style="margin-top:10px;">
          <label>🏷️ Hasta / Oda Etiketi (opsiyonel)</label>
          <input type="text" id="ins-label" placeholder="Örn: Oda 302" style="${numInputStyle}">
        </div>
        <div class="weight-box" style="margin-top:10px;">
          <label>⚖️ Vücut Ağırlığı (kg)</label>
          <input type="number" id="ins-wt" value="30" step="0.1" style="${numInputStyle}">
        </div>
        <div class="weight-box" style="margin-top:10px;">
          <label>🧪 Toplam Günlük Doz (Ü/kg/gün)</label>
          <input type="number" id="ins-upkg" value="0.8" step="0.05" style="${numInputStyle}">
        </div>
        <div class="weight-box" style="margin-top:10px;">
          <label>🎯 Hedef Alt Sınır (mg/dL)</label>
          <input type="number" id="ins-targetlow" value="81" style="${numInputStyle}">
        </div>
        <div class="weight-box" style="margin-top:10px;">
          <label>📈 Üst KŞ Sınırı (mg/dL)</label>
          <input type="number" id="ins-maxbg" value="300" style="${numInputStyle}">
        </div>
        <div class="weight-box" style="margin-top:10px;" id="ins-basal-group">
          <label>🔵 Bazal Doz Oranı</label>
          <div class="chiprow" style="padding:0; margin:0;">
            <div class="chip active" data-action-click="setInsulinBasalPct(0.40,this)">%40 Bazal</div>
            <div class="chip" data-action-click="setInsulinBasalPct(0.50,this)">%50 Bazal</div>
            <div class="chip" data-action-click="setInsulinBasalPct(0.35,this)">%35 Bazal</div>
          </div>
        </div>
        <div class="weight-box" style="margin-top:10px;" id="ins-lantus-time-group">
          <label>🕐 Lantus Saati</label>
          <input type="text" id="ins-lantustime" value="22:00" style="${numInputStyle}">
        </div>
        <div class="section" style="padding-top:10px;"><button class="btn-primary" data-action-click="runInsulinScale()">🧮 Skalayı Hesapla</button></div>
        <div id="ins-result"></div>
      `;
    }

    function runInsulinScale(){
      const wrap = document.getElementById('ins-result');
      if(!wrap) return;
      const label = (document.getElementById('ins-label').value || '').trim();
      const wt = parseFloat(document.getElementById('ins-wt').value);
      const uPkg = parseFloat(document.getElementById('ins-upkg').value);
      const targetLow = parseInt(document.getElementById('ins-targetlow').value);
      const maxBg = parseInt(document.getElementById('ins-maxbg').value);
      const lantusTime = (document.getElementById('ins-lantustime') ? document.getElementById('ins-lantustime').value.trim() : '22:00') || '22:00';
      const idfRule = insulinRegime === 'humalog_lantus' ? 1800 : 1500;

      if(!positiveNum(wt) || !positiveNum(uPkg) || !positiveNum(targetLow) || !positiveNum(maxBg)){
        wrap.innerHTML = `<div class="warning-banner critical"><span>⚠️</span><p>Lütfen ağırlık, doz, hedef alt sınır ve üst KŞ sınırı alanlarını geçerli değerlerle doldurun.</p></div>`;
        return;
      }
      if(maxBg <= targetLow){
        wrap.innerHTML = `<div class="warning-banner critical"><span>⚠️</span><p>Üst KŞ sınırı, hedef alt sınırdan büyük olmalıdır.</p></div>`;
        return;
      }

      const TDD = Math.round(wt*uPkg);
      if(TDD <= 0){
        wrap.innerHTML = `<div class="warning-banner critical"><span>⚠️</span><p>Hesaplanan toplam günlük doz geçersiz; ağırlık ve Ü/kg/gün değerlerini kontrol edin.</p></div>`;
        return;
      }
      const IDF = Math.max(5, Math.round(idfRule/TDD));
      const targetHigh = targetLow + IDF - 1;

      let lantusDose=0, baseMealDose=0;
      if(insulinRegime === 'humalog_lantus'){
        lantusDose = Math.round(TDD*insulinBasalPct);
        baseMealDose = Math.round((TDD-lantusDose)/3);
      } else {
        baseMealDose = Math.round(TDD/4);
      }

      const rows = [{label:`${targetLow} - ${targetHigh}`, addUnits:0}];
      let bandLow = targetHigh+1, k=1;
      while(bandLow <= maxBg){
        const bandHigh = Math.min(bandLow+IDF-1, maxBg);
        rows.push({label:`${bandLow} - ${bandHigh}`, addUnits:k});
        bandLow = bandHigh+1; k++;
      }
      rows.push({label:`> ${maxBg}`, addUnits:k});

      const kpiHtml = `
        <div class="dose-card" style="margin:14px 0 0;">
          <div class="dc-label">${label ? escapeHtml(label)+' · ' : ''}Toplam Günlük Doz (TGD)</div>
          <div class="dc-value">${TDD} IU</div>
          <div class="dc-sub">${wt} kg × ${uPkg} IU/kg · ${insulinRegime==='humalog_lantus'?'Humalog + Lantus':'Kristalize / Regüle'}</div>
          <div class="dc-row">
            <div class="dc-item"><small>IDF (${idfRule} Kuralı)</small><strong>${IDF} mg/dL</strong></div>
            ${insulinRegime==='humalog_lantus'
              ? `<div class="dc-item"><small>Lantus (${lantusTime})</small><strong>${lantusDose} IU</strong></div>`
              : `<div class="dc-item"><small>Baz Doz (6 sa)</small><strong>${baseMealDose} IU</strong></div>`}
          </div>
        </div>`;
      const hypoHtml = `<div class="warning-banner critical" style="margin-top:12px;"><span>⚠️</span><p><b>Hipoglisemi Protokolü (KŞ &lt; ${targetLow} mg/dL):</b> İnsülin yapma! 15 g hızlı etkili karbonhidrat ver (ör. 100–150 mL meyve suyu). 15 dakika sonra KŞ ölçümünü tekrarla.</p></div>`;

      let tableHtml = `<div class="table-scroll"><table class="scale-table"><thead>`;
      let txt = `PEDİATRİK İNSÜLİN SKALASI${label ? ' — '+label : ''}\n`;
      txt += `Rejim: ${insulinRegime==='humalog_lantus' ? 'Humalog + Lantus' : 'Kristalize (Regüle)'}\n`;
      txt += `Ağırlık: ${wt} kg | TGD: ${TDD} IU | IDF: ${IDF} mg/dL\n`;

      if(insulinRegime === 'humalog_lantus'){
        tableHtml += `<tr><th>KŞ (mg/dL)</th><th>06:00<br><span style="font-weight:400; font-size:9px; opacity:.85;">Humalog</span></th><th>12:00<br><span style="font-weight:400; font-size:9px; opacity:.85;">Humalog</span></th><th>18:00<br><span style="font-weight:400; font-size:9px; opacity:.85;">Humalog</span></th><th>${escapeHtml(lantusTime)}<br><span style="font-weight:400; font-size:9px; opacity:.85;">Lantus</span></th></tr></thead><tbody>`;
        tableHtml += `<tr class="hypo-row"><td>&lt; ${targetLow}</td><td colspan="3">Meyve Suyu İç</td><td>–</td></tr>`;
        rows.forEach(r=>{ const d=baseMealDose+r.addUnits; tableHtml += `<tr><td>${r.label}</td><td>${d} IU</td><td>${d} IU</td><td>${d} IU</td><td>${lantusDose} IU</td></tr>`; });
        tableHtml += `</tbody></table></div>`;
        txt += `Lantus (${lantusTime}): ${lantusDose} IU | Humalog Baz Doz: ${baseMealDose} IU\n\n`;
        txt += `KŞ (mg/dL)\t06:00\t12:00\t18:00\t${lantusTime}\n`;
        txt += `<${targetLow}\tMeyve Suyu\tMeyve Suyu\tMeyve Suyu\t-\n`;
        rows.forEach(r=>{ const d=baseMealDose+r.addUnits; txt += `${r.label}\t${d} IU\t${d} IU\t${d} IU\t${lantusDose} IU\n`; });
      } else {
        tableHtml += `<tr><th>KŞ (mg/dL)</th><th>06:00</th><th>12:00</th><th>18:00</th><th>24:00</th></tr></thead><tbody>`;
        tableHtml += `<tr class="hypo-row"><td>&lt; ${targetLow}</td><td colspan="4">Meyve Suyu İç, 15 dk sonra ölç</td></tr>`;
        rows.forEach(r=>{ const d=baseMealDose+r.addUnits; tableHtml += `<tr><td>${r.label}</td><td>${d} IU</td><td>${d} IU</td><td>${d} IU</td><td>${d} IU</td></tr>`; });
        tableHtml += `</tbody></table></div>`;
        txt += `Regüle Baz Doz (6 saatte bir): ${baseMealDose} IU\n\n`;
        txt += `KŞ (mg/dL)\t06:00\t12:00\t18:00\t24:00\n`;
        txt += `<${targetLow}\tMeyve Suyu\tMeyve Suyu\tMeyve Suyu\tMeyve Suyu\n`;
        rows.forEach(r=>{ const d=baseMealDose+r.addUnits; txt += `${r.label}\t${d} IU\t${d} IU\t${d} IU\t${d} IU\n`; });
      }

      window.__insulinScaleText = txt;
      wrap.innerHTML = kpiHtml + hypoHtml + tableHtml + `
        <div class="section" style="padding-top:12px;"><button class="btn-ghost" style="width:100%;" data-action-click="copyInsulinScaleText()">📋 Skala Metnini Kopyala</button></div>
        <div class="safety-note"><span>🛡️</span><p>Bu skala tasarım/eğitim amaçlıdır; uygulamadan önce hasta bazlı klinik değerlendirme ve kurum protokolüyle doğrulanmalıdır.</p></div>`;
    }

    function copyInsulinScaleText(){
      const text = window.__insulinScaleText || '';
      const done = ()=> showToast('Skala metni kopyalandı');
      if(navigator.clipboard && navigator.clipboard.writeText){ navigator.clipboard.writeText(text).then(done).catch(done); } else { done(); }
    }

    function calcFormHTML(id){
      const defs = CALC_FIELD_DEFS[id] || [];
      const rows = defs.map(f=>`
        <div class="calc-input-card" style="margin-top:10px;">
          <label>${f.label}</label>
          <input class="calc-input" type="number" id="${f.id}" step="any" value="${f.d!=null?f.d:''}">
        </div>`).join('');
      return `${rows}
        <div class="section" style="padding-top:10px;"><button class="btn-primary" data-action-click="runCalc('${id}')">🧮 Hesapla</button></div>
        <div id="calcResultWrap-${id}"></div>`;
    }

    function positiveNum(v){ return v!==''&&v!=null&&!isNaN(v)&&Number(v)>0; }

    function calcErr(id, msg){ const wrap = document.getElementById('calcResultWrap-'+id); if(wrap) wrap.innerHTML = `<div class="warning-banner critical"><span>⚠️</span><p>${escapeHtml(msg)}</p></div>`; }

    function calcRes(id, value, unit, formula, risky, steps){
      const wrap = document.getElementById('calcResultWrap-'+id);
      if(!wrap) return;
      wrap.innerHTML = `
        <div class="dose-card" style="margin:14px 0 0;">
          <div class="dc-label">Sonuç</div>
          <div class="dc-value">${value}</div>
          <div class="dc-sub">${escapeHtml(unit)}</div>
        </div>
        ${risky ? `<div class="warning-banner critical"><span>⚠️</span><p>Sonuç beklenen güvenli aralığın dışında; klinik olarak yeniden değerlendirin.</p></div>` : ''}
        <div class="expandable open" style="margin:12px 0 0;">
          <div class="exp-head" data-action-click="toggleExpand(this.parentElement)"><div class="ebadge sm" style="background:var(--navy-tint);">📖</div><span class="exp-title">Formül ve Adımlar</span><span class="chev">›</span></div>
          <div class="exp-body">${escapeHtml(formula)}<br><br>${steps||''}</div>
        </div><div class="section"><button class="btn-ghost" style="width:100%;" data-action-click="sharePediAsistContent('PediAsist – Hesaplama Sonucu','${escAttr(value+' ('+unit+')')}')">📤 Paylaş</button><p style="font-size:11px;color:var(--text-500);margin:8px 0 0;">Hasta bağlamı, notlar, alerji ve kronik hastalıklar paylaşılmaz.</p></div>`;
    }

    function runCalc(id){
      const g = i=>{ const el=document.getElementById(i); return el?el.value:''; };
      if(id==='weight-dose'){
        const w=g('wd-weight'), dose=g('wd-dose'), max=g('wd-max');
        if(!positiveNum(w) || !positiveNum(dose)){ calcErr(id,'Lütfen geçerli (sıfırdan büyük) kilo ve doz değerleri girin.'); return; }
        const engineResult = PediAsistCalculatorEngine.calculate(id, {weight:w, dose:dose, max:max});
        let total=engineResult.total; let risky=engineResult.capped; let note=''; if(engineResult.capped){ note=' (maks. sınırlandı)'; }
        calcRes(id, total.toFixed(2)+' mg'+note, 'toplam doz', 'Toplam Doz = Kilo (kg) × Doz (mg/kg)', risky, `${w} kg × ${dose} mg/kg = ${(Number(w)*Number(dose)).toFixed(2)} mg`);
      } else if(id==='infusion-rate'){
        const amount=g('ir-amount'), volume=g('ir-volume'), target=g('ir-target');
        if(!positiveNum(amount)||!positiveNum(volume)||!positiveNum(target)){ calcErr(id,'Lütfen tüm alanları sıfırdan büyük değerlerle doldurun.'); return; }
        const engineResult = PediAsistCalculatorEngine.calculate(id, { amount: amount, volume: volume, target: target });
        const concentration = engineResult.concentration;
        const rate = engineResult.rate;
        calcRes(id, rate.toFixed(2)+' mL/saat', 'infüzyon hızı', 'Hız (mL/saat) = Hedef Doz ÷ (Toplam Miktar ÷ Toplam Hacim)', false, `Konsantrasyon: ${amount} ÷ ${volume} = ${concentration.toFixed(3)} birim/mL<br>Hız: ${target} ÷ ${concentration.toFixed(3)} = ${rate.toFixed(2)} mL/saat`);
      } else if(id==='corrected-sodium'){
        const na=Number(g('cn-na')), glu=Number(g('cn-glu'));
        if(!positiveNum(na)||!positiveNum(glu)){ calcErr(id,'Lütfen geçerli sodyum ve glukoz değerleri girin.'); return; }
        if(glu<=100){ calcErr(id,"Kan şekeri normal aralıkta ise düzeltme genellikle gerekmez (glukoz>100 mg/dL bekleniyor)."); return; }
        const engineResult = PediAsistCalculatorEngine.calculate(id, { sodium: na, glucose: glu });
        const corrected = engineResult.value;
        const risky = engineResult.risky;
        calcRes(id, corrected.toFixed(1)+' mEq/L', 'düzeltilmiş sodyum', 'Düzeltilmiş Na = Ölçülen Na + 1.6 × [(Glukoz-100)/100]', risky, `${na} + 1.6 × [(${glu}-100)/100] = ${corrected.toFixed(2)} mEq/L`);
      } else if(id==='anion-gap'){
        const na=Number(g('ag-na')), cl=Number(g('ag-cl')), hco3=Number(g('ag-hco3'));
        if(!positiveNum(na)||!positiveNum(cl)||!positiveNum(hco3)){ calcErr(id,'Lütfen tüm elektrolit değerlerini geçerli girin.'); return; }
        const engineResult = PediAsistCalculatorEngine.calculate(id, { sodium: na, chloride: cl, bicarbonate: hco3 });
        const gap = engineResult.value; const risky = engineResult.risky;
        calcRes(id, gap.toFixed(1)+' mEq/L', 'Normal: 8-16', 'Anyon Gap = Na - (Cl + HCO3)', risky, `${na} - (${cl} + ${hco3}) = ${gap.toFixed(1)} mEq/L`);
      } else if(id==='schwartz-gfr'){
        const h=Number(g('sg-height')), cr=Number(g('sg-cr')); const k=Number(g('sg-k'))||0.413;
        if(!positiveNum(h)||!positiveNum(cr)){ calcErr(id,'Lütfen geçerli boy ve kreatinin değerleri girin.'); return; }
        const engineResult = PediAsistCalculatorEngine.calculate(id, { height: h, creatinine: cr, coefficient: k });
        const gfr = engineResult.value; const risky = engineResult.risky;
        calcRes(id, gfr.toFixed(1)+' mL/dk/1.73m²', 'Schwartz formülü', 'GFR = (k × Boy(cm)) / Serum Kreatinin (mg/dL)', risky, `(${k} × ${h}) / ${cr} = ${gfr.toFixed(1)} mL/dk/1.73m²`);
      } else if(id==='dehydration-deficit'){
        const weight=Number(g('dd-weight')), percent=Number(g('dd-percent'));
        if(!positiveNum(weight) || !positiveNum(percent) || percent>100){ calcErr(id,'Kilo ve tahmini dehidratasyon yüzdesini geçerli değerlerle girin.'); return; }
        const engineResult = PediAsistCalculatorEngine.calculate(id, { weight: weight, percent: percent });
        calcRes(id, engineResult.value.toFixed(0)+' mL', 'tahmini sıvı açığı', 'Sıvı Açığı (mL) = Dehidratasyon (%) × Kilo (kg) × 10', false, `${percent}% × ${weight} kg × 10 = ${engineResult.value.toFixed(0)} mL`);
      } else if(id==='osmolality'){
        const sodium=Number(g('osm-na')), glucose=Number(g('osm-glucose')), bun=Number(g('osm-bun'));
        if(!positiveNum(sodium) || !positiveNum(glucose) || !positiveNum(bun)){ calcErr(id,'Sodyum, glukoz ve BUN değerlerini geçerli girin.'); return; }
        const engineResult = PediAsistCalculatorEngine.calculate(id, { sodium: sodium, glucose: glucose, bun: bun });
        calcRes(id, engineResult.value.toFixed(1)+' mOsm/kg', 'hesaplanmış serum osmolalitesi', 'Hesaplanmış Osmolalite = (2 × Na) + (Glukoz ÷ 18) + (BUN ÷ 2.8)', false, `(2 × ${sodium}) + (${glucose} ÷ 18) + (${bun} ÷ 2.8) = ${engineResult.value.toFixed(1)} mOsm/kg`);
      } else if(['adrenalin-infusion','noradrenalin-infusion','dopamine-infusion','dobutamine-infusion','milrinone-infusion'].includes(id)){
        const weight=Number(g('vi-weight')), dose=Number(g('vi-dose')), amount=Number(g('vi-amount')), volume=Number(g('vi-volume'));
        if(!positiveNum(weight) || !positiveNum(dose) || !positiveNum(amount) || !positiveNum(volume)){ calcErr(id,'Kilo, hedef hız, hazırlanan miktar ve toplam hacmi geçerli değerlerle girin.'); return; }
        const engineResult = PediAsistCalculatorEngine.calculate(id, { weight: weight, dose: dose, amount: amount, volume: volume });
        calcRes(id, engineResult.rate.toFixed(2)+' mL/saat', 'pompa hızı', 'mL/saat = [Hedef hız (mcg/kg/dk) × Kilo (kg) × 60] ÷ Konsantrasyon (mcg/mL)', false, `Konsantrasyon: (${amount} mg × 1000) ÷ ${volume} mL = ${engineResult.concentrationMcgPerMl.toFixed(2)} mcg/mL<br>Hedef ilaç miktarı: ${dose} mcg/kg/dk × ${weight} kg = ${engineResult.deliveredPerMinute.toFixed(2)} mcg/dk<br>Pompa hızı: (${engineResult.deliveredPerMinute.toFixed(2)} × 60) ÷ ${engineResult.concentrationMcgPerMl.toFixed(2)} = ${engineResult.rate.toFixed(2)} mL/saat`);
      } else if(id==='gir'){
        const w=Number(g('gir-weight')), conc=Number(g('gir-conc')), rate=Number(g('gir-rate'));
        if(!positiveNum(w)||!positiveNum(conc)||!positiveNum(rate)){ calcErr(id,'Lütfen tüm alanları sıfırdan büyük değerlerle doldurun.'); return; }
        const engineResult = PediAsistCalculatorEngine.calculate(id, { weight: w, concentration: conc, rate: rate });
        const dexMgMl = engineResult.dexMgMl;
        const totalPerHour = engineResult.totalPerHour;
        const totalPerMinute = engineResult.totalPerMinute;
        const gir = engineResult.value;
        const risky = engineResult.risky;
        const infoBoxColor = risky ? 'c-orange' : 'c-blue';
        const clinicalStatus = risky ? '⚠️ Uyarı: Klinik aralık dışında' : '✅ Klinik aralıkta';
        const detailRes = `
          <div class="dose-card" style="margin:14px 0 0;">
            <div class="dc-label">GİR Sonucu</div>
            <div class="dc-value">${gir.toFixed(2)} mg/kg/dk</div>
            <div class="dc-sub">${clinicalStatus}</div>
          </div>
          <div class="info-box ${infoBoxColor}" style="margin:12px 18px 0;">
            <b>📊 Detaylı Hesaplama Adımları:</b>
            <ol style="margin:8px 0 0; padding-left:20px;">
              <li>Dekstroz mg/mL: ${conc}% × 10 = <b>${dexMgMl} mg/mL</b></li>
              <li>Saatlik toplam: ${rate} mL/sa × ${dexMgMl} mg/mL = <b>${totalPerHour.toFixed(2)} mg/sa</b></li>
              <li>Dakikalık toplam: ${totalPerHour.toFixed(2)} mg/sa ÷ 60 = <b>${totalPerMinute.toFixed(2)} mg/dk</b></li>
              <li>Vücut ağırlığına oranla: ${totalPerMinute.toFixed(2)} mg/dk ÷ ${w} kg = <b>${gir.toFixed(2)} mg/kg/dk</b></li>
            </ol>
          </div>
          <div class="expandable open" style="margin:12px 0 0;">
            <div class="exp-head" data-action-click="toggleExpand(this.parentElement)"><div class="ebadge sm" style="background:var(--navy-tint);">📖</div><span class="exp-title">Klinik Rehberi</span><span class="chev">›</span></div>
            <div class="exp-body">
              <b>GİR Aralıkları:</b><br>
              • <b>Minimum (4 mg/kg/dk):</b> Metabolik ihtiyaçların karşılanması<br>
              • <b>Maksimum (12 mg/kg/dk):</b> Hiperglisemi ve hiponatremi riski artışından kaçınma<br>
              • <b>Normal aralık:</b> 4-8 mg/kg/dk (çoğu hasta için ideal)<br>
              <br><b>Önemli Notlar:</b><br>
              • Yenidoğan ve prematürelerde dikkatli başla (4-5 mg/kg/dk)<br>
              • Serum glukozu 4-6 saat aralıklarla kontrol et<br>
              • Serum sodyumunu kontrol et (hipernatremi veya hiponatremi riski)<br>
              • Şeker > 400 mg/dL ise endokrinolog/kritik bakım ekibine danış<br>
            </div>
          </div>
        `;
        const wrap = document.getElementById(id+'-result');
        if(wrap) wrap.innerHTML = detailRes;
        return;
      }
    }

