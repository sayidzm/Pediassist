/* Reusable calcCardHTML component renderer. */

    function calcCardHTML(c){
      const fav = isFavorite('calc', c.id);
      const requiresValidation = typeof isCalculatorClinicallyVerified === 'function' && !isCalculatorClinicallyVerified(c.id);
      return `<div class="calc-card" data-action-click="openCalcDetail('${c.id}')" style="position:relative;">
        <button class="star-btn ${fav?'on':''}" style="position:absolute; top:6px; right:6px; font-size:15px;" data-action-click="toggleFavorite('calc','${c.id}','${escAttr(c.name)}',event)">${fav?'⭐':'☆'}</button>
        <div class="cc-emoji">${calcIcon(c)}</div>
        <div class="cc-title">${escapeHtml(c.name)}</div>
        <div class="cc-sub">${escapeHtml(c.sub)}</div>
        ${requiresValidation ? '<div class="calc-validation-status">Klinik doğrulama gerekli</div>' : ''}
      </div>`;
    }
