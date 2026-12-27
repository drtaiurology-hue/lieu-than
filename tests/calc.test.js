import test from 'node:test';
import assert from 'node:assert/strict';
import { parseNumber, validate, renal } from '../js/calc.js';
const near = (a, b, d = 0.05) => assert.ok(Math.abs(a - b) <= d, `${a} != ${b}`);
const raw = o => ({ sex: 'M', age: '68', weight: '60', height: '165', scr: '150', unit: 'umol', ...o });
const run = o => { const v = validate(raw(o)); assert.deepEqual(v.errors, {}); return renal(v.values); };

test('decimal comma and point both parse; junk does not', () => {
  assert.equal(parseNumber('1,2'), 1.2);
  assert.equal(parseNumber(' 1.2 '), 1.2);
  for (const s of ['', '1,2,3', '12kg', '-5', '1e3']) assert.ok(Number.isNaN(parseNumber(s)), s);
});
test('worked example: male 68y 60kg 165cm 150 umol/L', () => {
  const r = run();
  near(r.crcl, 35.4); near(r.egfr, 43.5); near(r.egfrBsa, 41.7);
  assert.equal(r.weightType, 'actual');
});
test('mg/dL and umol/L agree', () => near(run({ scr: '1,697', unit: 'mgdl' }).crcl, run().crcl, 0.05));
test('CKD-EPI 2021 female coefficients', () => {
  // 142 * (1.0/0.7)^-1.2 * 0.9938^50 * 1.012
  near(run({ sex: 'F', age: '50', scr: '1.0', unit: 'mgdl' }).egfr, 142 * (1 / 0.7) ** -1.2 * 0.9938 ** 50 * 1.012);
  near(run({ sex: 'F', age: '50', scr: '0.5', unit: 'mgdl' }).egfr, 142 * (0.5 / 0.7) ** -0.241 * 0.9938 ** 50 * 1.012);
});
test('Cockcroft-Gault female factor 0.85 with ideal weight', () => {
  const r = run({ sex: 'F', age: '40', weight: '60', height: '160', scr: '1', unit: 'mgdl' });
  const ibw = 45.5 + 0.91 * (160 - 152.4);
  assert.equal(r.weightType, 'ideal');
  near(r.crcl, 100 * ibw / 72 * 0.85);
});
test('weight choice by BMI', () => {
  assert.equal(run({ weight: '45' }).weightType, 'actual');
  assert.equal(run({ weight: '65' }).weightType, 'ideal');
  const o = run({ weight: '90' });
  assert.equal(o.weightType, 'adjusted');
  near(o.weightUsed, o.ibw + 0.4 * (90 - o.ibw));
  // BMI 24.99 stays normal, 25 becomes adjusted
  assert.equal(run({ height: '160', weight: '63,9' }).weightType, 'ideal');
  assert.equal(run({ height: '160', weight: '64' }).weightType, 'adjusted');
});
test('wrong creatinine unit is refused with a hint', () => {
  assert.match(validate(raw({ scr: '1,2' })).errors.scr, /mg\/dL/);
  assert.match(validate(raw({ scr: '106', unit: 'mgdl' })).errors.scr, /µmol\/L/);
});
test('under 18, missing fields and swapped weight/height are refused', () => {
  assert.match(validate(raw({ age: '17' })).errors.age, /18/);
  for (const k of ['age', 'weight', 'height', 'scr', 'sex']) assert.ok(validate(raw({ [k]: '' })).errors[k], k);
  assert.ok(validate(raw({ height: '1,65' })).errors.height);
  assert.ok(validate(raw({ weight: '165', height: '60' })).errors.height);
});
test('label-specific creatinine clearances', () => {
  // Nam 60 tuổi, 100 kg, 170 cm, creatinin 1 mg/dL: hệ số (140 - 60) / 72 = 1,1111
  const r = run({ age: '60', weight: '100', height: '170', scr: '1', unit: 'mgdl' });
  const ibw = 50 + 0.91 * 17.6, k = 80 / 72;
  near(r.crclActual, 100 * k); near(r.crclIdeal, ibw * k); near(r.crclIbw25, ibw * k);
  near(r.crcl, (ibw + 0.4 * (100 - ibw)) * k);
  near(r.crclBsa, r.crcl * 1.73 / Math.sqrt(170 * 100 / 3600));
  // Nhẹ hơn cân nặng lý tưởng: dùng cân nặng thực. Dưới 125% cân nặng lý tưởng: crclIbw25 dùng cân nặng thực
  const thin = run({ age: '60', weight: '50', height: '170', scr: '1', unit: 'mgdl' });
  near(thin.crclIdeal, 50 * k); near(thin.crclIbw25, 50 * k);
  const mid = run({ age: '60', weight: '80', height: '170', scr: '1', unit: 'mgdl' });
  near(mid.crclIbw25, 80 * k); near(mid.crclIdeal, ibw * k);
});
test('Nebraska Medicine weight rule and per-kg clearance', () => {
  const at = weight => renal({ sex: 'M', age: 60, weight, height: 170, scr: 1, unit: 'mgdl' });   // cân nặng lý tưởng 66,016 kg
  assert.equal(at(60).nmWeightType, 'actual');
  assert.equal(at(75).nmWeightType, 'ideal');                                 // BMI 25,95: quy tắc mặc định đã dùng cân nặng hiệu chỉnh
  assert.equal(at(75).weightType, 'adjusted');
  assert.equal(at(79.2).nmWeightType, 'ideal');
  assert.equal(at(79.3).nmWeightType, 'adjusted');
  assert.ok(Math.abs(at(75).crclNm - (80 * 66.016) / 72) < 1e-9);
  assert.ok(Math.abs(at(100).crclNm - (80 * (66.016 + 0.4 * 33.984)) / 72) < 1e-9);
  assert.ok(Math.abs(at(100).crclKg - 80 / 72) < 1e-9);
});
