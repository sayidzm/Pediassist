
/* Shared interactive UI helpers, sheets and modal feedback. */

    function toggleExpand(el){ el.classList.toggle('open'); }
    function toggleStar(el, ev){
      if(ev) ev.stopPropagation();
      el.classList.toggle('on');
      el.textContent = el.classList.contains('on') ? '⭐' : '☆';
      showToast(el.classList.contains('on') ? 'Favorilere eklendi' : 'Favorilerden çıkarıldı');
    }
    function toggleChip(el, ev){ if(ev) ev.stopPropagation(); el.parentElement.querySelectorAll('.chip').forEach(c=>c.classList.remove('active')); el.classList.add('active'); }
    function toggleTask(el){
      el.classList.toggle('checked');
      const title = el.parentElement.querySelector('.task-title');
      if(title) title.classList.toggle('done');
      el.textContent = el.classList.contains('checked') ? '✓' : '';
    }
    let toastTimer;
    function showToast(msg){
      const t = document.getElementById('toast');
      document.getElementById('toastMsg').textContent = msg;
      t.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(()=>t.classList.remove('show'), 1800);
    }
    function openSheet(id){ document.getElementById('sheetScrim').classList.add('show'); document.getElementById(id).classList.add('show'); }
    function closeSheet(){ document.querySelectorAll('.bottom-sheet').forEach(s=>s.classList.remove('show')); document.getElementById('sheetScrim').classList.remove('show'); }

/* Detail modal state. */

    let modalFavInfo = null;
    function openDetailModal(title, bodyHTML, favInfo){
      modalFavInfo = favInfo || null;
      document.getElementById('dmTitle').textContent = title;
      var noteAction = favInfo ? '<div class="section"><button class="btn-ghost" style="width:100%;" data-action-click="addPersonalNote(\''+favInfo.type+'\',\''+favInfo.id+'\',\''+escAttr(favInfo.name)+'\')">📝 Not Ekle / Düzenle</button><p style="font-size:11px;color:var(--text-500);margin:8px 0 0;">Not yalnızca cihazında saklanır ve klinik içerik değildir.</p></div>' : '';
      document.getElementById('dmBody').innerHTML = bodyHTML + noteAction + '<div style="height:20px;"></div>';
      renderModalFavBtn();
      document.getElementById('detailModal').classList.add('show');
      document.getElementById('dmBody').scrollTop = 0;
    }
    function handleModalFavClick(event){
      if(!modalFavInfo) return;
      toggleFavorite(modalFavInfo.type, modalFavInfo.id, modalFavInfo.name, event);
    }
    function closeDetailModal(){
      const m = document.getElementById('detailModal');
      if(m) m.classList.remove('show');
    }
