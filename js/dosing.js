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
  // Liều lọc máu không dựa vào creatinin nên bỏ hai cảnh báo về creatinin.
  const warnings = WARNINGS.filter(k => flags[k] && (!flags.dialysis || k === 'pregnancy'));
  if (flags.dialysis) return { value, tier: null, withheld: 'dialysis', warnings };
  return { value, tier: pickTier(regimen.tiers, value, digitsOf(guide.metric)), withheld: null, warnings };
}

export const gives = t => !!t && !['avoid', 'nodata', 'level'].includes(t.kind);
const otherRegimens = (guides, guide) => guides.filter(g => g !== guide).flatMap(g => g.regimens.map(regimen => ({ guide: g, regimen })));

// Nguồn đang chọn không cho liều ở mức này: lấy liều của nguồn còn lại, nếu có.
export function elsewhere(guides, guide, tier, r) {
  if (gives(tier) || tier.kind === 'level') return [];
  return otherRegimens(guides, guide).map(o => ({ ...o, tier: pickTier(o.regimen.tiers, r[o.guide.metric], digitsOf(o.guide.metric)) })).filter(o => gives(o.tier));
}

// Liều khi lọc máu, k là 'hd' hoặc 'pd'. Thứ tự: nguồn đang chọn, nguồn còn lại, bậc ClCr thấp nhất.
// how: 'stated' (nguồn đang chọn nêu), 'lowest' (suy từ bậc thấp nhất), 'silent' (nguồn đang chọn không nêu). others: liều của nguồn còn lại.
export function dialysisDose(guides, guide, regimen, k) {
  const own = regimen[k];
  const low = regimen.tiers.at(-1);
  const rest = otherRegimens(guides, guide);
  const stated = rest.map(o => ({ ...o, tier: o.regimen[k] })).filter(o => gives(o.tier) && !o.tier.derived && !o.tier.from);
  const lowest = () => rest.map(o => ({ ...o, tier: o.regimen.tiers.at(-1), lowest: true })).filter(o => gives(o.tier));
  if (own) return { how: 'stated', tier: own, others: gives(own) ? [] : own.kind === 'nodata' && !stated.length ? lowest() : stated };
  if (low.kind === 'avoid') return { how: 'lowest', tier: low, others: stated };
  if (stated.length) return { how: 'silent', tier: null, others: stated };
  if (gives(low)) return { how: 'lowest', tier: low, others: [] };
  return { how: 'silent', tier: null, others: lowest() };
}
// Nguồn còn lại ghi "không dùng" khi lọc máu ở mọi chỉ định trong khi nguồn đang chọn cho liều.
export const dialysisConflict = (guides, guide, tier, k) => (gives(tier)
  && guides.find(g => g !== guide && g.regimens.every(x => (x[k] ?? x.tiers.at(-1)).kind === 'avoid'))) || null;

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
  return { first: firstMgPerKg ? [firstMgPerKg].flat().map(mg) : null, range: perKg ? [perKg].flat().map(mg) : null, per };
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
