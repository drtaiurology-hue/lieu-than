import test from 'node:test';
import assert from 'node:assert/strict';
import { DRUGS, GROUPS } from '../js/drugs.js';
import { readFileSync } from 'node:fs';
import { pickTier } from '../js/dosing.js';

test('100 drugs, 50 antibacterials, unique ids, complete sources', () => {
  assert.equal(DRUGS.length, 100);
  assert.equal(new Set(DRUGS.map(d => d.id)).size, 100);
  assert.equal(GROUPS.slice(0, 8).reduce((n, g) => n + g.drugs.length, 0), 50);
  for (const d of DRUGS) {
    assert.ok(['crcl', 'egfr', 'egfrBsa', 'crclActual', 'crclIdeal', 'crclIbw25', 'crclBsa'].includes(d.metric), d.id);
    assert.match(d.source.url, /setid=[0-9a-f-]{36}$/, d.id);
    assert.match(d.source.date, /^\d\d\/\d\d\/202\d$/, d.id);
    assert.ok(d.source.section && d.quote.length > 40, d.id);
    assert.equal(new Set(d.regimens.map(r => r.id)).size, d.regimens.length, d.id);
  }
});
// Ba thuốc có bậc riêng khi thanh thải cao hơn bình thường.
const ABOVE_USUAL = { 'cefiderocol/std': 'raise', 'ceftobiprole/skin': 'raise', 'ceftobiprole/sab': 'raise', 'edoxaban/af': 'avoid' };
test('tiers descend to 0, start with the usual dose unless listed, and cover every value', () => {
  for (const d of DRUGS) for (const r of d.regimens) {
    const at = `${d.id}/${r.id}`;
    r.tiers.forEach((t, i) => {
      assert.ok(['usual', 'reduce', 'raise', 'avoid', 'nodata'].includes(t.kind), at);
      assert.ok(t.dose && !/undefined|NaN/.test(t.dose), at);
      if (i) assert.ok(t.from < r.tiers[i - 1].from, at);
    });
    assert.equal(r.tiers.at(-1).from, 0, at);
    const usual = r.tiers.findIndex(t => t.kind === 'usual');
    assert.equal(usual, ABOVE_USUAL[at] ? 1 : 0, at);
    assert.equal(r.tiers[0].kind, ABOVE_USUAL[at] ?? 'usual', at);
    assert.equal(r.tiers[usual].dose, r.usual, at);
    for (let v = 0; v <= 150; v += 0.1) assert.ok(pickTier(r.tiers, v), `${at} ${v}`);
  }
});
const CASES = readFileSync(new URL('cases.txt', import.meta.url), 'utf8').trim().split('\n').filter(l => !l.startsWith('#')).flatMap(l => {
  const [d, r, ...rest] = l.split('|');
  return rest.map(c => [d, r, c.slice(0, c.indexOf('=')), c.slice(c.indexOf('=') + 1)]);
});
test(`${CASES.length} worked cases match the labels`, () => {
  for (const [d, r, v, dose] of CASES) {
    const tier = pickTier(DRUGS.find(x => x.id === d).regimens.find(x => x.id === r).tiers, Number(v));
    if (['avoid', 'nodata'].includes(dose)) assert.equal(tier.kind, dose, `${d}/${r} at ${v}`);
    else {
      assert.equal(tier.dose, dose, `${d}/${r} at ${v}`);
      assert.ok(!['avoid', 'nodata'].includes(tier.kind), `${d}/${r} at ${v}`);
    }
  }
});
test('every drug and every new regimen has worked cases', () => {
  const seen = new Set(CASES.flatMap(c => [c[0], `${c[0]}/${c[1]}`]));
  assert.deepEqual(DRUGS.map(d => d.id).filter(id => !seen.has(id)), ['metformin']);   // metformin kiểm ở dưới
  const first20 = 'allopurinol amoxclav cefazolin cefepime cefixime cefpodoxime ceftazidime cefuroxime ciprofloxacin enoxaparin ertapenem fluconazole gabapentin levofloxacin meropenem metformin nitrofurantoin piptazo tmpsmx valacyclovir'.split(' ');
  assert.deepEqual(DRUGS.filter(d => !first20.includes(d.id)).flatMap(d => d.regimens.map(r => `${d.id}/${r.id}`)).filter(k => !seen.has(k)), []);
});
test('weight-based doses state the same mg/kg in text and in the calculation', () => {
  const num = s => Number(s.replace(',', '.'));
  for (const d of DRUGS) for (const r of d.regimens) for (const t of r.tiers) {
    const at = `${d.id}/${r.id}/${t.from}`;
    if (t.kind === 'avoid' || t.kind === 'nodata') { assert.ok(!t.mgPerKg && !t.firstMgPerKg, at); continue; }
    const said = [...t.dose.matchAll(/([\d,]+)(?: đến ([\d,]+))? mg\/kg(?!\/phút)/g)].flatMap(m => [m[1], m[2]].filter(Boolean).map(num));
    const pct = t.dose.match(/(\d+)% liều này/);
    const want = [t.firstMgPerKg, ...(pct ? [] : [t.mgPerKg].flat()), t.perCl && t.perCl * 100].filter(Boolean);
    assert.deepEqual(said, want, at);
    if (pct) assert.ok(Math.abs(t.mgPerKg - (t.firstMgPerKg * pct[1]) / 100) < 1e-9, at);
    if (t.mgPerKg || t.perCl) assert.equal(/\/ngày/.test(t.dose), t.per === 'ngày', at);
  }
});
test('weight-banded regimens flag a mismatched weight', () => {
  const ok = (d, r, w) => DRUGS.find(x => x.id === d).regimens.find(x => x.id === r).weightOk(w);
  for (const [w, id] of [[49.9, 't5'], [50, 't75'], [100, 't75'], [100.1, 't10']])
    assert.deepEqual(['t5', 't75', 't10'].filter(r => ok('fondaparinux', r, w)), [id]);
  assert.equal(ok('fondaparinux', 'pro', 49.9), false);
  assert.equal(ok('edoxaban', 'vte', 60), false);
  assert.equal(ok('edoxaban', 'vte', 60.1), true);
});
test('contraindicated and missing-data tiers are never shown as a dose', () => {
  const kind = (d, r, v) => pickTier(DRUGS.find(x => x.id === d).regimens.find(x => x.id === r).tiers, v).kind;
  assert.equal(kind('nitrofurantoin', 'uti', 59.9), 'avoid');
  assert.equal(kind('tmpsmx', 'uti', 14.9), 'avoid');
  assert.equal(kind('metformin', 'std', 29.9), 'avoid');
  assert.equal(kind('metformin', 'std', 45), 'reduce');
  assert.equal(kind('metformin', 'std', 45.1), 'usual');
  assert.equal(kind('levofloxacin', 'uti750', 9.9), 'nodata');
  assert.equal(kind('ciprofloxacin', 'uti', 4.9), 'nodata');
  assert.equal(kind('allopurinol', 'stone', 60), 'nodata');
});
