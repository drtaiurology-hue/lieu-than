import { validate, renal } from './calc.js';
import { recommend, conflicting, exceedsLimit, searchDrugs, tierLabel, pickTier, roundTo, digitsOf, doseWeight, doseMg } from './dosing.js';
import { DRUGS, GROUPS, SOURCES, REVIEWED_BY } from './drugs.js';

const $ = id => document.getElementById(id);
const form = $('form');
const vi = (n, d = 1) => n.toFixed(d).replace('.', ',');

export const METRICS = {
  crcl: { name: 'ClCr', long: 'ClCr (Cockcroft-Gault)', unit: 'mL/phút' },
  egfr: { name: 'eGFR', long: 'eGFR (CKD-EPI 2021)', unit: 'mL/phút/1,73 m²' },
  egfrBsa: { name: 'eGFR theo BSA', long: 'eGFR theo BSA thực', unit: 'mL/phút' },
  crclActual: { name: 'ClCr theo cân nặng thực', long: 'ClCr theo cân nặng thực', unit: 'mL/phút' },
  crclIdeal: { name: 'ClCr theo cân nặng lý tưởng', long: 'ClCr theo cân nặng lý tưởng', unit: 'mL/phút' },
  crclIbw25: { name: 'ClCr theo cân nặng nhãn quy định', long: 'ClCr theo cân nặng nhãn quy định', unit: 'mL/phút' },
  crclBsa: { name: 'ClCr theo 1,73 m²', long: 'ClCr quy về 1,73 m²', unit: 'mL/phút/1,73 m²' },
  crclNm: { name: 'ClCr', long: 'ClCr theo Nebraska Medicine', unit: 'mL/phút' },
  crclKg: { name: 'ClCr cho mỗi kg', long: 'ClCr cho mỗi kg cân nặng', unit: 'mL/phút/kg' },
};
const WEIGHTS = { actual: 'cân nặng thực', ideal: 'cân nặng lý tưởng', adjusted: 'cân nặng hiệu chỉnh' };
const KINDS = { usual: 'Không cần chỉnh liều', reduce: 'Liều hiệu chỉnh', raise: 'Tăng liều do thanh thải cao', care: 'Thận trọng', level: 'Chỉnh theo nồng độ thuốc trong máu', avoid: 'Không dùng', nodata: 'Không có dữ liệu' };
const DIALYSIS = { hd: 'Thận nhân tạo (HD)', pd: 'Lọc màng bụng (PD)' };
const WARN = {
  aki: 'Creatinin chưa ổn định: ClCr và eGFR không phản ánh đúng chức năng thận. Hội chẩn dược lâm sàng, đánh giá lại hằng ngày.',
  pregnancy: 'Thai kỳ: các công thức này chưa được thẩm định, và ứng dụng không xét an toàn của thuốc cho thai.',
  muscle: 'Khối cơ bất thường: creatinin có thể ước tính sai chức năng thận. Cân nhắc cystatin C hoặc đo ClCr nước tiểu 24 giờ.',
};

// Tạo phần tử; văn bản luôn đi qua textContent.
function el(tag, attrs = {}, ...kids) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null) node.setAttribute(k, v);
  node.append(...kids.filter(k => k != null));
  return node;
}

let drug = null;
// Nguồn đang chọn; thuốc chỉ có một nguồn thì dùng nguồn đó.
const currentGuide = () => drug && (drug.guides.find(g => g.key === new FormData(form).get('source')) ?? drug.guides[0]);
const touched = new Set();

/* ---------- Chọn thuốc ---------- */
const input = $('drug');
const list = $('drug-list');
let active = -1;

function closeList() {
  list.hidden = true;
  active = -1;
  input.setAttribute('aria-expanded', 'false');
  input.removeAttribute('aria-activedescendant');
}
function openList() {
  const found = searchDrugs(DRUGS, drug ? '' : input.value);
  const option = d => {
    const li = el('li', { role: 'option', id: `opt-${d.id}`, 'aria-selected': 'false' }, d.name);
    if (d.aliases.length) li.append(el('small', {}, d.aliases.join(', ')));
    li.addEventListener('pointerdown', e => e.preventDefault());   // giữ focus để không đóng danh sách trước khi chọn
    li.addEventListener('click', () => choose(d));
    return li;
  };
  list.replaceChildren(...GROUPS.flatMap(g => {
    const items = found.filter(d => d.group === g.name);
    return items.length ? [el('li', { role: 'presentation', class: 'group' }, g.name), ...items.map(option)] : [];
  }));
  list.scrollTop = 0;
  active = -1;
  list.hidden = !found.length;
  input.setAttribute('aria-expanded', String(!!found.length));
  $('drug-error').textContent = found.length ? '' : `Không có dữ liệu cho “${input.value.trim()}”. Ứng dụng không suy đoán liều, hãy tra nhãn thuốc.`;
}
function fillRegimens() {
  $('regimen').replaceChildren(...currentGuide().regimens.map(r => el('option', { value: r.id }, r.name)));
  $('regimen-field').hidden = false;
}
function hideChoices() {
  drug = null;
  $('regimen-field').hidden = $('source-field').hidden = true;
}
function choose(d) {
  drug = d;
  input.value = d.name;
  $('drug-error').textContent = '';
  $('source-field').hidden = d.guides.length < 2;
  fillRegimens();
  closeList();
  input.blur();
  render();
}
input.addEventListener('focus', () => { input.select(); openList(); });
input.addEventListener('input', () => {
  hideChoices();                      // sửa tên là bỏ kết quả của thuốc cũ
  openList();
  render();
});
// Gõ đúng tên hoặc biệt dược thì coi như đã chọn.
function acceptTyped() {
  const typed = input.value.trim().toLowerCase();
  const exact = drug ? [] : DRUGS.filter(d => [d.name, ...d.aliases].some(n => n.toLowerCase() === typed));
  if (exact.length === 1) choose(exact[0]);
  closeList();
}
input.addEventListener('blur', acceptTyped);
input.addEventListener('change', acceptTyped);
input.addEventListener('keydown', e => {
  const items = [...list.querySelectorAll('[role=option]')];
  if (e.key === 'Escape') return closeList();
  if (e.key === 'Enter') {
    e.preventDefault();
    const pick = items[active] ?? (items.length === 1 ? items[0] : null);
    if (!list.hidden && pick) pick.click();
    return;
  }
  if (!['ArrowDown', 'ArrowUp'].includes(e.key) || !items.length) return;
  e.preventDefault();
  active = (active + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
  items.forEach((li, i) => li.setAttribute('aria-selected', String(i === active)));
  items[active].scrollIntoView({ block: 'nearest' });
  input.setAttribute('aria-activedescendant', items[active].id);
});

/* ---------- Kết quả ---------- */
// Dòng quy đổi mg/kg ra mg, đặt ngay dưới liều.
function amountLine(tier, kg, type, value) {
  const mg = doseMg(tier, kg, value);
  if (!mg) return null;
  const each = mg.range && `${mg.range.map(n => vi(n, 0)).join(' đến ')} mg mỗi ${mg.per}`;
  const amounts = [mg.first && `${vi(mg.first, 0)} mg liều đầu`, each && (mg.first ? `sau đó ${each}` : each)].filter(Boolean).join(', ');
  return el('p', { class: 'amount' }, `≈ ${amounts}`, el('small', {}, `Theo ${WEIGHTS[type]} ${vi(kg)} kg`));
}

function scale(tiers, value, digits) {
  const top = tiers.length > 1 ? tiers[0].from : 60;
  const max = Math.max(top * 1.45, Math.min(value * 1.08, top * 2.2));
  const x = v => Math.min(98, Math.max(2, (v / max) * 100));
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 100 18');
  svg.setAttribute('preserveAspectRatio', 'none');
  svg.setAttribute('aria-hidden', 'true');
  const rect = (cls, a, w) => {
    const r = document.createElementNS(ns, 'rect');
    for (const [k, v] of Object.entries({ class: cls, x: a, y: 0, width: w, height: 18 })) r.setAttribute(k, v);
    svg.append(r);
  };
  tiers.forEach((t, i) => {
    const hi = i ? (tiers[i - 1].from / max) * 100 : 100;
    const lo = (t.from / max) * 100;
    rect(`${t.kind}-seg`, lo, hi - lo);
    if (i) rect('seg-gap', hi - 0.35, 0.7);
  });
  rect('here', x(value) - 0.8, 1.6);

  const box = el('div', { class: 'scale' }, svg);
  const mark = el('span', { class: 'mark' }, vi(roundTo(value, digits), digits));
  mark.style.left = `${Math.min(94, Math.max(6, x(value)))}%`;
  box.append(mark);
  // Nhiều bậc sát nhau: ưu tiên ghi hai ngưỡng của bậc hiện tại, bỏ các số sẽ chồng lên nhau.
  const i = tiers.indexOf(pickTier(tiers, value, digits));
  const placed = [];
  for (const t of [tiers[i], tiers[i - 1], ...tiers]) {
    const at = t?.from && (t.from / max) * 100;
    if (!at || placed.some(p => Math.abs(p - at) < 8)) continue;
    placed.push(at);
    const tick = el('span', { class: 'tick' }, String(t.from).replace('.', ','));
    tick.style.left = `${at}%`;
    box.append(tick);
  }
  return box;
}

function valueRows(r, metric) {
  const row = (key, note) => el('tr', { class: metric === key ? 'used' : null },
    el('th', { scope: 'row' }, METRICS[key].long, el('small', {}, [metric === key ? 'Dùng để chỉnh liều' : '', note].filter(Boolean).join('. '))),
    el('td', {}, vi(roundTo(r[key], digitsOf(key)), digitsOf(key)), el('small', {}, METRICS[key].unit)));
  const bsa = `BSA ${vi(r.bsa, 2)} m²`;
  const own = { crclActual: 'Theo nhãn thuốc này', crclIdeal: 'Hoặc cân nặng thực nếu thấp hơn', crclIbw25: 'Lý tưởng nếu cân nặng thực vượt từ 25%, còn lại là thực', crclBsa: bsa,
    crclNm: `Theo ${WEIGHTS[r.nmWeightType]} ${vi(r.nmWeight)} kg`, crclKg: 'Cockcroft-Gault' }[metric];
  const same = metric === 'crclNm' && r.nmWeightType === r.weightType;   // hai quy tắc cân nặng cho cùng một số
  return el('table', { class: 'values' }, own ? row(metric, own) : null,
    same ? null : row('crcl', `Theo ${WEIGHTS[r.weightType]} ${vi(r.weightUsed)} kg`), row('egfr', ''), row('egfrBsa', bsa));
}

function sourceLine({ key, source }) {
  return el('p', { class: 'source' }, 'Nguồn: ',
    el('a', { href: source.url, target: '_blank', rel: 'noopener noreferrer' }, source.title), `, ${source.section}, ${key === 'fda' ? 'bản ' : ''}${source.date}.`);
}

// Nhãn FDA hạn chế thuốc trong khi Nebraska Medicine vẫn cho liều (thuốc không có bảng liều riêng theo nhãn FDA).
const limitLine = ({ what, title, date, url }) => ['Nhãn FDA ', what, '. ', el('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, `Nhãn ${title}, bản ${date}`), '.'];

// Liều khi lọc máu: nguồn Nebraska Medicine, và nhãn FDA khi nhãn có nêu.
function dialysisDoses(regimen, kg, type, source) {
  if (!regimen.hd && !regimen.pd) return [el('p', { class: 'alert stop' }, 'Tài liệu không nêu liều khi lọc máu cho lựa chọn này. Hội chẩn dược lâm sàng.')];
  return [...Object.entries(DIALYSIS).flatMap(([k, name]) => [
    el('p', { class: 'dose-kind reduce' }, name),
    el('p', { class: `dose dialysis ${regimen[k]?.kind ?? ''}` }, regimen[k]?.dose ?? 'Tài liệu không nêu'),
    regimen[k] ? amountLine(regimen[k], kg, type) : null,
  ]), el('p', { class: 'note' }, source === 'nm' ? 'Lọc máu liên tục (CRRT) có hướng dẫn riêng, không nằm trong ứng dụng.' : 'Nhãn không nêu liều khi lọc máu liên tục (CRRT).')].filter(Boolean);
}

function render() {
  const data = new FormData(form);
  const raw = { sex: data.get('sex'), unit: data.get('unit') };
  for (const k of ['age', 'weight', 'height', 'scr']) raw[k] = $(k).value;
  $('pregnancy-chip').hidden = raw.sex !== 'F';

  const { errors, values } = validate(raw);
  for (const k of ['age', 'weight', 'height', 'scr']) {
    const show = touched.has(k) && raw[k].trim() ? errors[k] : null;
    $(`${k}-error`).textContent = show ?? '';
    $(k).setAttribute('aria-invalid', String(!!show));
  }

  const out = $('result');
  if (Object.keys(errors).length) {
    const names = { sex: 'giới', age: 'tuổi', weight: 'cân nặng', height: 'chiều cao', scr: 'creatinin' };
    out.replaceChildren(el('p', { class: 'hint' }, `Cần nhập đúng ${Object.keys(names).filter(k => errors[k]).map(k => names[k]).join(', ')} để tính.`));
    return;
  }

  const r = renal(values);
  const flags = Object.fromEntries(['dialysis', 'aki', 'muscle'].map(k => [k, data.has(k)]));
  flags.pregnancy = raw.sex === 'F' && data.has('pregnancy');
  const nodes = [];
  const shortNote = values.height < 152.4 && r.weightType !== 'actual'
    ? [el('p', { class: 'note' }, 'Chiều cao dưới 152,4 cm: cân nặng lý tưởng theo Devine kém tin cậy. Thận trọng khi ClCr gần ngưỡng chỉnh liều.')] : [];

  if (!drug) {
    nodes.push(...['aki', 'pregnancy', 'muscle'].filter(k => flags[k]).map(k => el('p', { class: 'alert' }, WARN[k])));
    nodes.push(el('p', { class: 'hint' }, 'Chọn thuốc để xem liều.'), valueRows(r, null), ...shortNote);
    out.replaceChildren(...nodes);
    return;
  }

  const guide = currentGuide();
  const regimen = guide.regimens.find(g => g.id === $('regimen').value) ?? guide.regimens[0];
  const rec = recommend(guide, regimen, r, flags);
  const { kg, type } = doseWeight(guide, r, values.weight);
  const notes = [regimen.note, guide.note].filter(Boolean).map(n => el('p', { class: 'note' }, n));
  nodes.push(...rec.warnings.map(k => el('p', { class: 'alert' }, WARN[k])));
  nodes.push(el('p', { class: 'for' }, `${drug.name}. ${regimen.name}`));
  if (regimen.weightOk && !regimen.weightOk(values.weight)) nodes.push(el('p', { class: 'alert stop' }, `Cân nặng ${vi(values.weight)} kg không thuộc mức liều đang chọn. Chọn lại ở ô “Chỉ định, mức liều”.`));
  if (rec.withheld && (guide.key === 'nm' || regimen.hd)) {
    nodes.push(...dialysisDoses(regimen, kg, type, guide.key), el('p', { class: 'usual-line' }, `Liều thường: ${regimen.usual}`), ...notes);
  } else if (rec.withheld) {
    nodes.push(el('p', { class: 'alert stop' }, 'Người bệnh lọc máu: ClCr và eGFR không áp dụng nên ứng dụng không đưa liều. Tra mục lọc máu trên nhãn thuốc.'));
    if (drug.guides.some(g => g.regimens.some(x => x.hd || x.pd))) nodes.push(el('p', { class: 'note' }, 'Nguồn Nebraska Medicine có liều khi lọc máu cho thuốc này. Chọn ở ô “Nguồn liều”.'));
  } else {
    const { tier } = rec;
    const other = conflicting(drug.guides, guide, tier, r);
    if (other) nodes.push(el('p', { class: 'alert stop' }, `${SOURCES[other.key]} ghi không dùng thuốc này ở mức chức năng thận của người bệnh. Hai nguồn khác nhau, cân nhắc trước khi kê đơn.`));
    if (exceedsLimit(regimen, tier, r)) nodes.push(el('p', { class: 'alert stop' }, ...limitLine(regimen.fdaLimit), ' Hai nguồn khác nhau, cân nhắc trước khi kê đơn.'));
    nodes.push(
      el('p', { class: `dose-kind ${tier.kind}` }, tier.label ?? KINDS[tier.kind]),
      el('p', { class: `dose ${tier.kind}` }, tier.dose));
    const amount = amountLine(tier, kg, type, rec.value);
    if (amount) nodes.push(amount);
    if (tier.kind !== 'usual') nodes.push(el('p', { class: 'usual-line' }, `Liều thường: ${regimen.usual}`));
    if (regimen.tiers.length > 1) nodes.push(scale(regimen.tiers, rec.value, digitsOf(guide.metric)));
    nodes.push(valueRows(r, guide.metric), ...shortNote, ...notes);
  }
  nodes.push(sourceLine(guide));
  if (!REVIEWED_BY) nodes.push(el('p', { class: 'source' }, 'Dược sĩ lâm sàng chưa duyệt bảng liều này. Đối chiếu tài liệu gốc trước khi kê đơn.'));
  out.replaceChildren(...nodes);
}

form.addEventListener('input', e => {
  if (e.target === input) return;
  if (e.target.name === 'source') fillRegimens();
  render();
});
form.addEventListener('focusout', e => { if (e.target.id) { touched.add(e.target.id); render(); } });
form.addEventListener('submit', e => e.preventDefault());
form.addEventListener('reset', () => {
  hideChoices();
  touched.clear();
  $('drug-error').textContent = '';
  setTimeout(() => { render(); scrollTo(0, 0); });
});

/* ---------- Bảng liều để thẩm định ---------- */
function renderTable() {
  const head = REVIEWED_BY
    ? el('p', {}, `Bảng liều do ${REVIEWED_BY} duyệt.`)
    : el('p', { class: 'alert' }, 'Dược sĩ lâm sàng chưa duyệt bảng liều này. So từng dòng với tài liệu gốc trước khi dùng cho người bệnh.');
  const part = d => {
    const m = METRICS[d.metric];
    return [
      el('p', { class: 'source' }, el('strong', {}, SOURCES[d.key]), `. Chỉnh theo ${m.name}, ${m.unit}`),
      ...d.regimens.flatMap(r => [
        el('h3', {}, r.name),
        el('p', { class: 'note' }, `Liều thường: ${r.usual}`),
        el('table', {}, ...r.tiers.map((t, i) => el('tr', {},
          el('th', { scope: 'row' }, tierLabel(r.tiers, i)),
          el('td', { class: t.kind }, t.label ? `${t.label}: ${t.dose}` : t.dose))),
          ...Object.keys(DIALYSIS).filter(k => r[k]).map(k => el('tr', {}, el('th', { scope: 'row' }, k.toUpperCase()), el('td', { class: r[k].kind }, r[k].dose)))),
        r.note ? el('p', { class: 'note' }, r.note) : null,
        r.fdaLimit ? el('p', { class: 'note' }, ...limitLine(r.fdaLimit)) : null,
      ].filter(Boolean)),
      d.note ? el('p', { class: 'note' }, d.note) : null,
      sourceLine(d),
      el('p', { class: 'quote' }, 'Nguyên văn: ', el('q', { lang: 'en' }, d.quote)),
    ].filter(Boolean);
  };
  const sheet = d => el('details', { class: 'sheet' }, el('summary', {}, d.name), ...d.guides.flatMap(part));
  $('view-table').replaceChildren(head, ...GROUPS.flatMap(g => [el('h2', {}, g.name), ...g.drugs.map(sheet)]));
}

for (const b of document.querySelectorAll('.tabs button')) {
  b.addEventListener('click', () => {
    for (const o of document.querySelectorAll('.tabs button')) o.toggleAttribute('aria-current', o === b);
    b.setAttribute('aria-current', 'page');
    for (const v of ['calc', 'table']) $(`view-${v}`).hidden = v !== b.dataset.view;
    scrollTo(0, 0);
  });
}

addEventListener('beforeprint', () => { for (const d of document.querySelectorAll('.sheet')) d.open = true; });

renderTable();
render();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
