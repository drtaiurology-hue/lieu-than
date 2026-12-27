// Nguồn thứ hai: Nebraska Medicine, Renal Dosage Adjustment Guidelines for Antimicrobials (duyệt 11/2021).
// Chỉ gồm liều người lớn. Nguyên văn tiếng Anh nằm trong nebraska-quotes.js, trích bằng máy từ tệp PDF.
// NEBRASKA: phần bổ sung cho thuốc đã có theo nhãn FDA. NEBRASKA_ONLY: thuốc chỉ có ở nguồn này.
import { at, over } from './helpers.js';

// Mốc '>30' là > 30, mốc 30 là >= 30. Hàng: [mốc, liều, kind hoặc thuộc tính thêm].
const step = (from, kind, dose, more) => (typeof from === 'string' ? over(Number(from.slice(1)), kind, dose, more) : at(from, kind, dose, more));
const LAST = Symbol('như bậc thấp nhất');     // tài liệu ghi "Dose as CrCl <x"
const after = dose => `${dose}, ngày lọc cho sau buổi lọc`;

function plan(id, name, usual, start, rows, { mg, hd, capd, ...more } = {}) {
  const tiers = [step(start, 'usual', usual, mg), ...rows.map(([from, dose, x = {}]) => {
    const { kind = 'reduce', ...rest } = typeof x === 'string' ? { kind: x } : x;
    return step(from, kind, dose, rest);
  })];
  const last = tiers.at(-1);
  const own = (x, wrap) => (x === LAST ? { ...last, dose: last.kind === 'avoid' ? last.dose : wrap(last.dose) } : typeof x === 'string' ? { dose: x } : x);
  return { id, name, usual, tiers, ...(hd && { hd: own(hd, after) }), ...(capd && { capd: own(capd, d => d) }), ...more };
}
const none = (id, name, usual, more) => plan(id, name, usual, 0, [], more);
// Không có bậc theo ClCr: chỉ nêu cách chỉnh, liều thường ghi ở dòng dưới.
const only = (id, name, usual, kind, dose, { hd, capd, ...more } = {}) => ({
  id, name, usual, tiers: [at(0, kind, dose, more)], ...(hd && { hd: { dose: hd } }), ...(capd && { capd: { dose: capd } }) });

const NOT_REC = 'Không khuyến cáo dùng';
const NO_ROW = 'Tài liệu không có liều cho mức này nếu không lọc máu';
const ESRD = 'Tài liệu ghi dòng cuối là “ESRD”; ứng dụng áp cho ClCr dưới 15.';
const HARTFORD = 'Tài liệu dẫn sang tài liệu dược động học riêng (không có trong tệp) về các trường hợp không dùng liều một lần mỗi ngày.';
const byLevel = n => `Liều đầu ${n} mg/kg. Khoảng cách các liều sau chỉnh theo nồng độ lấy 6 đến 14 giờ sau khi bắt đầu truyền (toán đồ Hartford)`;
const extended = (id, name, n) => only(id, name, `${n} mg/kg mỗi 24 giờ`, 'level', byLevel(n), { mgPerKg: n, hd: 'Chỉnh theo nồng độ thuốc', capd: 'Chỉnh theo nồng độ thuốc' });
const aminoglycoside = [
  extended('ext7', 'Một lần mỗi ngày: 7 mg/kg', 7),
  extended('ext5', 'Một lần mỗi ngày: 5 mg/kg, NKTN', 5),
  plan('trad', 'Nhiều lần mỗi ngày: 1,5 đến 2,5 mg/kg mỗi 8 giờ', '1,5 đến 2,5 mg/kg mỗi 8 giờ', '>90', [
    [51, '0,9 đến 2,25 mg/kg (60 đến 90% liều thường) mỗi 8 đến 12 giờ', { mgPerKg: [0.9, 2.25] }],
    [10, '0,45 đến 1,75 mg/kg (30 đến 70% liều thường) mỗi 12 giờ', { mgPerKg: [0.45, 1.75] }],
    [0, '0,3 đến 0,75 mg/kg (20 đến 30% liều thường) mỗi 24 đến 48 giờ', { mgPerKg: [0.3, 0.75] }],
  ], { mg: { mgPerKg: [1.5, 2.5] }, hd: 'Chỉnh theo nồng độ thuốc', capd: 'Chỉnh theo nồng độ thuốc', note: 'Liều kinh nghiệm ban đầu; cần định lượng nồng độ thuốc trong máu.' }),
];
const colistin = [[80, '170 mg mỗi 12 giờ'], [70, '150 mg mỗi 12 giờ'], [60, 275], [50, 245], [40, 220], [30, 195], [20, 175], [10, 160], [5, 145], [0, 130]]
  .map(([from, d]) => [from, typeof d === 'string' ? `Liều nạp 300 mg, sau đó ${d}`
    : `Liều nạp 300 mg, sau 24 giờ duy trì ${d} mg/ngày chia mỗi 12 giờ${d < 200 ? ' (có thể dùng một lần mỗi ngày)' : ''}`]);
const cefepimeHd = { hd: '1 g mỗi 24 giờ, ngày lọc cho sau buổi lọc. Dữ liệu về 2 g x 3 lần/tuần còn hạn chế; tài liệu ưu tiên ceftazidime vì an toàn hơn', capd: '50 mg/kg mỗi 48 giờ' };
const tablet = '1 viên mỗi 24 giờ';
const combo = (cut, more = {}, dose = tablet) => [plan('std', 'HIV-1', dose, cut, [[0, NOT_REC, 'avoid']], more)];

/* ---------- Thuốc đã có theo nhãn FDA ---------- */
export const NEBRASKA = {
  amoxicillin: { regimens: [
    plan('d500', 'Liều chuẩn', '500 mg mỗi 8 giờ hoặc 875 mg mỗi 12 giờ', '>30', [[10, '500 mg mỗi 12 giờ'], [0, '500 mg mỗi 24 giờ']], { hd: LAST, capd: '250 mg mỗi 12 giờ',
      note: 'Tài liệu chỉ ghi “giữ nguyên liều mỗi lần, giãn khoảng cách”. Từ 30 mL/phút trở xuống ứng dụng lấy viên 500 mg, vì nhãn FDA không cho dùng viên 875 mg khi suy thận nặng.' }),
    plan('d1000', 'Liều cao: viêm phổi, nhiễm khuẩn huyết không phức tạp', '1000 mg mỗi 8 giờ', '>30', [[10, '1000 mg mỗi 12 giờ'], [0, '1000 mg mỗi 24 giờ']], { hd: LAST, capd: '250 mg mỗi 12 giờ' }),
  ] },
  amoxclav: { regimens: [
    plan('d500', '500/125 mg mỗi 8 giờ', '500/125 mg mỗi 8 giờ', '>30', [[10, '250/125 mg mỗi 12 giờ'], [0, '250/125 mg mỗi 24 giờ']], { hd: LAST, capd: '250/62,5 mg mỗi 12 giờ' }),
    plan('d875', '875/125 mg mỗi 12 giờ', '875/125 mg mỗi 12 giờ', '>30', [[10, '500/125 mg mỗi 12 giờ'], [0, '500/125 mg mỗi 24 giờ']], { hd: LAST, capd: '250/62,5 mg mỗi 12 giờ' }),
    plan('xr', '2000/125 mg mỗi 12 giờ, viên phóng thích kéo dài', '2000/125 mg mỗi 12 giờ', 30, [[0, 'Không khuyến cáo dùng dạng phóng thích kéo dài', 'avoid']], { hd: LAST, capd: LAST }),
  ] },
  ampsulb: { regimens: [plan('std', 'Liều người lớn (ưu tiên 3 g)', '1,5 đến 3 g mỗi 6 giờ', '>50',
    [[30, '1,5 đến 3 g mỗi 8 giờ'], [15, '1,5 đến 3 g mỗi 12 giờ'], [0, '1,5 đến 3 g mỗi 24 giờ']], { hd: LAST, capd: LAST })] },
  piptazo: { regimens: [
    plan('ext', 'Truyền kéo dài 4 giờ: 4,5 g mỗi 8 giờ', '4,5 g mỗi 8 giờ, truyền trong 4 giờ', 20, [[0, '4,5 g mỗi 12 giờ, truyền trong 4 giờ']], { hd: LAST, capd: LAST }),
    plan('trad', 'Truyền 30 phút: liều thông thường', '3,375 g mỗi 6 giờ hoặc 4,5 g mỗi 8 giờ', '>40', [[20, '2,25 g mỗi 6 giờ'], [0, '2,25 g mỗi 8 giờ']], { hd: '2,25 g mỗi 8 giờ, thêm 0,75 g sau buổi lọc', capd: LAST }),
    plan('pseudo', 'Truyền 30 phút: P. aeruginosa', '4,5 g mỗi 6 giờ', '>40', [[20, '3,375 g mỗi 6 giờ'], [0, '2,25 g mỗi 6 giờ']], { hd: '2,25 g mỗi 6 giờ, thêm 0,75 g sau buổi lọc', capd: LAST }),
  ] },
  peng: { regimens: [plan('std', 'Liều người lớn', '2 đến 4 triệu đơn vị mỗi 4 giờ', '>50',
    [[10, '1,5 đến 3 triệu đơn vị (75% liều thường) mỗi 4 giờ'], [0, '2 đến 4 triệu đơn vị mỗi 8 giờ']], { hd: LAST, capd: LAST })] },
  cephalexin: { regimens: [plan('std', 'Liều người lớn', '500 mg mỗi 6 giờ', '>90', [[50, '500 mg mỗi 8 giờ'], [0, '500 mg mỗi 12 giờ']], { hd: LAST, capd: LAST,
    note: 'Tài liệu cho phép 250 đến 1000 mg mỗi lần, thường là 500 mg. Khi chức năng thận giảm, giữ liều mỗi lần và chỉ giãn khoảng cách.' })] },
  cefuroxime: { regimens: [none('std', 'Liều người lớn', '250 đến 500 mg mỗi 12 giờ')],
    note: 'Phần lọc máu của tài liệu nằm trong mục đường tĩnh mạch, không nêu riêng cho đường uống.' },
  cefuroximeiv: { regimens: [plan('std', 'Liều người lớn', '1,5 g mỗi 8 giờ', '>20', [[10, '1,5 g mỗi 12 giờ'], [0, '1,5 g mỗi 24 giờ']], { hd: LAST, capd: LAST })] },
  cefazolin: { regimens: [
    ['d2', 'Nhiễm khuẩn huyết do MSSA; nhiễm khuẩn vừa đến nặng ở người trên 80 kg', 2], ['uti', 'NKTN đơn giản', 1],
  ].map(([id, name, g]) => plan(id, name, `${g} g mỗi 8 giờ`, '>30', [[10, `${g} g mỗi 12 giờ`], [0, '1 đến 2 g mỗi 24 giờ']], {
    hd: '1 g mỗi 24 giờ, ngày lọc cho sau buổi lọc; hoặc 2 g sau mỗi buổi lọc, 3 lần/tuần. Nhiễm khuẩn huyết: 2 g sau hai buổi lọc đầu, 3 g sau buổi thứ Sáu hoặc thứ Bảy', capd: '500 mg mỗi 12 giờ' })),
    note: 'Theo tài liệu, liều 2 g cũng áp dụng cho nhiễm khuẩn Gram âm, trừ NKTN đơn giản.' },
  cefoxitin: { regimens: [
    ['std', 'Liều chuẩn', '1 đến 2 g', '6 đến 8 giờ'], ['entero', 'Nhiễm Enterobacteriaceae', '2 g', '6 giờ'],
  ].map(([id, name, g, h]) => plan(id, name, `${g} mỗi ${h}`, '>30', [[10, `${g} mỗi 12 giờ`], [0, `${g} mỗi 24 giờ`]], { hd: LAST, capd: '1 g mỗi 24 giờ' })) },
  cefotaxime: { regimens: [plan('std', 'Liều người lớn', '1 đến 2 g mỗi 8 giờ', '>50', [[10, '1 đến 2 g mỗi 12 giờ'], [0, '1 đến 2 g mỗi 24 giờ']], { hd: LAST, capd: '1 g mỗi 24 giờ' })] },
  ceftazidime: { regimens: [['std', 'Liều chuẩn', 1], ['pseudo', 'P. aeruginosa', 2]].map(([id, name, g]) => plan(id, name, `${g} g mỗi 8 giờ`, '>30', [[10, `${g} g mỗi 12 giờ`], [0, '1 g mỗi 24 giờ']], {
    hd: '1 g mỗi 24 giờ, ngày lọc cho sau buổi lọc. Ở người bệnh ngoại trú đã có nhiều kinh nghiệm với 2 g x 3 lần/tuần', capd: '1 g liều đầu, sau đó 500 mg mỗi 24 giờ' })) },
  cefepime: { regimens: [
    plan('std', 'Liều chuẩn', '1 g mỗi 6 giờ', '>50', [[30, '1 g mỗi 8 giờ'], [10, '1 g mỗi 12 giờ'], [0, '1 g mỗi 24 giờ']], cefepimeHd),
    plan('fn', 'Sốt giảm bạch cầu hạt', '2 g mỗi 8 giờ', '>50', [[30, '2 g mỗi 12 giờ'], [10, '1 g mỗi 12 giờ'], [0, '1 g mỗi 24 giờ']], cefepimeHd),
  ] },
  ceftaroline: { note: ESRD, regimens: [
    plan('std', 'Liều chuẩn', '600 mg mỗi 12 giờ', '>50', [[31, '400 mg mỗi 12 giờ'], [15, '300 mg mỗi 12 giờ'], [0, '200 mg mỗi 12 giờ']], { hd: LAST }),
    plan('salvage', 'Điều trị cứu vãn, nhiễm khuẩn nặng', '600 mg mỗi 8 giờ', '>50', [[31, '400 mg mỗi 8 giờ'], [15, '400 mg mỗi 12 giờ'], [0, '300 mg mỗi 12 giờ']], { hd: LAST }),
  ] },
  ceftolozane: { regimens: [
    plan('uti', 'NKTN phức tạp, ổ bụng phức tạp', '1,5 g mỗi 8 giờ', '>50', [[30, '750 mg mỗi 8 giờ'], [15, '375 mg mỗi 8 giờ'], [0, NO_ROW, 'nodata']], { hd: '750 mg liều đầu, sau đó 150 mg mỗi 8 giờ' }),
    plan('hap', 'Viêm phổi bệnh viện, viêm phổi thở máy', '3 g mỗi 8 giờ', '>50', [[30, '1500 mg mỗi 8 giờ'], [15, '750 mg mỗi 8 giờ'], [0, NO_ROW, 'nodata']], { hd: '2250 mg liều đầu, sau đó 450 mg mỗi 8 giờ' }),
  ] },
  ceftazavi: { regimens: [plan('std', 'Liều người lớn', '2,5 g mỗi 8 giờ', '>50', [[31, '1,25 g mỗi 8 giờ'], [16, '0,94 g mỗi 12 giờ'], [6, '0,94 g mỗi 24 giờ'], [0, '0,94 g mỗi 48 giờ']],
    { hd: '0,94 g mỗi 24 giờ (dữ liệu hạn chế)' })] },
  ertapenem: { regimens: [plan('std', 'Liều người lớn', '1 g mỗi 24 giờ', 30, [[0, '500 mg mỗi 24 giờ']], { hd: '500 mg mỗi 24 giờ, ngày lọc cho sau buổi lọc. Kinh nghiệm với 1 g x 3 lần/tuần còn hạn chế', capd: LAST })] },
  meropenem: { note: 'Có thể truyền 3 giờ khi MIC đến 8 mcg/mL.', regimens: [
    ['std', 'Liều chuẩn', '500 mg mỗi 6 giờ', '500 mg mỗi 8 giờ', '500 mg mỗi 12 giờ', '500 mg mỗi 24 giờ'],
    ['uti', 'NKTN đơn giản', '500 mg mỗi 8 giờ', '500 mg mỗi 12 giờ', '250 mg mỗi 12 giờ', '500 mg mỗi 24 giờ'],
    ['cns', 'Viêm màng não, xơ nang, MIC 4 mcg/mL', '2 g mỗi 8 giờ', '2 g mỗi 12 giờ', '1 g mỗi 12 giờ', '1 g mỗi 24 giờ'],
  ].map(([id, name, a, b, c, d]) => plan(id, name, a, 50, [[25, b], [10, c], [0, d]], { hd: LAST, capd: LAST })) },
  aztreonam: { regimens: [['std', 'Liều chuẩn', 1], ['severe', 'Nhiễm khuẩn vừa đến nặng, P. aeruginosa', 2]].map(([id, name, g]) =>
    plan(id, name, `${g} g mỗi 8 giờ`, '>30', [[10, `${g} g mỗi 12 giờ`], [0, `${g} g mỗi 24 giờ`]], { hd: LAST, capd: LAST })) },
  ciprofloxacin: { regimens: [
    plan('std', 'Liều chuẩn', '250 đến 750 mg mỗi 12 giờ', 30, [[0, '250 đến 750 mg mỗi 24 giờ']], { hd: LAST, capd: LAST }),
    plan('severe', 'Viêm phổi, nhiễm khuẩn nặng, P. aeruginosa', '750 mg mỗi 8 giờ', 30, [[0, '750 mg mỗi 24 giờ']], { hd: LAST, capd: LAST, note: 'Liều 750 mg mỗi 8 giờ cao hơn mức tối đa trên nhãn FDA (750 mg mỗi 12 giờ).' }),
  ] },
  ciproiv: { regimens: [
    plan('q12', '400 mg mỗi 12 giờ', '400 mg mỗi 12 giờ', 30, [[0, '400 mg mỗi 24 giờ']], { hd: LAST, capd: LAST }),
    plan('q8', '400 mg mỗi 8 giờ: viêm phổi, nhiễm khuẩn nặng, P. aeruginosa', '400 mg mỗi 8 giờ', 30, [[0, '400 mg mỗi 12 giờ']], { hd: '400 mg mỗi 24 giờ, ngày lọc cho sau buổi lọc', capd: '400 mg mỗi 24 giờ' }),
  ] },
  levofloxacin: { regimens: [
    plan('d750', '750 mg mỗi 24 giờ (uống, tĩnh mạch)', '750 mg mỗi 24 giờ', 50, [[20, '750 mg mỗi 48 giờ'], [0, '750 mg liều đầu, sau đó 500 mg mỗi 48 giờ']], { hd: '750 mg liều đầu, sau đó 500 mg mỗi 48 giờ', capd: LAST }),
    plan('d500', '500 mg mỗi 24 giờ (uống, tĩnh mạch)', '500 mg mỗi 24 giờ', 50, [[20, '500 mg liều đầu, sau đó 250 mg mỗi 24 giờ'], [0, '500 mg liều đầu, sau đó 250 mg mỗi 48 giờ']], { hd: '500 mg liều đầu, sau đó 250 mg mỗi 48 giờ', capd: LAST }),
    plan('d250', '250 mg mỗi 24 giờ: NKTN, viêm bàng quang', '250 mg mỗi 24 giờ', '>20', [[0, '250 mg mỗi 48 giờ']], { note: 'Không cần chỉnh nếu đợt điều trị từ 3 ngày trở xuống.' }),
  ] },
  delafloxacin: { regimens: [
    plan('iv', 'Tĩnh mạch', '300 mg mỗi 12 giờ', '>30', [[15, '200 mg mỗi 12 giờ'], [0, NOT_REC, 'avoid']], { hd: LAST }),
    plan('po', 'Uống', '450 mg mỗi 12 giờ', 15, [[0, NOT_REC, 'avoid']], { hd: LAST }),
  ] },
  gentamicin: { doseWeight: 'adjustedOver20', regimens: aminoglycoside, note: HARTFORD },
  amikacin: { doseWeight: 'adjusted', note: HARTFORD, regimens: [
    extended('ext15', 'Một lần mỗi ngày: 15 mg/kg, đa số nhiễm khuẩn', 15),
    extended('ext20', 'Một lần mỗi ngày: 20 mg/kg, viêm phổi bệnh viện', 20),
    extended('ext10', 'Một lần mỗi ngày: 10 mg/kg, NKTN', 10),
    plan('trad', 'Chỉnh theo ClCr: 15 mg/kg/ngày chia 2 lần', '7,5 mg/kg mỗi 12 giờ', '>90', [
      ['>50', 'Cân nhắc giảm 20 đến 25%, còn 12 mg/kg/ngày', { kind: 'care', mgPerKg: 12, per: 'ngày' }],
      ['>30', '7,5 mg/kg mỗi 24 giờ', { mgPerKg: 7.5 }],
      [10, '5 mg/kg mỗi 24 giờ', { mgPerKg: 5 }],
      [0, 'Không dùng được số liệu ở mức này: tài liệu in “7.5 mg q 48h”, thiếu “/kg”. Định lượng nồng độ thuốc hoặc xem nguồn Nhãn FDA', 'nodata'],
    ], { mg: { mgPerKg: 7.5 }, hd: '10 mg/kg liều đầu, sau đó 5 mg/kg sau mỗi buổi lọc', capd: '10 mg/kg liều đầu, sau đó 5 mg/kg sau mỗi lần lọc',
      note: 'Tài liệu nêu thêm cách khác: ClCr 30 đến 50 dùng 15 mg/kg mỗi 48 giờ; ClCr 10 đến 30 dùng 10 mg/kg mỗi 48 giờ. Chỉnh theo nồng độ thuốc, nồng độ đáy dưới 5 mg/L có lẽ ít độc thận hơn.' }),
  ] },
  colistimethate: { note: 'Liều tính bằng mg hoạt tính colistin base (CBA), không phải mg hay triệu đơn vị colistimethate. Dòng 0 mL/phút của tài liệu được áp cho ClCr dưới 5. Tài liệu khuyên dùng colistin cho NKTN và dạng hít, còn lại ưu tiên polymyxin B.', regimens: [
    plan('std', 'Tĩnh mạch', 'Liều nạp 300 mg, sau 12 giờ duy trì 180 mg mỗi 12 giờ', 90, colistin, { hd: '130 mg/ngày, thêm 50 mg sau buổi lọc 4 giờ (40 mg nếu lọc 3 giờ)' })] },
  vancomycin: { note: 'Tài liệu nêu đích nồng độ đáy 10 đến 20 mcg/mL (15 đến 20 chỉ cho nhiễm MRSA nặng) và AUC trên 400. Đồng thuận 2020 khuyến cáo theo dõi AUC/MIC 400 đến 600, không còn dùng riêng nồng độ đáy (Rybak MJ, et al. Am J Health Syst Pharm 2020;77:835-64).', regimens: [
    only('std', 'Liều chuẩn', '15 đến 20 mg/kg mỗi 12 giờ; cân nhắc liều nạp 25 mg/kg ở người bệnh nguy kịch', 'level', 'Cá thể hóa liều theo nồng độ thuốc trong máu. Tài liệu không có bảng liều theo ClCr cho người lớn')] },
  telavancin: { regimens: [plan('std', 'Liều người lớn', '10 mg/kg mỗi 24 giờ', '>50', [[30, '7,5 mg/kg mỗi 24 giờ', { mgPerKg: 7.5 }], [10, '10 mg/kg mỗi 48 giờ', { mgPerKg: 10 }], [0, 'Không có dữ liệu', 'nodata']], { mg: { mgPerKg: 10 }, hd: 'Không có dữ liệu' })] },
  dalbavancin: { regimens: [
    plan('one', 'Một liều duy nhất', '1500 mg, một liều', 30, [[0, '1125 mg, một liều']], { hd: '1500 mg, một liều (lọc máu định kỳ thì không cần chỉnh)', note: 'Nhiễm khuẩn xương khớp: có thể lặp lại một lần sau 1 đến 2 tuần.' }),
    plan('two', 'Hai liều: da và mô mềm', '1000 mg, sau một tuần 500 mg', 30, [[0, '750 mg, sau một tuần 375 mg']], { hd: '1000 mg, sau một tuần 500 mg (lọc máu định kỳ thì không cần chỉnh)' }),
  ] },
  daptomycin: { regimens: [
    ['bsi', 'Nhiễm khuẩn huyết do MRSA, nhiễm khuẩn nặng', '6', 6], ['skin', 'NKTN, da và mô mềm', '4', 4], ['high', 'MRSA kháng trị, nhiễm khuẩn huyết do VRE', '8 đến 10', [8, 10]],
  ].map(([id, name, n, mgPerKg]) => plan(id, name, `${n} mg/kg mỗi 24 giờ`, 30, [[0, `${n} mg/kg mỗi 48 giờ`, { mgPerKg }]], { mg: { mgPerKg }, capd: LAST,
    hd: `${n} mg/kg mỗi 48 giờ, ngày lọc cho sau buổi lọc; hoặc sau mỗi buổi lọc, 3 lần/tuần${id === 'bsi' ? ' (6, 6 và 9 mg/kg, liều 9 mg/kg sau buổi thứ Sáu hoặc thứ Bảy)' : ''}` })) },
  tmpsmx: { doseWeight: 'adjusted', note: '160/800 mg là một viên loại mạnh (DS). Liều mg/kg tính theo trimethoprim.', regimens: [
    plan('uti', 'NKTN, da và mô mềm, nhiễm khuẩn không nặng', '160/800 mg mỗi 12 giờ', 30, [[0, 'Tổng 160/800 mg mỗi ngày (50% liều thường), chia mỗi 12 đến 24 giờ']], { hd: LAST }),
    plan('sys', 'Gram âm toàn thân, Nocardia, viêm phổi không do Pneumocystis (uống, tĩnh mạch)', '10 mg/kg/ngày, chia mỗi 8 đến 12 giờ', 30, [[0, '5 mg/kg/ngày (50% liều thường), chia mỗi 12 đến 24 giờ', { mgPerKg: 5, per: 'ngày' }]], { mg: { mgPerKg: 10, per: 'ngày' }, hd: LAST }),
    plan('pcp', 'Viêm phổi do Pneumocystis, thần kinh trung ương, đe dọa tính mạng (uống, tĩnh mạch)', '15 mg/kg/ngày, chia mỗi 6 đến 8 giờ', '>30', [
      [15, '15 đến 20 mg/kg/ngày chia mỗi 6 đến 8 giờ trong 48 giờ, sau đó 50% liều thường (7,5 mg/kg/ngày) chia mỗi 12 giờ'],
      [0, '7,5 mg/kg/ngày (50% liều thường), chia mỗi 12 giờ', { mgPerKg: 7.5, per: 'ngày' }]], { mg: { mgPerKg: 15, per: 'ngày' }, hd: LAST }),
    plan('ppx', 'Dự phòng Pneumocystis', '160/800 mg mỗi ngày, hoặc 3 đến 4 lần/tuần', 30, [[0, 'Tài liệu không nêu mức chỉnh cho liều dự phòng', 'nodata']]),
  ] },
  nitrofurantoin: { regimens: [plan('uti', 'NKTN', '50 đến 100 mg mỗi 12 giờ', 30, [[0, 'Không khuyến cáo dùng: nồng độ trong nước tiểu không đủ tin cậy, có thể tăng nguy cơ độc tính', 'avoid']], { hd: LAST, capd: LAST })] },
  clarithromycin: { regimens: [plan('std', 'Liều người lớn', '500 đến 1000 mg mỗi 12 giờ', 30, [[0, '250 đến 500 mg (50% liều thường) mỗi 12 giờ']], { hd: LAST, capd: '500 đến 1000 mg mỗi 12 giờ (không cần chỉnh)' })] },
  acyclovir: { regimens: [
    plan('d200', '200 mg x 5 lần/ngày', '200 mg x 5 lần/ngày', 11, [[0, '200 mg mỗi 12 giờ']]),
    plan('d400', '400 mg x 5 lần/ngày', '400 mg x 5 lần/ngày', '>25', [[11, '400 mg mỗi 8 giờ'], [0, '400 mg mỗi 12 giờ']]),
    plan('d800', '800 mg x 5 lần/ngày', '800 mg x 5 lần/ngày', '>25', [[11, '800 mg mỗi 8 giờ'], [0, '800 mg mỗi 12 giờ']]),
    plan('q12', '400 mg mỗi 12 giờ', '400 mg mỗi 12 giờ', 11, [[0, '200 mg mỗi 12 giờ']]),
  ], note: 'Phần lọc máu của tài liệu nằm trong mục đường tĩnh mạch, không nêu riêng cho đường uống.' },
  acycloviriv: { doseWeight: 'adjusted', regimens: [
    ['hsv', 'Herpes da niêm mạc', 5, '2,5 đến 3,1', [2.5, 3.1]], ['cns', 'Viêm não do HSV, nhiễm VZV', 10, '5 đến 6,2', [5, 6.2]],
  ].map(([id, name, n, low, lowMg]) => plan(id, name, `${n} mg/kg mỗi 8 giờ`, '>50', [
    [25, `${n} mg/kg mỗi 12 giờ`, { mgPerKg: n }], [10, `${n} mg/kg mỗi 24 giờ`, { mgPerKg: n }], [0, `${low} mg/kg mỗi 24 giờ`, { mgPerKg: lowMg }]], { mg: { mgPerKg: n }, hd: LAST, capd: LAST })) },
  valacyclovir: { regimens: [
    ['2gq12', '2 g mỗi 12 giờ', [[30, '1 g mỗi 12 giờ'], [10, '500 mg mỗi 12 giờ'], [0, '500 mg mỗi 24 giờ']]],
    ['1gq8', '1 g mỗi 8 giờ', [[30, '1 g mỗi 12 giờ'], [10, '1 g mỗi 24 giờ'], [0, '500 mg mỗi 24 giờ']]],
    ['1gq12', '1 g mỗi 12 giờ', [[10, '1 g mỗi 24 giờ'], [0, '500 mg mỗi 24 giờ']]],
    ['1gq24', '1 g mỗi 24 giờ', [[0, '500 mg mỗi 24 giờ']]],
    ['500q12', '500 mg mỗi 12 giờ', [[0, '500 mg mỗi 24 giờ']]],
    ['500q24', '500 mg mỗi 24 giờ', [[0, '500 mg mỗi 48 giờ']]],
  ].map(([id, dose, rows]) => plan(id, dose, dose, rows[0][0] === 30 ? 50 : 30, rows, { hd: LAST, capd: '500 mg mỗi 48 giờ' })) },
  famciclovir: { regimens: [plan('zoster', 'Nhiễm VZV', '500 mg mỗi 8 giờ', 60, [[40, '500 mg mỗi 12 giờ'], [20, '500 mg mỗi 24 giờ'], [0, '250 mg (50% liều thường) mỗi 24 giờ']], { hd: '250 mg (50% liều thường) sau mỗi buổi lọc', capd: 'Không có khuyến cáo rõ ràng' })] },
  ganciclovir: { doseWeight: 'adjustedOver20', regimens: [
    plan('ind', 'Tĩnh mạch, tấn công', '5 mg/kg mỗi 12 giờ', 70, [[50, '2,5 mg/kg mỗi 12 giờ', { mgPerKg: 2.5 }], [25, '2,5 mg/kg mỗi 24 giờ', { mgPerKg: 2.5 }], [10, '1,25 mg/kg mỗi 24 giờ', { mgPerKg: 1.25 }], [0, '1,25 mg/kg x 3 lần/tuần', { mgPerKg: 1.25 }]],
      { mg: { mgPerKg: 5 }, hd: { dose: '1,25 mg/kg x 3 lần/tuần, sau buổi lọc', mgPerKg: 1.25 } }),
    plan('main', 'Tĩnh mạch, duy trì', '5 mg/kg mỗi 24 giờ', 70, [[50, '2,5 mg/kg mỗi 24 giờ', { mgPerKg: 2.5 }], [25, '1,25 mg/kg mỗi 24 giờ', { mgPerKg: 1.25 }], [10, '0,625 mg/kg mỗi 24 giờ', { mgPerKg: 0.625 }], [0, '0,625 mg/kg x 3 lần/tuần', { mgPerKg: 0.625 }]],
      { mg: { mgPerKg: 5 }, hd: { dose: '0,625 mg/kg x 3 lần/tuần, sau buổi lọc', mgPerKg: 0.625 } }),
    plan('po', 'Uống (hiếm khi chỉ định, ưu tiên valganciclovir)', '1 g mỗi 8 giờ', 70, [[50, '1,5 g mỗi 24 giờ hoặc 500 mg mỗi 8 giờ'], [25, '1 g mỗi 24 giờ'], [10, '500 mg mỗi 24 giờ'], [0, '500 mg x 3 lần/tuần']], { hd: '500 mg x 3 lần/tuần, sau buổi lọc' }),
  ] },
  valganciclovir: { regimens: [
    plan('ind', 'CMV, tấn công', '900 mg mỗi 12 giờ', 60, [[40, '450 mg mỗi 12 giờ'], [25, '450 mg mỗi 24 giờ'], [10, '450 mg mỗi 48 giờ'], [0, NOT_REC, 'avoid']], { hd: LAST, capd: LAST }),
    plan('main', 'CMV, duy trì', '900 mg mỗi 24 giờ', 60, [[40, '450 mg mỗi 24 giờ'], [25, '450 mg mỗi 48 giờ'], [10, '450 mg x 2 lần/tuần'], [0, NOT_REC, 'avoid']], { hd: LAST, capd: LAST }),
    plan('ppx', 'Dự phòng, liều dùng tại Nebraska Medicine', '450 mg mỗi 24 giờ', 40, [[25, '450 mg mỗi 48 giờ'], [10, '450 mg x 2 lần/tuần'], [0, NOT_REC, 'avoid']], { hd: LAST, capd: LAST, note: 'Thấp hơn liều dự phòng trên nhãn FDA (900 mg mỗi ngày).' }),
  ] },
  oseltamivir: { regimens: [
    plan('tx', 'Điều trị cúm, 5 ngày', '75 mg mỗi 12 giờ', '>60', [[31, '30 mg mỗi 12 giờ'], [11, '30 mg mỗi 24 giờ'], [0, NO_ROW, 'nodata']], { hd: '30 mg sau mỗi buổi lọc, không quá 5 ngày', capd: '30 mg một liều duy nhất, ngay sau lần thay dịch' }),
    plan('ppx', 'Dự phòng cúm, 10 ngày', '75 mg mỗi 24 giờ', '>60', [[31, '30 mg mỗi 24 giờ'], [11, '30 mg cách ngày'], [0, NO_ROW, 'nodata']], { hd: '30 mg cách một buổi lọc', capd: '30 mg mỗi tuần một lần, ngay sau lần thay dịch' }),
  ] },
  peramivir: { regimens: [
    plan('one', 'Cúm, một liều', '600 mg, một liều', 50, [[30, '200 mg, một liều'], [10, '100 mg, một liều'], [0, NO_ROW, 'nodata']], { hd: '100 mg, một liều, sau buổi lọc' }),
    plan('severe', 'Cúm nặng nằm viện, 5 ngày', '600 mg mỗi 24 giờ', 50, [[30, '200 mg mỗi 24 giờ'], [10, '100 mg mỗi 24 giờ'], [0, NO_ROW, 'nodata']], { hd: 'Tài liệu dẫn sang hướng dẫn khác, không có trong tệp' }),
  ] },
  amantadine: { regimens: [plan('std', 'Cúm A', '100 mg mỗi 12 giờ hoặc 200 mg mỗi ngày', '>50', [[30, '200 mg ngày đầu, sau đó 100 mg mỗi ngày'], [15, '200 mg ngày đầu, sau đó 100 mg cách ngày'], [0, '200 mg mỗi 7 ngày']], { hd: '200 mg mỗi 7 ngày', capd: 'Không cần liều bổ sung' })] },
  tenofovir: { regimens: [plan('std', 'HIV-1', '300 mg mỗi 24 giờ', 50, [[30, '300 mg mỗi 48 giờ'], [10, '300 mg x 2 lần/tuần'], [0, 'Không có dữ liệu', 'nodata']], { hd: '300 mg mỗi tuần một lần, ngày lọc cho sau buổi lọc' })] },
  tdfftc: { regimens: [plan('std', 'HIV-1', tablet, 50, [[30, '1 viên mỗi 48 giờ'], [0, NOT_REC, 'avoid']])] },
  emtricitabine: { note: 'Tài liệu in khoảng “15-20” thay vì đến 29, nên ClCr trên 20 đến dưới 30 không có dòng nào. Ứng dụng không tự điền; xem nguồn Nhãn FDA.', regimens: [
    ['cap', 'Viên nang', '200 mg mỗi 24 giờ', '200 mg mỗi 48 giờ', '200 mg mỗi 72 giờ', '200 mg mỗi 96 giờ'], ['sol', 'Dung dịch uống', '240 mg mỗi 24 giờ', '120 mg mỗi 24 giờ', '80 mg mỗi 24 giờ', '60 mg mỗi 24 giờ'],
  ].map(([id, name, a, b, c, d]) => plan(id, name, a, 50, [[30, b], ['>20', 'Tài liệu không có dòng cho ClCr trên 20 đến dưới 30. Xem nguồn Nhãn FDA', 'nodata'], [15, c], [0, d]], { hd: LAST })) },
  lamivudine: { regimens: [plan('std', 'HIV-1', '300 mg mỗi 24 giờ hoặc 150 mg mỗi 12 giờ', 50, [[30, '150 mg mỗi 24 giờ'], [15, '150 mg liều đầu, sau đó 100 mg mỗi 24 giờ'], [5, '150 mg liều đầu, sau đó 50 mg mỗi 24 giờ'], [0, '150 mg liều đầu, sau đó 25 mg mỗi 24 giờ']],
    { hd: '150 mg liều đầu, sau đó 25 mg mỗi 24 giờ', capd: LAST, note: 'ClCr dưới 5: tài liệu ghi một số bác sĩ kê 50 mg mỗi ngày (nửa viên 100 mg) vì thuốc dung nạp tốt.' })] },
  fluconazole: { regimens: [
    plan('invasive', 'Candida xâm lấn (uống, tĩnh mạch)', '800 mg (12 mg/kg) liều đầu, sau đó 400 mg (6 mg/kg) mỗi 24 giờ', 30, [[0, '800 mg (12 mg/kg) liều đầu, sau đó 200 mg (3 mg/kg) mỗi 24 giờ']], { hd: '800 mg (12 mg/kg) liều đầu, sau đó 400 mg (6 mg/kg) sau buổi lọc, 3 lần/tuần', capd: LAST }),
    plan('cns', 'Thần kinh trung ương, C. glabrata MIC 8 đến 16', '800 mg (12 mg/kg) mỗi 24 giờ', 30, [[0, 'Tài liệu không nêu riêng mức chỉnh cho chỉ định này', 'nodata']]),
    plan('eso', 'Candida thực quản', '200 mg mỗi 24 giờ', 30, [[0, '100 mg (50% liều thường) mỗi 24 giờ']], { hd: '200 mg sau mỗi buổi lọc', capd: LAST }),
    plan('oro', 'Candida hầu họng', '100 mg mỗi 24 giờ', 30, [[0, '50 mg (50% liều thường) mỗi 24 giờ']], { hd: '100 mg sau mỗi buổi lọc', capd: LAST }),
  ] },
};

/* ---------- Thuốc chỉ có ở nguồn này ---------- */
const drug = (id, name, aliases, regimens, more = {}) => ({ id, name, aliases, nm: { regimens, ...more } });
const NAIVE = 'Chưa điều trị ARV';
const infusionOnly = 'Thận trọng với dạng tĩnh mạch vì tá dược cyclodextrin tích lũy';
export const NEBRASKA_ONLY = {
  'Penicillin': [
    drug('ampicillin', 'Ampicillin (tĩnh mạch)', ['Ampicilin'], [plan('std', 'Liều người lớn (ưu tiên 2 g)', '1 đến 2 g mỗi 4 đến 6 giờ', '>50', [[30, '1 đến 2 g mỗi 8 giờ'], [0, '1 đến 2 g mỗi 12 giờ']], { hd: LAST, capd: '250 mg mỗi 12 giờ' })]),
    drug('oxacillin', 'Oxacillin (tĩnh mạch)', ['Oxacilin'], [none('bsi', 'Nhiễm khuẩn huyết do MSSA', '2 g mỗi 4 giờ'), none('std', 'Nhiễm khuẩn khác', '1 đến 2 g mỗi 4 đến 6 giờ')]),
    drug('dicloxacillin', 'Dicloxacillin (uống)', ['Dicloxacilin'], [none('std', 'Liều người lớn', '250 đến 500 mg mỗi 6 giờ')]),
    drug('penv', 'Penicillin V kali (uống)', ['Penicillin VK', 'Phenoxymethylpenicillin'], [none('std', 'Liều người lớn', '250 đến 500 mg mỗi 6 đến 8 giờ', { hd: LAST })]),
  ],
  'Cephalosporin tiêm': [
    drug('ceftriaxone', 'Ceftriaxone (tĩnh mạch)', ['Ceftriaxon', 'Rocephin'], [
      none('std', 'Liều chuẩn', '1 g mỗi 24 giờ', { capd: '1 g mỗi 12 giờ' }),
      none('high', 'Trên 80 kg, viêm nội tâm mạc do liên cầu hoặc Gram âm', '2 g mỗi 24 giờ', { capd: '1 g mỗi 12 giờ' }),
      none('cns', 'Viêm màng não, viêm nội tâm mạc do Enterococcus (phối hợp ampicillin)', '2 g mỗi 12 giờ', { capd: '1 g mỗi 12 giờ' })]),
  ],
  'Quinolon': [drug('moxifloxacin', 'Moxifloxacin (uống, tĩnh mạch)', ['Avelox'], [none('std', 'Liều người lớn', '400 mg mỗi 24 giờ')])],
  'Aminoglycosid, polymyxin': [
    drug('tobramycin', 'Tobramycin (tĩnh mạch)', ['Nebcin'], aminoglycoside, { doseWeight: 'adjusted', note: HARTFORD }),
    drug('polymyxinb', 'Polymyxin B (tĩnh mạch)', ['Polymyxin'], [
      none('mod', 'Nhiễm khuẩn mức vừa', 'Liều nạp 25.000 đơn vị/kg nếu nguy kịch, sau 12 đến 24 giờ duy trì 12.500 đơn vị/kg mỗi 12 giờ'),
      none('severe', 'Nhiễm khuẩn nặng, đe dọa tính mạng', 'Liều nạp 25.000 đơn vị/kg nếu nguy kịch, sau 12 đến 24 giờ duy trì 15.000 đơn vị/kg mỗi 12 giờ')],
      { note: 'Liều nạp trong khoảng 20.000 đến 30.000 đơn vị/kg. Người béo phì dùng cân nặng hiệu chỉnh. Không dùng cho NKTN, thay bằng colistin. Nhãn cũ có mục chỉnh liều theo thận, nhưng theo tài liệu, các nghiên cứu sau đó cho thấy thuốc không thải qua thận.' }),
    drug('colistininh', 'Colistin (hít)', ['Colistin khí dung'], [none('std', 'Viêm khí phế quản, xơ nang', '75 đến 150 mg mỗi 12 giờ'), none('high', 'Viêm phổi do vi khuẩn đa kháng', '150 mg mỗi 8 giờ')], { note: 'Liều tính bằng mg hoạt tính colistin base (CBA).' }),
  ],
  'Glycopeptid, lipopeptid': [
    drug('vancomycinpo', 'Vancomycin (uống)', ['Vancocin uống'], [none('std', 'Nhiễm C. difficile nhẹ đến nặng', '125 mg mỗi 6 giờ'), none('ileus', 'Nhiễm C. difficile nặng có biến chứng (liệt ruột)', '500 mg mỗi 6 giờ')]),
    drug('oritavancin', 'Oritavancin (tĩnh mạch)', ['Orbactiv'], [plan('std', 'Liều người lớn', '1200 mg, một liều', 30, [[0, 'Không có dữ liệu', 'nodata']], { hd: 'Không có dữ liệu' })]),
  ],
  'Kháng sinh khác': [
    drug('azithromycin', 'Azithromycin (uống, tĩnh mạch)', ['Zithromax'], [plan('std', 'Liều người lớn', '250 đến 500 mg mỗi 24 giờ', 10, [[0, '250 đến 500 mg mỗi 24 giờ', { kind: 'care', label: 'Không cần chỉnh liều, nhưng cần thận trọng' }]], { note: 'ClCr dưới 10: AUC tăng 35%.' })]),
    drug('erythromycin', 'Erythromycin (uống, tĩnh mạch)', ['Erythromycine'], [
      plan('po', 'Uống', '250 đến 500 mg mỗi 6 đến 12 giờ', 10, [[0, '125 đến 250 mg (50% liều thường) mỗi 6 đến 12 giờ']], { hd: '125 đến 250 mg (50% liều thường) mỗi 6 đến 12 giờ', capd: LAST }),
      plan('iv', 'Tĩnh mạch', '15 đến 20 mg/kg/ngày, chia mỗi 6 đến 8 giờ', 10, [[0, '7,5 đến 10 mg/kg/ngày (50% liều thường), chia mỗi 6 đến 8 giờ', { mgPerKg: [7.5, 10], per: 'ngày' }]], { mg: { mgPerKg: [15, 20], per: 'ngày' }, hd: { dose: '7,5 đến 10 mg/kg/ngày (50% liều thường), chia mỗi 6 đến 8 giờ', mgPerKg: [7.5, 10], per: 'ngày' }, capd: LAST })]),
    drug('clindamycin', 'Clindamycin (uống, tĩnh mạch)', ['Dalacin'], [none('po', 'Uống', '150 đến 450 mg mỗi 6 đến 8 giờ'), none('pomrsa', 'Uống, MRSA', '600 mg mỗi 8 giờ'), none('iv', 'Tĩnh mạch', '600 mg mỗi 8 giờ'), none('ivnf', 'Tĩnh mạch, viêm cân mạc hoại tử', '900 mg mỗi 8 giờ')]),
    drug('doxycycline', 'Doxycycline (uống, tĩnh mạch)', ['Doxycyclin', 'Vibramycin'], [none('std', 'Liều người lớn', '100 mg mỗi 12 giờ')]),
    drug('minocycline', 'Minocycline (uống, tĩnh mạch)', ['Minocyclin', 'Minocin'], [none('po', 'Uống', '100 mg mỗi 12 giờ hoặc 200 mg trước khi ngủ'), none('iv', 'Tĩnh mạch', '200 mg liều đầu, sau đó 100 mg mỗi 12 giờ')]),
    drug('tigecycline', 'Tigecycline (tĩnh mạch)', ['Tigecyclin', 'Tygacil'], [none('std', 'Liều người lớn', '100 mg liều đầu, sau đó 50 mg mỗi 12 giờ')], { note: 'Xơ gan Child-Pugh C: 100 mg liều đầu, sau đó 25 mg mỗi 12 giờ.' }),
    drug('linezolid', 'Linezolid (uống, tĩnh mạch)', ['Zyvox'], [none('std', 'Liều người lớn', '600 mg mỗi 12 giờ')]),
    drug('tedizolid', 'Tedizolid (uống, tĩnh mạch)', ['Sivextro'], [none('std', 'Liều người lớn', '200 mg mỗi 24 giờ')]),
    drug('metronidazole', 'Metronidazole (uống, tĩnh mạch)', ['Metronidazol', 'Flagyl'], [plan('std', 'Liều người lớn', '500 mg mỗi 8 giờ', 10, [[0, 'Cân nhắc 250 mg (50% liều thường) mỗi 8 giờ nếu điều trị trên 14 ngày', { kind: 'care', label: 'Cân nhắc giảm liều' }]], { hd: 'Cân nhắc 250 mg (50% liều thường) mỗi 8 giờ nếu điều trị trên 14 ngày' })], { note: 'Suy gan nặng: cân nhắc giảm liều như khi ClCr dưới 10.' }),
    drug('fosfomycin', 'Fosfomycin (uống)', ['Monurol'], [none('simple', 'Viêm bàng quang không phức tạp', '3 g, một liều'), plan('comp', 'Viêm bàng quang phức tạp', '3 g mỗi 48 giờ', 50, [[0, '3 g mỗi 72 giờ']])]),
    drug('fidaxomicin', 'Fidaxomicin (uống)', ['Dificid'], [none('std', 'Liều người lớn', '200 mg mỗi 12 giờ')]),
    drug('chloramphenicol', 'Chloramphenicol (tĩnh mạch)', ['Cloramphenicol'], [none('std', 'Liều người lớn', '12,5 đến 25 mg/kg mỗi 6 giờ', { mg: { mgPerKg: [12.5, 25] } })]),
    drug('sulfadiazine', 'Sulfadiazine (uống)', ['Sulfadiazin'], [only('std', 'Liều người lớn', '2 đến 4 g, chia 3 đến 6 lần', 'nodata', 'Tài liệu không có dữ liệu chỉnh liều theo chức năng thận')]),
  ],
  'Lao, phong, ký sinh trùng': [
    drug('isoniazid', 'Isoniazid (uống)', ['INH', 'Rimifon'], [none('std', 'Liều người lớn', '5 mg/kg mỗi 24 giờ', { mg: { mgPerKg: 5 }, hd: LAST, capd: LAST })]),
    drug('rifampin', 'Rifampin (uống, tĩnh mạch)', ['Rifampicin', 'Rimactane'], [none('tb', 'Bệnh do Mycobacterium', '10 mg/kg (600 mg) mỗi ngày'), none('pve', 'Viêm nội tâm mạc trên van nhân tạo', '300 mg mỗi 8 giờ')]),
    drug('ethambutol', 'Ethambutol (uống)', ['EMB'], [plan('std', 'Uống hằng ngày', '15 đến 20 mg/kg mỗi 24 giờ, tối đa 2,4 g', 30, [[0, '20 đến 25 mg/kg x 3 lần/tuần', { mgPerKg: [20, 25] }]], { mg: { mgPerKg: [15, 20], maxMg: 2400 }, hd: { dose: '20 đến 25 mg/kg x 3 lần/tuần, chỉ dùng sau buổi lọc', mgPerKg: [20, 25] }, capd: LAST })],
      { doseWeight: 'ideal', note: 'Làm tròn đến 400 mg. Liều thường theo cân nặng: 40 đến 55 kg dùng 800 mg, 56 đến 75 kg dùng 1200 mg, 76 đến 90 kg dùng 1600 mg. Tài liệu tính theo khối nạc ước tính; ứng dụng dùng cân nặng lý tưởng (hoặc cân nặng thực nếu thấp hơn).' }),
    drug('pyrazinamide', 'Pyrazinamide (uống)', ['Pyrazinamid', 'PZA'], [plan('std', 'Uống hằng ngày', '20 đến 25 mg/kg mỗi 24 giờ', 30, [[0, '25 đến 35 mg/kg x 3 lần/tuần', { mgPerKg: [25, 35] }]], { mg: { mgPerKg: [20, 25] }, hd: { dose: '25 đến 35 mg/kg x 3 lần/tuần', mgPerKg: [25, 35] }, capd: 'Không có dữ liệu' })],
      { doseWeight: 'ideal', note: 'Làm tròn đến viên 500 mg. Liều thường theo cân nặng: 40 đến 55 kg dùng 1000 mg, 56 đến 75 kg dùng 1500 mg, 76 đến 90 kg dùng 2000 mg. Tài liệu tính theo khối nạc ước tính; ứng dụng dùng cân nặng lý tưởng (hoặc cân nặng thực nếu thấp hơn).' }),
    drug('rifabutin', 'Rifabutin (uống)', ['Mycobutin'], [none('std', 'Liều người lớn', '300 mg mỗi 24 giờ')]),
    drug('dapsone', 'Dapsone (uống)', ['Dapson', 'DDS'], [only('std', 'Liều người lớn', '50 đến 100 mg mỗi 24 giờ', 'nodata', 'Khuyến cáo có chỉnh liều, nhưng tài liệu không có hướng dẫn rõ ràng về mức chỉnh')]),
    drug('atovaquone', 'Atovaquone (uống)', ['Mepron'], [only('std', 'Liều người lớn', '1500 mg mỗi ngày, dùng một lần hoặc chia mỗi 12 giờ', 'nodata', 'Tài liệu không có dữ liệu chỉnh liều theo chức năng thận')]),
    drug('pentamidine', 'Pentamidine (tĩnh mạch)', ['Pentam'], [none('std', 'Liều người lớn', '4 mg/kg mỗi 24 giờ', { mg: { mgPerKg: 4 } })]),
    drug('primaquine', 'Primaquine (uống)', ['Primaquin'], [none('std', 'Liều người lớn, tính theo primaquine base', '15 đến 30 mg mỗi 24 giờ', { mg: { label: 'Có lẽ không cần chỉnh liều' } })], { note: 'Tài liệu ghi không có khuyến cáo rõ ràng, nhưng có lẽ không cần chỉnh vì dưới 1% thải qua thận.' }),
    drug('pyrimethamine', 'Pyrimethamine (uống)', ['Pyrimethamin', 'Daraprim'], [none('std', 'Liều người lớn', '50 đến 100 mg mỗi 24 giờ')]),
  ],
  'Kháng virus, kháng nấm': [
    drug('foscarnet', 'Foscarnet (tĩnh mạch)', ['Foscavir'], [
      ['hsv', 'Herpes da niêm mạc', '40 mg/kg mỗi 8 giờ', 40, ['30 mg/kg mỗi 8 giờ', 30], ['35 mg/kg mỗi 12 giờ', 35], ['25 mg/kg mỗi 12 giờ', 25], ['40 mg/kg mỗi 24 giờ', 40], ['35 mg/kg mỗi 24 giờ', 35]],
      ['ind', 'CMV lan tỏa, tấn công', '60 mg/kg mỗi 8 giờ', 60, ['45 mg/kg mỗi 8 giờ', 45], ['50 mg/kg mỗi 12 giờ', 50], ['40 mg/kg mỗi 12 giờ', 40], ['60 mg/kg mỗi 24 giờ', 60], ['50 mg/kg mỗi 24 giờ', 50]],
      ['main', 'CMV lan tỏa, duy trì', '90 đến 120 mg/kg mỗi 24 giờ', [90, 120], ['70 đến 90 mg/kg mỗi 24 giờ', [70, 90]], ['50 đến 65 mg/kg mỗi 24 giờ', [50, 65]], ['80 đến 105 mg/kg mỗi 48 giờ', [80, 105]], ['60 đến 80 mg/kg mỗi 48 giờ', [60, 80]], ['50 đến 65 mg/kg mỗi 48 giờ', [50, 65]]],
    ].map(([id, name, usual, mgPerKg, ...rows]) => plan(id, name, usual, '>1.4', [...rows.map(([d, m], i) => [['>1', '>0.8', '>0.6', '>0.5', 0.4][i], d, { mgPerKg: m }]), [0, NOT_REC, 'avoid']],
      { mg: { mgPerKg }, hd: { dose: '40 đến 60 mg/kg sau mỗi buổi lọc', mgPerKg: [40, 60] } })), { metric: 'crclKg', doseWeight: 'adjustedOver20', note: 'Tài liệu dùng ClCr tính theo mL/phút cho mỗi kg cân nặng.' }),
    drug('rimantadine', 'Rimantadine (uống)', ['Flumadine'], [plan('std', 'Liều người lớn', '100 mg mỗi 12 giờ', 10, [[0, '100 mg mỗi 24 giờ']], { hd: 'Không có dữ liệu', capd: 'Không có dữ liệu' })]),
    drug('zanamivir', 'Zanamivir (hít)', ['Relenza'], [none('tx', 'Điều trị cúm, 5 ngày', '2 nhát hít (tổng 10 mg) x 2 lần/ngày'), none('ppx', 'Dự phòng cúm, 10 ngày', '2 nhát hít (tổng 10 mg) x 1 lần/ngày')]),
    drug('ribavirin', 'Ribavirin (uống)', ['Rebetol'], [plan('std', 'Liều người lớn', '400 đến 600 mg mỗi 12 giờ', 50, [[0, 'Chống chỉ định', 'avoid']])]),
    drug('amphob', 'Amphotericin B deoxycholate (tĩnh mạch)', ['Fungizone'], [none('std', 'Liều người lớn', '0,7 đến 1 mg/kg mỗi 24 giờ', { mg: { mgPerKg: [0.7, 1] } })]),
    drug('lamb', 'Amphotericin B liposome (tĩnh mạch)', ['AmBisome'], [none('std', 'Liều chuẩn', '3 mg/kg mỗi 24 giờ', { mg: { mgPerKg: 3 } }), none('mucor', 'Mucormycosis', '5 mg/kg mỗi 24 giờ', { mg: { mgPerKg: 5 } })], { doseWeight: 'adjustedOver20' }),
    drug('flucytosine', 'Flucytosine (uống)', ['Ancobon', '5-FC'], [plan('std', 'Tổng 50 đến 150 mg/kg/ngày', '12,5 đến 37,5 mg/kg mỗi 6 giờ', '>50', [[10, '12,5 đến 37,5 mg/kg mỗi 12 đến 24 giờ', { mgPerKg: [12.5, 37.5] }], [0, '12,5 đến 37,5 mg/kg mỗi 24 giờ', { mgPerKg: [12.5, 37.5] }]],
      { mg: { mgPerKg: [12.5, 37.5] }, hd: 'Chỉ dùng thuốc sau buổi lọc', capd: 'Chỉ dùng thuốc sau khi lọc' })], { doseWeight: 'ideal', note: 'Tài liệu tính liều theo cân nặng lý tưởng; ứng dụng dùng cân nặng thực nếu thấp hơn.' }),
    drug('voriconazole', 'Voriconazole (uống, tĩnh mạch)', ['Voriconazol', 'Vfend'], [
      none('po', 'Uống', '6 mg/kg mỗi 12 giờ x 2 liều, sau đó 4 mg/kg mỗi 12 giờ', { mg: { firstMgPerKg: 6, mgPerKg: 4 } }),
      plan('iv', 'Tĩnh mạch', '6 mg/kg mỗi 12 giờ x 2 liều, sau đó 4 mg/kg mỗi 12 giờ', 50, [[0, '6 mg/kg mỗi 12 giờ x 2 liều, sau đó 4 mg/kg mỗi 12 giờ', { kind: 'care', label: infusionOnly, firstMgPerKg: 6, mgPerKg: 4 }]], { mg: { firstMgPerKg: 6, mgPerKg: 4 }, hd: `${infusionOnly}; dạng uống không cần chỉnh`, capd: `${infusionOnly}; dạng uống không cần chỉnh` }),
      none('ppx', 'Dự phòng, uống', '200 mg mỗi 12 giờ (100 mg mỗi 12 giờ nếu dưới 40 kg)')], { doseWeight: 'adjustedOver20', note: 'Nên định lượng nồng độ: nồng độ đáy ở trạng thái ổn định (ngày 7) 2 đến 5,5 mg/L, chấp nhận 1 đến 6 mg/L. Xơ gan Child-Pugh A đến B: liều nạp như thường, sau đó 50% liều ngày.' }),
    drug('posaconazole', 'Posaconazole (uống, tĩnh mạch)', ['Posaconazol', 'Noxafil'], [none('tab', 'Viên nén, tĩnh mạch', '300 mg mỗi 12 giờ trong 1 ngày, sau đó 300 mg mỗi 24 giờ'), none('susptx', 'Hỗn dịch, điều trị', '200 mg mỗi 6 giờ'), none('suspppx', 'Hỗn dịch, dự phòng', '200 mg mỗi 8 giờ')], { note: 'Nên định lượng nồng độ: nồng độ đáy ở trạng thái ổn định (ngày 7) 0,7 mg/L khi dự phòng, trên 1,25 mg/L khi điều trị.' }),
    drug('isavuconazonium', 'Isavuconazonium (uống, tĩnh mạch)', ['Isavuconazole', 'Cresemba'], [none('std', 'Liều người lớn', '372 mg mỗi 8 giờ x 6 liều, sau đó 372 mg mỗi 24 giờ')], { note: 'Bắt đầu liều duy trì 12 đến 24 giờ sau liều nạp cuối. 372 mg isavuconazonium sulfate tương đương 200 mg isavuconazole.' }),
    drug('itraconazole', 'Itraconazole (uống)', ['Itraconazol', 'Sporanox'], [none('std', 'Liều người lớn', '100 đến 200 mg mỗi 12 giờ'), none('endemic', 'Nấm lưu hành (Histoplasma, Coccidioides, Blastomyces)', '200 mg mỗi 8 giờ trong 2 ngày, sau đó 200 mg mỗi 12 giờ')], { note: 'Nên định lượng nồng độ: tổng itraconazole và hydroxy-itraconazole ở đáy (ngày 7) trên 1 mg/L.' }),
    drug('micafungin', 'Micafungin (tĩnh mạch)', ['Mycamine'], [none('std', 'Liều người lớn', '50 đến 150 mg mỗi 24 giờ')]),
  ],
  'HIV, thuốc đơn': [
    drug('abacavir', 'Abacavir (uống)', ['ABC', 'Ziagen'], [none('std', 'HIV-1', '600 mg mỗi 24 giờ hoặc 300 mg mỗi 12 giờ')]),
    drug('zidovudine', 'Zidovudine (uống, tĩnh mạch)', ['AZT', 'Retrovir'], [
      plan('po', 'Uống', '300 mg mỗi 12 giờ hoặc 200 mg mỗi 8 giờ', 15, [[0, '300 mg mỗi 24 giờ hoặc 100 mg mỗi 8 giờ']], { hd: LAST, capd: LAST }),
      plan('iv', 'Tĩnh mạch, trong chuyển dạ', '2 mg/kg truyền trong 1 giờ, sau đó 1 mg/kg mỗi giờ', 15, [[0, '1 mg/kg mỗi 6 đến 8 giờ', { mgPerKg: 1 }]], { mg: { firstMgPerKg: 2, mgPerKg: 1, per: 'giờ' }, hd: LAST, capd: LAST })]),
    drug('stavudine', 'Stavudine (uống)', ['d4T', 'Zerit'], [
      ['w60', 'Từ 60 kg', 40, 20, w => w >= 60], ['u60', 'Dưới 60 kg', 30, 15, w => w < 60],
    ].map(([id, name, a, b, weightOk]) => plan(id, name, `${a} mg mỗi 12 giờ`, '>50', [[26, `${b} mg (50% liều thường) mỗi 12 giờ`], [10, `${b} mg (50% liều thường) mỗi 24 giờ`], [0, NO_ROW, 'nodata']], { hd: after(`${b} mg (50% liều thường) mỗi 24 giờ`), weightOk }))),
    drug('didanosine', 'Didanosine (uống)', ['ddI', 'Videx'], [
      plan('w60', 'Từ 60 kg', '400 mg mỗi 24 giờ', 60, [[30, '200 mg mỗi 24 giờ'], [0, '125 mg mỗi 24 giờ']], { hd: '125 mg mỗi 24 giờ', capd: LAST, weightOk: w => w >= 60, note: 'Dùng cùng TDF: 250 mg mỗi 24 giờ. Tài liệu không nêu riêng mức chỉnh khi dùng cùng TDF.' }),
      plan('u60', 'Dưới 60 kg', '250 mg mỗi 24 giờ', 60, [[10, '125 mg mỗi 24 giờ'], [0, '75 mg mỗi 24 giờ, dạng dung dịch uống']], { hd: '75 mg mỗi 24 giờ, dạng dung dịch uống', capd: LAST, weightOk: w => w < 60, note: 'Dùng cùng TDF: 200 mg mỗi 24 giờ. Tài liệu không nêu riêng mức chỉnh khi dùng cùng TDF.' })]),
    drug('efavirenz', 'Efavirenz (uống)', ['EFV', 'Stocrin'], [none('std', 'HIV-1', '600 mg mỗi 24 giờ')]),
    drug('nevirapine', 'Nevirapine (uống)', ['NVP', 'Viramune'], [plan('std', 'HIV-1', '200 mg mỗi 24 giờ trong 14 ngày, sau đó 200 mg mỗi 12 giờ (hoặc 400 mg mỗi 24 giờ với viên phóng thích kéo dài)', 20, [[0, 'Tài liệu không có khuyến cáo cho mức này', 'nodata']])]),
    drug('etravirine', 'Etravirine (uống)', ['ETV', 'Intelence'], [none('std', 'HIV-1', '200 mg mỗi 12 giờ')]),
    drug('rilpivirine', 'Rilpivirine (uống)', ['RPV', 'Edurant'], [none('std', 'HIV-1', '25 mg mỗi 24 giờ')]),
    drug('doravirine', 'Doravirine (uống)', ['DOR', 'Pifeltro'], [none('std', 'HIV-1, phối hợp thuốc khác', '100 mg mỗi 24 giờ', { hd: 'Chưa được nghiên cứu' })]),
    drug('dolutegravir', 'Dolutegravir (uống)', ['DTG', 'Tivicay'], [none('std', 'Chưa dùng thuốc ức chế integrase', '50 mg mỗi 24 giờ'), none('bid', 'Dùng cùng efavirenz, fosamprenavir/r, tipranavir/r, rifampin; hoặc kháng thuốc ức chế integrase', '50 mg mỗi 12 giờ')]),
    drug('raltegravir', 'Raltegravir (uống)', ['RAL', 'Isentress'], [none('std', 'HIV-1', '400 mg mỗi 12 giờ'), none('rif', 'Dùng cùng rifampin', '800 mg mỗi 12 giờ')]),
    drug('elvitegravir', 'Elvitegravir (uống)', ['EVG'], [none('atv', 'Dùng cùng atazanavir/r hoặc lopinavir/r', '85 mg mỗi 24 giờ'), none('drv', 'Dùng cùng darunavir/r, fosamprenavir/r hoặc tipranavir/r', '150 mg mỗi 24 giờ')]),
    drug('maraviroc', 'Maraviroc (uống)', ['MVC', 'Selzentry'], [
      plan('inh', 'Dùng cùng thuốc ức chế mạnh CYP3A4', '150 mg mỗi 12 giờ', 30, [[0, NOT_REC, 'avoid']], { hd: LAST }),
      none('other', 'Dùng cùng thuốc khác (tipranavir/r, nevirapine, raltegravir, NRTI, enfuvirtide)', '300 mg mỗi 12 giờ'),
      plan('ind', 'Dùng cùng thuốc cảm ứng mạnh CYP3A, không kèm thuốc ức chế mạnh', '600 mg mỗi 12 giờ', 30, [[0, NOT_REC, 'avoid']], { hd: LAST })]),
    drug('enfuvirtide', 'Enfuvirtide (tiêm dưới da)', ['T20', 'Fuzeon'], [none('std', 'HIV-1', '90 mg mỗi 12 giờ')]),
    drug('atazanavir', 'Atazanavir (uống)', ['ATV', 'Reyataz'], [none('std', 'Có ritonavir', '300 mg kèm ritonavir 100 mg mỗi 24 giờ'), none('unboosted', `${NAIVE}, không dung nạp ritonavir`, '400 mg mỗi 24 giờ'), none('efv', `${NAIVE}, dùng cùng efavirenz`, '400 mg kèm ritonavir 100 mg mỗi 24 giờ'), none('h2', 'Đã điều trị ARV, dùng cùng cả thuốc kháng H2 và TDF', '400 mg kèm ritonavir 100 mg mỗi 24 giờ')]),
    drug('darunavir', 'Darunavir (uống)', ['DRV', 'Prezista'], [none('std', 'Không có đột biến kháng darunavir', '800 mg kèm ritonavir 100 mg mỗi 24 giờ'), none('mut', 'Đã điều trị ARV, có từ 1 đột biến kháng', '600 mg kèm ritonavir 100 mg mỗi 12 giờ')]),
    drug('lopinavir', 'Lopinavir/ritonavir (uống)', ['LPV/r', 'Kaletra', 'Aluvia'], [none('std', 'HIV-1', '400/100 mg mỗi 12 giờ hoặc 800/200 mg mỗi 24 giờ', { mg: { label: 'Có lẽ không cần chỉnh liều' }, hd: '400/100 mg mỗi 12 giờ; tránh chế độ mỗi 24 giờ' })], { note: 'Tài liệu ghi không có khuyến cáo rõ ràng, nhưng có lẽ không cần chỉnh liều.' }),
    drug('ritonavir', 'Ritonavir (uống)', ['RTV', 'Norvir'], [none('std', 'Tăng cường dược động học cho thuốc ức chế protease', '100 đến 200 mg mỗi 12 đến 24 giờ')]),
    drug('fosamprenavir', 'Fosamprenavir (uống)', ['FPV', 'Lexiva'], [none('un', 'Không kèm ritonavir', '1400 mg mỗi 12 giờ'), none('od', 'Kèm ritonavir, một lần mỗi ngày', '1400 mg kèm ritonavir 100 hoặc 200 mg mỗi 24 giờ'), none('bid', 'Kèm ritonavir, hai lần mỗi ngày', '700 mg kèm ritonavir 100 mg mỗi 12 giờ')]),
    drug('indinavir', 'Indinavir (uống)', ['IDV', 'Crixivan'], [none('un', 'Không kèm ritonavir', '800 mg mỗi 8 giờ'), none('rtv', 'Kèm ritonavir', '800 mg mỗi 12 giờ')]),
    drug('nelfinavir', 'Nelfinavir (uống)', ['NFV', 'Viracept'], [none('std', 'HIV-1', '1250 mg mỗi 12 giờ hoặc 750 mg mỗi 8 giờ')]),
    drug('saquinavir', 'Saquinavir (uống)', ['SQV', 'Invirase'], [none('std', 'HIV-1', '1000 mg mỗi 12 giờ')]),
    drug('tipranavir', 'Tipranavir (uống)', ['TPV', 'Aptivus'], [none('std', 'HIV-1', '500 mg mỗi 12 giờ')]),
  ],
  'HIV, viên phối hợp': [
    drug('triumeq', 'Abacavir/dolutegravir/lamivudine (uống)', ['Triumeq'], combo(50)),
    drug('epzicom', 'Abacavir/lamivudine (uống)', ['Epzicom', 'Kivexa'], combo(50)),
    drug('trizivir', 'Abacavir/lamivudine/zidovudine (uống)', ['Trizivir'], combo(50, {}, '1 viên mỗi 12 giờ')),
    drug('combivir', 'Lamivudine/zidovudine (uống)', ['Combivir'], combo(50, {}, '1 viên mỗi 12 giờ')),
    drug('cimduo', 'Lamivudine/tenofovir disoproxil (uống)', ['Cimduo'], combo(50, { hd: LAST })),
    drug('delstrigo', 'Doravirine/lamivudine/tenofovir disoproxil (uống)', ['Delstrigo'], combo(50)),
    drug('atripla', 'Efavirenz/emtricitabine/tenofovir disoproxil (uống)', ['Atripla'], combo(50)),
    drug('symfi', 'Efavirenz/lamivudine/tenofovir disoproxil (uống)', ['Symfi', 'Symfi Lo', 'TLE'], combo(50, { hd: LAST })),
    drug('complera', 'Emtricitabine/rilpivirine/tenofovir disoproxil (uống)', ['Complera', 'Eviplera'], combo(50)),
    drug('odefsey', 'Emtricitabine/rilpivirine/tenofovir alafenamide (uống)', ['Odefsey'], combo(30)),
    drug('descovy', 'Emtricitabine/tenofovir alafenamide (uống)', ['Descovy'], combo(30)),
    drug('biktarvy', 'Bictegravir/emtricitabine/tenofovir alafenamide (uống)', ['Biktarvy'], combo(30)),
    drug('symtuza', 'Darunavir/cobicistat/emtricitabine/tenofovir alafenamide (uống)', ['Symtuza'], combo(30)),
    drug('genvoya', 'Elvitegravir/cobicistat/emtricitabine/tenofovir alafenamide (uống)', ['Genvoya'], combo(30)),
    drug('stribild', 'Elvitegravir/cobicistat/emtricitabine/tenofovir disoproxil (uống)', ['Stribild'], [
      plan('start', 'Bắt đầu điều trị', tablet, 70, [[0, 'Không bắt đầu điều trị', 'avoid']]), plan('on', 'Đang điều trị', tablet, 50, [[0, 'Ngừng thuốc', 'avoid']])]),
    drug('evotaz', 'Atazanavir/cobicistat (uống)', ['Evotaz'], [none('std', 'Không dùng cùng TDF', tablet, { hd: NOT_REC }), plan('tdf', 'Dùng cùng TDF', tablet, 70, [[0, NOT_REC, 'avoid']], { hd: LAST })]),
    drug('prezcobix', 'Darunavir/cobicistat (uống)', ['Prezcobix', 'Rezolsta'], [none('std', 'Không dùng cùng TDF', tablet), plan('tdf', 'Dùng cùng TDF', tablet, 70, [[0, NOT_REC, 'avoid']])]),
    drug('juluca', 'Dolutegravir/rilpivirine (uống)', ['Juluca'], [plan('std', 'HIV-1', tablet, 30, [[0, tablet, { kind: 'care', label: 'Thận trọng, theo dõi sát tác dụng không mong muốn' }]], { hd: 'Chưa được nghiên cứu', note: 'ClCr dưới 30: nồng độ dolutegravir có thể giảm, dẫn đến mất hiệu lực và kháng thuốc.' })]),
  ],
};
