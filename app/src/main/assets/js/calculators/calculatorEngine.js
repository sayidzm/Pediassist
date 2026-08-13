var PediAsistCalculatorEngine = (function () {
  function positive(value) {
    return value !== '' && value !== null && value !== undefined && !isNaN(value) && Number(value) > 0;
  }

  function calculate(id, input) {
    var vasoactiveIds = ['adrenalin-infusion', 'noradrenalin-infusion', 'dopamine-infusion', 'dobutamine-infusion', 'milrinone-infusion'];
    if (vasoactiveIds.indexOf(id) !== -1) {
      if (!positive(input.weight) || !positive(input.dose) || !positive(input.amount) || !positive(input.volume)) return { valid: false };
      var concentrationMcgPerMl = (Number(input.amount) * 1000) / Number(input.volume);
      var deliveredPerMinute = Number(input.dose) * Number(input.weight);
      return { valid: true, concentrationMcgPerMl: concentrationMcgPerMl, deliveredPerMinute: deliveredPerMinute, rate: (deliveredPerMinute * 60) / concentrationMcgPerMl };
    }
    if (id === 'weight-dose') {
      if (!positive(input.weight) || !positive(input.dose)) return { valid: false };
      var rawTotal = Number(input.weight) * Number(input.dose);
      var maxDose = positive(input.max) ? Number(input.max) : null;
      return { valid: true, rawTotal: rawTotal, total: maxDose !== null && rawTotal > maxDose ? maxDose : rawTotal, capped: maxDose !== null && rawTotal > maxDose };
    }
    if (id === 'infusion-rate') {
      if (!positive(input.amount) || !positive(input.volume) || !positive(input.target)) return { valid: false };
      var concentration = Number(input.amount) / Number(input.volume);
      return { valid: true, concentration: concentration, rate: Number(input.target) / concentration };
    }
    if (id === 'corrected-sodium') {
      if (!positive(input.sodium) || !positive(input.glucose) || Number(input.glucose) <= 100) return { valid: false };
      var corrected = Number(input.sodium) + 1.6 * ((Number(input.glucose) - 100) / 100);
      return { valid: true, value: corrected, risky: corrected < 130 || corrected > 150 };
    }
    if (id === 'anion-gap') {
      if (!positive(input.sodium) || !positive(input.chloride) || !positive(input.bicarbonate)) return { valid: false };
      var gap = Number(input.sodium) - (Number(input.chloride) + Number(input.bicarbonate));
      return { valid: true, value: gap, risky: gap > 16 };
    }
    if (id === 'schwartz-gfr') {
      if (!positive(input.height) || !positive(input.creatinine)) return { valid: false };
      var coefficient = Number(input.coefficient) || 0.413;
      var gfr = (coefficient * Number(input.height)) / Number(input.creatinine);
      return { valid: true, coefficient: coefficient, value: gfr, risky: gfr < 60 };
    }
    if (id === 'gir') {
      if (!positive(input.weight) || !positive(input.concentration) || !positive(input.rate)) return { valid: false };
      var dexMgMl = Number(input.concentration) * 10;
      var totalPerHour = Number(input.rate) * dexMgMl;
      var totalPerMinute = totalPerHour / 60;
      var gir = totalPerMinute / Number(input.weight);
      return { valid: true, dexMgMl: dexMgMl, totalPerHour: totalPerHour, totalPerMinute: totalPerMinute, value: gir, risky: gir > 12 || gir < 4 };
    }
    if (id === 'dehydration-deficit') {
      if (!positive(input.weight) || !positive(input.percent) || Number(input.percent) > 100) return { valid: false };
      var deficit = Number(input.weight) * Number(input.percent) * 10;
      return { valid: true, value: deficit };
    }
    if (id === 'osmolality') {
      if (!positive(input.sodium) || !positive(input.glucose) || !positive(input.bun)) return { valid: false };
      var osmolality = (2 * Number(input.sodium)) + (Number(input.glucose) / 18) + (Number(input.bun) / 2.8);
      return { valid: true, value: osmolality };
    }
    return { valid: false, unsupported: true };
  }

  return { calculate: calculate };
}());
