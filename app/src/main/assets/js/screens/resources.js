/* Offline source directory generated from the data currently bundled with the app. */

function renderResources(){
  const container = document.getElementById('resourceListContainer');
  if(!container) return;
  const sourceCounts = Object.create(null);
  DRUGS.forEach(drug => {
    const source = String(drug.source || '').trim();
    if(!source) return;
    sourceCounts[source] = (sourceCounts[source] || 0) + 1;
  });
  const records = Object.keys(sourceCounts).sort((a,b) => sourceCounts[b] - sourceCounts[a] || a.localeCompare(b, 'tr-TR'));
  const verifiedGrowthRefs = [
    'WHO Child Growth Standards (0-5 years, 2006)',
    'WHO Growth Reference (5-19 years, 2007)'
  ];
  const growthCards = verifiedGrowthRefs.map(reference => `
    <div class="simple-card resource-card"><div class="sc-head"><div class="ebadge sm" style="background:var(--purple-tint);">📈</div><div class="sc-title">${escapeHtml(reference)}</div></div><div class="resource-meta">Büyüme verisi için resmi referans hedefi · Yerel eğri noktaları için klinik veri doğrulaması bekleniyor.</div></div>`).join('');
  const drugCards = records.length ? records.map(source => {
    const unverified = isUnverifiedClinicalValue(source);
    return `<div class="simple-card resource-card ${unverified ? 'resource-card-unverified' : ''}"><div class="sc-head"><div class="ebadge sm" style="background:var(--navy-tint);">📚</div><div class="sc-title">${escapeHtml(source)}</div></div><div class="resource-meta">${sourceCounts[source]} ilaç kartında kaynak olarak kayıtlı${unverified ? ' · Doğrulanmamış' : ''}</div></div>`;
  }).join('') : emptyStateHTML('📖','Kaynak bulunamadı','İlaç veri kaynağında görüntülenecek bir kaynak kaydı yok.');
  container.innerHTML = growthCards + drugCards;
}
