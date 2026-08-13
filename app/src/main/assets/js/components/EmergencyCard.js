/* Reusable emergencyTileHTML component renderer. */

    function emergencyTileHTML(t){
      const fav = isFavorite('emergency', t.id);
      return `<div class="emg-tile" data-action-click="openEmergencyDetail('${t.id}')" style="position:relative;">
        <button class="star-btn ${fav?'on':''}" style="position:absolute; top:8px; right:8px; font-size:15px;" data-action-click="toggleFavorite('emergency','${t.id}','${escAttr(t.name)}',event)">${fav?'⭐':'☆'}</button>
        <div class="et-emoji">${ie(t.icon)}</div>
        <span class="et-title">${escapeHtml(t.name)}</span>
      </div>`;
    }
