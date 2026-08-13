/* Phase 6: favorites screen logic. */

    function renderFavorites(){
      const c = document.getElementById('favListContainer'); if(!c) return;
      const chips = document.getElementById('favTypeChips');
      if(chips){
        const counts = {};
        favorites.forEach(f=>counts[f.type]=(counts[f.type]||0)+1);
        const defs = [['all','Tümü'],['drug','İlaç'],['calc','Hesaplama'],['emergency','Acil']];
        chips.innerHTML = defs.map(([k,label])=>`<div class="chip ${currentFavFilter===k?'active':''}" data-action-click="setFavFilter('${k}',this)">${label}${k==='all'?' · '+favorites.length:(counts[k]?' · '+counts[k]:' · 0')}</div>`).join('');
      }
      let list = favorites;
      if(currentFavFilter!=='all') list = list.filter(f=>f.type===currentFavFilter);
      if(list.length===0){ c.innerHTML = emptyStateHTML('⭐','Henüz favori eklemedin','İlaç, hesaplama veya acil yaklaşım kartlarındaki yıldıza dokunarak favorilerine ekleyebilirsin.'); return; }
      c.innerHTML = list.map(f=>`
        <div class="drug-card" data-action-click="openFavItem('${f.type}','${f.id}')">
          <div class="ebadge md" style="background:var(--teal-tint);">${typeEmoji(f.type)}</div>
          <div class="drug-info"><div class="drug-name">${escapeHtml(f.name)}</div><div class="drug-indic">${typeLabel(f.type)}</div></div>
          <button class="star-btn on" data-action-click="toggleFavorite('${f.type}','${f.id}','${escAttr(f.name)}',event)">⭐</button>
        </div>`).join('');
    }

    function renderRecent(){
      const c = document.getElementById('recentListContainer'); if(!c) return;
      if(recentItems.length===0){ c.innerHTML = emptyStateHTML('🕐','Henüz görüntüleme yok','İlaç, hesaplama veya acil yaklaşım detaylarını açtıkça burada listelenecek.'); return; }
      c.innerHTML = recentItems.map(r=>`
        <div class="drug-card" data-action-click="openFavItem('${r.type}','${r.id}')">
          <div class="ebadge md" style="background:var(--babyblue-tint);">${typeEmoji(r.type)}</div>
          <div class="drug-info"><div class="drug-name">${escapeHtml(r.name)}</div><div class="drug-indic">${typeLabel(r.type)}</div></div>
        </div>`).join('');
    }

    function renderModalFavBtn(){
      const btn = document.getElementById('dmStar');
      if(!btn) return;
      if(!modalFavInfo){ btn.style.display='none'; return; }
      btn.style.display='flex';
      btn.textContent = isFavorite(modalFavInfo.type, modalFavInfo.id) ? '⭐' : '☆';
    }

