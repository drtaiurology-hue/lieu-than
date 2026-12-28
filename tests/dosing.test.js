import test from 'node:test';
import assert from 'node:assert/strict';
import { DRUGS } from '../js/drugs.js';
import { pickTier, recommend, conflicting, dialysisDose, dialysisConflict, elsewhere, searchDrugs, doseWeight, doseMg, rrtDose, rrtValue, flowName } from '../js/dosing.js';
const tiers = [{ from: 50, dose: 'A' }, { from: 20, dose: 'B' }, { from: 0, dose: 'C' }];
const open = [{ from: 50, open: true, dose: 'A' }, { from: 0, dose: 'B' }];
const drug = { id: 'x', name: 'Levofloxacin', aliases: ['Tavanic'], metric: 'crcl', regimens: [{ id: 'r', name: 'r', usual: 'A', tiers }] };
const R = { crcl: 35.36, egfr: 60, egfrBsa: 60, bmi: 22 };

test('boundaries follow the label', () => {
  assert.equal(pickTier(tiers, 50).dose, 'A');
  assert.equal(pickTier(tiers, 49.94).dose, 'B');   // shown as 49.9
  assert.equal(pickTier(tiers, 49.96).dose, 'A');   // shown as 50.0
  assert.equal(pickTier(tiers, 20).dose, 'B');
  assert.equal(pickTier(tiers, 19.9).dose, 'C');
  assert.equal(pickTier(open, 50).dose, 'B');       // label says "> 50"
  assert.equal(pickTier(open, 50.1).dose, 'A');
  assert.equal(pickTier(tiers, 3).dose, 'C');
});
test('metric named by the label drives the tier', () => {
  assert.equal(recommend(drug, drug.regimens[0], R, {}).tier.dose, 'B');
  assert.equal(recommend({ ...drug, metric: 'egfr' }, drug.regimens[0], R, {}).tier.dose, 'A');
});
test('dialysis leaves the clearance tiers; AKI, pregnancy, and muscle mass warn', () => {
  const d = recommend(drug, drug.regimens[0], R, { dialysis: true, aki: true, pregnancy: true, muscle: true });
  assert.equal(d.tier, null); assert.equal(d.withheld, 'dialysis');
  assert.deepEqual(d.warnings, ['pregnancy']);       // liều lọc máu không dựa vào creatinin
  const a = recommend(drug, drug.regimens[0], R, { aki: true, pregnancy: true, muscle: true });
  assert.deepEqual(a.warnings, ['aki', 'pregnancy', 'muscle']); assert.ok(a.tier);
});
test('search ignores case and diacritics, matches brands, and returns nothing for unknown drugs', () => {
  assert.equal(searchDrugs([drug], 'LEVO')[0].id, 'x');
  assert.equal(searchDrugs([drug], 'tavanic')[0].id, 'x');
  assert.deepEqual(searchDrugs([drug], 'vancomycin'), []);
  assert.deepEqual(searchDrugs([drug], ''), [drug]);
});
test('tier labels read like the label', async () => {
  const { tierLabel } = await import('../js/dosing.js');
  assert.deepEqual(tiers.map((_, i) => tierLabel(tiers, i)), ['≥ 50', '20 đến < 50', '< 20']);
  assert.deepEqual(open.map((_, i) => tierLabel(open, i)), ['> 50', '≤ 50']);
});
test('dose weight follows the label', () => {
  const r = { ibw: 60, bmi: 31 };
  assert.deepEqual(doseWeight({}, r, 90), { kg: 90, type: 'actual' });
  assert.deepEqual(doseWeight({ doseWeight: 'idealIfObese' }, r, 90), { kg: 60, type: 'ideal' });
  assert.deepEqual(doseWeight({ doseWeight: 'idealIfObese' }, { ibw: 60, bmi: 29.9 }, 80), { kg: 80, type: 'actual' });
  assert.deepEqual(doseWeight({ doseWeight: 'adjustedOver25' }, r, 75), { kg: 66, type: 'adjusted' });
  assert.deepEqual(doseWeight({ doseWeight: 'adjustedOver25' }, r, 74), { kg: 74, type: 'actual' });
});
test('milligram doses', () => {
  assert.equal(doseMg({ dose: '1 g' }, 60, 50), null);
  assert.deepEqual(doseMg({ mgPerKg: 1 }, 60, 50), { first: null, range: [60], per: 'lần' });
  assert.deepEqual(doseMg({ mgPerKg: [2.5, 5], per: 'ngày' }, 60, 50), { first: null, range: [150, 300], per: 'ngày' });
  assert.deepEqual(doseMg({ mgPerKg: 7.5, maxMg: 750 }, 120, 110), { first: null, range: [750], per: 'lần' });
  assert.deepEqual(doseMg({ firstMgPerKg: 7.5, perCl: 0.075, maxMg: 750 }, 60, 40), { first: [450], range: [180], per: 'lần' });
  assert.deepEqual(doseMg({ firstMgPerKg: 15 }, 60, 40), { first: [900], range: null, per: 'lần' });
});
test('Nebraska Medicine dose weights', () => {
  const w = (rule, kg) => doseWeight({ doseWeight: rule }, { ibw: 60, bmi: 24 }, kg);
  assert.deepEqual(w('adjustedOver20', 72), { kg: 72, type: 'actual' });      // đúng 120% vẫn dùng cân nặng thực
  assert.deepEqual(w('adjustedOver20', 80), { kg: 68, type: 'adjusted' });
  assert.deepEqual(w('adjusted', 70), { kg: 64, type: 'adjusted' });
  assert.deepEqual(w('adjusted', 55), { kg: 55, type: 'actual' });
  assert.deepEqual(w('ideal', 70), { kg: 60, type: 'ideal' });
  assert.deepEqual(w('ideal', 55), { kg: 55, type: 'actual' });
});
test('a source that forbids the drug is reported when the other one gives a dose', () => {
  const g = (key, ...kinds) => ({ key, metric: 'crcl', regimens: kinds.map(k => ({ tiers: [{ from: 60, kind: 'usual' }, { from: 0, kind: k }] })) });
  const fda = g('fda', 'avoid'), nm = g('nm', 'reduce'), mixed = g('nm', 'avoid', 'reduce');
  const at = (guides, i, crcl) => conflicting(guides, guides[i], pickTier(guides[i].regimens[0].tiers, crcl), { crcl })?.key;
  assert.equal(at([fda, nm], 1, 40), 'fda');
  assert.equal(at([fda, nm], 0, 40), undefined);
  assert.equal(at([fda, nm], 1, 70), undefined);
  assert.equal(at([g('fda', 'reduce'), mixed], 0, 40), undefined);
});
test('dialysis dose: chosen source, then the other source, then the lowest tier', () => {
  const g = (key, low, more) => ({ key, metric: 'crcl', regimens: [{ id: 'r', tiers: [{ from: 60, kind: 'usual', dose: 'U' }, { from: 0, ...low }], ...more }] });
  const low = { kind: 'reduce', dose: 'L' }, avoid = { kind: 'avoid', dose: 'X' }, nodata = { kind: 'nodata', dose: 'N' }, hd = { hd: { kind: 'reduce', dose: 'H' } };
  const ask = (a, b) => { const gs = [a, b].filter(Boolean); const d = dialysisDose(gs, a, a.regimens[0], 'hd'); return [d.how, d.tier?.dose ?? null, d.others.map(o => o.tier.dose).join()]; };
  assert.deepEqual(ask(g('fda', low, hd), g('nm', low, { hd: { kind: 'reduce', dose: 'M' } })), ['stated', 'H', '']);
  assert.deepEqual(ask(g('fda', low), g('nm', low, hd)), ['silent', null, 'H']);
  assert.deepEqual(ask(g('fda', low), g('nm', low)), ['lowest', 'L', '']);
  assert.deepEqual(ask(g('fda', low)), ['lowest', 'L', '']);
  assert.deepEqual(ask(g('fda', avoid), g('nm', low, hd)), ['lowest', 'X', 'H']);
  assert.deepEqual(ask(g('fda', nodata), g('nm', low)), ['silent', null, 'L']);
  assert.deepEqual(ask(g('fda', low, { hd: nodata }), g('nm', low)), ['stated', 'N', 'L']);
  assert.deepEqual(ask(g('fda', nodata), g('nm', avoid)), ['silent', null, '']);
  assert.deepEqual(ask(g('fda', low, { hd: { kind: 'level', dose: 'T' } }), g('nm', low, hd)), ['stated', 'T', 'H']);
  assert.deepEqual(ask(g('fda', low), g('nm', low, { hd: { kind: 'reduce', dose: 'H', derived: true } })), ['silent', null, 'H']);   // liều suy ra của nguồn kia vẫn được nêu, kèm lý do
  const both = [g('fda', avoid), g('nm', low, hd)];
  assert.equal(dialysisConflict(both, both[1], both[1].regimens[0].hd, 'hd').key, 'fda');
  assert.equal(dialysisConflict(both, both[0], avoid, 'hd'), null);
  assert.deepEqual(elsewhere(both, both[0], avoid, { crcl: 10 }).map(o => o.tier.dose), ['L']);
  assert.deepEqual(elsewhere(both, both[1], low, { crcl: 10 }), []);
});

/* ---------- Lọc máu liên tục và kéo dài ---------- */
test('CRRT and PIRRT dose: published table, no adjustment, do not use, filter clearance, then the dialysis dose', () => {
  const r = { bsa: 1.7, crcl: 0 };
  const drug = id => ({ id, guides: [{ key: 'nm', metric: 'crcl', regimens: [{ id: 'std', usual: 'U', tiers: [{ from: 0, kind: 'reduce', dose: 'L' }] }] }] });
  const ask = (id, mode, flow = 1, g) => {
    const d = g ?? drug(id);
    return rrtDose(d, d.guides[0], d.guides[0].regimens[0], mode, flow, r, 60);
  };
  // Bảng đã công bố, theo đúng lưu lượng dịch lọc
  assert.equal(ask('meropenem', 'crrt', 0).items[1].doses[0].dose, '2 g mỗi 12 giờ');
  assert.equal(ask('meropenem', 'crrt', 1).items[1].doses[1].dose, '2 g mỗi 8 giờ');
  assert.equal(ask('meropenem', 'pirrt').how, 'published');
  // Thuốc không cần chỉnh liều: dùng liều thường
  assert.deepEqual([ask('linezolid', 'crrt').how, ask('linezolid', 'crrt').tier.dose], ['noadjust', 'U']);
  assert.equal(ask('linezolid', 'pirrt').how, 'noadjust');
  // Thuốc không dùng được khi lọc máu thì cũng không dùng khi CRRT
  const avoid = { id: 'x', guides: [{ key: 'fda', metric: 'crcl', regimens: [{ id: 'std', usual: 'U', tiers: [{ from: 0, kind: 'avoid', dose: 'Không dùng' }] }] }] };
  assert.deepEqual([ask('x', 'crrt', 1, avoid).how, ask('x', 'crrt', 1, avoid).tier.dose], ['avoid', 'Không dùng']);
  // Chưa có nghiên cứu: suy theo tỉ lệ thuốc tự do nhân lưu lượng dịch lọc
  const gaba = DRUGS.find(d => d.id === 'gabapentin');
  const der = rrtDose(gaba, gaba.guides[0], gaba.guides[0].regimens[0], 'crrt', 1, r, 60);
  assert.equal(der.how, 'derived');
  assert.ok(Math.abs(der.cl - 0.97 * (2000 / 60)) < 0.01, der.cl);
  assert.equal(der.tier.dose, pickTier(gaba.guides[0].regimens[0].tiers, der.cl).dose);
  // PIRRT của thuốc chưa có bảng: lấy liều thận nhân tạo làm liều khởi đầu
  assert.equal(rrtDose(gaba, gaba.guides[0], gaba.guides[0].regimens[0], 'pirrt', 1, r, 60).how, 'fromHd');
  // Không có bảng riêng và không có tỉ lệ thuốc tự do: lấy liều ở bậc thấp nhất của nguồn làm liều khởi đầu
  assert.deepEqual([ask('zzz', 'crrt').how, ask('zzz', 'crrt').tier.dose, ask('zzz', 'crrt').lowest], ['fromHd', 'L', true]);
  // Nguồn ghi không có dữ liệu ở mọi mức: nói thẳng là chưa có liều
  const none = { id: 'y', guides: [{ key: 'nm', metric: 'crcl', regimens: [{ id: 'std', usual: 'U', tiers: [{ from: 0, kind: 'nodata', dose: 'Không có dữ liệu' }] }] }] };
  assert.equal(ask('y', 'crrt', 1, none).how, 'none');
});

test('filter clearance is converted to the scale the source uses', () => {
  const r = { bsa: 2 };
  assert.equal(rrtValue('crcl', 30, r, 60), 30);
  assert.equal(rrtValue('egfrBsa', 30, r, 60), 30);
  assert.equal(rrtValue('crclKg', 30, r, 60), 0.5);
  assert.equal(rrtValue('egfr', 30, r, 60), (30 * 1.73) / 2);
  assert.equal(rrtValue('crclBsa', 30, r, 60), (30 * 1.73) / 2);
  assert.deepEqual([0, 1, 2].map(flowName), ['1 L/giờ', '2 L/giờ', '3 đến 4 L/giờ']);
});
