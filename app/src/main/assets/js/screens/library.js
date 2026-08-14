/* Phase 6: library screen logic. */

    function renderDiseaseList(){
      const c = document.getElementById('diseaseListContainer'); if(!c) return;
      c.innerHTML = DISEASE_TOPICS.map(t=>`
        <div class="simple-card" id="library-disease-${t.id}">
          <div class="sc-head"><div class="ebadge sm" style="background:var(--${cv(t.color)}-tint);">${ie(t.icon)}</div><div class="sc-title">${escapeHtml(t.name)}</div></div>
          <ul class="step-list">${t.points.map(p=>`<li>${escapeHtml(p)}</li>`).join('')}</ul>
          <div class="info-box c-turquoise" style="margin-top:8px;"><b>💡 İpucu</b>${escapeHtml(t.tip)}</div>
        </div>`).join('');
    }

    function renderNewbornList(){
      const c = document.getElementById('newbornListContainer'); if(!c) return;
      c.innerHTML = NEWBORN_TOPICS.map(t=>`
        <div class="simple-card" id="library-newborn-${t.id}">
          <div class="sc-head"><div class="ebadge sm" style="background:var(--${cv(t.color)}-tint);">${ie(t.icon)}</div><div class="sc-title">${escapeHtml(t.name)}</div></div>
          <ol class="step-list">${t.steps.map(s=>`<li>${escapeHtml(s)}</li>`).join('')}</ol>
          <div class="info-box c-purple" style="margin-top:8px;"><b>💡 İpucu</b>${escapeHtml(t.tip)}</div>
        </div>`).join('');
    }

    function renderScoreList(){
      const c = document.getElementById('scoreListContainer'); if(!c) return;
      c.innerHTML = SCORES.map(s=>`
        <div class="simple-card" id="library-score-${s.id}">
          <div class="sc-title" style="color:var(--${cv(s.color)}-text); margin-bottom:8px;">${escapeHtml(s.name)}</div>
          <table class="score-table"><tbody>${s.rows.map(r=>`<tr><th>${escapeHtml(r[0])}</th><td>${escapeHtml(r[1])}</td></tr>`).join('')}</tbody></table>
          <div class="info-box c-blue" style="margin-top:8px;"><b>📌 Yorum</b>${escapeHtml(s.interp)}</div>
        </div>`).join('');
    }

    function renderOrderList(){
      const c = document.getElementById('orderListContainer'); if(!c) return;
      c.innerHTML = ORDER_TEMPLATES.map((o,i)=>`
        <div class="simple-card" id="library-order-${o.id}">
          <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:8px; gap:8px;">
            <div class="sc-title" style="color:var(--${cv(o.color)}-text);">${escapeHtml(o.name)}</div>
            <div style="display:flex;gap:6px;"><button class="btn-ghost" style="padding:7px 10px; font-size:11.5px;" data-action-click="copyOrderText(${i}, this)">📋 Kopyala</button><button class="btn-ghost" style="padding:7px 10px; font-size:11.5px;" data-action-click="shareOrder(${i})">📤 Paylaş</button></div>
          </div>
          <div class="order-box">${fmt(o.text)}</div>
        </div>`).join('');
    }

    function copyOrderText(idx, btn){
      const text = ORDER_TEMPLATES[idx].text;
      const done = ()=>{ const orig = btn.innerHTML; btn.innerHTML='✅ Kopyalandı'; setTimeout(()=>{btn.innerHTML=orig;}, 1500); };
      if(navigator.clipboard && navigator.clipboard.writeText){ navigator.clipboard.writeText(text).then(done).catch(done); } else { done(); }
    }
    function shareOrder(idx){ var order=ORDER_TEMPLATES[idx]; sharePediAsistContent('PediAsist – Order Taslağı: '+order.name, order.text); }

    function openLibrarySearchItem(type, id){
      const screenByType = {disease:'diseases', newborn:'newborn', score:'scores', order:'orders'};
      const screen = screenByType[type];
      if(!screen) return;
      goTo(screen);
      setTimeout(()=>{
        const target = document.getElementById('library-'+type+'-'+id);
        if(target) target.scrollIntoView({block:'start', behavior:'smooth'});
      }, 0);
    }

