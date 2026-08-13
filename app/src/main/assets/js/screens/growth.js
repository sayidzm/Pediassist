/* Phase 6: growth and vaccination screen logic. */

    function setGrowthSex(sex, el){
      growthSex = sex;
      document.querySelectorAll('#screen-growth .chip').forEach(chip => chip.classList.remove('active'));
      const chips = Array.from(document.querySelectorAll('#screen-growth .chip'));
      const targetIndex = sex === 'erkek' ? 0 : 1;
      if(chips[targetIndex]) chips[targetIndex].classList.add('active');
      const metricChips = Array.from(document.querySelectorAll('#screen-growth .chip'));
      const metricIndex = growthMetric === 'boy' ? 2 : 3;
      if(metricChips[metricIndex]) metricChips[metricIndex].classList.add('active');
      renderGrowthScreen();
    }

    function setGrowthMetric(metric, el){
      growthMetric = metric;
      const allChips = document.querySelectorAll('#screen-growth .chip');
      allChips.forEach(chip => chip.classList.remove('active'));
      const sexChip = growthSex === 'erkek' ? 0 : 1;
      const metricChip = metric === 'boy' ? 2 : 3;
      if(allChips[sexChip]) allChips[sexChip].classList.add('active');
      if(allChips[metricChip]) allChips[metricChip].classList.add('active');
      const label = document.getElementById('growthMetricLabel');
      if(label) label.textContent = metric === 'boy' ? 'Boy (cm)' : 'Kilo (kg)';
      const input = document.getElementById('growthMetricInput');
      if(input){
        const current = parseFloat(input.value) || 0;
        input.value = metric === 'boy' ? (current || 118) : (current || 23);
      }
      renderGrowthScreen();
    }

    function renderGrowthScreen(){
      const age = parseFloat(document.getElementById('growthAgeInput')?.value || 0);
      const metricValue = parseFloat(document.getElementById('growthMetricInput')?.value || 0);
      const weightValue = parseFloat(document.getElementById('growthWeightInput')?.value || 0);
      const output = document.getElementById('growthSummaryBox');
      const container = document.getElementById('growthChartContainer');
      const checkedMetric = growthMetric; 
      const metricLabel = checkedMetric === 'boy' ? 'Boy' : 'Kilo';
      const matched = applyGrowthPercentile(age, metricValue, checkedMetric, growthSex);
      const weightText = weightValue > 0 ? `Kilo: ${weightValue} kg` : 'Kilo: belirtilmedi';
      const unit = checkedMetric === 'boy' ? 'cm' : 'kg';
      const note = GROWTH_REFERENCE.clinicalValidation === 'verified'
        ? (matched.percentile >= 90 ? 'Bu değer eğride yüksek persentilin üzerinde, klinik izlemi sürdürün.' : matched.percentile <= 10 ? 'Bu değer düşük persentilin altında; değerlendirme önerilir.' : 'Bu değer genel büyüme aralığı içinde görünmektedir.')
        : GROWTH_REFERENCE.notice;
      if(output){
        output.innerHTML = `
          <div class="dose-card">
            <div class="dc-label">Sonuç / Yorum</div>
            <div class="dc-value">${metricLabel}: ${metricValue || 0} ${unit}</div>
            <div class="dc-sub">Persentil: ${matched.percentile} · Durum: ${matched.status}</div>
            <div class="dc-row">
              <div class="dc-item"><small>Yaş</small><strong>${round2(age)} yıl</strong></div>
              <div class="dc-item"><small>${weightText}</small><strong>${weightValue > 0 ? `${weightValue} kg` : '—'}</strong></div>
              <div class="dc-item"><small>Yorum</small><strong>${matched.status}</strong></div>
            </div>
          </div>
          <div class="info-box c-turquoise" style="margin-top:12px;"><b>📌 Değerlendirme</b>${escapeHtml(note)}</div>
        `;
      }

      if(container){
        const curves = GROWTH_CURVES[growthSex][checkedMetric];
        const percentiles = Object.keys(curves).map(Number).sort((a,b)=>a-b);
        const axisPoints = [0, 1, 2, 5, 10, 15, 20];
        const maxValue = Math.max(...Object.values(curves).flat().map(([,y]) => y));
        const minValue = Math.min(...Object.values(curves).flat().map(([,y]) => y));
        const dataPoints = percentiles.map(p => ({p, pts: curves[String(p)]}));
        const valueForAge = (pKey, val) => interpolateGrowthValue(curves[String(pKey)], val);
        const drawLine = (pts, color) => pts.map(([x,y]) => `${x * 28 + 10},${((maxValue - y) / (maxValue - minValue || 1)) * 120 + 12}`).join(' ');
        const pointsForValue = dataPoints.map(({p, pts}) => {
          const value = valueForAge(p, age);
          return {p, value};
        });
        const currentPercentile = pointsForValue.sort((a,b) => Math.abs(a.value - metricValue) - Math.abs(b.value - metricValue))[0];
        const currentX = 10 + (age / 20) * 520;
        const currentY = 12 + ((maxValue - metricValue) / (maxValue - minValue || 1)) * 120;
        const chartSvg = `
          <svg viewBox="0 0 560 170" width="100%" height="170" style="display:block; border-radius:14px; background:linear-gradient(180deg,var(--surface),var(--surface-alt)); border:1px solid var(--border);">
            <g stroke="var(--border)" stroke-width="1">
              <line x1="10" y1="12" x2="10" y2="150" />
              <line x1="10" y1="150" x2="550" y2="150" />
              ${axisPoints.map(agePoint => `<line x1="${10 + (agePoint/20)*520}" y1="12" x2="${10 + (agePoint/20)*520}" y2="150" stroke-dasharray="3 4" />`).join('')}
            </g>
            ${dataPoints.map(({p, pts}) => `<polyline fill="none" stroke="${p === 50 ? 'var(--navy)' : 'var(--border-strong)'}" stroke-width="${p === 50 ? 2.4 : 1.1}" points="${drawLine(pts, 'var(--navy)')}" />`).join('')}
            <circle cx="${currentX}" cy="${currentY}" r="5" fill="var(--red)" />
            <text x="${currentX + 8}" y="${currentY - 8}" font-size="10" fill="var(--text-900)">${metricLabel}: ${metricValue} ${unit}</text>
          </svg>
        `;
        container.innerHTML = `
          <div class="simple-card" style="margin-top:12px;">
            <div class="sc-head"><div class="ebadge sm" style="background:var(--purple-tint);">📈</div><div class="sc-title">${growthSex === 'erkek' ? 'Erkek' : 'Kız'} ${metricLabel} eğrisi</div></div>
            ${chartSvg}
            <div class="info-box c-blue" style="margin-top:10px;"><b>Persentil</b> ${matched.percentile} persentil · ${(matched.status || 'Uygun')}</div>
          </div>`;
      }
    }

    function renderVaccinationSchedule(){
      const searchInput = document.getElementById('vaccineSearchInput');
      const filters = document.getElementById('vaccineFilterChips');
      const container = document.getElementById('vaccineListContainer');
      if(!filters || !container) return;
      const q = (searchInput ? searchInput.value : '').trim().toLocaleLowerCase('tr-TR');
      const filterOptions = [
        {id:'all', label:'Tümü'},
        {id:'newborn', label:'Yeni doğan'},
        {id:'infant', label:'0-12 ay'},
        {id:'toddler', label:'1-5 yaş'},
        {id:'school', label:'Okul öncesi'},
        {id:'teen', label:'Ergenlik'}
      ];
      filters.innerHTML = filterOptions.map(option => `
        <div class="chip ${vaccineFilter === option.id ? 'active' : ''}" data-action-click="setVaccineFilter('${option.id}', this)">${option.label}</div>
      `).join('');

      let list = VACCINE_SCHEDULE.filter(item => vaccineFilter === 'all' || item.period === vaccineFilter);
      if(q){
        list = list.filter(item => item.name.toLocaleLowerCase('tr-TR').includes(q) || item.when.toLocaleLowerCase('tr-TR').includes(q) || item.details.toLocaleLowerCase('tr-TR').includes(q));
      }

      container.innerHTML = list.length ? list.map(item => `
        <div class="simple-card" style="margin-bottom:12px;">
          <div class="sc-head">
            <div class="ebadge sm" style="background:var(--${item.color}-tint);">${item.icon}</div>
            <div class="sc-title">${escapeHtml(item.name)}</div>
            <button class="btn-ghost" style="padding:7px 10px; font-size:11px;" data-action-click="toggleVaccineStatus('${item.id}', this)">${item.done ? '✅ Tamamlandı' : '⬜ Yapılacak'}</button>
          </div>
          <div class="info-box c-blue" style="margin-top:8px;"><b>Uygulama</b>${escapeHtml(item.when)}</div>
          <div class="info-box c-turquoise" style="margin-top:8px;"><b>Doz</b>${escapeHtml(item.dose)}</div>
          <div class="info-box c-orange" style="margin-top:8px;"><b>Detay</b>${escapeHtml(item.details)}</div>
        </div>
      `).join('') : emptyStateHTML('💉','Aşı bulunamadı','Arama metnini veya dönem filtresini değiştirin.');
    }

    function setVaccineFilter(filter, el){
      vaccineFilter = filter;
      renderVaccinationSchedule();
    }

    function toggleVaccineStatus(id, btn){
      const target = VACCINE_SCHEDULE.find(item => item.id === id);
      if(!target) return;
      target.done = !target.done;
      vaccineCompletion[target.id] = target.done;
      PediAsistStorage.set('vaccineCompletion', vaccineCompletion);
      if(btn){
        btn.textContent = target.done ? '✅ Tamamlandı' : '⬜ Yapılacak';
      }
      renderVaccinationSchedule();
    }


/* Growth screen state and percentile helpers. */

    let growthSex = 'erkek';
    let growthMetric = 'boy';
    let vaccineFilter = 'all';
    let vaccineCompletion = PediAsistStorage.get('vaccineCompletion', {});
    VACCINE_SCHEDULE.forEach(item=>{ item.done = Boolean(vaccineCompletion[item.id]); });



    function round2(v){ return Number(v || 0).toFixed(1); }
    function interpolateGrowthValue(points, age){
      if(!Array.isArray(points) || !points.length) return null;
      const targetAge = Number(age);
      if(!Number.isFinite(targetAge) || targetAge < points[0][0] || targetAge > points[points.length - 1][0]) return null;
      for(let index = 1; index < points.length; index += 1){
        const lower = points[index - 1];
        const upper = points[index];
        if(targetAge === lower[0]) return lower[1];
        if(targetAge <= upper[0]) return lower[1] + (upper[1] - lower[1]) * ((targetAge - lower[0]) / (upper[0] - lower[0]));
      }
      return points[points.length - 1][1];
    }
    function applyGrowthPercentileLegacy(age, value, type, sex) {
      const curves = GROWTH_CURVES[sex][type];
      if(!curves) return {percentile: 50, status: 'Veri yok'};
      const entries = Object.keys(curves).map(Number).sort((a,b)=>a-b);
      const ageValue = Number(age) || 0;
      if(ageValue <= 0) return {percentile: 50, status: 'Yeni doğan'};
      const upper = entries.find(e => e >= ageValue) || entries[entries.length - 1];
      const lower = [...entries].reverse().find(e => e <= ageValue) || entries[0];
      const lowerCurve = curves[String(lower)];
      const upperCurve = curves[String(upper)];
      let lowerVal = Infinity;
      let upperVal = Infinity;
      for (const [x, y] of lowerCurve) {
        if (Math.abs(x - value) < 0.01 || x === ageValue) lowerVal = y;
      }
      for (const [x, y] of upperCurve) {
        if (Math.abs(x - value) < 0.01 || x === ageValue) upperVal = y;
      }
      let percentile = 50;
      const levelMap = {3:0,10:1,25:2,50:3,75:4,90:5,97:6};
      if (value <= 0 || !isFinite(value)) return {percentile: 50, status: 'Uygun aralık'};
      const sample = Object.entries(curves).map(([p, pts]) => {
        const yAtAge = (pts.find(([ageKey]) => ageKey === Number(ageValue)) || pts[pts.length - 1])[1];
        return {p: Number(p), y: yAtAge};
      });
      const nearest = sample.sort((a,b) => Math.abs(a.y - value) - Math.abs(b.y - value))[0];
      percentile = nearest ? nearest.p : 50;
      const status = percentile >= 90 ? 'Yüksek' : percentile <= 10 ? 'Düşük' : 'Uygun';
      return {percentile, status};
    }

    function applyGrowthPercentile(age, value, type, sex) {
      const curves = GROWTH_CURVES[sex] && GROWTH_CURVES[sex][type];
      const ageValue = Number(age);
      const metricValue = Number(value);
      if(!curves || !Number.isFinite(ageValue) || !Number.isFinite(metricValue) || metricValue <= 0){
        return {percentile:null, status:'Geçersiz veri'};
      }
      const sample = Object.entries(curves).map(([percentile, points]) => ({
        percentile:Number(percentile),
        value:interpolateGrowthValue(points, ageValue)
      })).filter(entry => entry.value !== null);
      if(!sample.length) return {percentile:null, status:'Yaş aralık dışında'};
      const nearest = sample.sort((a,b) => Math.abs(a.value - metricValue) - Math.abs(b.value - metricValue))[0];
      return {percentile:nearest.percentile, status:'Klinik doğrulama gerekli'};
    }
