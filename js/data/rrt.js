// Liều khi lọc máu liên tục (CRRT) và lọc máu kéo dài (PIRRT, SLED).
// Dữ liệu không phụ thuộc nguồn đang chọn: đây là tài liệu riêng cho hồi sức.
// CRRT: liều theo lưu lượng dịch lọc 1, 2 và 3 đến 4 L/giờ (bậc 0, 1, 2).
// Thuốc không có trong tệp này: dosing.js suy ra theo thứ tự ở hàm rrtDose.

export const RRT_SOURCE = {
  title: 'Nebraska Medicine, CRRT/PIRRT Anti-Infective Dosing Recommendations, 1/2023',
  url: 'https://www.unmc.edu/intmed/_documents/id/asp/final_crrt_pirrt_abxrecommendations_2023.pdf',
};
export const PISTOLESI = {
  title: 'Pistolesi V, et al. Antimicrob Agents Chemother 2019;63:e00583-19',
  url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6658763/',
};
const LI = { title: 'Li L, et al. Front Pharmacol 2020;11:786', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7273837/' };
const CHAIJAMORN21 = { title: 'Chaijamorn W, et al. Epilepsia 2021;62:2385-97', url: 'https://pubmed.ncbi.nlm.nih.gov/34247386/' };
const CHAIJAMORN23 = { title: 'Chaijamorn W, et al. Front Pharmacol 2023;14:1278917', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10633951/' };
const ASZK = { title: 'Aszkiełowicz A, et al. J Clin Med 2023;12:5221', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10457944/' };
const FETROJA = { title: 'Nhãn FDA, Fetroja (Shionogi), bản 25/11/2026', url: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=a2faaf0a-8a94-4af9-a64a-d4e9b48d1d0e' };

// Thuốc không cần chỉnh liều khi CRRT hoặc PIRRT: dùng đúng liều thường.
export const NO_ADJUST = {
  amphob: RRT_SOURCE, lamb: RRT_SOURCE, azithromycin: RRT_SOURCE, ceftriaxone: RRT_SOURCE, clindamycin: RRT_SOURCE,
  doxycycline: RRT_SOURCE, letermovir: RRT_SOURCE, linezolid: RRT_SOURCE, maribavir: RRT_SOURCE, metronidazole: RRT_SOURCE,
  micafungin: RRT_SOURCE, oxacillin: RRT_SOURCE, rifampin: RRT_SOURCE, tigecycline: RRT_SOURCE, voriconazole: RRT_SOURCE,
  dalbavancin: PISTOLESI, tedizolid: PISTOLESI, minocycline: PISTOLESI, isavuconazonium: PISTOLESI, posaconazole: PISTOLESI,
  moxifloxacin: PISTOLESI, polymyxinb: LI,
};
// Nhắc riêng cho vài thuốc trong danh mục trên.
export const NO_ADJUST_NOTE = {
  voriconazole: 'Ưu tiên đường uống: tá dược SBECD của dạng tiêm tích lũy khi suy thận, tuy CRRT có lọc được một phần.',
  letermovir: 'Dạng tiêm chứa hydroxypropyl betadex, có thể tích lũy; ưu tiên đường uống.',
  linezolid: 'Chất chuyển hóa tích lũy khi suy thận; theo dõi công thức máu.',
};

const d = (dose, more) => ({ dose, ...more });
const same = (dose, more) => [d(dose, more), d(dose, more), d(dose, more)];
const item = (name, doses, more = {}) => ({ name, doses, ...more });
const perKg = (text, mgPerKg, per = 'lần') => d(text, { mgPerKg, per });

// Liều CRRT (CVVHD). doses: [1 L/giờ, 2 L/giờ, 3 đến 4 L/giờ]. load: liều nạp. anephric: liều khi vô niệu, không lọc.
export const CRRT = {
  amikacin: {
    from: RRT_SOURCE,
    items: [item('Mọi chỉ định', same('Liều nạp rồi chỉnh theo nồng độ; từ mức lưu lượng trên 1 L/giờ có thể phải lặp liều mỗi 24 giờ'),
      { load: perKg('Liều nạp 15 đến 25 mg/kg', [15, 25]) })],
    note: 'Đo nồng độ đỉnh và đáy để quyết định liều tiếp theo.',
  },
  gentamicin: {
    from: RRT_SOURCE,
    items: [
      item('Nhiễm khuẩn Gram âm', same('Liều nạp rồi chỉnh theo nồng độ; từ mức lưu lượng trên 1 L/giờ có thể phải lặp liều mỗi 24 giờ'), { load: perKg('Liều nạp 5 đến 7 mg/kg', [5, 7]) }),
      item('Phối hợp với Gram dương', same('Liều nạp rồi chỉnh theo nồng độ'), { load: perKg('Liều nạp 1 mg/kg', 1) }),
    ],
    note: 'Đo nồng độ đỉnh và đáy để quyết định liều tiếp theo.',
  },
  tobramycin: {
    from: RRT_SOURCE,
    items: [item('Mọi chỉ định', same('Liều nạp rồi chỉnh theo nồng độ; từ mức lưu lượng trên 1 L/giờ có thể phải lặp liều mỗi 24 giờ'), { load: perKg('Liều nạp 5 đến 7 mg/kg', [5, 7]) })],
    note: 'Đo nồng độ đỉnh và đáy để quyết định liều tiếp theo.',
  },
  acycloviriv: {
    from: RRT_SOURCE,
    items: [
      item('HSV da niêm', [perKg('5 mg/kg mỗi 24 giờ', 5), perKg('5 mg/kg mỗi 24 giờ', 5), perKg('5 mg/kg mỗi 12 giờ', 5)], { anephric: perKg('2,5 mg/kg mỗi 24 giờ', 2.5) }),
      item('VZV hoặc viêm não do HSV', [perKg('7,5 mg/kg mỗi 24 giờ', 7.5), perKg('10 mg/kg mỗi 24 giờ', 10), perKg('10 mg/kg mỗi 12 giờ', 10)], { anephric: perKg('5 mg/kg mỗi 24 giờ', 5) }),
    ],
    note: 'Bằng chứng còn ít ở lưu lượng trên 2 L/giờ. Liều mg/kg theo cân nặng lý tưởng nếu béo phì.',
  },
  ampicillin: {
    from: RRT_SOURCE,
    items: [
      item('Viêm bàng quang', [d('1 g mỗi 12 giờ'), d('1 g mỗi 8 giờ'), d('1 g mỗi 6 giờ')], { anephric: d('1 g mỗi 24 giờ') }),
      item('Nhiễm khuẩn toàn thân', [d('2 g mỗi 12 giờ'), d('2 g mỗi 8 giờ'), d('2 g mỗi 6 giờ')], { anephric: d('2 g mỗi 24 giờ') }),
    ],
  },
  ampsulb: {
    from: RRT_SOURCE,
    items: [
      item('Viêm bàng quang', [d('1,5 g mỗi 8 giờ'), d('1,5 g mỗi 8 giờ'), d('1,5 g mỗi 6 giờ')], { load: d('Liều nạp 3 g'), anephric: d('1,5 g mỗi 24 giờ') }),
      item('Nhiễm khuẩn toàn thân', [d('3 g mỗi 8 giờ'), d('3 g mỗi 8 giờ'), d('3 g mỗi 6 giờ')], { load: d('Liều nạp 3 g'), anephric: d('3 g mỗi 24 giờ') }),
    ],
  },
  piptazo: {
    from: RRT_SOURCE,
    items: [item('Mọi chỉ định', same('4,5 g mỗi 8 giờ, truyền kéo dài 3 đến 4 giờ'), { anephric: d('4,5 g mỗi 12 giờ, truyền kéo dài') })],
    note: 'Tazobactam bị lọc kém và có thể tích lũy; thận trọng khi rút ngắn khoảng cách xuống dưới 8 giờ ở người không còn chức năng thận.',
  },
  aztreonam: {
    from: RRT_SOURCE,
    items: [
      item('Viêm bàng quang', [d('1 g mỗi 8 giờ hoặc 2 g mỗi 12 giờ'), d('1 g mỗi 8 giờ hoặc 2 g mỗi 12 giờ'), d('2 g mỗi 8 giờ')], { load: d('Liều nạp 2 g'), anephric: d('1 g mỗi 24 giờ') }),
      item('Nhiễm khuẩn toàn thân', [d('2 g mỗi 8 giờ'), d('2 g mỗi 8 giờ'), d('2 g mỗi 6 giờ')], { load: d('Liều nạp 2 g'), anephric: d('2 g mỗi 24 giờ') }),
    ],
    note: 'Bằng chứng ở lưu lượng trên 2 L/giờ rất ít; rút ngắn khoảng cách là theo kinh nghiệm để giữ nồng độ trên MIC.',
  },
  cefazolin: {
    from: RRT_SOURCE,
    items: [
      item('Viêm bàng quang', same('1 g mỗi 8 giờ'), { load: d('Liều nạp 2 g'), anephric: d('1 g mỗi 24 giờ') }),
      item('Nhiễm khuẩn toàn thân', [d('2 g mỗi 12 giờ'), d('2 g mỗi 12 giờ'), d('2 g mỗi 8 giờ')], { load: d('Liều nạp 2 g'), anephric: d('1 g mỗi 24 giờ') }),
    ],
  },
  cefepime: {
    from: RRT_SOURCE,
    items: [
      item('Liều chuẩn', [d('1 g mỗi 8 giờ'), d('1 g mỗi 6 giờ'), d('1 g mỗi 6 giờ hoặc 2 g mỗi 8 giờ')], { load: d('Liều nạp 2 g'), anephric: d('1 g mỗi 24 giờ') }),
      item('Sốt giảm bạch cầu hạt', [d('2 g mỗi 12 giờ'), d('2 g mỗi 12 giờ'), d('2 g mỗi 8 giờ')], { load: d('Liều nạp 2 g'), anephric: d('1 g mỗi 24 giờ') }),
    ],
  },
  cefiderocol: {
    from: RRT_SOURCE,
    items: [item('Mọi chỉ định, truyền trong 3 giờ', [d('1,5 g mỗi 12 giờ'), d('2 g mỗi 12 giờ'), d('1,5 g mỗi 8 giờ; nếu trên 4 L/giờ thì 2 g mỗi 8 giờ')], { anephric: d('750 mg mỗi 12 giờ') })],
    note: 'Nhãn FDA ghi cùng các mức này theo lưu lượng dịch lọc.',
    also: FETROJA,
  },
  ceftazidime: {
    from: RRT_SOURCE,
    items: [item('Mọi chỉ định', [d('1 g mỗi 8 giờ hoặc 2 g mỗi 12 giờ'), d('1 g mỗi 8 giờ hoặc 2 g mỗi 12 giờ'), d('2 g mỗi 8 giờ')], { load: d('Liều nạp 2 g'), anephric: d('1 g mỗi 24 giờ') })],
  },
  ceftazavi: {
    from: RRT_SOURCE,
    items: [
      item('Liều chuẩn', same('1,25 g mỗi 8 giờ'), { anephric: d('0,94 g mỗi 48 giờ') }),
      item('MIC trên 4 hoặc ổ nhiễm sâu', same('2,5 g mỗi 8 giờ'), { anephric: d('0,94 g mỗi 48 giờ') }),
    ],
  },
  cefoxitin: {
    from: RRT_SOURCE,
    items: [item('Mọi chỉ định', [d('1 g mỗi 12 giờ'), d('2 g mỗi 12 giờ'), d('2 g mỗi 8 giờ')], { anephric: d('1 đến 2 g mỗi 24 giờ') })],
  },
  ceftolozane: {
    from: RRT_SOURCE,
    items: [
      item('Nhiễm khuẩn tiết niệu, ổ bụng', same('750 mg mỗi 8 giờ'), { load: d('Liều nạp 1,5 g'), anephric: d('150 mg mỗi 8 giờ') }),
      item('Toàn thân, Pseudomonas đa kháng, viêm phổi bệnh viện', same('1,5 g mỗi 8 giờ'), { load: d('Liều nạp 1,5 g'), anephric: d('450 mg mỗi 8 giờ') }),
    ],
  },
  ceftaroline: {
    from: RRT_SOURCE,
    items: [
      item('Liều chuẩn', same('400 mg mỗi 12 giờ'), { anephric: d('200 mg mỗi 12 giờ') }),
      item('Viêm nội tâm mạc, nhiễm khuẩn huyết do S. aureus', same('400 mg mỗi 8 giờ'), { anephric: d('200 mg mỗi 12 giờ') }),
    ],
  },
  colistimethate: {
    from: RRT_SOURCE,
    items: [item('Mọi chỉ định, tính theo colistin base', same('100 mg mỗi 8 giờ'), { load: d('Liều nạp 300 mg') })],
    cvvh: [item('Lọc máu kiểu đối lưu (CVVH)', [perKg('2,5 mg/kg mỗi 24 giờ', 2.5), perKg('2,5 mg/kg mỗi 24 giờ', 2.5), perKg('2 đến 3 mg/kg mỗi 12 giờ', [2, 3])])],
  },
  daptomycin: {
    from: RRT_SOURCE,
    items: [item('Mọi chỉ định', same('6 đến 8 mg/kg mỗi 24 giờ', { mgPerKg: [6, 8] }), { anephric: perKg('6 mg/kg mỗi 48 giờ', 6) })],
    cvvh: [item('Lọc máu kiểu đối lưu (CVVH)', same('Không cần chỉnh thêm, dùng như người vô niệu: 6 mg/kg mỗi 48 giờ', { mgPerKg: 6 }))],
    note: 'Liều trên 8 mg/kg mỗi 24 giờ làm tăng nguy cơ tăng CPK và bệnh cơ; nếu dùng 10 đến 12 mg/kg phải theo dõi CPK thường xuyên.',
  },
  ertapenem: {
    from: RRT_SOURCE,
    items: [item('Mọi chỉ định', same('1 g mỗi 24 giờ'), { anephric: d('500 mg mỗi 24 giờ') })],
  },
  fluconazole: {
    from: RRT_SOURCE,
    items: [
      item('Viêm bàng quang, nấm miệng họng', same('200 mg mỗi 24 giờ'), { load: perKg('Liều nạp 800 mg (12 mg/kg)', 12), anephric: d('400 mg sau mỗi buổi lọc, 3 lần mỗi tuần') }),
      item('Nhiễm nấm toàn thân, không phải C. glabrata', same('400 mg mỗi 24 giờ'), { load: perKg('Liều nạp 800 mg (12 mg/kg)', 12), anephric: d('400 mg sau mỗi buổi lọc, 3 lần mỗi tuần') }),
      item('C. glabrata, khởi đầu điều trị nấm máu, viêm nội nhãn do Candida', same('800 mg mỗi 24 giờ'), { load: perKg('Liều nạp 800 mg (12 mg/kg)', 12), anephric: d('400 mg sau mỗi buổi lọc, 3 lần mỗi tuần') }),
    ],
    cvvh: [item('Lọc máu kiểu đối lưu (CVVH)', [d('200 mg mỗi 24 giờ'), d('400 mg mỗi 24 giờ'), d('400 mg mỗi 12 giờ')], { load: perKg('Liều nạp 800 mg (12 mg/kg)', 12) })],
  },
  ganciclovir: {
    from: RRT_SOURCE,
    items: [
      item('Tấn công', [perKg('2,5 mg/kg mỗi 24 giờ', 2.5), perKg('2,5 mg/kg mỗi 12 giờ', 2.5), perKg('2,5 mg/kg mỗi 12 giờ', 2.5)], { anephric: perKg('1,25 mg/kg sau mỗi buổi lọc, 3 lần mỗi tuần', 1.25) }),
      item('Duy trì, dự phòng', [perKg('1,25 mg/kg mỗi 24 giờ', 1.25), perKg('1,25 mg/kg mỗi 12 giờ', 1.25), perKg('1,25 mg/kg mỗi 12 giờ', 1.25)], { anephric: perKg('0,625 mg/kg sau mỗi buổi lọc, 3 lần mỗi tuần', 0.625) }),
    ],
    note: 'Dựa trên liều thường 5 mg/kg mỗi 12 giờ khi tấn công và 5 mg/kg mỗi 24 giờ khi duy trì. Dữ liệu ở lưu lượng trên 1 đến 1,5 L/giờ còn ít.',
  },
  valganciclovir: {
    from: RRT_SOURCE,
    items: [item('Mọi chỉ định', same('Không khuyến cáo dùng đường uống khi CRRT; thay bằng ganciclovir tĩnh mạch', { kind: 'avoid' }))],
  },
  imipenem: {
    from: RRT_SOURCE,
    items: [item('Điều trị kinh nghiệm, MIC dưới 2', [d('500 mg mỗi 12 giờ'), d('500 mg mỗi 8 giờ'), d('500 mg mỗi 6 giờ')], { load: d('Liều nạp 1 g, hoặc không cần'), anephric: d('Không khuyến cáo dùng') })],
    note: 'Với vi khuẩn MIC trên 4 có thể cần liều cao hơn (ví dụ 1 g mỗi 6 giờ) nhưng nguy cơ co giật tăng rõ; nên cân nhắc thuốc khác.',
  },
  imirel: {
    from: RRT_SOURCE,
    items: [item('MIC dưới 2', same('500 mg mỗi 6 giờ'), { anephric: d('Không khuyến cáo dùng') })],
    note: 'Với vi khuẩn MIC bằng 4 có thể cần 750 mg mỗi 6 giờ.',
  },
  meropenem: {
    from: RRT_SOURCE,
    items: [
      item('Liều chuẩn', same('500 mg mỗi 6 giờ'), { load: d('Liều nạp 1 g'), anephric: d('500 mg mỗi 24 giờ') }),
      item('Viêm màng não, xơ nang, MIC bằng 4', [d('2 g mỗi 12 giờ'), d('2 g mỗi 8 giờ'), d('2 g mỗi 8 giờ')], { load: d('Liều nạp 2 g'), anephric: d('1 g mỗi 24 giờ') }),
    ],
  },
  merovab: {
    from: RRT_SOURCE,
    items: [item('Mọi chỉ định', same('2 g mỗi 8 giờ'), { anephric: d('1 g mỗi 12 giờ') })],
  },
  levofloxacin: {
    from: RRT_SOURCE,
    items: [
      item('Viêm bàng quang', same('250 đến 500 mg mỗi 24 giờ'), { load: d('Liều nạp 750 mg'), anephric: d('250 mg mỗi 48 giờ') }),
      item('Nhiễm khuẩn toàn thân, viêm thận bể thận', same('500 đến 750 mg mỗi 24 giờ'), { load: d('Liều nạp 750 mg'), anephric: d('500 mg mỗi 48 giờ') }),
    ],
    note: 'Không dùng đơn trị theo kinh nghiệm cho nhiễm khuẩn Gram âm.',
  },
  oseltamivir: {
    from: RRT_SOURCE,
    items: [
      item('Điều trị cúm', same('75 mg mỗi 12 giờ'), { anephric: d('30 mg liều đầu, sau đó 30 mg sau mỗi buổi lọc') }),
      item('Dự phòng cúm', same('Chưa có dữ liệu', { kind: 'nodata' }), { anephric: d('30 mg liều đầu, sau đó 30 mg mỗi tuần') }),
    ],
  },
  tmpsmx: {
    from: RRT_SOURCE,
    items: [
      item('Dự phòng', same('80 đến 160 mg trimethoprim mỗi 24 giờ'), { anephric: d('Không khuyến cáo dùng') }),
      item('Nhiễm khuẩn Gram âm toàn thân', same('10 mg/kg/ngày trimethoprim, chia mỗi 12 giờ', { mgPerKg: 10, per: 'ngày' }), { anephric: d('Không khuyến cáo dùng') }),
      item('Stenotrophomonas', same('10 đến 15 mg/kg/ngày trimethoprim, chia mỗi 8 đến 12 giờ', { mgPerKg: [10, 15], per: 'ngày' }), { anephric: d('Không khuyến cáo dùng') }),
      item('Viêm phổi do Pneumocystis', same('15 mg/kg/ngày trimethoprim, chia mỗi 8 giờ', { mgPerKg: 15, per: 'ngày' }), { anephric: d('Không khuyến cáo dùng') }),
    ],
    cvvh: [item('Lọc máu kiểu đối lưu (CVVH), nhiễm khuẩn nặng hoặc PJP', same('2,5 đến 7,5 mg/kg trimethoprim mỗi 12 giờ', { mgPerKg: [2.5, 7.5] }))],
  },
  vancomycin: {
    from: RRT_SOURCE,
    items: [item('Mọi chỉ định', same('7,5 đến 10 mg/kg mỗi 12 giờ hoặc 15 đến 20 mg/kg mỗi 24 giờ, chỉnh theo nồng độ (đích AUC 400 đến 600)', { mgPerKg: [7.5, 10] }),
      { load: perKg('Liều nạp 20 đến 25 mg/kg', [20, 25]), anephric: d('Liều nạp rồi chỉnh theo nồng độ') })],
    note: 'Số mg/kg quy đổi là mức mỗi 12 giờ. Luôn đo nồng độ để chỉnh liều.',
  },
  cefotetan: { from: PISTOLESI, items: [item('Mọi chỉ định', same('750 mg mỗi 12 giờ'))] },
  cefuroximeiv: { from: PISTOLESI, items: [item('Mọi chỉ định', same('750 mg đến 1,5 g mỗi 8 đến 12 giờ'))] },
  cefotaxime: { from: PISTOLESI, items: [item('Mọi chỉ định', same('1 đến 2 g mỗi 12 đến 24 giờ'))] },
  ciproiv: { from: PISTOLESI, items: [item('Mọi chỉ định', same('200 đến 400 mg mỗi 12 giờ'))] },
  itraconazole: {
    from: PISTOLESI,
    items: [item('Mọi chỉ định', same('100 đến 200 mg mỗi 12 giờ, đường uống'))],
    note: 'Chống chỉ định dạng tiêm khi eGFR dưới 30 vì tá dược cyclodextrin tích lũy.',
  },
  peramivir: { from: LI, items: [item('Cúm', same('600 mg mỗi 24 giờ'))] },
  levetiracetam: {
    from: CHAIJAMORN21,
    items: [item('Mọi chỉ định', same('750 đến 1000 mg mỗi 12 giờ'))],
    note: 'Mô phỏng Monte Carlo ở mức lọc 25 đến 35 mL/kg/giờ.',
  },
  lacosamide: {
    from: CHAIJAMORN23,
    items: [item('Mọi chỉ định', [d('300 đến 450 mg/ngày, chia 2 lần'), d('300 đến 450 mg/ngày, chia 2 lần'), d('600 mg/ngày, chia 2 lần')])],
    note: 'Mô phỏng ở mức lọc 20 đến 25 mL/kg/giờ cho mức thấp và 35 mL/kg/giờ cho mức cao.',
  },
  enoxaparin: {
    from: ASZK,
    items: [item('Dự phòng huyết khối', same('40 mg mỗi 24 giờ, tiêm dưới da'))],
    note: 'Nghiên cứu ở CVVHDF cho thấy không cần tăng liều dự phòng. Liều điều trị khi CRRT chưa có dữ liệu: theo liều của người lọc máu và đo kháng Xa.',
  },
};

// Liều PIRRT (SLED). dose: liều, timing: thời điểm, note: ghi chú của tài liệu.
const p = (name, dose, timing, note, more = {}) => ({ name, dose, timing, note, ...more });
export const PIRRT = {
  amikacin: { from: RRT_SOURCE, items: [p('Mọi chỉ định', '15 đến 25 mg/kg', '30 đến 60 phút trước buổi lọc', 'Theo ý kiến chuyên gia, liều sau chỉnh theo nồng độ', { mgPerKg: [15, 25] })] },
  gentamicin: { from: RRT_SOURCE, items: [p('Mọi chỉ định', '6 mg/kg', '30 đến 60 phút trước buổi lọc', 'Tính cho lưu lượng khoảng 2 L/giờ, buổi lọc 10 giờ', { mgPerKg: 6 })] },
  tobramycin: { from: RRT_SOURCE, items: [p('Mọi chỉ định', '6 mg/kg', '30 đến 60 phút trước buổi lọc', 'Suy từ dữ liệu của gentamicin', { mgPerKg: 6 })] },
  acycloviriv: { from: RRT_SOURCE, items: [p('Mọi chỉ định', 'Chưa có dữ liệu', '', '', { kind: 'nodata' })] },
  ampicillin: { from: RRT_SOURCE, items: [p('Mọi chỉ định', '1 đến 2 g mỗi 8 giờ', 'Không nêu thời điểm riêng', 'Suy từ dữ liệu của ampicillin/sulbactam')] },
  ampsulb: { from: RRT_SOURCE, items: [p('Mọi chỉ định', '3 g mỗi 8 giờ', 'Không nêu thời điểm riêng', 'Tính cho buổi lọc 8 giờ')] },
  aztreonam: { from: RRT_SOURCE, items: [p('Mọi chỉ định', 'Liều nạp 2 g, sau đó 1 đến 2 g mỗi 12 giờ', 'Ít nhất một liều sau khi kết thúc buổi lọc trong ngày', 'Tính cho buổi lọc 7 giờ')] },
  cefazolin: { from: RRT_SOURCE, items: [p('Mọi chỉ định', '1 g mỗi 8 giờ hoặc 2 g mỗi 12 giờ', 'Không nêu thời điểm riêng', 'Theo ý kiến chuyên gia')] },
  cefepime: {
    from: RRT_SOURCE,
    items: [p('Liều chuẩn và sốt giảm bạch cầu hạt', '1 g mỗi 6 giờ hoặc 2 g mỗi 12 giờ', 'Cách khác: 2 g trước buổi lọc và 3 g sau khi kết thúc buổi lọc trong ngày', 'Tính cho lưu lượng 4 đến 5 L/giờ, buổi lọc 8 đến 10 giờ')],
  },
  cefiderocol: { from: RRT_SOURCE, items: [p('Mọi chỉ định', 'Chưa có dữ liệu', '', '', { kind: 'nodata' })] },
  ceftazidime: { from: RRT_SOURCE, items: [p('Mọi chỉ định', '2 g mỗi 12 giờ', 'Không nêu thời điểm riêng', 'Tính cho lưu lượng 4 đến 5 L/giờ, buổi lọc 8 đến 10 giờ')] },
  ceftazavi: { from: RRT_SOURCE, items: [p('Mọi chỉ định', '1,25 g mỗi 12 giờ', 'Một trong các liều cho sau khi kết thúc buổi lọc trong ngày', 'Theo ý kiến chuyên gia; buổi lọc trên 12 giờ có thể cần mỗi 8 giờ')] },
  cefoxitin: { from: RRT_SOURCE, items: [p('Mọi chỉ định', 'Chưa có dữ liệu', '', '', { kind: 'nodata' })] },
  ceftolozane: { from: RRT_SOURCE, items: [p('Mọi chỉ định', '750 mg mỗi 8 giờ', 'Một liều lúc bắt đầu và một liều sau khi kết thúc buổi lọc trong ngày', 'Tính cho lưu lượng 200 mL/phút, buổi lọc 7,5 giờ')] },
  ceftaroline: {
    from: RRT_SOURCE,
    items: [p('Liều chuẩn', '400 mg mỗi 12 giờ', 'Không nêu thời điểm riêng', 'Theo ý kiến chuyên gia'),
      p('Viêm nội tâm mạc, nhiễm khuẩn huyết do S. aureus', '400 mg mỗi 8 giờ', 'Không nêu thời điểm riêng', 'Theo ý kiến chuyên gia')],
  },
  colistimethate: {
    from: RRT_SOURCE,
    items: [p('Mọi chỉ định, tính theo colistin base', 'Liều nạp 300 mg, sau đó liều nền theo chức năng thận cộng thêm 10% cho mỗi giờ lọc', 'Sau khi kết thúc buổi lọc trong ngày',
      'Ví dụ ClCr dưới 5 thì liều nền 130 mg/ngày, chia 2 lần cách nhau 12 giờ, bắt đầu 12 giờ sau liều nạp')],
  },
  daptomycin: { from: RRT_SOURCE, items: [p('Mọi chỉ định', '6 mg/kg mỗi 24 giờ', 'Sau khi kết thúc buổi lọc trong ngày', 'Tính cho lưu lượng 160 mL/phút, buổi lọc 8 giờ', { mgPerKg: 6 })] },
  ertapenem: { from: RRT_SOURCE, items: [p('Mọi chỉ định', 'Liều nạp 500 mg, sau đó 500 mg', 'Một liều sau khi kết thúc buổi lọc trong ngày', 'Tính cho lưu lượng 4 đến 5 L/giờ, buổi lọc 8 đến 10 giờ')] },
  fluconazole: { from: RRT_SOURCE, items: [p('Mọi chỉ định', '400 mg mỗi 24 giờ', 'Không nêu thời điểm riêng', 'Tính cho lưu lượng 4 đến 5 L/giờ, buổi lọc 8 đến 10 giờ')] },
  ganciclovir: {
    from: RRT_SOURCE,
    items: [p('Tấn công', '2,5 mg/kg mỗi 24 giờ', 'Sau khi kết thúc buổi lọc trong ngày', 'Theo ý kiến chuyên gia', { mgPerKg: 2.5 }),
      p('Duy trì, dự phòng', '1,25 mg/kg mỗi 24 giờ', 'Sau khi kết thúc buổi lọc trong ngày', 'Theo ý kiến chuyên gia', { mgPerKg: 1.25 })],
  },
  valganciclovir: { from: RRT_SOURCE, items: [p('Mọi chỉ định', 'Không khuyến cáo dùng; thay bằng ganciclovir tĩnh mạch', '', '', { kind: 'avoid' })] },
  imipenem: { from: RRT_SOURCE, items: [p('Điều trị kinh nghiệm, MIC dưới 2', '500 mg mỗi 6 giờ hoặc 1 g mỗi 8 giờ', 'Không nêu thời điểm riêng', 'Tính cho lưu lượng 4 đến 5 L/giờ, buổi lọc 8 đến 10 giờ. Nguy cơ co giật ở mức liều này cao hơn, nên cân nhắc thuốc khác')] },
  imirel: { from: RRT_SOURCE, items: [p('MIC dưới 2', '500 mg mỗi 6 giờ', 'Không nêu thời điểm riêng', 'Chưa có dữ liệu riêng, suy từ imipenem/cilastatin; dùng thận trọng')] },
  levofloxacin: {
    from: RRT_SOURCE,
    items: [p('Viêm bàng quang', '250 đến 500 mg', 'Sau khi kết thúc buổi lọc trong ngày', 'Phác đồ thường 750 mg mỗi 24 giờ thì chuyển sang mỗi 48 giờ; phác đồ 500 mg mỗi 24 giờ thì dùng 250 mg mỗi 24 giờ'),
      p('Nhiễm khuẩn toàn thân, viêm thận bể thận', '500 đến 750 mg', 'Sau khi kết thúc buổi lọc trong ngày', 'Phác đồ thường 750 mg mỗi 24 giờ thì chuyển sang mỗi 48 giờ; phác đồ 500 mg mỗi 24 giờ thì dùng 250 mg mỗi 24 giờ')],
    note: 'Không dùng đơn trị theo kinh nghiệm cho nhiễm khuẩn Gram âm.',
  },
  meropenem: {
    from: RRT_SOURCE,
    items: [p('Liều chuẩn', '1 g mỗi 12 giờ, truyền kéo dài', 'Một liều sau khi kết thúc buổi lọc trong ngày', 'Tính cho lưu lượng 4 đến 5 L/giờ, buổi lọc 8 đến 10 giờ'),
      p('Viêm màng não, xơ nang, MIC bằng 4', '2 g mỗi 12 giờ, truyền kéo dài', 'Một liều sau khi kết thúc buổi lọc trong ngày', 'Chưa có dữ liệu riêng, suy từ liều chuẩn; dùng thận trọng')],
  },
  merovab: { from: RRT_SOURCE, items: [p('Mọi chỉ định', 'Chưa có dữ liệu', '', '', { kind: 'nodata' })] },
  oseltamivir: {
    from: RRT_SOURCE,
    items: [p('Điều trị cúm', '75 mg mỗi 24 giờ', 'Sau khi kết thúc buổi lọc trong ngày', 'Theo ý kiến chuyên gia'),
      p('Dự phòng cúm', 'Chưa có dữ liệu', '', '', { kind: 'nodata' })],
  },
  piptazo: { from: RRT_SOURCE, items: [p('Mọi chỉ định', '4,5 g mỗi 8 giờ, truyền kéo dài', 'Một liều sau khi kết thúc buổi lọc trong ngày', 'Tính cho lưu lượng 6 L/giờ, buổi lọc 6 giờ')] },
  tmpsmx: {
    from: RRT_SOURCE,
    items: [p('Dự phòng và nhiễm khuẩn Gram âm toàn thân', 'Chưa có dữ liệu', '', '', { kind: 'nodata' }),
      p('Stenotrophomonas, viêm phổi do Pneumocystis', '10 đến 15 mg/kg/ngày trimethoprim, chia mỗi 8 giờ', 'Chia đều trong ngày', 'Tính cho lưu lượng máu và dịch lọc 170 mL/phút, buổi lọc 6 đến 8 giờ', { mgPerKg: [10, 15], per: 'ngày' })],
  },
  vancomycin: { from: RRT_SOURCE, items: [p('Mọi chỉ định', 'Liều nạp 20 đến 25 mg/kg, sau đó 15 mg/kg', 'Sau mỗi buổi lọc', 'Tính cho lưu lượng máu và dịch lọc 160 mL/phút, buổi lọc 8 giờ', { firstMgPerKg: [20, 25], mgPerKg: 15, per: 'buổi lọc' })] },
  cefuroximeiv: { from: PISTOLESI, items: [p('Mọi chỉ định', 'Chưa có dữ liệu', '', '', { kind: 'nodata' })] },
};

// Tỉ lệ thuốc tự do trong máu (1 trừ tỉ lệ gắn protein), lấy từ nhãn FDA hoặc bài tổng quan.
// Dùng để ước tính thanh thải của màng lọc khi thuốc chưa có nghiên cứu riêng: CL = tỉ lệ tự do x lưu lượng dịch lọc.
export const FREE = {
  amoxicillin: 0.82, amoxclav: 0.8, peng: 0.4, penv: 0.4, cephalexin: 0.87, cefadroxil: 0.8, cefuroxime: 0.6, cefprozil: 0.64,
  cefdinir: 0.35, cefpodoxime: 0.73, cefixime: 0.35, ceftobiprole: 0.84, aztavi: 0.62, sulopenem: 0.9,
  ciprofloxacin: 0.7, ofloxacin: 0.68, delafloxacin: 0.16, plazomicin: 0.8, fosfomycin: 1, trimethoprim: 0.56,
  acyclovir: 0.8, valacyclovir: 0.85, famciclovir: 0.8, flucytosine: 0.96, foscarnet: 0.85,
  paxlovid: 0.31, amantadine: 0.33, entecavir: 0.87, adefovir: 0.96, tenofovir: 0.93, taf: 0.2,
  emtricitabine: 0.96, lamivudine: 0.64, zidovudine: 0.62, stavudine: 1, abacavir: 0.5,
  gabapentin: 0.97, pregabalin: 1, topiramate: 0.7, memantine: 0.55, tramadol: 0.8,
  ethambutol: 0.75, pyrazinamide: 0.9, isoniazid: 0.9, dapsone: 0.3, sulfadiazine: 0.62,
  famotidine: 0.84, levocetirizine: 0.09, metoclopramide: 0.7, sitagliptin: 0.62, alogliptin: 0.8, metformin: 1,
  allopurinol: 1, colchicine: 0.61, zoledronic: 0.78, solifenacin: 0.02, trospium: 0.5, mirabegron: 0.29,
  silodosin: 0.03, tadalafil: 0.06, varenicline: 0.8, lacosamide: 0.85, levetiracetam: 0.9, pramipexole: 0.85,
};
// Nguồn của tỉ lệ gắn protein khi không lấy từ nhãn của chính thuốc đó.
export const FREE_NOTE = {
  peng: 'Tỉ lệ gắn protein của nhóm penicillin lấy từ y văn, nhãn không ghi.',
  penv: 'Tỉ lệ gắn protein của nhóm penicillin lấy từ y văn, nhãn không ghi.',
  cefuroxime: 'Pistolesi 2019 ghi tỉ lệ tự do 50 đến 67%.',
  cefadroxil: 'Tỉ lệ gắn protein của cefadroxil lấy từ y văn, nhãn không ghi.',
  sulfadiazine: 'Tỉ lệ gắn protein của sulfadiazine lấy từ y văn.',
  dapsone: 'Tỉ lệ gắn protein của dapsone lấy từ y văn.',
  isoniazid: 'Tỉ lệ gắn protein của isoniazid lấy từ y văn.',
  pyrazinamide: 'Tỉ lệ gắn protein của pyrazinamide lấy từ y văn.',
};
// Lưu lượng dịch lọc theo bậc, đổi ra mL/phút.
export const FLOW_ML = [1000 / 60, 2000 / 60, 3000 / 60];
export const FLOW_NAME = ['1 L/giờ', '2 L/giờ', '3 đến 4 L/giờ'];
