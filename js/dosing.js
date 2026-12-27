// Chọn bậc liều theo nhãn thuốc.

export const roundTo = (n, digits) => Math.round(n * 10 ** digits) / 10 ** digits;
export const round1 = n => roundTo(n, 1);
// ClCr theo mL/phút/kg có ngưỡng cách nhau 0,1 nên cần 2 chữ số thập phân.
export const digitsOf = metric => (metric === 'crclKg' ? 2 : 1);

// tiers xếp giảm dần theo `from`. `open: true` nghĩa là nhãn ghi "> from" thay vì ">= from".
// So sánh trên số đã làm tròn như khi hiển thị để số hiển thị luôn khớp với bậc liều.
export function pickTier(tiers, value, digits = 1) {
  const v = roundTo(value, digits);
  return tiers.find(t => (t.open ? v > t.from : v >= t.from));
}

const WARNINGS = ['aki', 'pregnancy', 'muscle'];

export function recommend(guide, regimen, r, flags) {
  const value = r[guide.metric];
  const warnings = WARNINGS.filter(k => flags[k]);
  if (flags.dialysis) return { value, tier: null, withheld: 'dialysis', warnings };
  return { value, tier: pickTier(regimen.tiers, value, digitsOf(guide.metric)), withheld: null, warnings };
}

// Nguồn còn lại ghi "không dùng" ở mọi chỉ định trong khi nguồn đang chọn vẫn cho liều.
export function conflicting(guides, guide, tier, r) {
  if (tier.kind === 'avoid' || tier.kind === 'nodata') return null;
  return guides.find(g => g !== guide && g.regimens.every(x => pickTier(x.tiers, r[g.metric], digitsOf(g.metric)).kind === 'avoid')) ?? null;
}

// Nhãn FDA hạn chế thuốc ở mức chức năng thận này trong khi bậc đang chọn vẫn cho liều.
export const exceedsLimit = ({ fdaLimit }, tier, r) => !!fdaLimit && tier.kind !== 'avoid' && tier.kind !== 'nodata' && round1(r[fdaLimit.metric]) < fdaLimit.below;

// Cân nặng tính liều mg/kg. Mặc định là cân nặng thực, trừ khi nhãn thuốc quy định khác.
export function doseWeight(guide, { ibw, bmi }, weight) {
  const adjusted = { kg: ibw + 0.4 * (weight - ibw), type: 'adjusted' };
  if (guide.doseWeight === 'idealIfObese' && bmi >= 30) return { kg: ibw, type: 'ideal' };
  if (guide.doseWeight === 'adjustedOver25' && weight >= 1.25 * ibw) return adjusted;
  if (guide.doseWeight === 'adjustedOver20' && weight > 1.2 * ibw) return adjusted;
  if (guide.doseWeight === 'adjusted' && weight > ibw) return adjusted;
  if (guide.doseWeight === 'ideal' && weight > ibw) return { kg: ibw, type: 'ideal' };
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
  const { open } = tiers[i];
  const num = t => String(t.from).replace('.', ',');
  const from = tiers[i].from && num(tiers[i]);
  const above = tiers[i - 1];
  const top = above && `${above.open ? '≤' : '<'} ${num(above)}`;
  if (!above) return from === 0 ? 'Mọi mức' : `${open ? '>' : '≥'} ${from}`;
  if (from === 0) return top;
  return `${open ? '> ' : ''}${from} đến ${top}`;
}

const fold = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').trim();

export function searchDrugs(drugs, query) {
  const q = fold(query);
  return q ? drugs.filter(d => [d.name, ...d.aliases].some(n => fold(n).includes(q))) : drugs;
}
