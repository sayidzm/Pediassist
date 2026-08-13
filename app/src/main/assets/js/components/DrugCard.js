/* Reusable drugCardHTML component renderer. */

    function drugCardHTML(d){
      const cat = CAT_BY_ID[d.cat[0]] || {color:'navy', icon:'pill', name:''};
      const fav = isFavorite('drug', d.id);
      return `<div class="drug-card" data-action-click="openDrugDetail('${d.id}')">
        <div class="ebadge md" style="background:var(--${cv(cat.color)}-tint);">${ie(cat.icon)}</div>
        <div class="drug-info">
          <div class="drug-name">${escapeHtml(d.name)}</div>
          <div class="drug-indic">${escapeHtml(d.active)} · ${escapeHtml(d.group)}</div>
          <div class="drug-routes">${escapeHtml(cat.name||'')}</div>
          ${(d.useArea || d.indication) ? `<div class="drug-use">${escapeHtml(d.useArea || d.indication)}</div>` : ''}
        </div>
        <button class="star-btn ${fav?'on':''}" data-action-click="toggleFavorite('drug','${d.id}','${escAttr(d.name)}',event)">${fav?'⭐':'☆'}</button>
      </div>`;
    }
