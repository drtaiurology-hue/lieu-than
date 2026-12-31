import { validate, renal } from './calc.js';
import { recommend, conflicting, dialysisDose, dialysisConflict, elsewhere, gives, exceedsLimit, searchDrugs, tierLabel, pickTier, roundTo, digitsOf, doseWeight, doseMg, rrtDose, flowName } from './dosing.js';
import { DRUGS, GROUPS, SOURCES, REVIEWED_BY } from './drugs.js';
import { PREGNANCY, PREGNANCY_NOTE } from './data/pregnancy.js';
import { FLOW_NAME, FLOW_ML, PISTOLESI, CRRT, PIRRT, NO_ADJUST, FREE } from './data/rrt.js';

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
const RRT_NAME = { ...DIALYSIS, crrt: 'Lọc máu liên tục (CRRT)', pirrt: 'Lọc máu kéo dài (PIRRT, SLED)' };
const PREG_KIND = { ok: 'usual', care: 'care', avoid: 'avoid' };
const PREG_LABEL = { ok: 'Thai kỳ: dùng được khi có chỉ định', care: 'Thai kỳ: chỉ dùng khi lợi ích vượt nguy cơ', avoid: 'Thai kỳ: tránh dùng' };
const WARN = {
  aki: 'Creatinin chưa ổn định: chức năng thận thực thường thấp hơn ClCr khi creatinin đang tăng và cao hơn khi creatinin đang giảm. Nhập creatinin lần trước và số giờ cách nhau để ứng dụng tính thanh thải động học; nhập lại mỗi khi có kết quả mới.',
  pregnancy: 'Thai kỳ: các công thức ước tính chức năng thận chưa được thẩm định cho thai kỳ. Phần an toàn cho thai của thuốc này nằm ngay dưới liều.',
  muscle: 'Khối cơ bất thường: creatinin có thể ước tính sai chức năng thận. Nhập cystatin C hoặc thanh thải creatinin đo từ nước tiểu 24 giờ để ứng dụng tính lại.',
};

// Tạo phần tử; văn bản luôn đi qua textContent.
function el(tag, attrs = {}, ...kids) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null) node.setAttribute(k, v);
  node.append(...kids.filter(k => k != null));
  return node;
}

const FIELDS = ['age', 'weight', 'height', 'scr', 'scrPrev', 'hours', 'cys', 'measured'];
// Ô nhập thêm thuộc về tình huống nào.
const PANELS = { dialysis: [], aki: ['scrPrev', 'hours'], muscle: ['cys', 'measured'] };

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
  $('drug-error').textContent = found.length ? '' : `Không có dữ liệu cho “${input.value.trim()}”. Thử tên hoạt chất hoặc biệt dược khác.`;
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
  const mgText = range => `${range.map(n => vi(n, 0)).join(' đến ')} mg`;
  const each = mg.range && `${mgText(mg.range)} mỗi ${mg.per}`;
  const amounts = [mg.first && `${mgText(mg.first)} liều đầu`, each && (mg.first ? `sau đó ${each}` : each)].filter(Boolean).join(', ');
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
  const key = metric ?? 'crcl';
  const basic = r.estimate
    ? el('tr', {}, el('th', { scope: 'row' }, 'Nếu chỉ tính theo creatinin hiện tại', el('small', {}, METRICS[key].long)),
      el('td', {}, vi(roundTo(r.base[key], digitsOf(key)), digitsOf(key)), el('small', {}, METRICS[key].unit)))
    : null;
  return el('table', { class: 'values' }, own ? row(metric, own) : null,
    same ? null : row('crcl', `Theo ${WEIGHTS[r.weightType]} ${vi(r.weightUsed)} kg`), row('egfr', ''), row('egfrBsa', bsa), basic);
}

function sourceLine({ key, source }) {
  return el('p', { class: 'source' }, 'Nguồn: ',
    el('a', { href: source.url, target: '_blank', rel: 'noopener noreferrer' }, source.title), `, ${source.section}, ${key === 'fda' ? 'bản ' : ''}${source.date}.`);
}

// Nhãn FDA hạn chế thuốc trong khi Nebraska Medicine vẫn cho liều (thuốc không có bảng liều riêng theo nhãn FDA).
const limitLine = ({ what, title, date, url }) => ['Nhãn FDA ', what, '. ', el('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, `Nhãn ${title}, bản ${date}`), '.'];

const link = ({ title, url }) => el('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, title);
// Bậc liều dùng `from` làm ngưỡng ClCr, liều lọc máu dùng `from` làm tài liệu: chỉ lấy khi là tài liệu.
const srcOf = tier => (tier && typeof tier.from === 'object' ? tier.from : null);

// Liều của nguồn còn lại. Phác đồ cùng liều được gộp một dòng.
function otherDoses(others, r, weight, cls = '') {
  const byDose = others.reduce((m, o) => m.set(o.tier.dose, [...(m.get(o.tier.dose) ?? []), o]), new Map());
  return [...byDose].flatMap(([dose, same]) => {
    const { guide, tier } = same[0];
    const { kg, type } = doseWeight(guide, r, weight);
    return [
      el('p', { class: 'usual-line' }, same.map(o => o.regimen.name).join('; ')),
      el('p', { class: `dose other ${cls}` }, dose),
      amountLine(tier, kg, type, r[guide.metric]),
      tier.basis || srcOf(tier) ? el('p', { class: 'basis' }, [tier.basis, srcOf(tier) && 'Nguồn: '].filter(Boolean).join(' '), srcOf(tier) ? link(srcOf(tier)) : null) : null,
    ];
  }).filter(Boolean);
}

// Liều khi thận nhân tạo hoặc lọc màng bụng, kèm lý do khi liều không do nguồn đang chọn nêu.
function dialysisNodes(guide, regimen, r, weight, k) {
  const { kg, type } = doseWeight(guide, r, weight);
  const here = SOURCES[guide.key];
  const used = new Set();
  const { how, tier, others } = dialysisDose(drug.guides, guide, regimen, k);
  others.forEach(o => used.add(o.guide));
  const out = [el('p', { class: `dose-kind ${tier?.kind ?? (others.length ? 'reduce' : 'nodata')}` }, RRT_NAME[k])];
  if (tier) {
    out.push(el('p', { class: `dose dialysis ${tier.kind ?? ''}` }, tier.dose), amountLine(tier, kg, type));
    const lowest = regimen.tiers.length > 1 ? `Đây là liều ở bậc thấp nhất (${METRICS[guide.metric].name} ${tierLabel(regimen.tiers, regimen.tiers.length - 1)}).` : `${here} không chỉnh liều thuốc này theo chức năng thận nên dùng liều thường.`;
    const timing = k === 'hd' && tier.kind === 'reduce' ? ' Ngày lọc nên cho sau buổi lọc.' : '';
    const basis = tier.basis ?? (how === 'lowest' && tier.kind === 'avoid' ? `Theo khuyến cáo của ${here} ở bậc thấp nhất${regimen.tiers.length > 1 ? ` (${METRICS[guide.metric].name} ${tierLabel(regimen.tiers, regimen.tiers.length - 1)})` : ''}.`
      : how === 'lowest' ? `${here} không nêu riêng liều khi ${k === 'hd' ? 'chạy thận nhân tạo' : 'lọc màng bụng'}. ${lowest}${timing}` : null);
    if (basis || srcOf(tier)) out.push(el('p', { class: 'basis' }, [basis, srcOf(tier) && 'Nguồn: '].filter(Boolean).join(' '), srcOf(tier) ? link(srcOf(tier)) : null));
    const other = dialysisConflict(drug.guides, guide, tier, k);
    if (other) out.push(el('p', { class: 'alert stop' }, `${SOURCES[other.key]} ghi không dùng thuốc này khi lọc máu. Hai nguồn khác nhau, cân nhắc trước khi kê đơn.`));
    if (others.length) out.push(el('p', { class: 'basis' }, `${SOURCES[others[0].guide.key]} ${others[0].lowest ? 'có liều ở bậc ClCr thấp nhất' : 'có nêu liều'}:`));
  } else if (others.length) {
    out.push(el('p', { class: 'basis' }, `${here} không nêu. Theo ${SOURCES[others[0].guide.key]}${others[0].lowest ? ', liều ở bậc ClCr thấp nhất' : ''}:`));
  } else out.push(el('p', { class: 'dose dialysis nodata' }, 'Chưa có liều được công bố'),
    el('p', { class: 'basis' }, 'Không nguồn nào trong ứng dụng nêu liều cho trường hợp này.'));
  const nodes = [...out, ...otherDoses(others, r, weight, 'dialysis')].filter(Boolean);
  if (regimen.fdaLimit && gives(tier)) nodes.unshift(el('p', { class: 'alert stop' }, ...limitLine(regimen.fdaLimit), ' Người lọc máu nằm dưới mức này. Hai nguồn khác nhau, cân nhắc trước khi kê đơn.'));
  nodes.push(el('p', { class: 'note' }, k === 'hd'
    ? 'Liều này cho thận nhân tạo ngắt quãng, khoảng 3 buổi mỗi tuần. Lọc liên tục hoặc kéo dài cần liều khác: chọn lại ở ô “Kiểu lọc máu”.'
    : 'Liều này cho lọc màng bụng liên tục ngoại trú. Viêm phúc mạc dùng kháng sinh trong dịch lọc theo hướng dẫn của ISPD, không nằm trong ứng dụng.'));
  return { nodes, used: [...used], extra: [] };
}

// Một dòng liều của bảng CRRT: liều, quy đổi mg, rồi lý do.
const rrtLine = (tier, kg, type, cls = 'dialysis') => [el('p', { class: `dose ${cls} ${tier.kind ?? ''}` }, tier.dose), amountLine(tier, kg, type)].filter(Boolean);

// Liều khi lọc máu liên tục (CRRT) hoặc kéo dài (PIRRT).
function rrtNodes(guide, regimen, r, weight, mode, flow) {
  const { kg, type } = doseWeight(guide, r, weight);
  const res = rrtDose(drug, guide, regimen, mode, flow, r, weight);
  const head = `${RRT_NAME[mode]}${mode === 'crrt' ? `, dịch lọc ${FLOW_NAME[flow]}` : ''}`;
  const nodes = [];
  const extra = [];
  const source = from => el('p', { class: 'source' }, 'Nguồn: ', link(from), '.');

  if (res.how === 'published') {
    nodes.push(el('p', { class: 'dose-kind reduce' }, head));
    const block = (it, dose) => [
      el('p', { class: 'usual-line' }, it.name),
      ...rrtLine(dose, kg, type),
      it.load ? el('p', { class: 'basis' }, `${it.load.dose}.`) : null,
      it.load ? amountLine({ ...it.load, firstMgPerKg: it.load.mgPerKg, mgPerKg: null }, kg, type) : null,
      it.anephric ? el('p', { class: 'basis' }, `Nếu máy lọc ngừng hoặc người bệnh vô niệu không lọc: ${it.anephric.dose}.`) : null,
      it.note ? el('p', { class: 'basis' }, it.note) : null,
      it.timing ? el('p', { class: 'basis' }, `Thời điểm: ${it.timing}.`) : null,
      it.comment ? el('p', { class: 'basis' }, it.comment) : null,
    ].filter(Boolean);
    for (const it of res.items) nodes.push(...block(it, mode === 'crrt' ? it.doses[flow] : it));
    if (res.note) nodes.push(el('p', { class: 'note' }, res.note));
    if (mode === 'crrt' && res.cvvh) {
      nodes.push(el('p', { class: 'dose-kind reduce other-head' }, 'Nếu lọc kiểu đối lưu (CVVH), tài liệu nêu mức khác'));
      for (const it of res.cvvh) nodes.push(...block(it, it.doses[flow]));
    }
    nodes.push(source(res.from));
    if (res.also) nodes.push(source(res.also));
  } else if (res.how === 'noadjust') {
    nodes.push(el('p', { class: 'dose-kind usual' }, head), el('p', { class: 'dose dialysis usual' }, res.tier.dose),
      el('p', { class: 'basis' }, `Tài liệu xếp thuốc này vào nhóm không cần chỉnh liều khi ${mode === 'crrt' ? 'CRRT' : 'PIRRT'}: dùng liều thường.${res.note ? ' ' + res.note : ''}`),
      source(res.from));
  } else if (res.how === 'avoid') {
    nodes.push(el('p', { class: 'dose-kind avoid' }, head), el('p', { class: 'dose dialysis avoid' }, res.tier.dose),
      el('p', { class: 'basis' }, `Thuốc không dùng được cho người lọc máu nên cũng không dùng khi ${mode === 'crrt' ? 'lọc liên tục' : 'lọc kéo dài'}.${res.tier.basis ? ' ' + res.tier.basis : ''}`));
    if (srcOf(res.tier)) nodes.push(source(srcOf(res.tier)));
  } else if (res.how === 'derived') {
    nodes.push(el('p', { class: 'dose-kind care' }, head), ...rrtLine(res.tier, kg, type),
      el('p', { class: 'basis' }, `Chưa có nghiên cứu riêng khi CRRT. Ứng dụng ước tính thanh thải của màng lọc bằng tỉ lệ thuốc tự do trong máu (${vi(res.free * 100, 0)}%) nhân lưu lượng dịch lọc (${FLOW_NAME[flow]}), được ${vi(res.cl, 0)} mL/phút, rồi tra bậc liều của nguồn ở mức đó, coi như thận không còn chức năng.${res.note ? ' ' + res.note : ''} Dùng liều ở mức cao của khoảng khi nhiễm khuẩn nặng, và đo nồng độ thuốc nếu có.`),
      source(PISTOLESI));
    if (srcOf(res.tier)) nodes.push(source(srcOf(res.tier)));
  } else if (res.how === 'fromHd') {
    nodes.push(el('p', { class: 'dose-kind care' }, head), ...rrtLine(res.tier, kg, type),
      el('p', { class: 'basis' }, `Chưa có liều công bố cho ${mode === 'crrt' ? 'lọc liên tục' : 'lọc kéo dài'}. Đây là liều của ${res.lowest ? 'bậc chức năng thận thấp nhất' : 'thận nhân tạo'}, dùng làm liều khởi đầu${mode === 'pirrt' ? ', cho sau buổi lọc' : ''}; lọc liên tục thường cần liều cao hơn nên theo dõi đáp ứng và nồng độ thuốc.`));
    if (srcOf(res.tier)) nodes.push(source(srcOf(res.tier)));
    if (res.tier.basis) nodes.push(el('p', { class: 'basis' }, res.tier.basis));
  } else {
    nodes.push(el('p', { class: 'dose-kind nodata' }, head), el('p', { class: 'dose dialysis nodata' }, 'Chưa có liều được công bố'),
      el('p', { class: 'basis' }, 'Không nguồn nào trong ứng dụng nêu liều cho trường hợp này.'));
  }
  nodes.push(el('p', { class: 'note' }, mode === 'crrt'
    ? 'Liều CRRT tính cho người không còn chức năng thận. Nếu còn nước tiểu hoặc lưu lượng dịch lọc khác, chỉnh lại; khi máy ngừng chạy thì dùng liều của thận nhân tạo.'
    : 'Cài đặt máy và thời lượng buổi lọc khác nhau giữa các cơ sở nên liều PIRRT chỉ là điểm khởi đầu; tách liều ra khỏi lúc bắt đầu lọc để thuốc kịp phân bố.'));
  return { nodes: nodes.filter(Boolean), used: [], extra };
}

// Lời về an toàn cho thai của thuốc đang chọn.
function pregnancyNodes(id) {
  const p = PREGNANCY[id];
  if (!p) return [];
  return [
    el('p', { class: `dose-kind ${PREG_KIND[p.kind]} other-head` }, PREG_LABEL[p.kind]),
    el('p', { class: 'basis' }, p.text),
    el('p', { class: 'source' }, 'Nguồn: ', link(p.from), '.'),
    el('p', { class: 'note' }, PREGNANCY_NOTE),
  ];
}

// Giải thích ước tính thay thế khi creatinin không đáng tin.
function estimateNote(r) {
  const es = r.estimate;
  if (!es) return [];
  const text = es.kind === 'measured'
    ? `Dùng thanh thải creatinin đo từ nước tiểu 24 giờ: ${vi(es.value)} mL/phút. Số đo thay cho mọi công thức ước tính; các dòng dưới đã quy đổi từ số này.`
    : es.kind === 'cystatin'
      ? `Cystatin C ${vi(es.cys, 2)} mg/L cho eGFR ${vi(es.egfrCys)} mL/phút/1,73 m² (CKD-EPI 2012), bằng ${vi(es.factor, 2)} lần eGFR theo creatinin. Ứng dụng nhân các ước tính theo creatinin với tỉ số này vì khối cơ bất thường làm creatinin sai lệch.`
      : `Creatinin ${es.rising ? 'đang tăng' : 'đang giảm'}: ${vi(es.prevMgDl, 2)} lên ${vi(r.scrMgDl, 2)} mg/dL trong ${vi(es.hours, 0)} giờ. Ứng dụng tính theo creatinin trung bình ${vi(es.meanScr, 2)} mg/dL rồi nhân hệ số động học ${vi(es.factor, 2)} (Chen 2013)${es.raw <= 0 ? ', đã chặn ở 0 vì creatinin tăng nhanh hơn mức thận ngừng lọc hoàn toàn' : ''}.`;
  const names = { measured: 'thanh thải creatinin đo 24 giờ', cystatin: 'cystatin C', kinetic: 'creatinin lần trước' };
  const left = es.ignored?.length
    ? [el('p', { class: 'basis' }, `Đã nhập thêm ${es.ignored.map(k => names[k]).join(' và ')}, ứng dụng không dùng: số đo trực tiếp đứng trước cystatin C, cystatin C đứng trước hệ số động học.`)] : [];
  return [el('p', { class: 'basis' }, text), ...left];
}

function render() {
  const data = new FormData(form);
  const raw = { sex: data.get('sex'), unit: data.get('unit') };
  for (const k of FIELDS) raw[k] = $(k).value;
  $('pregnancy-chip').hidden = raw.sex !== 'F';
  // Ô nhập thêm chỉ hiện khi bật tình huống tương ứng, và không tính khi đã ẩn.
  for (const [chip, keys] of Object.entries(PANELS)) {
    const on = data.has(chip) && !(chip === 'pregnancy' && raw.sex !== 'F');
    $(`panel-${chip}`).hidden = !on;
    if (!on) for (const k of keys) raw[k] = '';
  }
  const mode = data.has('dialysis') ? data.get('rrt') ?? 'hd' : null;
  const flow = Number(data.get('flow') ?? 1);
  $('field-flow').hidden = mode !== 'crrt';
  $('flow-note').textContent = mode === 'crrt' && Number(raw.weight) > 0
    ? `Khoảng ${vi((FLOW_ML[flow] * 60) / Number(raw.weight), 0)} mL/kg/giờ với cân nặng ${vi(Number(raw.weight))} kg.` : '';

  const { errors, values } = validate(raw);
  for (const k of FIELDS) {
    const show = touched.has(k) && raw[k].trim() ? errors[k] : null;
    $(`${k}-error`).textContent = show ?? '';
    $(k).setAttribute('aria-invalid', String(!!show));
  }

  const out = $('result');
  const names = { sex: 'giới', age: 'tuổi', weight: 'cân nặng', height: 'chiều cao', scr: 'creatinin' };
  const core = Object.keys(names).filter(k => errors[k]);
  if (core.length) {
    out.replaceChildren(el('p', { class: 'hint' }, `Cần nhập đúng ${core.map(k => names[k]).join(', ')} để tính.`));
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
    nodes.push(el('p', { class: 'hint' }, 'Chọn thuốc để xem liều.'), ...estimateNote(r), valueRows(r, null), ...shortNote);
    out.replaceChildren(...nodes);
    return;
  }

  const guide = currentGuide();
  const regimen = guide.regimens.find(g => g.id === $('regimen').value) ?? guide.regimens[0];
  const rec = recommend(guide, regimen, r, flags);
  const { kg, type } = doseWeight(guide, r, values.weight);
  const notes = [regimen.note, guide.note].filter(Boolean).map(n => el('p', { class: 'note' }, n));
  const caution = rec.warnings.map(k => el('p', { class: 'alert after' }, WARN[k]));
  const sources = [guide];
  nodes.push(el('p', { class: 'for' }, `${drug.name}. ${regimen.name}`));
  if (regimen.weightOk && !regimen.weightOk(values.weight)) nodes.push(el('p', { class: 'alert stop' }, `Cân nặng ${vi(values.weight)} kg không thuộc mức liều đang chọn. Chọn lại ở ô “Chỉ định, mức liều”.`));
  if (rec.withheld) {
    const d = mode === 'crrt' || mode === 'pirrt'
      ? rrtNodes(guide, regimen, r, values.weight, mode, flow)
      : dialysisNodes(guide, regimen, r, values.weight, mode ?? 'hd');
    sources.push(...d.used);
    const ignored = (flags.aki || flags.muscle) && r.estimate
      ? [el('p', { class: 'note' }, 'Liều khi lọc máu không tính theo creatinin nên các số đã nhập ở phần creatinin chưa ổn định hoặc khối cơ bất thường không làm đổi liều này.')] : [];
    nodes.push(...d.nodes, el('p', { class: 'usual-line' }, `Liều thường: ${regimen.usual}`), ...caution, ...ignored, ...notes);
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
    const others = elsewhere(drug.guides, guide, tier, r);
    if (others.length) {
      sources.push(others[0].guide);
      nodes.push(el('p', { class: 'dose-kind reduce other-head' }, `${SOURCES[others[0].guide.key]} có liều ở mức này`), ...otherDoses(others, r, values.weight));
    }
    nodes.push(...caution);
    if (regimen.tiers.length > 1) nodes.push(scale(regimen.tiers, rec.value, digitsOf(guide.metric)));
    nodes.push(...estimateNote(r), valueRows(r, guide.metric), ...shortNote, ...notes);
  }
  if (flags.pregnancy) nodes.push(...pregnancyNodes(drug.id));
  nodes.push(...sources.map(sourceLine));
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
          ...Object.keys(DIALYSIS).filter(k => r[k]).map(k => el('tr', {}, el('th', { scope: 'row' }, k.toUpperCase()),
            el('td', { class: r[k].kind }, r[k].dose, r[k].basis || r[k].from ? el('small', {}, [r[k].basis, r[k].from && 'Nguồn: '].filter(Boolean).join(' '), r[k].from ? link(r[k].from) : null) : null)))),
        r.note ? el('p', { class: 'note' }, r.note) : null,
        r.fdaLimit ? el('p', { class: 'note' }, ...limitLine(r.fdaLimit)) : null,
      ].filter(Boolean)),
      d.note ? el('p', { class: 'note' }, d.note) : null,
      sourceLine(d),
      el('p', { class: 'quote' }, 'Nguyên văn: ', el('q', { lang: 'en' }, d.quote)),
      d.dialysisQuote ? el('p', { class: 'quote' }, 'Nguyên văn phần lọc máu: ', el('q', { lang: 'en' }, d.dialysisQuote)) : null,
    ].filter(Boolean);
  };
  // Phần dùng chung cho mọi nguồn của một thuốc: lọc máu liên tục, lọc kéo dài, thai kỳ.
  const shared = d => {
    const rows = [];
    const crrt = CRRT[d.id];
    const pirrt = PIRRT[d.id];
    const no = NO_ADJUST[d.id];
    if (crrt) rows.push(el('h3', {}, 'Lọc máu liên tục (CRRT), theo lưu lượng dịch lọc'),
      el('table', {}, ...[...crrt.items, ...(crrt.cvvh ?? [])].flatMap(it => it.doses.map((t, i) => el('tr', {},
        el('th', { scope: 'row' }, `${it.name}, ${FLOW_NAME[i]}`),
        el('td', { class: t.kind }, t.dose, it.load && i === 0 ? el('small', {}, it.load.dose) : null)))),
      ), el('p', { class: 'source' }, 'Nguồn: ', link(crrt.from), '.'));
    if (pirrt) rows.push(el('h3', {}, 'Lọc máu kéo dài (PIRRT, SLED)'),
      el('table', {}, ...pirrt.items.map(it => el('tr', {},
        el('th', { scope: 'row' }, it.name),
        el('td', { class: it.kind }, it.dose, it.timing ? el('small', {}, it.timing) : null)))),
      el('p', { class: 'source' }, 'Nguồn: ', link(pirrt.from), '.'));
    if (no) rows.push(el('h3', {}, 'Lọc máu liên tục và kéo dài'),
      el('p', { class: 'note' }, 'Tài liệu xếp vào nhóm không cần chỉnh liều: dùng liều thường.'),
      el('p', { class: 'source' }, 'Nguồn: ', link(no), '.'));
    if (!crrt && !pirrt && !no && FREE[d.id]) rows.push(el('h3', {}, 'Lọc máu liên tục (CRRT)'),
      el('p', { class: 'note' }, `Chưa có nghiên cứu riêng. Ứng dụng suy liều từ tỉ lệ thuốc tự do ${vi(FREE[d.id] * 100, 0)}% nhân lưu lượng dịch lọc.`),
      el('p', { class: 'source' }, 'Nguồn cách tính: ', link(PISTOLESI), '.'));
    const p = PREGNANCY[d.id];
    if (p) rows.push(el('h3', {}, PREG_LABEL[p.kind]), el('p', { class: 'note' }, p.text), el('p', { class: 'source' }, 'Nguồn: ', link(p.from), '.'));
    return rows;
  };
  const sheet = d => el('details', { class: 'sheet' }, el('summary', {}, d.name), ...d.guides.flatMap(part), ...shared(d));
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
