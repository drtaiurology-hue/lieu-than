// Nguồn thứ hai: Nebraska Medicine, Renal Dosage Adjustment Guidelines for Antimicrobials (duyệt 4/2026).
// Chỉ gồm liều người lớn. Nguyên văn tiếng Anh nằm trong nebraska-quotes.js, trích bằng máy từ tệp PDF.
// NEBRASKA: phần bổ sung cho thuốc đã có theo nhãn FDA. NEBRASKA_ONLY: thuốc chỉ có ở nguồn này.
import { at, over } from './helpers.js';

// Mốc '>30' là > 30, mốc 30 là >= 30. Hàng: [mốc, liều, kind hoặc thuộc tính thêm].
// Mốc nằm trong hai khoảng, hoặc lọt giữa hai khoảng số nguyên (30 và 31): xếp vào bậc ClCr thấp hơn.
const step = (from, kind, dose, more) => (typeof from === 'string' ? over(Number(from.slice(1)), kind, dose, more) : at(from, kind, dose, more));
const LAST = Symbol('như bậc thấp nhất');     // tài liệu ghi "Dose as CrCl <x"
const after = dose => `${dose}, ngày lọc cho sau buổi lọc`;

// arc: [mốc, liều, nhãn] khi thanh thải thận tăng. pd: lọc màng bụng. fdaLimit: nhãn FDA hạn chế nhưng tài liệu này thì không.
function plan(id, name, usual, start, rows, { mg, arc, hd, pd, ...more } = {}) {
  const tiers = [...(arc ? [step(arc[0], 'raise', arc[1], arc[2] && { label: arc[2] })] : []), step(start, 'usual', usual, mg), ...rows.map(([from, dose, x = {}]) => {
    const { kind = 'reduce', ...rest } = typeof x === 'string' ? { kind: x } : x;
    return step(from, kind, dose, rest);
  })];
  const last = tiers.at(-1);
  const own = (x, wrap) => (x === LAST ? { ...last, dose: last.kind === 'avoid' ? last.dose : wrap(last.dose) } : typeof x === 'string' ? { dose: x } : x);
  return { id, name, usual, tiers, ...(hd && { hd: own(hd, after) }), ...(pd && { pd: own(pd, d => d) }), ...more };
}
const none = (id, name, usual, more) => plan(id, name, usual, 0, [], more);
// Không có bậc theo ClCr: chỉ nêu cách chỉnh, liều thường ghi ở dòng dưới.
const only = (id, name, usual, kind, dose, more) => ({ id, name, usual, tiers: [at(0, kind, dose, more)] });

const BOTH = { hd: LAST, pd: LAST };
const unknown = dose => ({ kind: 'nodata', dose });
const NOT_REC = 'Không khuyến cáo dùng';
const NO_ROW = 'Tài liệu không có liều cho mức này nếu không lọc máu';
const NO_RULE = 'Tài liệu không nêu riêng mức chỉnh cho chỉ định này';
const PO_DIALYSIS = 'Phần lọc máu của tài liệu nằm sau bảng đường tĩnh mạch, không nêu riêng cho đường uống.';
const HARTFORD = 'Tài liệu dẫn sang tài liệu dược động học riêng (không có trong tệp) về các trường hợp không dùng liều một lần mỗi ngày.';
const tablet = '1 viên mỗi 24 giờ';
const CONSIDER_MORE = 'Cân nhắc tăng liều do thanh thải cao';
const limit = (below, title, date, setid, what, metric) => ({ fdaLimit: { below, metric: metric ?? 'crclNm', what, title, date, url: `https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=${setid}` } });

const extended = (id, name, n, nomogram, more) => only(id, name, `${n} mg/kg mỗi 24 giờ`, 'level',
  `Liều đầu ${n} mg/kg. Khoảng cách các liều sau chỉnh theo nồng độ lấy 6 đến 14 giờ sau khi bắt đầu truyền (${nomogram})`, { mgPerKg: n, ...more });
const byAuc = 'toán đồ Hartford hoặc AUC 80 đến 110';
const amikacinDialysis = { hd: { dose: '10 mg/kg liều đầu, sau đó 5 mg/kg sau mỗi buổi lọc' }, pd: { dose: '10 mg/kg liều đầu, sau đó 5 mg/kg sau mỗi lần lọc' } };
const amikacin = (id, name, n, cut) => plan(id, name, `${n} mg/kg mỗi 24 giờ`, '>90', [
  ['>50', `Cân nhắc giảm 20 đến 25%, còn ${cut} mg/kg mỗi 24 giờ`, { kind: 'care', mgPerKg: cut }],
  ['>30', '7,5 mg/kg mỗi 24 giờ', { mgPerKg: 7.5 }], [10, '5 mg/kg mỗi 24 giờ', { mgPerKg: 5 }], [0, '7,5 mg/kg mỗi 48 giờ', { mgPerKg: 7.5 }],
], { mg: { mgPerKg: n }, ...amikacinDialysis, note: `Các bậc này là liều kinh nghiệm; sau đó chỉnh theo nồng độ lấy 6 đến 14 giờ sau khi bắt đầu truyền (toán đồ Hartford sửa cho amikacin). Cách khác trong tài liệu: ClCr 30 đến 50 dùng 15 mg/kg mỗi 48 giờ, ClCr 10 đến 30 dùng 10 mg/kg mỗi 48 giờ.${n === 20 ? ' Tài liệu ghi “giảm 50%” nhưng chỉ in 7,5 mg/kg, tức tính từ liều 15 mg/kg.' : ''}` });

const colistin = [[80, '170 mg mỗi 12 giờ'], [70, '150 mg mỗi 12 giờ'], [60, 275], [50, 245], [40, 220], [30, 195], [20, 175], [10, 160], [5, 145], [0, 130]]
  .map(([from, d]) => [from, typeof d === 'string' ? `Liều nạp 300 mg, sau 12 giờ duy trì ${d}`
    : `Liều nạp 300 mg, sau 24 giờ duy trì ${d} mg/ngày chia mỗi 12 giờ${d < 200 ? ' (có thể dùng một lần mỗi ngày)' : ''}`]);
const cefepimeHd = { hd: '1 g mỗi 24 giờ, ngày lọc cho sau buổi lọc. Ngoại trú: 2 g sau buổi lọc, 3 lần/tuần', pd: '1 g mỗi 24 giờ' };
const combo = (cut, more = {}, dose = tablet) => [plan('std', 'HIV-1', dose, cut, [[0, NOT_REC, 'avoid']], more)];
const fixed = (more = {}, dose = tablet) => [none('std', 'HIV-1', dose, more)];

/* ---------- Thuốc đã có theo nhãn FDA ---------- */
export const NEBRASKA = {
  amoxicillin: { regimens: [
    plan('std', 'Liều chuẩn: NKTN, da và mô mềm, hô hấp trên', '875 mg mỗi 12 giờ hoặc 500 mg mỗi 8 giờ', '>30', [[10, '500 mg mỗi 12 giờ'], [0, '500 mg mỗi 24 giờ']], BOTH),
    plan('high', 'Liều cao: viêm phổi, nhiễm khuẩn huyết', '1000 mg mỗi 8 giờ', '>30', [[10, '1000 mg mỗi 12 giờ'], [0, '500 mg mỗi 12 giờ']], BOTH),
  ] },
  amoxclav: { regimens: [
    plan('std', 'Liều chuẩn', '875/125 mg mỗi 12 giờ hoặc 500/125 mg mỗi 8 giờ', '>30', [[10, '500/125 mg mỗi 12 giờ'], [0, '500/125 mg mỗi 24 giờ']], { hd: LAST, pd: '500/125 mg mỗi 12 giờ' }),
    plan('high', 'Liều cao: ưu tiên cho nhiễm khuẩn huyết', '875/125 mg x 3 lần/ngày', '>30', [[10, '875/125 mg mỗi 12 giờ'], [0, '875/125 mg mỗi 24 giờ']], { hd: LAST, pd: '500/125 mg mỗi 12 giờ' }),
  ] },
  ampsulb: { regimens: [
    plan('std', 'Liều chuẩn (nhiễm khuẩn toàn thân ưu tiên 3 g)', '1,5 đến 3 g mỗi 6 giờ', 30, [[15, '1,5 đến 3 g mỗi 12 giờ'], [0, '1,5 đến 3 g mỗi 24 giờ']], BOTH),
    plan('acin', 'Nhiễm Acinetobacter', '4,5 g mỗi 6 giờ', 30, [[0, NO_RULE, 'nodata']]),
    plan('crab', 'A. baumannii kháng carbapenem, MIC đến 16 đến 32 mg/L', '9 g mỗi 8 giờ, truyền trong 4 giờ', 30, [[0, NO_RULE, 'nodata']]),
  ] },
  piptazo: { regimens: [plan('ext', 'Truyền kéo dài 4 giờ', '4,5 g mỗi 8 giờ, truyền trong 4 giờ', 20, [[0, '4,5 g mỗi 12 giờ, truyền trong 4 giờ']], BOTH)] },
  peng: { regimens: [plan('std', 'Liều người lớn', '2 đến 4 triệu đơn vị mỗi 4 giờ', '>50',
    [[10, '1,5 đến 3 triệu đơn vị (75% liều thường) mỗi 4 giờ'], [0, '2 đến 4 triệu đơn vị mỗi 8 giờ']], BOTH)] },
  cephalexin: { regimens: [
    plan('std', 'Liều chuẩn', '500 mg mỗi 6 giờ hoặc 1000 mg mỗi 8 giờ', '>30', [[15, '500 mg mỗi 8 giờ hoặc 1000 mg mỗi 12 giờ'], [0, '500 mg mỗi 12 giờ hoặc 1000 mg mỗi 24 giờ']], BOTH),
    plan('uti', 'NKTN không phức tạp, viêm bàng quang', '500 mg mỗi 12 giờ', 15, [[0, '500 mg mỗi 24 giờ']], BOTH),
  ] },
  cefadroxil: { regimens: [
    plan('comp', 'Nhiễm khuẩn phức tạp: nhiễm khuẩn huyết, viêm xương tủy', '1000 mg mỗi 12 giờ', '>40', [[20, '500 mg mỗi 12 giờ'], [0, '500 mg mỗi 24 giờ']],
      { hd: '1000 mg liều đầu, sau đó 1000 mg x 3 lần/tuần, sau buổi lọc', pd: '1000 mg liều đầu, sau đó 500 mg mỗi 24 giờ' }),
    plan('unc', 'Nhiễm khuẩn không phức tạp (viêm mô tế bào, NKTN) hoặc điều trị duy trì ức chế', '500 mg mỗi 12 giờ', '>40', [[20, '500 mg mỗi 24 giờ'], [0, '500 mg mỗi 48 giờ']],
      { hd: '1000 mg liều đầu, sau đó 500 mg x 3 lần/tuần, sau buổi lọc', pd: '500 mg liều đầu, sau đó 500 mg mỗi 48 giờ' }),
  ] },
  cefuroxime: { note: PO_DIALYSIS, regimens: [
    plan('std', 'Liều chuẩn', '500 mg mỗi 12 giờ', '>30', [[10, '250 mg mỗi 12 giờ'], [0, '250 mg mỗi 24 giờ']]),
    plan('comp', 'Nhiễm khuẩn phức tạp: uống tiếp sau nhiễm khuẩn huyết', '1000 mg x 2 lần/ngày', '>30', [[10, '500 mg mỗi 12 giờ'], [0, '500 mg mỗi 24 giờ']]),
  ] },
  cefdinir: { regimens: [plan('std', 'Liều người lớn', '300 mg mỗi 12 giờ', 30, [[0, '300 mg mỗi 24 giờ']], { hd: '300 mg liều đầu, sau đó 300 mg x 3 lần/tuần, sau buổi lọc', pd: '300 mg mỗi 48 giờ' })] },
  cefpodoxime: { regimens: [
    ['sys', 'Nhiễm khuẩn toàn thân: nhiễm khuẩn huyết, viêm xương tủy', 400], ['cuti', 'NKTN phức tạp, viêm thận bể thận', 200], ['uti', 'Viêm bàng quang không phức tạp', 100],
  ].map(([id, name, n]) => plan(id, name, `${n} mg mỗi 12 giờ`, 30, [[0, `${n} mg mỗi 24 giờ`]], BOTH)) },
  cefuroximeiv: { regimens: [plan('std', 'Liều người lớn', '1,5 g mỗi 8 giờ', '>20', [[10, '1,5 g mỗi 12 giờ'], [0, '1,5 g mỗi 24 giờ']], BOTH)] },
  cefazolin: { note: 'Dự phòng phẫu thuật theo quy định riêng của Nebraska Medicine, không có trong tệp.', regimens: [
    plan('std', 'Liều chuẩn', '2 g mỗi 8 giờ', '>30', [[10, '2 g mỗi 12 giờ'], [0, '1 g mỗi 24 giờ']], { arc: ['>130', 'Nhiễm khuẩn toàn thân: cân nhắc 2 g mỗi 6 giờ', CONSIDER_MORE], pd: '500 mg mỗi 12 giờ',
      hd: '1 g mỗi 24 giờ, ngày lọc cho sau buổi lọc. Ngoại trú, nhiễm khuẩn toàn thân: 2 g sau hai buổi lọc đầu trong tuần, 3 g sau buổi thứ Sáu hoặc thứ Bảy' }),
    plan('uti', 'NKTN không phức tạp', '1 g mỗi 8 giờ', '>30', [[10, '1 g mỗi 12 giờ'], [0, '1 g mỗi 24 giờ']], { hd: LAST, pd: '500 mg mỗi 12 giờ' }),
  ] },
  cefoxitin: { regimens: [plan('std', 'Liều chuẩn', '2 g mỗi 6 giờ', '>50', [['>30', '2 g mỗi 8 giờ'], [10, '2 g mỗi 12 giờ'], [0, '1 g mỗi 24 giờ']], BOTH)] },
  ceftazidime: { regimens: [plan('std', 'Liều người lớn', '2 g mỗi 8 giờ', '>50', [[31, '2 g mỗi 12 giờ'], [16, '2 g mỗi 24 giờ'], [0, '1 g mỗi 24 giờ']],
    { hd: '1 g mỗi 24 giờ, ngày lọc cho sau buổi lọc. Ngoại trú: 2 g sau buổi lọc, 3 lần/tuần', pd: '1 g mỗi 24 giờ' })] },
  cefepime: { regimens: [
    plan('std', 'Liều chuẩn', '1 g mỗi 6 giờ', '>50', [[30, '1 g mỗi 8 giờ'], [10, '1 g mỗi 12 giờ'], [0, '1 g mỗi 24 giờ']], cefepimeHd),
    plan('fn', 'Sốt giảm bạch cầu hạt, viêm màng não', '2 g mỗi 8 giờ', '>60', [[30, '2 g mỗi 12 giờ'], [10, '1 g mỗi 12 giờ'], [0, '1 g mỗi 24 giờ']], cefepimeHd),
  ] },
  ceftaroline: { regimens: [
    ['std', 'Liều chuẩn', 12], ['salvage', 'Điều trị cứu vãn, nhiễm khuẩn nặng, nhiễm khuẩn huyết do S. aureus', 8],
  ].map(([id, name, h]) => plan(id, name, `600 mg mỗi ${h} giờ`, '>50', [[31, `400 mg mỗi ${h} giờ`], [15, `300 mg mỗi ${h} giờ`], [0, `200 mg mỗi ${h} giờ`]], BOTH)) },
  ceftolozane: { note: 'Tài liệu yêu cầu truyền mỗi liều trong 4 giờ ở người bệnh nội trú.', regimens: [
    plan('uti', 'NKTN phức tạp, ổ bụng phức tạp', '1,5 g mỗi 8 giờ', '>50', [[30, '750 mg mỗi 8 giờ'], [15, '375 mg mỗi 8 giờ'], [0, NO_ROW, 'nodata']], { hd: '750 mg liều đầu, sau đó 150 mg mỗi 8 giờ' }),
    plan('hap', 'Viêm phổi bệnh viện, viêm phổi thở máy, sốc nhiễm khuẩn', '3 g mỗi 8 giờ', '>50', [[30, '1500 mg mỗi 8 giờ'], [15, '750 mg mỗi 8 giờ'], [0, NO_ROW, 'nodata']], { hd: '2250 mg liều đầu, sau đó 450 mg mỗi 8 giờ' }),
  ] },
  ceftazavi: { note: 'Tài liệu yêu cầu truyền mỗi liều trong 2 giờ.', regimens: [plan('std', 'Liều người lớn', '2,5 g mỗi 8 giờ', '>50', [[31, '1,25 g mỗi 8 giờ'], [16, '0,94 g mỗi 12 giờ'], [6, '0,94 g mỗi 24 giờ'], [0, '0,94 g mỗi 48 giờ']],
    { hd: '0,94 g mỗi 24 giờ, ngày lọc cho sau buổi lọc (dữ liệu hạn chế)', pd: '0,94 g mỗi 24 giờ (dữ liệu hạn chế)' })] },
  cefiderocol: { regimens: [plan('std', 'Liều người lớn', '2 g mỗi 8 giờ', 60, [[30, '1,5 g mỗi 8 giờ'], [15, '1 g mỗi 8 giờ'], [0, '750 mg mỗi 12 giờ']], { arc: ['>120', '2 g mỗi 6 giờ'], hd: '750 mg mỗi 12 giờ, ngày lọc cho ngay sau buổi lọc' })] },
  ertapenem: { regimens: [plan('std', 'Liều người lớn', '1 g mỗi 24 giờ', 30, [[0, '500 mg mỗi 24 giờ']], { hd: '500 mg mỗi 24 giờ, ngày lọc cho sau buổi lọc. Ngoại trú: kinh nghiệm với 1 g sau buổi lọc, 3 lần/tuần còn hạn chế', pd: LAST })] },
  meropenem: { note: 'Có thể truyền liều 2 g trong 3 giờ khi MIC đến 8 mcg/mL và vi khuẩn không sinh carbapenemase. Meropenem/vaborbactam: tài liệu ghi chỉnh tương tự phác đồ 2 g, liều chuẩn 4 g (gồm 2 g vaborbactam) mỗi 8 giờ.', regimens: [
    ['std', 'Liều chuẩn', '500 mg mỗi 6 giờ', '500 mg mỗi 8 giờ', '500 mg mỗi 12 giờ', '500 mg mỗi 24 giờ'],
    ['cns', 'Viêm màng não, đợt cấp xơ nang, MIC 4 mcg/mL', '2 g mỗi 8 giờ', '2 g mỗi 12 giờ', '1 g mỗi 12 giờ', '1 g mỗi 24 giờ'],
  ].map(([id, name, a, b, c, d]) => plan(id, name, a, 50, [[25, b], [10, c], [0, d]], BOTH)) },
  imipenem: { note: 'Liều tính theo imipenem.', regimens: [
    plan('std', 'Liều người lớn', '500 mg mỗi 6 giờ', 60, [[30, '250 mg mỗi 6 giờ hoặc 500 mg mỗi 8 giờ'], [15, '250 mg mỗi 8 giờ hoặc 500 mg mỗi 12 giờ'], [0, 'Không khuyến cáo dùng, trừ khi có thận nhân tạo', 'avoid']],
      { hd: '250 đến 500 mg mỗi 12 giờ, ngày lọc cho sau buổi lọc', pd: '250 đến 500 mg mỗi 12 giờ' }),
    plan('ntm', 'Mycobacteria không lao', '1 g mỗi 12 giờ (khoảng dùng: 500 đến 1000 mg mỗi 8 đến 12 giờ)', 60, [[15, 'Giảm liều, giãn khoảng cách hoặc cả hai; tài liệu không nêu mức cụ thể', 'nodata'], [0, 'Không khuyến cáo dùng, trừ khi có thận nhân tạo', 'avoid']],
      { hd: '250 đến 500 mg mỗi 12 giờ, ngày lọc cho sau buổi lọc', pd: '250 đến 500 mg mỗi 12 giờ' }),
  ] },
  aztreonam: { regimens: [plan('std', 'Nhiễm khuẩn vừa đến nặng, P. aeruginosa', '2 g mỗi 8 giờ', '>30', [[10, '2 g mỗi 12 giờ'], [0, '2 g mỗi 24 giờ']], BOTH)] },
  ciprofloxacin: { regimens: [plan('std', 'Liều người lớn', '250 đến 750 mg mỗi 12 giờ', 30, [[0, '250 đến 750 mg mỗi 24 giờ']], { ...BOTH, note: '750 mg dành cho viêm phổi bệnh viện, nhiễm khuẩn nặng hoặc P. aeruginosa.' })] },
  ciproiv: { regimens: [
    plan('q12', '400 mg mỗi 12 giờ', '400 mg mỗi 12 giờ', 30, [[0, '400 mg mỗi 24 giờ']], BOTH),
    plan('q8', '400 mg mỗi 8 giờ: viêm phổi, nhiễm khuẩn nặng, P. aeruginosa', '400 mg mỗi 8 giờ', 30, [[0, '400 mg mỗi 12 giờ']], { hd: '400 mg mỗi 24 giờ, ngày lọc cho sau buổi lọc', pd: '400 mg mỗi 24 giờ',
      note: 'Khi lọc máu, tài liệu ghi “Dose as CrCl <30; give daily”: ứng dụng hiểu là mỗi 24 giờ.' }),
  ] },
  levofloxacin: { regimens: [
    ['d750', 'Liều chuẩn 750 mg (uống, tĩnh mạch)', '750 mg mỗi 24 giờ', '750 mg mỗi 48 giờ', '750 mg liều đầu, sau đó 500 mg mỗi 48 giờ'],
    ['d500', 'Liều 500 mg, dự phòng khi giảm bạch cầu hạt (uống, tĩnh mạch)', '500 mg mỗi 24 giờ', '500 mg liều đầu, sau đó 250 mg mỗi 24 giờ', '500 mg liều đầu, sau đó 250 mg mỗi 48 giờ'],
  ].map(([id, name, a, b, c]) => plan(id, name, a, 50, [[20, b], [0, c]], { hd: c, pd: LAST })).concat(
    plan('d250', 'NKTN không phức tạp, viêm bàng quang: 250 mg', '250 mg mỗi 24 giờ', '>20', [[0, '250 mg mỗi 48 giờ']], { note: 'Không cần chỉnh nếu đợt điều trị từ 3 ngày trở xuống.' })) },
  gentamicin: { doseWeight: 'adjustedOver20', note: HARTFORD, regimens: [
    extended('ext7', 'Một lần mỗi ngày: 7 mg/kg', 7, byAuc), extended('ext5', 'Một lần mỗi ngày: 5 mg/kg, NKTN', 5, byAuc),
    plan('syn', 'Hiệp đồng', '1 mg/kg mỗi 8 giờ', '>90', [[51, '1 mg/kg mỗi 12 giờ', { mgPerKg: 1 }], [10, '1 mg/kg mỗi 24 giờ', { mgPerKg: 1 }], [0, '1 mg/kg mỗi 48 giờ', { mgPerKg: 1 }]],
      { mg: { mgPerKg: 1 }, hd: { dose: '1 mg/kg x 3 lần/tuần', mgPerKg: 1 }, pd: { dose: '1 mg/kg x 3 lần/tuần', mgPerKg: 1 }, note: 'Liều kinh nghiệm ban đầu; chỉnh theo nồng độ thuốc hoặc AUC 30 đến 50.' }),
  ] },
  amikacin: { doseWeight: 'adjusted', note: `${HARTFORD} Nồng độ đáy dưới 5 mg/L có lẽ ít độc thận hơn. Tài liệu thường không khuyến cáo liều chia 7,5 mg/kg mỗi 12 giờ.`, regimens: [
    amikacin('ext15', 'Đa số nhiễm khuẩn: 15 mg/kg', 15, 12),
    amikacin('ext20', 'Viêm phổi bệnh viện, nhất là đa kháng, người dưới 40 tuổi hoặc chấn thương: 20 mg/kg', 20, 15),
    { ...extended('uti', 'NKTN phức tạp: 10 mg/kg', 10, 'toán đồ Hartford sửa cho amikacin'), ...amikacinDialysis, note: 'Viêm bàng quang: 15 mg/kg, một liều duy nhất. Tài liệu không nêu riêng mức chỉnh theo ClCr cho liều 10 mg/kg.' },
    { ...extended('myco', 'Nhiễm Mycobacteria: 10 mg/kg', 10, 'toán đồ Hartford sửa cho amikacin'), ...amikacinDialysis, note: 'Cách khác trong tài liệu: 15 mg/kg x 3 lần/tuần. Tài liệu không nêu riêng mức chỉnh theo ClCr cho chỉ định này.' },
  ] },
  colistimethate: { note: 'Liều tính bằng mg hoạt tính colistin base (CBA), không phải mg hay triệu đơn vị colistimethate. Dòng 0 mL/phút của tài liệu được áp cho ClCr dưới 5. Tài liệu chỉ khuyên dùng colistin cho NKTN và dạng hít, còn lại ưu tiên polymyxin B.', regimens: [
    plan('std', 'Tĩnh mạch', 'Liều nạp 300 mg, sau 12 giờ duy trì 180 mg mỗi 12 giờ', 90, colistin, { hd: '130 mg/ngày, thêm 50 mg sau buổi lọc 4 giờ (40 mg nếu lọc 3 giờ)',
      note: 'Tài liệu có ghi thêm: CRRT 220 mg mỗi 12 giờ; SLED dùng liều theo ClCr (thường 130 mg/ngày), cộng 10% cho mỗi giờ lọc.' })] },
  vancomycin: { regimens: [{ id: 'std', name: 'Liều chuẩn', usual: '15 đến 20 mg/kg mỗi 12 giờ; cân nhắc liều nạp 25 mg/kg ở người bệnh nguy kịch',
    tiers: [at(15, 'level', 'Cá thể hóa liều để đạt AUC 400 đến 600 (nồng độ đáy thường 12 đến 16 mcg/mL). Tài liệu không có bảng liều theo ClCr'), at(0, 'level', 'Đo nồng độ thuốc trong máu để quyết định thời điểm dùng liều')],
    pd: { kind: 'level', dose: 'Đo nồng độ thuốc trong máu để quyết định thời điểm dùng liều' } }] },
  telavancin: { regimens: [plan('std', 'Liều người lớn', '10 mg/kg mỗi 24 giờ', '>50', [[30, '7,5 mg/kg mỗi 24 giờ', { mgPerKg: 7.5 }], [10, '10 mg/kg mỗi 48 giờ', { mgPerKg: 10 }], [0, 'Không có dữ liệu', 'nodata']], { mg: { mgPerKg: 10 } })] },
  dalbavancin: { regimens: [
    ['two', 'Hai liều: nhiễm khuẩn nặng, xương khớp, nội mạch', ', lặp lại một lần sau 1 tuần'], ['one', 'Một liều: da và mô mềm', ', một liều'],
  ].map(([id, name, how]) => plan(id, name, `1500 mg${how}`, 30, [[0, `1125 mg${how}`]], { hd: `1500 mg${how} (lọc máu định kỳ thì không cần chỉnh)` })) },
  daptomycin: { doseWeight: 'adjustedOver20', regimens: [
    ['bsi', 'Nhiễm khuẩn huyết, viêm xương tủy, nhiễm khuẩn nặng khác', '6 đến 8', [6, 8]], ['skin', 'NKTN, da và mô mềm', '4', 4], ['high', 'Tụ cầu kháng trị, nhiễm khuẩn huyết do VRE', '10 đến 12', [10, 12]],
  ].map(([id, name, n, mgPerKg]) => plan(id, name, `${n} mg/kg mỗi 24 giờ`, 30, [[0, `${n} mg/kg mỗi 48 giờ`, { mgPerKg }]], { mg: { mgPerKg }, pd: LAST,
    hd: `${n} mg/kg mỗi 48 giờ, ngày lọc cho sau buổi lọc. Ngoại trú: ${id === 'high' ? 'tài liệu không nêu số cho cách dùng liều cao sau mỗi buổi lọc'
      : `sau mỗi buổi lọc, 3 lần/tuần, tăng 50% ở liều trước cuối tuần${id === 'bsi' ? ' (ví dụ 6, 6 và 9 mg/kg sau buổi thứ Sáu hoặc thứ Bảy)' : ''}, thường không quá 12 mg/kg`}` })) },
  tmpsmx: { doseWeight: 'adjusted', note: '160/800 mg là một viên loại mạnh (DS). Liều mg/kg tính theo trimethoprim. Tài liệu chỉnh theo phần trăm tổng liều mỗi ngày của từng chỉ định; ứng dụng đổi ra số cụ thể.', regimens: [
    ['uti', 'NKTN, da và mô mềm, nhiễm khuẩn không nặng', '160/800 mg mỗi 12 giờ', '160/800 mg/ngày', '80/400 đến 160/800 mg/ngày'],
    ['sys', 'Gram âm toàn thân, Nocardia, viêm phổi không do Pneumocystis (uống, tĩnh mạch)', '8 đến 10 mg/kg/ngày, chia mỗi 8 đến 12 giờ', '4 đến 5 mg/kg/ngày', '2 đến 5 mg/kg/ngày', [8, 10], [4, 5], [2, 5]],
    ['pcp', 'Viêm phổi do Pneumocystis, thần kinh trung ương, đe dọa tính mạng (uống, tĩnh mạch)', '10 đến 15 mg/kg/ngày, chia mỗi 8 đến 12 giờ', '5 đến 7,5 mg/kg/ngày', '2,5 đến 7,5 mg/kg/ngày', [10, 15], [5, 7.5], [2.5, 7.5]],
    ['ppx', 'Dự phòng Pneumocystis', '160/800 mg mỗi ngày, hoặc 3 đến 4 liều/tuần', '80/400 mg/ngày', '40/200 đến 80/400 mg/ngày'],
  ].map(([id, name, usual, half, low, a, b, c]) => {
    const mg = x => (x ? { mgPerKg: x, per: 'ngày' } : {});
    return plan(id, name, usual, '>30', [[15, `${half} (50% liều thường)${id === 'ppx' ? '' : ', chia mỗi 12 đến 24 giờ'}`, mg(b)], [0, `${low} (25 đến 50% liều thường)`, { label: 'Liều hiệu chỉnh, thận trọng và theo dõi', ...mg(c) }]],
      { mg: mg(a), hd: LAST, ...(id === 'pcp' && { note: '10 mg/kg/ngày dung nạp tốt hơn và hiệu quả tương đương ở đa số người bệnh viêm phổi do Pneumocystis.' }) });
  }) },
  nitrofurantoin: { regimens: [plan('uti', 'Liều người lớn', '100 mg mỗi 12 giờ (dạng phóng thích kéo dài), hoặc 50 mg mỗi 6 giờ qua ống thông (dạng phóng thích nhanh)', 30, [[0, 'Không khuyến cáo dùng: nồng độ trong nước tiểu không đủ tin cậy, có thể tăng nguy cơ độc tính', 'avoid']], BOTH)] },
  clarithromycin: { regimens: [plan('std', 'Liều người lớn', '500 mg mỗi 12 giờ', 30, [[0, '250 mg (50% liều thường) mỗi 12 giờ']], { hd: LAST, pd: '500 mg mỗi 12 giờ (không cần chỉnh)' })] },
  acyclovir: { note: PO_DIALYSIS, regimens: [
    plan('d200', '200 mg x 5 lần/ngày', '200 mg x 5 lần/ngày', 11, [[0, '200 mg mỗi 12 giờ']]),
    plan('d400', '400 mg x 5 lần/ngày', '400 mg x 5 lần/ngày', '>25', [[11, '400 mg mỗi 8 giờ'], [0, '400 mg mỗi 12 giờ']]),
    plan('d800', '800 mg x 5 lần/ngày', '800 mg x 5 lần/ngày', '>25', [[11, '800 mg mỗi 8 giờ'], [0, '800 mg mỗi 12 giờ']]),
    plan('q12', '400 mg mỗi 12 giờ', '400 mg mỗi 12 giờ', 11, [[0, '200 mg mỗi 12 giờ']]),
  ] },
  acycloviriv: { doseWeight: 'adjustedOver20', regimens: [
    ['hsv', 'Herpes da niêm mạc', 5, '2,5 đến 3,1', [2.5, 3.1]], ['cns', 'Viêm não do HSV, nhiễm VZV', 10, '5 đến 6,2', [5, 6.2]],
  ].map(([id, name, n, low, lowMg]) => plan(id, name, `${n} mg/kg mỗi 8 giờ`, '>50', [
    [25, `${n} mg/kg mỗi 12 giờ`, { mgPerKg: n }], [10, `${n} mg/kg mỗi 24 giờ`, { mgPerKg: n }], [0, `${low} mg/kg mỗi 24 giờ`, { mgPerKg: lowMg }]], { mg: { mgPerKg: n }, ...BOTH })) },
  valacyclovir: { regimens: [
    plan('zoster', 'Zona, thủy đậu, liệt Bell, viêm màng não do HSV, uống tiếp sau viêm não', '1 g mỗi 8 giờ', 50, [[30, '1 g mỗi 12 giờ'], [10, '1 g mỗi 24 giờ'], [0, '500 mg mỗi 24 giờ']], BOTH),
    plan('hsv', 'Điều trị herpes simplex', '1 g mỗi 12 giờ', 30, [[10, '1 g mỗi 24 giờ'], [0, '500 mg mỗi 24 giờ']], BOTH),
    plan('day', 'Herpes simplex tái phát, điều trị trong một ngày', '2 g mỗi 12 giờ x 2 liều', 50, [[30, '1 g mỗi 12 giờ x 2 liều'], [10, '500 mg mỗi 12 giờ x 2 liều'], [0, '500 mg, một liều']], { hd: LAST, pd: LAST,
      note: 'Lọc màng bụng: tài liệu ghi chung 500 mg mỗi 24 giờ; phác đồ này chỉ kéo dài một ngày nên ứng dụng ghi một liều.' }),
    plan('ppx', 'Dự phòng hoặc duy trì herpes simplex, zona', '500 mg mỗi 12 giờ', 30, [[0, '500 mg mỗi 24 giờ']], BOTH),
  ] },
  famciclovir: { regimens: [
    plan('hsv', 'Herpes simplex', '500 mg mỗi 12 giờ', 40, [[20, '500 mg mỗi 24 giờ'], [0, '250 mg mỗi 24 giờ']], { hd: '250 mg sau mỗi buổi lọc', pd: unknown('Không có khuyến cáo rõ ràng') }),
    plan('zoster', 'Nhiễm VZV', '500 mg mỗi 8 giờ', 60, [[40, '500 mg mỗi 12 giờ'], [20, '500 mg mỗi 24 giờ'], [0, '250 mg mỗi 24 giờ']], { hd: '250 mg sau mỗi buổi lọc', pd: unknown('Không có khuyến cáo rõ ràng') }),
  ] },
  ganciclovir: { doseWeight: 'adjustedOver20', note: 'Đường uống: tài liệu thay bằng valganciclovir.', regimens: [
    ['ind', 'Tấn công', '5 mg/kg mỗi 12 giờ', 5, ['2,5 mg/kg mỗi 12 giờ', 2.5], ['2,5 mg/kg mỗi 24 giờ', 2.5], ['1,25 mg/kg mỗi 24 giờ', 1.25], ['1,25 mg/kg x 3 lần/tuần', 1.25]],
    ['resist', 'Đã biết hoặc nghi có đột biến kháng thuốc', '10 mg/kg mỗi 12 giờ', 10, ['5 mg/kg mỗi 12 giờ', 5], ['5 mg/kg mỗi 24 giờ', 5], ['2,5 mg/kg mỗi 24 giờ', 2.5], ['1,25 mg/kg mỗi 24 giờ', 1.25]],
    ['main', 'Duy trì', '5 mg/kg mỗi 24 giờ', 5, ['2,5 mg/kg mỗi 24 giờ', 2.5], ['1,25 mg/kg mỗi 24 giờ', 1.25], ['0,625 mg/kg mỗi 24 giờ', 0.625], ['0,625 mg/kg x 3 lần/tuần', 0.625]],
  ].map(([id, name, usual, mgPerKg, ...rows]) => plan(id, name, usual, 70, rows.map(([d, m], i) => [[50, 25, 10, 0][i], d, { mgPerKg: m }]),
    { mg: { mgPerKg }, hd: { dose: `${rows[3][0]}, sau buổi lọc`, mgPerKg: rows[3][1] } })) },
  valganciclovir: { note: 'Mức 50 đến 200 mg cần dung dịch uống 50 mg/mL. Nhãn FDA (Valcyte, 30/11/2026): không bẻ viên, và không có liều khuyến cáo cho người lọc máu.', regimens: [
    ['ind', 'CMV, tấn công', '900 mg mỗi 12 giờ', 60, [[40, '450 mg mỗi 12 giờ'], [25, '450 mg mỗi 24 giờ'], [10, '450 mg mỗi 48 giờ']], '200 mg x 3 lần/tuần'],
    ['main', 'CMV, duy trì', '900 mg mỗi 24 giờ', 60, [[40, '450 mg mỗi 24 giờ'], [25, '450 mg mỗi 48 giờ'], [10, '450 mg x 2 lần/tuần']], '100 mg x 3 lần/tuần'],
    ['ppx', 'Dự phòng, liều dùng tại Nebraska Medicine', '450 mg mỗi 24 giờ', 40, [[25, '450 mg mỗi 48 giờ'], [10, '450 mg x 2 lần/tuần']], '50 đến 100 mg x 3 lần/tuần', 'Thấp hơn liều dự phòng trên nhãn FDA (900 mg mỗi ngày).'],
  ].map(([id, name, usual, start, rows, low, note]) => plan(id, name, usual, start, [...rows, [0, low]], { hd: `${low}, sau buổi lọc`, pd: low, ...(note && { note }) })) },
  oseltamivir: { regimens: [
    plan('tx', 'Điều trị cúm, 5 ngày', '75 mg mỗi 12 giờ', 60, [[31, '75 mg liều đầu, sau đó 30 mg mỗi 12 giờ'], [11, '30 mg mỗi 24 giờ'], [0, '30 mg mỗi 48 giờ']],
      { hd: '30 mg liều đầu, sau đó 30 mg sau mỗi buổi lọc, không quá 5 ngày', pd: '30 mg một liều duy nhất, ngay sau lần thay dịch' }),
    plan('ppx', 'Dự phòng cúm, 10 ngày', '75 mg mỗi 24 giờ', 60, [[31, '30 mg mỗi 24 giờ'], [11, '30 mg cách ngày'], [0, '30 mg mỗi tuần một lần']],
      { hd: '30 mg liều đầu, sau đó 30 mg cách một buổi lọc', pd: '30 mg mỗi tuần một lần, ngay sau lần thay dịch' }),
  ] },
  peramivir: { regimens: [
    plan('one', 'Cúm, một liều', '600 mg, một liều', 50, [[30, '200 mg, một liều'], [10, '100 mg, một liều'], [0, NO_ROW, 'nodata']], { hd: '100 mg, một liều, sau buổi lọc' }),
    plan('severe', 'Cúm nặng nằm viện, 5 ngày', '600 mg mỗi 24 giờ', 50, [[30, '200 mg mỗi 24 giờ'], [10, '100 mg mỗi 24 giờ'], [0, NO_ROW, 'nodata']], { hd: unknown('Tài liệu dẫn sang hướng dẫn khác, không có trong tệp') }),
  ] },
  paxlovid: { note: 'Ở ClCr dưới 30, tài liệu không khuyến cáo dùng nhưng cho rằng nguy cơ độc tính có lẽ rất thấp với đợt 5 ngày, và nêu liều này. Nhiều tương tác thuốc qua CYP3A.', regimens: [
    plan('covid', 'Liều người lớn', '300 mg nirmatrelvir và 100 mg ritonavir mỗi 12 giờ', 60, [[30, '150 mg nirmatrelvir và 100 mg ritonavir mỗi 12 giờ'],
      [0, '150 mg nirmatrelvir và 100 mg ritonavir mỗi 12 giờ', { kind: 'care', label: 'Tài liệu không khuyến cáo dùng ở mức này; nếu vẫn dùng' }]], {
      hd: 'Từ 40 kg: 300 mg và 100 mg ngày 1, sau đó 150 mg và 100 mg mỗi 24 giờ trong 4 ngày. Dưới 40 kg: 150 mg và 100 mg ngày 1, sau đó 150 mg và 100 mg mỗi 48 giờ thêm 2 liều. Ngày lọc cho sau buổi lọc',
      pd: 'Từ 40 kg: 300 mg và 100 mg ngày 1, sau đó 150 mg và 100 mg mỗi 24 giờ trong 4 ngày. Dưới 40 kg: 150 mg và 100 mg ngày 1, sau đó 150 mg và 100 mg mỗi 48 giờ thêm 2 liều' })] },
  tenofovir: { regimens: [plan('std', 'HIV-1', '300 mg mỗi 24 giờ', 50, [[30, '300 mg mỗi 48 giờ'], [10, '300 mg x 2 lần/tuần'], [0, 'Không có dữ liệu', 'nodata']], { hd: '300 mg mỗi tuần một lần, ngày lọc cho sau buổi lọc' })] },
  tdfftc: { regimens: [plan('std', 'HIV-1', tablet, 50, [[30, '1 viên mỗi 48 giờ'], [0, NOT_REC, 'avoid']])] },
  emtricitabine: { note: 'Tài liệu in khoảng “15-20” thay vì đến 29, nên ClCr trên 20 đến dưới 30 không có dòng nào. Ứng dụng không tự điền; xem nguồn Nhãn FDA.', regimens: [
    ['cap', 'Viên nang', '200 mg mỗi 24 giờ', '200 mg mỗi 48 giờ', '200 mg mỗi 72 giờ', '200 mg mỗi 96 giờ'], ['sol', 'Dung dịch uống', '240 mg mỗi 24 giờ', '120 mg mỗi 24 giờ', '80 mg mỗi 24 giờ', '60 mg mỗi 24 giờ'],
  ].map(([id, name, a, b, c, d]) => plan(id, name, a, 50, [[30, b], ['>20', 'Tài liệu không có dòng cho ClCr trên 20 đến dưới 30. Xem nguồn Nhãn FDA', 'nodata'], [15, c], [0, d]], { hd: LAST })) },
  lamivudine: { note: 'Tài liệu này không chỉnh liều đến ClCr 5, còn nhãn FDA giảm liều từ ClCr dưới 50. Ở ClCr dưới 5, tài liệu ghi một số bác sĩ vẫn kê đủ liều vì thuốc dung nạp tốt.', regimens: [
    plan('std', 'HIV-1', '300 mg mỗi 24 giờ hoặc 150 mg mỗi 12 giờ', 5, [[0, '150 mg mỗi 24 giờ']], BOTH)] },
  fluconazole: { regimens: [
    plan('invasive', 'Candida xâm lấn (uống, tĩnh mạch)', '800 mg (12 mg/kg) liều đầu, sau đó 400 mg (6 mg/kg) mỗi 24 giờ', '>50', [[0, '800 mg (12 mg/kg) liều đầu, sau đó 200 mg (3 mg/kg) mỗi 24 giờ']], { hd: '800 mg (12 mg/kg) liều đầu, sau đó 400 mg (6 mg/kg) sau buổi lọc, 3 lần/tuần', pd: LAST }),
    plan('cns', 'Thần kinh trung ương, Candida có MIC 8 đến 16 mcg/mL', '800 mg (12 mg/kg) mỗi 24 giờ', '>50', [[0, '800 mg (12 mg/kg) liều đầu, sau đó 400 mg (6 mg/kg) mỗi 24 giờ']], { hd: '800 mg (12 mg/kg) liều đầu, sau đó 800 mg (12 mg/kg) sau buổi lọc, 3 lần/tuần', pd: LAST }),
    plan('eso', 'Candida thực quản', '200 mg mỗi 24 giờ', '>50', [[0, '100 mg (50% liều thường) mỗi 24 giờ']], { hd: '200 mg sau mỗi buổi lọc', pd: LAST }),
    plan('oro', 'Candida hầu họng', '100 mg mỗi 24 giờ', '>50', [[0, '50 mg (50% liều thường) mỗi 24 giờ']], { hd: '100 mg sau mỗi buổi lọc', pd: LAST }),
  ] },
};

/* ---------- Thuốc chỉ có ở nguồn này ---------- */
const drug = (id, name, aliases, regimens, more = {}) => ({ id, name, aliases, nm: { regimens, ...more } });
const NAIVE = 'Chưa điều trị ARV';
const LMV = 'vì liều lamivudine trong viên là cố định';
const TDF70 = name => `Nhãn FDA (${name}): không khuyến cáo dùng cùng TDF khi ClCr dưới 70 mL/phút.`;
export const NEBRASKA_ONLY = {
  'Penicillin': [
    drug('ampicillin', 'Ampicillin (tĩnh mạch)', ['Ampicilin'], [
      plan('cns', 'Viêm màng não, viêm nội tâm mạc, nhiễm khuẩn huyết do Enterococcus', '2 g mỗi 4 giờ', 50, [[30, '2 g mỗi 6 giờ'], [15, '2 g mỗi 8 giờ'], [0, '2 g mỗi 12 giờ']], BOTH),
      plan('std', 'Nhiễm khuẩn khác', '2 g mỗi 6 giờ', 50, [[30, '2 g mỗi 8 giờ'], [15, '2 g mỗi 12 giờ'], [0, '2 g mỗi 24 giờ']], { ...BOTH, arc: ['>130', 'Cân nhắc 2 g mỗi 4 giờ', CONSIDER_MORE] })]),
    drug('oxacillin', 'Oxacillin (tĩnh mạch)', ['Oxacilin'], [none('bsi', 'Nhiễm khuẩn huyết do MSSA', '2 g mỗi 4 giờ'), none('std', 'Nhiễm khuẩn khác', '1 đến 2 g mỗi 4 đến 6 giờ')]),
    drug('penv', 'Penicillin V kali (uống)', ['Penicillin VK', 'Phenoxymethylpenicillin'], [none('std', 'Liều người lớn', '250 đến 500 mg mỗi 6 đến 8 giờ', { hd: LAST })]),
  ],
  'Cephalosporin tiêm': [
    drug('ceftriaxone', 'Ceftriaxone (tĩnh mạch)', ['Ceftriaxon', 'Rocephin'], [
      none('std', 'Liều chuẩn; đủ cho viêm xương tủy, nhiễm khuẩn huyết, viêm nội tâm mạc do liên cầu hoặc Gram âm', '2 g mỗi 24 giờ'),
      none('uti', 'NKTN không phức tạp', '1 g mỗi 24 giờ'), none('cns', 'Viêm màng não, viêm nội tâm mạc do Enterococcus', '2 g mỗi 12 giờ')]),
  ],
  'Aminoglycosid, polymyxin': [
    drug('tobramycin', 'Tobramycin (tĩnh mạch)', ['Nebcin'], [
      extended('ext7', 'Một lần mỗi ngày: 7 mg/kg', 7, byAuc), extended('ext5', 'Một lần mỗi ngày: 5 mg/kg, NKTN', 5, byAuc),
      plan('trad', 'Nhiều lần mỗi ngày: 1,5 đến 2,5 mg/kg mỗi 8 giờ', '1,5 đến 2,5 mg/kg mỗi 8 giờ', '>90', [
        [51, '0,9 đến 2,25 mg/kg (60 đến 90% liều thường) mỗi 8 đến 12 giờ', { mgPerKg: [0.9, 2.25] }],
        [10, '0,45 đến 1,75 mg/kg (30 đến 70% liều thường) mỗi 12 giờ', { mgPerKg: [0.45, 1.75] }],
        [0, '0,3 đến 0,75 mg/kg (20 đến 30% liều thường) mỗi 24 đến 48 giờ', { mgPerKg: [0.3, 0.75] }],
      ], { mg: { mgPerKg: [1.5, 2.5] }, hd: 'Chỉnh theo nồng độ thuốc', pd: 'Chỉnh theo nồng độ thuốc', note: 'Liều kinh nghiệm ban đầu; cần định lượng nồng độ thuốc trong máu.' }),
    ], { doseWeight: 'adjusted', note: HARTFORD }),
    drug('polymyxinb', 'Polymyxin B (tĩnh mạch)', ['Polymyxin'], [
      none('mod', 'Nhiễm khuẩn mức vừa', 'Liều nạp 25.000 đơn vị/kg nếu nguy kịch, sau 12 đến 24 giờ duy trì 12.500 đơn vị/kg mỗi 12 giờ'),
      none('severe', 'Nhiễm khuẩn nặng, đe dọa tính mạng', 'Liều nạp 25.000 đơn vị/kg nếu nguy kịch, sau 12 đến 24 giờ duy trì 15.000 đơn vị/kg mỗi 12 giờ')],
      { note: 'Liều nạp trong khoảng 20.000 đến 30.000 đơn vị/kg. Người béo phì dùng cân nặng hiệu chỉnh. Không dùng cho NKTN, thay bằng colistin. Nhãn thuốc có mục chỉnh liều theo thận, nhưng theo tài liệu, các nghiên cứu sau đó cho thấy thuốc không thải qua thận.' }),
    drug('colistininh', 'Colistin (hít)', ['Colistin khí dung'], [none('std', 'Viêm khí phế quản, đợt cấp xơ nang', '75 đến 150 mg mỗi 12 giờ'), none('high', 'Viêm phổi do vi khuẩn đa kháng', '150 mg mỗi 8 giờ')], { note: 'Liều tính bằng mg hoạt tính colistin base (CBA).' }),
  ],
  'Glycopeptid, lipopeptid': [
    drug('vancomycinpo', 'Vancomycin (uống)', ['Vancocin uống'], [none('std', 'Nhiễm C. difficile nhẹ đến nặng', '125 mg mỗi 6 giờ'), none('ileus', 'Nhiễm C. difficile nặng có biến chứng (liệt ruột)', '500 mg mỗi 6 giờ')]),
  ],
  'Kháng sinh khác': [
    drug('azithromycin', 'Azithromycin (uống, tĩnh mạch)', ['Zithromax'], [plan('std', 'Liều người lớn', '250 đến 500 mg mỗi 24 giờ', 10, [[0, '250 đến 500 mg mỗi 24 giờ', { kind: 'care', label: 'Không cần chỉnh liều, nhưng cần thận trọng' }]], { note: 'ClCr dưới 10: AUC tăng 35%.' })]),
    drug('clindamycin', 'Clindamycin (uống, tĩnh mạch)', ['Dalacin'], [none('po', 'Uống', '300 đến 450 mg mỗi 6 đến 8 giờ'), none('pomrsa', 'Uống, MRSA', '600 mg mỗi 8 giờ'), none('iv', 'Tĩnh mạch', '600 mg mỗi 8 giờ'), none('ivnf', 'Tĩnh mạch, viêm cân mạc hoại tử', '900 mg mỗi 8 giờ')]),
    drug('doxycycline', 'Doxycycline (uống, tĩnh mạch)', ['Doxycyclin', 'Vibramycin'], [none('std', 'Liều người lớn', '100 mg mỗi 12 giờ')]),
    drug('minocycline', 'Minocycline (uống, tĩnh mạch)', ['Minocyclin', 'Minocin'], [none('std', 'Liều chuẩn', '100 mg mỗi 12 giờ'), none('steno', 'Stenotrophomonas, nhiễm khuẩn Gram âm nặng khác', '200 mg mỗi 12 giờ')]),
    drug('omadacycline', 'Omadacycline (uống, tĩnh mạch)', ['Omadacyclin', 'Nuzyra'], [none('iv', 'Tĩnh mạch', '200 mg một liều (hoặc 100 mg x 2 lần) trong ngày 1, sau đó 100 mg mỗi 24 giờ'), none('po', 'Uống', '300 mg x 2 lần (hoặc liều đầu tĩnh mạch) trong ngày 1, sau đó 300 mg mỗi 24 giờ')]),
    drug('tigecycline', 'Tigecycline (tĩnh mạch)', ['Tigecyclin', 'Tygacil'], [none('std', 'Liều người lớn', '100 mg liều đầu, sau đó 50 mg mỗi 12 giờ')], { note: 'Xơ gan Child-Pugh C: 100 mg liều đầu, sau đó 25 mg mỗi 12 giờ.' }),
    drug('linezolid', 'Linezolid (uống, tĩnh mạch)', ['Zyvox'], [none('std', 'Liều người lớn', '600 mg mỗi 12 giờ', { mg: { label: 'Tài liệu không nêu mức chỉnh theo chức năng thận' } })], { note: 'Điều trị trên 14 ngày: cân nhắc định lượng nồng độ thuốc trong máu.' }),
    drug('tedizolid', 'Tedizolid (uống, tĩnh mạch)', ['Sivextro'], [none('std', 'Liều người lớn', '200 mg mỗi 24 giờ')]),
    drug('metronidazole', 'Metronidazole (uống, tĩnh mạch)', ['Metronidazol', 'Flagyl'], [['std', 'Liều chuẩn', 12], ['cns', 'Thần kinh trung ương, lỵ amip', 8]].map(([id, name, h]) => {
      const half = `Cân nhắc 250 mg (50% liều thường) mỗi ${h} giờ nếu điều trị trên 14 ngày`;
      return plan(id, name, `500 mg mỗi ${h} giờ`, 10, [[0, half, { kind: 'care', label: 'Cân nhắc giảm liều' }]], { hd: half });
    }), { note: 'Suy gan nặng: cân nhắc giảm liều như khi ClCr dưới 10.' }),
    drug('fosfomycin', 'Fosfomycin (uống)', ['Monurol'], [none('simple', 'Viêm bàng quang không phức tạp', '3 g, một liều'), plan('comp', 'Viêm bàng quang phức tạp', '3 g mỗi 48 giờ, 3 liều', 50, [[0, '3 g mỗi 72 giờ']])]),
    drug('fidaxomicin', 'Fidaxomicin (uống)', ['Dificid'], [none('std', 'Liều người lớn', '200 mg mỗi 12 giờ')]),
    drug('sulfadiazine', 'Sulfadiazine (uống)', ['Sulfadiazin'], [only('std', 'Liều người lớn', '2 đến 4 g, chia 3 đến 6 lần', 'nodata', 'Tài liệu không có dữ liệu chỉnh liều theo chức năng thận')]),
  ],
  'Lao, phong, ký sinh trùng': [
    drug('isoniazid', 'Isoniazid (uống)', ['INH', 'Rimifon'], [none('std', 'Liều người lớn', '5 mg/kg mỗi 24 giờ', { mg: { mgPerKg: 5 }, ...BOTH })], { note: 'Liều thường dùng: 300 mg mỗi ngày.' }),
    drug('rifampin', 'Rifampin (uống, tĩnh mạch)', ['Rifampicin', 'Rimactane'], [none('tb', 'Bệnh do Mycobacterium', '10 mg/kg (600 mg) mỗi ngày'), none('pji', 'Nhiễm khuẩn khớp nhân tạo', '300 mg mỗi 12 giờ'), none('pve', 'Viêm nội tâm mạc trên van nhân tạo', '300 mg mỗi 8 giờ')]),
    drug('ethambutol', 'Ethambutol (uống)', ['EMB'], [plan('std', 'Uống hằng ngày', '15 đến 20 mg/kg mỗi 24 giờ, tối đa 2,4 g', 30, [[0, '15 đến 25 mg/kg x 3 lần/tuần', { mgPerKg: [15, 25] }]], { mg: { mgPerKg: [15, 20], maxMg: 2400 }, hd: { dose: '15 đến 25 mg/kg x 3 lần/tuần, chỉ dùng sau buổi lọc', mgPerKg: [15, 25] }, pd: LAST })],
      { doseWeight: 'ideal', note: 'Làm tròn đến 400 mg. Liều thường theo cân nặng: 40 đến 55 kg dùng 800 mg, 56 đến 75 kg dùng 1200 mg, 76 đến 90 kg dùng 1600 mg. Giai đoạn duy trì có thể thay bằng 30 mg/kg x 3 lần/tuần. Tài liệu tính theo khối nạc ước tính; ứng dụng dùng cân nặng lý tưởng (hoặc cân nặng thực nếu thấp hơn).' }),
    drug('pyrazinamide', 'Pyrazinamide (uống)', ['Pyrazinamid', 'PZA'], [plan('std', 'Uống hằng ngày', '20 đến 25 mg/kg mỗi 24 giờ', 30, [[0, '25 đến 35 mg/kg x 3 lần/tuần', { mgPerKg: [25, 35] }]], { mg: { mgPerKg: [20, 25] }, hd: { dose: '25 đến 35 mg/kg x 3 lần/tuần', mgPerKg: [25, 35] },
      pd: { kind: 'usual', dose: '20 đến 25 mg/kg mỗi 24 giờ', mgPerKg: [20, 25], derived: true, from: { title: 'Ahn C, et al. Perit Dial Int 2003;23:362-7', url: 'https://pubmed.ncbi.nlm.nih.gov/12968844/' }, basis: 'Tài liệu ghi không có dữ liệu. Nghiên cứu dược động học ở 9 người lọc màng bụng liên tục ngoại trú cho thấy nồng độ trong máu và trong dịch màng bụng đều vượt xa MIC với liều thường, nên không cần chỉnh liều khi điều trị lao phổi hoặc lao toàn thân.' } })],
      { doseWeight: 'ideal', note: 'Làm tròn đến viên 500 mg. Liều thường theo cân nặng: 40 đến 55 kg dùng 1000 mg, 56 đến 75 kg dùng 1500 mg, 76 đến 90 kg dùng 2000 mg. Tài liệu tính theo khối nạc ước tính; ứng dụng dùng cân nặng lý tưởng (hoặc cân nặng thực nếu thấp hơn).' }),
    drug('rifabutin', 'Rifabutin (uống)', ['Mycobutin'], [none('std', 'Liều người lớn', '300 mg mỗi 24 giờ')], { note: 'Nhãn FDA (01/12/2026): ClCr dưới 30 và nghi độc tính thì cân nhắc giảm 50% liều.' }),
    drug('dapsone', 'Dapsone (uống)', ['Dapson', 'DDS'], [only('std', 'Liều người lớn', '50 đến 100 mg mỗi 24 giờ', 'nodata', 'Khuyến cáo có chỉnh liều, nhưng tài liệu không có hướng dẫn rõ ràng về mức chỉnh')]),
    drug('atovaquone', 'Atovaquone (uống)', ['Mepron'], [none('ppx', 'Dự phòng', '1500 mg mỗi 24 giờ'), none('tx', 'Điều trị', '750 mg mỗi 12 giờ')]),
    drug('pentamidine', 'Pentamidine (tĩnh mạch)', ['Pentam'], [none('std', 'Liều người lớn', '4 mg/kg mỗi 24 giờ', { mg: { mgPerKg: 4 } })]),
    drug('primaquine', 'Primaquine (uống)', ['Primaquin'], [none('std', 'Liều người lớn, tính theo primaquine base', '15 đến 30 mg mỗi 24 giờ', { mg: { label: 'Có lẽ không cần chỉnh liều' } })], { note: 'Tài liệu ghi không có khuyến cáo rõ ràng, nhưng có lẽ không cần chỉnh vì dưới 1% thải qua thận.' }),
    drug('pyrimethamine', 'Pyrimethamine (uống)', ['Pyrimethamin', 'Daraprim'], [none('std', 'Liều người lớn', '50 đến 75 mg mỗi 24 giờ')]),
    drug('artemether', 'Artemether/lumefantrine (uống)', ['Coartem'], [plan('std', 'Sốt rét, 3 ngày', '4 viên (80/480 mg) x 2 lần/ngày, hai liều đầu cách nhau 8 giờ', 30, [[0, '4 viên (80/480 mg) x 2 lần/ngày, hai liều đầu cách nhau 8 giờ', { kind: 'care', label: 'Không khuyến cáo chỉnh liều, nhưng dữ liệu còn hạn chế' }]])],
      { note: 'Mỗi viên chứa artemether 20 mg và lumefantrine 120 mg. Tài liệu ghi “severe renal impairment”; ứng dụng áp cho ClCr dưới 30.' }),
    drug('artesunate', 'Artesunate (tĩnh mạch)', ['Artesunat'], [none('std', 'Sốt rét', '2,4 mg/kg lúc 0, 12 và 24 giờ, sau đó mỗi 24 giờ tùy mật độ ký sinh trùng', { mg: { mgPerKg: 2.4 } })]),
  ],
  'Kháng virus, kháng nấm': [
    drug('foscarnet', 'Foscarnet (tĩnh mạch)', ['Foscavir'], [
      ['hsv', 'Herpes da niêm mạc', '40 mg/kg mỗi 8 giờ', 40, ['30 mg/kg mỗi 8 giờ', 30], ['35 mg/kg mỗi 12 giờ', 35], ['25 mg/kg mỗi 12 giờ', 25], ['40 mg/kg mỗi 24 giờ', 40], ['35 mg/kg mỗi 24 giờ', 35]],
      ['ind', 'CMV lan tỏa, tấn công', '90 mg/kg mỗi 12 giờ', 90, ['70 mg/kg mỗi 12 giờ', 70], ['50 mg/kg mỗi 12 giờ', 50], ['80 mg/kg mỗi 24 giờ', 80], ['60 mg/kg mỗi 24 giờ', 60], ['50 mg/kg mỗi 24 giờ', 50]],
      ['main', 'CMV lan tỏa, duy trì', '90 đến 120 mg/kg mỗi 24 giờ', [90, 120], ['70 đến 90 mg/kg mỗi 24 giờ', [70, 90]], ['50 đến 65 mg/kg mỗi 24 giờ', [50, 65]], ['80 đến 105 mg/kg mỗi 48 giờ', [80, 105]], ['60 đến 80 mg/kg mỗi 48 giờ', [60, 80]], ['50 đến 65 mg/kg mỗi 48 giờ', [50, 65]]],
    ].map(([id, name, usual, mgPerKg, ...rows]) => plan(id, name, usual, '>1.4', [...rows.map(([d, m], i) => [['>1', '>0.8', '>0.6', '>0.5', 0.4][i], d, { mgPerKg: m }]), [0, NOT_REC, 'avoid']],
      { mg: { mgPerKg }, hd: { dose: '40 đến 60 mg/kg sau mỗi buổi lọc', mgPerKg: [40, 60] } })), { metric: 'crclKg', doseWeight: 'adjustedOver20', note: 'Tài liệu dùng ClCr tính theo mL/phút cho mỗi kg cân nặng.' }),
    drug('letermovir', 'Letermovir (uống, tĩnh mạch)', ['Prevymis'], [
      plan('po', 'Uống', '480 mg mỗi 24 giờ', '>10', [[0, 'Không đủ dữ liệu để khuyến cáo liều', 'nodata']], { hd: unknown('Không đủ dữ liệu để khuyến cáo liều') }),
      plan('iv', 'Tĩnh mạch', '480 mg mỗi 24 giờ', 50, [['>10', '480 mg mỗi 24 giờ', { kind: 'care', label: 'Thận trọng: tá dược hydroxypropyl betadex có thể tích lũy' }], [0, 'Không đủ dữ liệu để khuyến cáo liều', 'nodata']], { hd: unknown('Không đủ dữ liệu để khuyến cáo liều') })]),
    drug('maribavir', 'Maribavir (uống)', ['Livtencity'], [plan('std', 'Liều người lớn', '400 mg mỗi 12 giờ', 15, [[0, 'Chưa được nghiên cứu', 'nodata']], { hd: unknown('Chưa được nghiên cứu') })], { note: 'Tài liệu ghi “ESRD”; ứng dụng áp cho ClCr dưới 15.' }),
    drug('remdesivir', 'Remdesivir (tĩnh mạch)', ['Veklury'], [none('std', 'Liều người lớn', '200 mg liều đầu, sau đó 100 mg mỗi 24 giờ')]),
    drug('zanamivir', 'Zanamivir (hít)', ['Relenza'], [none('tx', 'Điều trị cúm, 5 ngày', '2 nhát hít (tổng 10 mg) x 2 lần/ngày'), none('ppx', 'Dự phòng cúm, 10 ngày', '2 nhát hít (tổng 10 mg) x 1 lần/ngày')]),
    drug('ribavirin', 'Ribavirin (uống)', ['Rebetol'], [plan('rsv', 'Nhiễm RSV', '15 đến 20 mg/kg/ngày, chia mỗi 8 giờ, làm tròn đến viên 200 mg', '>50', [['>30', '200 mg mỗi 8 giờ'], [10, '200 mg mỗi 24 giờ'], [0, 'Chống chỉ định', 'avoid']],
      { mg: { mgPerKg: [15, 20], per: 'ngày' }, ...limit(50, 'ribavirin viên nang', '06/02/2024', '35f99f76-f2ef-4a81-91ff-285419664be3', 'chống chỉ định thuốc này khi ClCr dưới 50 mL/phút') })],
      { note: 'Tài liệu ghi “15-20 mg/kg PO divided q8h”; ứng dụng hiểu là tổng liều mỗi ngày.' }),
    drug('amphob', 'Amphotericin B deoxycholate (tĩnh mạch)', ['Fungizone'], [none('std', 'Liều người lớn', '0,7 đến 1 mg/kg mỗi 24 giờ', { mg: { mgPerKg: [0.7, 1] } })]),
    drug('lamb', 'Amphotericin B liposome (tĩnh mạch)', ['AmBisome'], [none('std', 'Liều chuẩn', '3 mg/kg mỗi 24 giờ', { mg: { mgPerKg: 3 } }), none('mucor', 'Mucormycosis', '5 mg/kg mỗi 24 giờ', { mg: { mgPerKg: 5 } })], { doseWeight: 'adjustedOver20' }),
    drug('flucytosine', 'Flucytosine (uống)', ['Ancobon', '5-FC'], [plan('std', 'Liều người lớn', '25 mg/kg mỗi 6 giờ', '>40', [[21, '25 mg/kg mỗi 12 giờ', { mgPerKg: 25 }], [10, '25 mg/kg mỗi 24 giờ', { mgPerKg: 25 }], [0, '25 mg/kg mỗi 48 giờ', { mgPerKg: 25 }]],
      { mg: { mgPerKg: 25 }, hd: { dose: '25 mg/kg, chỉ dùng vào ngày lọc (3 lần/tuần), sau khi lọc', mgPerKg: 25 }, pd: { dose: '25 mg/kg, chỉ dùng vào ngày lọc (3 lần/tuần), sau khi lọc', mgPerKg: 25 } })], { doseWeight: 'ideal', note: 'Tài liệu tính liều theo cân nặng lý tưởng; ứng dụng dùng cân nặng thực nếu thấp hơn.' }),
    drug('voriconazole', 'Voriconazole (uống, tĩnh mạch)', ['Voriconazol', 'Vfend'], [
      ...[['po', 'Uống', {}], ['iv', 'Tĩnh mạch', limit(50, 'Vfend', '20/03/2026', '08d08721-1f4c-478a-8abf-d9c402d50553', 'khuyên tránh dạng tĩnh mạch khi ClCr dưới 50 mL/phút vì tá dược SBECD tích lũy, ưu tiên đường uống')]]
        .map(([id, name, more]) => none(id, name, '6 mg/kg mỗi 12 giờ x 2 liều, sau đó 4 mg/kg mỗi 12 giờ', { mg: { firstMgPerKg: 6, mgPerKg: 4 }, ...more })),
      none('ppx', 'Dự phòng, uống', '200 mg mỗi 12 giờ (100 mg mỗi 12 giờ nếu dưới 40 kg)')], { doseWeight: 'adjustedOver20', note: 'Nên định lượng nồng độ: nồng độ đáy ở trạng thái ổn định (ngày 7) 2 đến 5,5 mg/L, chấp nhận 1 đến 6 mg/L. Xơ gan Child-Pugh A đến B: liều nạp như thường, sau đó 50% liều ngày.' }),
    drug('posaconazole', 'Posaconazole (uống, tĩnh mạch)', ['Posaconazol', 'Noxafil'], [none('tab', 'Viên nén', '300 mg mỗi 12 giờ trong 1 ngày, sau đó 300 mg mỗi 24 giờ'),
      none('iv', 'Tĩnh mạch', '300 mg mỗi 12 giờ trong 1 ngày, sau đó 300 mg mỗi 24 giờ', limit(50, 'Noxafil', '13/02/2026', 'b073b082-7b57-4423-8c06-4fd4263d6f84', 'khuyên tránh dạng tĩnh mạch khi eGFR dưới 50 mL/phút/1,73 m², trừ khi lợi ích vượt nguy cơ', 'egfr')),
      none('susptx', 'Hỗn dịch, điều trị', '200 mg mỗi 6 giờ'), none('suspppx', 'Hỗn dịch, dự phòng', '200 mg mỗi 8 giờ')], { note: 'Nên định lượng nồng độ: nồng độ đáy ở trạng thái ổn định (ngày 7 đến 14) 0,7 mg/L khi dự phòng, trên 1,25 mg/L khi điều trị.' }),
    drug('isavuconazonium', 'Isavuconazonium (uống, tĩnh mạch)', ['Isavuconazole', 'Cresemba'], [none('std', 'Liều người lớn', '372 mg mỗi 8 giờ x 6 liều, sau đó 372 mg mỗi 24 giờ')], { note: 'Bắt đầu liều duy trì 12 đến 24 giờ sau liều nạp cuối. 372 mg isavuconazonium sulfate tương đương 200 mg isavuconazole.' }),
    drug('itraconazole', 'Itraconazole (uống)', ['Itraconazol', 'Sporanox'], [none('std', 'Liều người lớn', '100 đến 200 mg mỗi 12 giờ'), none('endemic', 'Nấm lưu hành (Histoplasma, Coccidioides, Blastomyces)', '200 mg mỗi 8 giờ trong 3 ngày, sau đó 200 mg mỗi 12 giờ')], { note: 'Nên định lượng nồng độ: tổng itraconazole và hydroxy-itraconazole ở đáy (ngày 10 đến 14) trên 1 mg/L.' }),
    drug('micafungin', 'Micafungin (tĩnh mạch)', ['Mycamine'], [none('std', 'Liều chuẩn', '100 mg mỗi 24 giờ'), none('high', 'Nội tâm mạc, nội mạch, Candida thực quản kháng azole, phối hợp trị Aspergillus xâm lấn', '150 mg mỗi 24 giờ'), none('ppx', 'Dự phòng khi ghép tế bào gốc tạo máu', '50 mg mỗi 24 giờ')]),
  ],
  'HIV, thuốc đơn': [
    drug('abacavir', 'Abacavir (uống)', ['ABC', 'Ziagen'], [none('std', 'HIV-1', '600 mg mỗi 24 giờ hoặc 300 mg mỗi 12 giờ')]),
    drug('taf', 'Tenofovir alafenamide (uống)', ['TAF', 'Vemlidy'], [plan('std', 'Liều người lớn', '25 mg mỗi 24 giờ', 15, [[0, NOT_REC, 'avoid']], { hd: '25 mg mỗi 24 giờ, ngày lọc cho sau buổi lọc (không cần chỉnh)' })]),
    drug('zidovudine', 'Zidovudine (uống, tĩnh mạch)', ['AZT', 'Retrovir'], [
      plan('po', 'Uống', '300 mg mỗi 12 giờ hoặc 200 mg mỗi 8 giờ', 15, [[0, '300 mg mỗi 24 giờ hoặc 100 mg mỗi 8 giờ']], BOTH),
      plan('iv', 'Tĩnh mạch, trong chuyển dạ', '2 mg/kg truyền trong 1 giờ, sau đó 1 mg/kg mỗi giờ', 15, [[0, '1 mg/kg mỗi 6 đến 8 giờ', { mgPerKg: 1 }]], { mg: { firstMgPerKg: 2, mgPerKg: 1, per: 'giờ' }, ...BOTH })]),
    drug('stavudine', 'Stavudine (uống)', ['d4T', 'Zerit'], [
      ['w60', 'Từ 60 kg', 40, 20, w => w >= 60], ['u60', 'Dưới 60 kg', 30, 15, w => w < 60],
    ].map(([id, name, a, b, weightOk]) => plan(id, name, `${a} mg mỗi 12 giờ`, '>50', [[26, `${b} mg (50% liều thường) mỗi 12 giờ`], [10, `${b} mg (50% liều thường) mỗi 24 giờ`], [0, NO_ROW, 'nodata']], { hd: after(`${b} mg (50% liều thường) mỗi 24 giờ`), weightOk }))),
    drug('efavirenz', 'Efavirenz (uống)', ['EFV', 'Stocrin'], [none('std', 'HIV-1', '600 mg mỗi 24 giờ')]),
    drug('nevirapine', 'Nevirapine (uống)', ['NVP', 'Viramune'], [plan('std', 'HIV-1', '200 mg mỗi 24 giờ trong 14 ngày, sau đó 200 mg mỗi 12 giờ (hoặc 400 mg mỗi 24 giờ với viên phóng thích kéo dài)', 20, [[0, 'Tài liệu không có khuyến cáo cho mức này', 'nodata']])]),
    drug('etravirine', 'Etravirine (uống)', ['ETV', 'Intelence'], [none('std', 'HIV-1', '200 mg mỗi 12 giờ')]),
    drug('rilpivirine', 'Rilpivirine (uống)', ['RPV', 'Edurant'], [none('std', 'HIV-1', '25 mg mỗi 24 giờ')]),
    drug('doravirine', 'Doravirine (uống)', ['DOR', 'Pifeltro'], [none('std', 'HIV-1, phối hợp thuốc khác', '100 mg mỗi 24 giờ', { hd: unknown('Chưa được nghiên cứu') })]),
    drug('dolutegravir', 'Dolutegravir (uống)', ['DTG', 'Tivicay'], [none('std', 'Chưa dùng thuốc ức chế integrase', '50 mg mỗi 24 giờ'), none('bid', 'Dùng cùng efavirenz, fosamprenavir/r, tipranavir/r, rifampin; hoặc kháng thuốc ức chế integrase', '50 mg mỗi 12 giờ')]),
    drug('raltegravir', 'Raltegravir (uống)', ['RAL', 'Isentress'], [none('std', 'HIV-1', '400 mg mỗi 12 giờ'), none('rif', 'Dùng cùng rifampin', '800 mg mỗi 12 giờ')]),
    drug('elvitegravir', 'Elvitegravir (uống)', ['EVG'], [none('atv', 'Dùng cùng atazanavir/r hoặc lopinavir/r', '85 mg mỗi 24 giờ'), none('drv', 'Dùng cùng darunavir/r, fosamprenavir/r hoặc tipranavir/r', '150 mg mỗi 24 giờ')]),
    drug('maraviroc', 'Maraviroc (uống)', ['MVC', 'Selzentry'], [
      plan('inh', 'Dùng cùng thuốc ức chế mạnh CYP3A4', '150 mg mỗi 12 giờ', 30, [[0, NOT_REC, 'avoid']], { hd: LAST }),
      none('other', 'Dùng cùng thuốc khác (tipranavir/r, nevirapine, raltegravir, NRTI, enfuvirtide)', '300 mg mỗi 12 giờ'),
      plan('ind', 'Dùng cùng thuốc cảm ứng mạnh CYP3A, không kèm thuốc ức chế mạnh', '600 mg mỗi 12 giờ', 30, [[0, NOT_REC, 'avoid']], { hd: LAST })]),
    drug('enfuvirtide', 'Enfuvirtide (tiêm dưới da)', ['T20', 'Fuzeon'], [none('std', 'HIV-1', '90 mg mỗi 12 giờ')]),
    drug('atazanavir', 'Atazanavir (uống)', ['ATV', 'Reyataz'], [none('std', 'Có ritonavir', '300 mg kèm ritonavir 100 mg mỗi 24 giờ'), none('unboosted', `${NAIVE}, không dung nạp ritonavir`, '400 mg mỗi 24 giờ'), none('efv', `${NAIVE}, dùng cùng efavirenz`, '400 mg kèm ritonavir 100 mg mỗi 24 giờ'), none('h2', 'Đã điều trị ARV, dùng cùng cả thuốc kháng H2 và TDF', '400 mg kèm ritonavir 100 mg mỗi 24 giờ')],
      { note: 'Nhãn FDA (Reyataz, 19/11/2026): người thận nhân tạo đã điều trị ARV không khuyến cáo dùng.' }),
    drug('darunavir', 'Darunavir (uống)', ['DRV', 'Prezista'], [none('std', 'Không có đột biến kháng darunavir', '800 mg kèm ritonavir 100 mg mỗi 24 giờ'), none('mut', 'Đã điều trị ARV, có đột biến kháng', '600 mg kèm ritonavir 100 mg mỗi 12 giờ')]),
    drug('lopinavir', 'Lopinavir/ritonavir (uống)', ['LPV/r', 'Kaletra', 'Aluvia'], [none('std', 'HIV-1', '400/100 mg mỗi 12 giờ hoặc 800/200 mg mỗi 24 giờ', { mg: { label: 'Có lẽ không cần chỉnh liều' }, hd: '400/100 mg mỗi 12 giờ; tránh chế độ mỗi 24 giờ' })], { note: 'Tài liệu ghi không có khuyến cáo rõ ràng, nhưng có lẽ không cần chỉnh liều.' }),
    drug('ritonavir', 'Ritonavir (uống)', ['RTV', 'Norvir'], [none('std', 'Tăng cường dược động học cho thuốc ức chế protease', '100 đến 200 mg mỗi 12 đến 24 giờ')]),
    drug('fosamprenavir', 'Fosamprenavir (uống)', ['FPV', 'Lexiva'], [none('un', 'Không kèm ritonavir', '1400 mg mỗi 12 giờ'), none('od', 'Kèm ritonavir, một lần mỗi ngày', '1400 mg kèm ritonavir 100 hoặc 200 mg mỗi 24 giờ'), none('bid', 'Kèm ritonavir, hai lần mỗi ngày', '700 mg kèm ritonavir 100 mg mỗi 12 giờ')]),
    drug('nelfinavir', 'Nelfinavir (uống)', ['NFV', 'Viracept'], [none('std', 'HIV-1', '1250 mg mỗi 12 giờ hoặc 750 mg mỗi 8 giờ')]),
    drug('saquinavir', 'Saquinavir (uống)', ['SQV', 'Invirase'], [none('std', 'HIV-1', '1000 mg mỗi 12 giờ')]),
    drug('tipranavir', 'Tipranavir (uống)', ['TPV', 'Aptivus'], [none('std', 'HIV-1', '500 mg mỗi 12 giờ')]),
  ],
  'HIV, viên phối hợp': [
    drug('triumeq', 'Abacavir/dolutegravir/lamivudine (uống)', ['Triumeq'], fixed(limit(30, 'Triumeq', '08/07/2024', '2997739a-aa91-42aa-a206-a70e2db7b84f', `không khuyến cáo khi ClCr dưới 30 mL/phút, ${LMV}`))),
    drug('epzicom', 'Abacavir/lamivudine (uống)', ['Epzicom', 'Kivexa'], fixed(limit(30, 'abacavir/lamivudine', '21/09/2026', 'deda1a24-2f51-4601-9881-347f47270940', `không khuyến cáo khi ClCr dưới 30 mL/phút, ${LMV}`))),
    drug('trizivir', 'Abacavir/lamivudine/zidovudine (uống)', ['Trizivir'], fixed(limit(50, 'abacavir/lamivudine/zidovudine', '31/10/2023', 'f5f7c0d9-a247-4308-8269-32accc490ea6', 'không khuyến cáo khi ClCr dưới 50 mL/phút, vì liều từng thành phần trong viên là cố định'), '1 viên mỗi 12 giờ')),
    drug('dovato', 'Dolutegravir/lamivudine (uống)', ['Dovato'], fixed(limit(30, 'Dovato', '29/10/2025', '68e45422-43ed-4cfb-9356-fae88d14a53a', `không khuyến cáo khi ClCr dưới 30 mL/phút, ${LMV}`))),
    drug('combivir', 'Lamivudine/zidovudine (uống)', ['Combivir'], combo(50, {}, '1 viên mỗi 12 giờ')),
    drug('cimduo', 'Lamivudine/tenofovir disoproxil (uống)', ['Cimduo'], combo(50, { hd: LAST })),
    drug('delstrigo', 'Doravirine/lamivudine/tenofovir disoproxil (uống)', ['Delstrigo'], combo(50)),
    drug('atripla', 'Efavirenz/emtricitabine/tenofovir disoproxil (uống)', ['Atripla'], combo(50)),
    drug('symfi', 'Efavirenz/lamivudine/tenofovir disoproxil (uống)', ['Symfi', 'Symfi Lo', 'TLE'], combo(50, { hd: LAST })),
    drug('complera', 'Emtricitabine/rilpivirine/tenofovir disoproxil (uống)', ['Complera', 'Eviplera'], combo(50)),
    drug('odefsey', 'Emtricitabine/rilpivirine/tenofovir alafenamide (uống)', ['Odefsey'], combo(30)),
    drug('descovy', 'Emtricitabine/tenofovir alafenamide (uống)', ['Descovy'], combo(30)),
    drug('biktarvy', 'Bictegravir/emtricitabine/tenofovir alafenamide (uống)', ['Biktarvy'], combo(30, { hd: `${after(tablet)} (không cần chỉnh)`, pd: NOT_REC, note: 'Khi thận nhân tạo, nhãn FDA (Biktarvy, 08/12/2026) chỉ khuyến cáo cho người đã ức chế được virus.' })),
    drug('symtuza', 'Darunavir/cobicistat/emtricitabine/tenofovir alafenamide (uống)', ['Symtuza'], combo(30)),
    drug('genvoya', 'Elvitegravir/cobicistat/emtricitabine/tenofovir alafenamide (uống)', ['Genvoya'], combo(30, { hd: `${after(tablet)} (không cần chỉnh)` })),
    drug('stribild', 'Elvitegravir/cobicistat/emtricitabine/tenofovir disoproxil (uống)', ['Stribild'], [
      plan('start', 'Bắt đầu điều trị', tablet, 70, [[0, 'Không bắt đầu điều trị', 'avoid']]), plan('on', 'Đang điều trị', tablet, 50, [[0, 'Ngừng thuốc', 'avoid']])]),
    drug('evotaz', 'Atazanavir/cobicistat (uống)', ['Evotaz'], fixed({ hd: { kind: 'avoid', dose: NOT_REC }, note: TDF70('Evotaz, 19/11/2026') })),
    drug('prezcobix', 'Darunavir/cobicistat (uống)', ['Prezcobix', 'Rezolsta'], fixed({ note: TDF70('Prezcobix, 01/02/2026') })),
    drug('juluca', 'Dolutegravir/rilpivirine (uống)', ['Juluca'], [plan('std', 'HIV-1', tablet, 30, [[0, tablet, { kind: 'care', label: 'Không cần chỉnh liều, thận trọng vì dữ liệu hạn chế' }]], { hd: unknown('Chưa được nghiên cứu') })]),
  ],
};
