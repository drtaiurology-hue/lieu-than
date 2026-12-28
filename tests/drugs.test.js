import test from 'node:test';
import assert from 'node:assert/strict';
import { DRUGS, GROUPS } from '../js/drugs.js';
import { readFileSync, readdirSync } from 'node:fs';
import { pickTier, digitsOf, exceedsLimit, dialysisDose, gives, rrtDose } from '../js/dosing.js';
import { FDA_DIALYSIS, NM_DIALYSIS } from '../js/data/dialysis.js';
import { CRRT, PIRRT, NO_ADJUST, FREE, FLOW_ML } from '../js/data/rrt.js';
import { PREGNANCY } from '../js/data/pregnancy.js';


// Mỗi nguồn được kiểm riêng: gộp tên thuốc với dữ liệu của nguồn đó.
const from = key => DRUGS.flatMap(d => d.guides.filter(g => g.key === key).map(g => ({ ...g, id: d.id, name: d.name })));
const FDA = from('fda'), NM = from('nm');
const readCases = file => readFileSync(new URL(file, import.meta.url), 'utf8').trim().split('\n').filter(l => !l.startsWith('#')).flatMap(l => {
  const [d, r, ...rest] = l.split('|');
  return rest.map(c => [d, r, c.slice(0, c.indexOf('=')), c.slice(c.indexOf('=') + 1)]);
});

test('FDA labels: 101 drugs, 51 antibacterials, unique ids, complete sources', () => {
  assert.equal(FDA.length, 101);
  assert.equal(new Set(FDA.map(d => d.id)).size, 101);
  assert.equal(GROUPS.slice(0, 8).flatMap(g => g.drugs).filter(d => d.guides[0].key === 'fda').length, 51);
  for (const d of FDA) {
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
  for (const d of FDA) for (const r of d.regimens) {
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
const CASES = readCases('cases.txt');
test(`${CASES.length} worked cases match the labels`, () => {
  for (const [d, r, v, dose] of CASES) {
    const tier = pickTier(FDA.find(x => x.id === d).regimens.find(x => x.id === r).tiers, Number(v));
    if (['avoid', 'nodata'].includes(dose)) assert.equal(tier.kind, dose, `${d}/${r} at ${v}`);
    else {
      assert.equal(tier.dose, dose, `${d}/${r} at ${v}`);
      assert.ok(!['avoid', 'nodata'].includes(tier.kind), `${d}/${r} at ${v}`);
    }
  }
});
test('every drug and every new regimen has worked cases', () => {
  const seen = new Set(CASES.flatMap(c => [c[0], `${c[0]}/${c[1]}`]));
  assert.deepEqual(FDA.map(d => d.id).filter(id => !seen.has(id)), ['metformin']);   // metformin kiểm ở dưới
  const first20 = 'allopurinol amoxclav cefazolin cefepime cefixime cefpodoxime ceftazidime cefuroxime ciprofloxacin enoxaparin ertapenem fluconazole gabapentin levofloxacin meropenem metformin nitrofurantoin piptazo tmpsmx valacyclovir'.split(' ');
  assert.deepEqual(FDA.filter(d => !first20.includes(d.id)).flatMap(d => d.regimens.map(r => `${d.id}/${r.id}`)).filter(k => !seen.has(k)), []);
});
test('weight-based doses state the same mg/kg in text and in the calculation', () => {
  const num = s => Number(s.replace(',', '.'));
  for (const d of FDA) for (const r of d.regimens) for (const t of r.tiers) {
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
  const ok = (d, r, w) => FDA.find(x => x.id === d).regimens.find(x => x.id === r).weightOk(w);
  for (const [w, id] of [[49.9, 't5'], [50, 't75'], [100, 't75'], [100.1, 't10']])
    assert.deepEqual(['t5', 't75', 't10'].filter(r => ok('fondaparinux', r, w)), [id]);
  assert.equal(ok('fondaparinux', 'pro', 49.9), false);
  assert.equal(ok('edoxaban', 'vte', 60), false);
  assert.equal(ok('edoxaban', 'vte', 60.1), true);
});
test('contraindicated and missing-data tiers are never shown as a dose', () => {
  const kind = (d, r, v) => pickTier(FDA.find(x => x.id === d).regimens.find(x => x.id === r).tiers, v).kind;
  assert.equal(kind('nitrofurantoin', 'uti', 59.9), 'avoid');
  assert.equal(kind('tmpsmx', 'uti', 14.9), 'avoid');
  assert.equal(kind('metformin', 'std', 29.9), 'avoid');
  assert.equal(kind('metformin', 'std', 45), 'reduce');
  assert.equal(kind('metformin', 'std', 45.1), 'usual');
  assert.equal(kind('levofloxacin', 'uti750', 9.9), 'nodata');
  assert.equal(kind('ciprofloxacin', 'uti', 4.9), 'nodata');
  assert.equal(kind('allopurinol', 'stone', 60), 'nodata');
});

/* ---------- Nguồn Nebraska Medicine ---------- */
test('Nebraska Medicine: 137 entries, 188 drugs in all, valid tiers', () => {
  assert.equal(NM.length, 137);
  assert.equal(DRUGS.length, 188);
  assert.equal(new Set(DRUGS.map(d => d.id)).size, 188);
  assert.equal(DRUGS.filter(d => d.guides.length === 2).length, 50);
  for (const d of NM) {
    assert.ok(['crclNm', 'crclKg'].includes(d.metric), d.id);
    assert.match(d.source.section, /^trang \d+$/, d.id);
    assert.equal(d.source.date, 'duyệt 4/2026', d.id);
    assert.equal(new Set(d.regimens.map(r => r.id)).size, d.regimens.length, d.id);
    for (const r of d.regimens) {
      const at = `${d.id}/${r.id}`;
      r.tiers.forEach((t, i) => {
        assert.ok(['usual', 'raise', 'reduce', 'care', 'level', 'avoid', 'nodata'].includes(t.kind), at);
        if (i) assert.ok(t.from < r.tiers[i - 1].from, at);
      });
      assert.equal(r.tiers.at(-1).from, 0, at);
      const usual = r.tiers.findIndex(t => t.kind === 'usual');
      if (r.tiers.length > 1 && at !== 'vancomycin/std') assert.equal(usual, r.tiers[0].kind === 'raise' ? 1 : 0, at);
      if (usual >= 0) assert.equal(r.tiers[usual].dose, r.usual, at);
      for (const x of [r.usual, ...[...r.tiers, r.hd, r.pd].filter(Boolean).map(t => t.dose)]) assert.ok(x && !/undefined|NaN|\[object/.test(x), at);
    }
  }
});
const NM_CASES = readCases('cases-nm.txt');
test(`${NM_CASES.length} worked cases match the Nebraska Medicine table`, () => {
  for (const [d, r, v, dose] of NM_CASES) {
    const g = NM.find(x => x.id === d);
    const tier = pickTier(g.regimens.find(x => x.id === r).tiers, Number(v), digitsOf(g.metric));
    if (['avoid', 'nodata'].includes(dose)) assert.equal(tier.kind, dose, `${d}/${r} at ${v}`);
    else assert.equal(tier.dose, dose, `${d}/${r} at ${v}`);
  }
  const seen = new Set(NM_CASES.map(c => c[0]));
  const twins = ['cimduo', 'delstrigo', 'atripla', 'symfi', 'complera', 'odefsey', 'descovy', 'symtuza', 'genvoya', 'juluca', 'azithromycin', 'artemether'];
  assert.deepEqual(NM.filter(d => d.regimens.some(r => r.tiers.length > 1) && !seen.has(d.id)).map(d => d.id).sort(), [...twins].sort());
});
test('Nebraska Medicine: numbers in doses come from the PDF text or are stated percentages', () => {
  const nums = s => [...s.matchAll(/\d+(?:\.\d+)?/g)].map(m => Number(m[0]));
  const vi = s => nums(s.replace(/(\d)\.(\d{3})(?!\d)/g, '$1$2').replace(/(\d),(\d)/g, '$1.$2'));
  // Đổi cách viết: "daily" thành 24 giờ, "three times weekly" thành 3 lần/tuần, DS thành 160/800 mg, g thành mg
  const reworded = { tedizolid: [24], doravirine: [24], odefsey: [24], atovaquone: [24], letermovir: [24], omadacycline: [2, 24], paxlovid: [24], artemether: [2], ethambutol: [3], pyrazinamide: [3], valganciclovir: [2, 3],
    tenofovir: [2], zanamivir: [1, 2], tmpsmx: [160, 800], flucytosine: [3], gentamicin: [3], cefadroxil: [3], cefdinir: [3], cefuroxime: [2], amoxclav: [3] };
  for (const d of NM) {
    const known = new Set([...nums(d.quote.replace(/(\d),(\d{3})/g, '$1$2')), ...(reworded[d.id] ?? [])]);
    for (const r of d.regimens) for (const t of [...r.tiers, r.hd, r.pd].filter(x => x && !x.from && !x.derived)) {
      if (/%/.test(t.dose)) continue;
      assert.deepEqual(vi(t.dose).filter(n => !known.has(n)), [], `${d.id}/${r.id}: ${t.dose}`);
    }
  }
});
test('Nebraska Medicine: calculated mg/kg is the mg/kg shown', () => {
  for (const d of NM) for (const r of d.regimens) for (const t of [...r.tiers, r.hd, r.pd].filter(Boolean)) {
    const at = `${d.id}/${r.id}: ${t.dose}`;
    const said = [...t.dose.matchAll(/([\d,]+)(?: đến ([\d,]+))? mg\/kg/g)].flatMap(m => [m[1], m[2]].filter(Boolean).map(s => Number(s.replace(',', '.'))));
    const want = [t.firstMgPerKg, t.mgPerKg].flat().filter(Boolean);
    if (want.length) assert.deepEqual(said, want, at);
    if (t.mgPerKg) assert.equal(/\/ngày/.test(t.dose), t.per === 'ngày', at);
  }
});
test('FDA limits are flagged where Nebraska Medicine still gives a dose', () => {
  const limited = NM.flatMap(d => d.regimens.filter(r => r.fdaLimit).map(r => [`${d.id}/${r.id}`, r]));
  assert.deepEqual(limited.map(([k, r]) => `${k} ${r.fdaLimit.below}`).sort(),
    ['dovato/std 30', 'epzicom/std 30', 'posaconazole/iv 50', 'ribavirin/rsv 50', 'triumeq/std 30', 'trizivir/std 50', 'voriconazole/iv 50']);
  for (const [k, r] of limited) {
    assert.match(r.fdaLimit.url, /setid=[0-9a-f-]{36}$/, k);
    assert.match(r.fdaLimit.date, /^\d\d\/\d\d\/202\d$/, k);
    const at = v => exceedsLimit(r, pickTier(r.tiers, v), { [r.fdaLimit.metric]: v });
    assert.deepEqual([at(r.fdaLimit.below), at(r.fdaLimit.below - 0.1)], [false, true], k);
  }
  const rsv = limited.find(([k]) => k === 'ribavirin/rsv')[1];
  assert.equal(exceedsLimit(rsv, pickTier(rsv.tiers, 5), { crclNm: 5 }), false);      // đã ghi chống chỉ định
});

/* ---------- Lọc máu ---------- */
const everyDialysis = f => { for (const d of DRUGS) for (const g of d.guides) for (const r of g.regimens) for (const k of ['hd', 'pd']) f(d, g, r, k, dialysisDose(d.guides, g, r, k)); };
test('dialysis: every choice ends in a dose, a clear "do not use", or a known gap', () => {
  const gaps = new Set();
  everyDialysis((d, g, r, k, { tier, others }) => {
    if (gives(tier) || others.length || tier?.kind === 'avoid') return;
    gaps.add(`${d.id}/${r.id}.${k}`);
  });
  assert.deepEqual([...gaps].sort(), []);    // mọi phác đồ đều có liều, hoặc ghi rõ không dùng
});
test('dialysis: drugs the sources rule out never show a dose of their own', () => {
  const at = (id, key, k, r) => { const d = DRUGS.find(x => x.id === id); const g = d.guides.find(x => x.key === key); return dialysisDose(d.guides, g, g.regimens.find(x => x.id === r) ?? g.regimens[0], k); };
  for (const id of ['eptifibatide', 'fondaparinux', 'edoxaban', 'metformin', 'levocetirizine', 'mirabegron', 'silodosin', 'zoledronic', 'delafloxacin', 'sulopenem', 'gepotidacin', 'trimethoprim', 'tdfftc']) {
    for (const k of ['hd', 'pd']) assert.equal(at(id, 'fda', k).tier.kind, 'avoid', `${id}.${k}`);
  }
  for (const r of ['vte', 'ext', 'ortho', 'med']) assert.equal(at('rivaroxaban', 'fda', 'hd', r).tier.kind, 'avoid');
  for (const r of ['ext7', 'ext5']) for (const id of ['gentamicin', 'tobramycin']) for (const k of ['hd', 'pd']) assert.doesNotMatch(at(id, 'nm', k, r).tier.dose, /(^|\s)[57] mg\/kg/);
  assert.equal(at('taf', 'nm', 'pd').tier.kind, 'avoid'); assert.equal(at('descovy', 'nm', 'pd').tier.kind, 'avoid');
});
test('dialysis: keys match regimens and numbers come from the label', () => {
  for (const [map, key] of [[FDA_DIALYSIS, 'fda'], [NM_DIALYSIS, 'nm']]) for (const [id, regs] of Object.entries(map)) {
    const g = DRUGS.find(d => d.id === id)?.guides.find(x => x.key === key);
    assert.ok(g, id);
    for (const [r, v] of Object.entries(regs)) {
      assert.ok(r === '*' || g.regimens.some(x => x.id === r), `${id}/${r}`);
      for (const k of Object.keys(v)) assert.ok(['hd', 'pd'].includes(k), `${id}/${r}.${k}`);
    }
  }
  const nums = s => [...s.replace(/(\d),(\d{3})(?!\d)/g, '$1$2').matchAll(/\d+(?:\.\d+)?/g)].map(m => Number(m[0]));
  const vi = s => nums(s.replace(/(\d),(\d)/g, '$1.$2'));
  // Liều tính từ phần nhãn không nằm trong câu trích: tỉ lệ của liều thường, bậc 15 đến 29, cột lọc màng bụng, thể tích hỗn dịch, cách đọc bằng chữ
  const worked = { cefpodoxime: [100, 200, 400], cefuroxime: [250, 500], cefuroximeiv: [750], dalbavancin: [1500], colchicine: [2], cefotetan: [250, 500, 750, 1.5], cefixime: [260, 200, 400], ceftazavi: [0.94, 48, 5, 24, 6, 15], imipenem: [200, 500, 6, 12],
    aztreonam: [250], oseltamivir: [], peramivir: [100], fluconazole: [50, 200, 100, 25, 400], ceftolozane: [2.25, 450], levetiracetam: [], daptomycin: [], cefiderocol: [] };
  for (const d of FDA) for (const r of d.regimens) for (const k of ['hd', 'pd']) {
    const t = r[k];
    if (!t || t.from || t.derived || t.kind === 'nodata' || d.id === 'moxifloxacin') continue;
    const known = new Set([...nums(d.dialysisQuote ?? ''), ...vi(r.tiers.at(-1).dose), ...(worked[d.id] ?? []), 1, 24]);
    assert.ok(d.dialysisQuote, d.id);
    assert.deepEqual(vi(t.dose).filter(n => !known.has(n)), [], `${d.id}/${r.id}.${k}: ${t.dose}`);
  }
});
test('no text sends the reader elsewhere for a dose', () => {
  const root = new URL('../', import.meta.url);
  for (const f of ['index.html', 'js/app.js', 'js/dosing.js', ...readdirSync(new URL('js/data/', root)).map(x => `js/data/${x}`)]) {
    assert.doesNotMatch(readFileSync(new URL(f, root), 'utf8'), /hội chẩn|tra nhãn|không đưa liều|hỏi dược sĩ/i, f);
  }
});

/* ---------- Thai kỳ ---------- */
test('pregnancy: every drug has one answer with a working source', () => {
  const ids = DRUGS.map(d => d.id);
  assert.deepEqual(Object.keys(PREGNANCY).filter(id => !ids.includes(id)), []);
  assert.deepEqual(ids.filter(id => !PREGNANCY[id]), []);
  for (const [id, p] of Object.entries(PREGNANCY)) {
    assert.ok(['ok', 'care', 'avoid'].includes(p.kind), `${id}: ${p.kind}`);
    assert.ok(p.text.length > 60 && p.text.endsWith('.'), id);
    assert.match(p.from.url, /^https:\/\/(dailymed\.nlm\.nih\.gov|pubmed\.ncbi\.nlm\.nih\.gov|pmc\.ncbi\.nlm\.nih\.gov)\//, id);
    assert.ok(p.from.title.length > 10, id);
    assert.doesNotMatch(p.text, /hội chẩn|tra nhãn|hỏi dược sĩ|chưa có trong ứng dụng/i, id);
  }
  // Vài câu trả lời phải đúng hướng
  const kind = id => PREGNANCY[id].kind;
  for (const id of ['amoxicillin', 'cephalexin', 'azithromycin', 'acyclovir', 'enoxaparin', 'levetiracetam']) assert.equal(kind(id), 'ok', id);
  for (const id of ['doxycycline', 'ribavirin', 'topiramate', 'lisinopril', 'ganciclovir', 'valganciclovir', 'fluconazole', 'telavancin', 'primaquine', 'dabigatran', 'genvoya']) assert.equal(kind(id), 'avoid', id);
  for (const id of ['gentamicin', 'levofloxacin', 'vancomycin', 'tmpsmx', 'nitrofurantoin']) assert.equal(kind(id), 'care', id);
});

/* ---------- Lọc máu liên tục và kéo dài ---------- */
test('CRRT and PIRRT tables: ids exist, three flow rates, every line has a dose', () => {
  const ids = new Set(DRUGS.map(d => d.id));
  for (const [id, data] of Object.entries(CRRT)) {
    assert.ok(ids.has(id), id);
    assert.ok(data.from?.url.startsWith('https://'), id);
    for (const it of [...data.items, ...(data.cvvh ?? [])]) {
      assert.equal(it.doses.length, 3, `${id}/${it.name}`);
      for (const t of it.doses) assert.ok(t.dose?.length > 3, `${id}/${it.name}`);
      if (it.load) assert.ok(it.load.dose.startsWith('Liều nạp'), `${id}/${it.name}`);
    }
  }
  for (const [id, data] of Object.entries(PIRRT)) {
    assert.ok(ids.has(id), id);
    assert.ok(data.from?.url.startsWith('https://'), id);
    for (const it of data.items) assert.ok(it.dose?.length > 3, `${id}/${it.name}`);
  }
  for (const [id, from] of Object.entries(NO_ADJUST)) {
    assert.ok(ids.has(id), id);
    assert.ok(from.url.startsWith('https://'), id);
    assert.ok(!CRRT[id] && !PIRRT[id], `${id} vừa có bảng vừa ghi không cần chỉnh`);
  }
  for (const [id, f] of Object.entries(FREE)) {
    assert.ok(ids.has(id), id);
    assert.ok(f > 0 && f <= 1, `${id}: ${f}`);
    assert.ok(!NO_ADJUST[id], `${id} đã ghi không cần chỉnh thì không cần suy ra`);
  }
  // Lưu lượng dịch lọc đổi ra mL/phút
  assert.deepEqual(FLOW_ML.map(x => Math.round(x)), [17, 33, 50]);
});

test('CRRT and PIRRT: every drug ends in a dose, a clear "do not use", or says there is none', () => {
  const r = { bsa: 1.7 };
  const gaps = [];
  for (const d of DRUGS) for (const g of d.guides) for (const r2 of g.regimens) for (const mode of ['crrt', 'pirrt']) {
    const res = rrtDose(d, g, r2, mode, 1, r, 60);
    const ok = res.how === 'published' ? res.items.every(it => (mode === 'crrt' ? it.doses[1].dose : it.dose).length > 3)
      : ['noadjust', 'avoid', 'derived', 'fromHd'].includes(res.how);
    if (!ok) gaps.push(`${d.id}/${r2.id}.${mode}:${res.how}`);
  }
  assert.deepEqual(gaps.sort(), []);
});
