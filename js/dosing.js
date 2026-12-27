// Chọn bậc liều theo nhãn thuốc.

export const round1 = n => Math.round(n * 10) / 10;

// tiers xếp giảm dần theo `from`. `open: true` nghĩa là nhãn ghi "> from" thay vì ">= from".
// So sánh trên số đã làm tròn 1 chữ số để số hiển thị luôn khớp với bậc liều.
export function pickTier(tiers, value) {
  const v = round1(value);
  return tiers.find(t => (t.open ? v > t.from : v >= t.from));
}

const WARNINGS = ['aki', 'pregnancy', 'muscle'];

export function recommend(drug, regimen, r, flags) {
  const value = r[drug.metric];
  const warnings = WARNINGS.filter(k => flags[k]);
  if (flags.dialysis) return { value, tier: null, withheld: 'dialysis', warnings };
  return { value, tier: pickTier(regimen.tiers, value), withheld: null, warnings };
}

// Cân nặng tính liều mg/kg. Mặc định là cân nặng thực, trừ khi nhãn thuốc quy định khác.
export function doseWeight(drug, { ibw, bmi }, weight) {
  if (drug.doseWeight === 'idealIfObese' && bmi >= 30) return { kg: ibw, type: 'ideal' };
  if (drug.doseWeight === 'adjustedOver25' && weight >= 1.25 * ibw) return { kg: ibw + 0.4 * (weight - ibw), type: 'adjusted' };
  return { kg: weight, type: 'actual' };
}

// Đổi liều theo cân nặng ra mg. Trả null khi liều không tính theo cân nặng.
export function doseMg({ firstMgPerKg, mgPerKg, perCl, maxMg = Infinity, per = 'lần' }, kg, value) {
  const mg = x => Math.min(x * kg, maxMg);
  const perKg = perCl ? perCl * round1(value) : mgPerKg;
  if (!firstMgPerKg && !perKg) return null;
  return { first: firstMgPerKg ? mg(firstMgPerKg) : null, range: perKg ? [perKg].flat().map(mg) : null, per };
}

// "20 đến < 50", "> 50", "< 10"
export function tierLabel(tiers, i) {
  const { from, open } = tiers[i];
  const above = tiers[i - 1];
  const top = above && `${above.open ? '≤' : '<'} ${above.from}`;
  if (!above) return from === 0 ? 'Mọi mức' : `${open ? '>' : '≥'} ${from}`;
  if (from === 0) return top;
  return `${open ? '> ' : ''}${from} đến ${top}`;
}

const fold = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').trim();

export function searchDrugs(drugs, query) {
  const q = fold(query);
  return q ? drugs.filter(d => [d.name, ...d.aliases].some(n => fold(n).includes(q))) : drugs;
}
