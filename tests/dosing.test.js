import test from 'node:test';
import assert from 'node:assert/strict';
import { pickTier, recommend, searchDrugs, doseWeight, doseMg } from '../js/dosing.js';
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
test('dialysis withholds the dose; AKI, pregnancy, and muscle mass warn', () => {
  const d = recommend(drug, drug.regimens[0], R, { dialysis: true });
  assert.equal(d.tier, null); assert.equal(d.withheld, 'dialysis');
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
  assert.deepEqual(doseMg({ firstMgPerKg: 7.5, perCl: 0.075, maxMg: 750 }, 60, 40), { first: 450, range: [180], per: 'lần' });
  assert.deepEqual(doseMg({ firstMgPerKg: 15 }, 60, 40), { first: 900, range: null, per: 'lần' });
});
