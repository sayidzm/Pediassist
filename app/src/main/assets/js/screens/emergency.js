/* Phase 6: emergency screen logic. */

    function renderEmergencyGrid(){
      const grid = document.getElementById('emergencyGrid');
      if(!grid) return;
      const input = document.getElementById('emergencySearchInput');
      const query = normalizeText(input ? input.value : '');
      const topics = query ? EMERGENCY_TOPICS.filter(topic => {
        const searchable = [topic.name, topic.whenICU].concat(topic.quick || [], topic.first || [], topic.redFlags || []).join(' ');
        return normalizeText(searchable).includes(query);
      }) : EMERGENCY_TOPICS;
      grid.innerHTML = topics.length ? topics.map(t=>emergencyTileHTML(t)).join('') : emptyStateHTML('🔍','Sonuç bulunamadı','Farklı bir acil yaklaşım terimi deneyin.');
    }

    function openEmergencyDetail(id){
      if(id==='anaphylaxis'){ addRecent('emergency', id, 'Anafilaksi'); goTo('emergency-steps'); return; }
      const t = EMERGENCY_TOPICS.find(x=>x.id===id);
      if(!t) return;
      addRecent('emergency', t.id, t.name);
      openDetailModal(t.name, emergencyDetailBodyHTML(t), {type:'emergency', id:t.id, name:t.name});
    }

    function emergencyDetailBodyHTML(t){
      return `
        <div class="info-box c-turquoise" style="margin:14px 18px 0;"><b>⚡ 30 Saniyede Yaklaşım</b>${escapeHtml(t.quick.join(' • '))}</div>
        <div class="dfield"><div class="dlabel">İlk 5 Dakikada Yapılacaklar</div><ol class="step-list">${t.first.map(s=>`<li>${escapeHtml(s)}</li>`).join('')}</ol></div>
        <div class="info-box c-red" style="margin:14px 18px 0;"><b>🚩 Kırmızı Bayraklar</b>${escapeHtml(t.redFlags.join(' • '))}</div>
        ${field('Ne Zaman Yoğun Bakım?', t.whenICU)}
        <div class="info-box c-orange" style="margin:14px 18px 0;"><b>⚠️ Sık Yapılan Hata</b>${escapeHtml(t.mistake)}</div>
        ${t.order ? `<div class="dfield"><div class="dlabel">Order Örneği</div><div class="order-box">${fmt(t.order)}</div></div>` : ''}
      `;
    }


/* Emergency timer and step workflow. */

    function calcAnaDose(){
      const wInput = document.getElementById('anaWeight');
      if(!wInput) return;
      const w = parseFloat(wInput.value) || 0;
      const doseMg = Math.min(w*0.01, 0.5);
      const volume = doseMg/1;
      const dv=document.getElementById('anaDoseValue'), vv=document.getElementById('anaVolValue');
      if(dv) dv.textContent = fmtTR(doseMg,2) + ' mg';
      if(vv) vv.textContent = '1:1.000 · ' + fmtTR(volume,2) + ' mL · uyluk anterolateral';
    }
    let curStep = 1, totalSteps = 5, showAllSteps = false;
    function renderSteps(){
      document.querySelectorAll('#screen-emergency-steps .step-card').forEach(card=>{
        const n = parseInt(card.getAttribute('data-step'));
        card.classList.remove('current','done','upcoming');
        if(showAllSteps){
          card.style.display='block';
          if(n<curStep) card.classList.add('done');
          else if(n===curStep) card.classList.add('current');
          else card.classList.add('upcoming');
        } else {
          if(n<curStep){ card.style.display='block'; card.classList.add('done'); }
          else if(n===curStep){ card.style.display='block'; card.classList.add('current'); }
          else { card.style.display='none'; }
        }
      });
      const pctText = document.getElementById('stepProgressText');
      const pctBar = document.getElementById('stepProgressBar');
      if(pctText) pctText.textContent = 'Adım ' + curStep + ' / ' + totalSteps;
      if(pctBar) pctBar.style.width = (curStep/totalSteps*100) + '%';
    }
    function nextStep(){ if(curStep<totalSteps){ curStep++; renderSteps(); } else { showToast('Son adıma ulaşıldı'); } }
    function prevStep(){ if(curStep>1){ curStep--; renderSteps(); } }
    function toggleShowAll(){ showAllSteps = !showAllSteps; renderSteps(); showToast(showAllSteps ? 'Tüm adımlar gösteriliyor' : 'Adım adım moda dönüldü'); }

    let timerSeconds = 0, timerInterval = null;
    function toggleTimer(){
      const btn = document.getElementById('timerBtn');
      const icon = document.getElementById('timerIcon');
      if(timerInterval){
        clearInterval(timerInterval); timerInterval = null;
        btn.classList.remove('active'); icon.textContent = '▶️';
      } else {
        timerInterval = setInterval(()=>{
          timerSeconds++;
          const m = Math.floor(timerSeconds/60).toString().padStart(2,'0');
          const s = (timerSeconds%60).toString().padStart(2,'0');
          const disp = document.getElementById('timerDisplay');
          if(disp) disp.textContent = m+':'+s;
        }, 1000);
        btn.classList.add('active'); icon.textContent = '⏸️';
      }
    }
