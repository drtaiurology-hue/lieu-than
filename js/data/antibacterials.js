import { at, over, reg, label, DA, NO_DATA, TDM } from './helpers.js';

const cipro = usual => [
  over(50, 'usual', usual),
  at(30, usual === '250 đến 500 mg mỗi 12 giờ' ? 'usual' : 'reduce', '250 đến 500 mg mỗi 12 giờ'),
  at(5, 'reduce', '250 đến 500 mg mỗi 18 giờ'),
  at(0, 'nodata', NO_DATA),
];

const ciproIv = usual => [
  over(30, 'usual', usual),
  at(5, 'reduce', '200 đến 400 mg mỗi 18 đến 24 giờ'),
  at(0, 'nodata', NO_DATA),
];
const ofloxacin = (mg, half) => [
  over(50, 'usual', `${mg} mg mỗi 12 giờ`),
  at(20, 'reduce', `Liều đầu ${mg} mg, sau đó ${mg} mg mỗi 24 giờ`),
  at(0, 'reduce', `Liều đầu ${mg} mg, sau đó ${half} mg mỗi 24 giờ`),
];

// Bảng 2 trên nhãn gentamicin: phần trăm liều thường, mỗi 8 giờ, sau liều đầu đủ.
const GENTAMICIN = [[70, 80], [55, 65], [45, 55], [40, 50], [35, 40], [30, 35], [25, 30], [20, 25], [15, 20]];
const vi = n => String(Math.round(n * 1000) / 1000).replace('.', ',');
const gentamicin = (id, name, mg) => reg(id, name, [
  over(100, 'usual', `${vi(mg)} mg/kg mỗi 8 giờ`, { mgPerKg: mg }),
  ...GENTAMICIN.map(([from, pct]) => over(from, 'reduce', `Liều đầu ${vi(mg)} mg/kg, sau đó ${pct}% liều này mỗi 8 giờ`, { firstMgPerKg: mg, mgPerKg: (mg * pct) / 100 })),
  at(10, 'reduce', `Liều đầu ${vi(mg)} mg/kg, sau đó 15% liều này mỗi 8 giờ`, { firstMgPerKg: mg, mgPerKg: mg * 0.15 }),
  at(0, 'reduce', `Liều đầu ${vi(mg)} mg/kg, sau đó 10% liều này mỗi 8 giờ`, { firstMgPerKg: mg, mgPerKg: mg / 10 }),
]);

// Bảng Moellering trên nhãn vancomycin: tổng liều mg/24 giờ tại từng mốc ClCr.
const VANCOMYCIN = [[90, 1390, 1545], [80, 1235, 1390], [70, 1080, 1235], [60, 925, 1080], [50, 770, 925], [40, 620, 770], [30, 465, 620], [20, 310, 465], [10, 155, 310]];

export const QUINOLONES = [
  {
    id: 'ciprofloxacin', name: 'Ciprofloxacin (uống)', aliases: ['Ciprobay', 'Cipro'], metric: 'crcl',
    regimens: [
      { id: 'uti', name: 'NKTN', usual: '250 đến 500 mg mỗi 12 giờ', tiers: cipro('250 đến 500 mg mỗi 12 giờ') },
      { id: 'cbp', name: 'Viêm tuyến tiền liệt mạn do vi khuẩn', usual: '500 mg mỗi 12 giờ', tiers: cipro('500 mg mỗi 12 giờ') },
      { id: 'other', name: 'Da, xương khớp, hô hấp dưới', usual: '500 đến 750 mg mỗi 12 giờ', tiers: cipro('500 đến 750 mg mỗi 12 giờ') },
    ],
    note: 'Nhiễm khuẩn nặng kèm suy thận nặng: nhãn cho phép liều đơn vị 750 mg với khoảng cách như trên, cần theo dõi sát.',
    source: label('Aurobindo', '6a935846-3c97-4517-bc4e-2377f673285e', 'mục 2.1 và 2.3', '11/05/2026'),
    quote: '> 50 See Usual Dosage. 30 to 50 250 to 500 mg every 12 hours 5 to 29 250 to 500 mg every 18 hours',
  },
  {
    id: 'ciproiv', name: 'Ciprofloxacin (tĩnh mạch)', aliases: ['Ciprobay IV', 'Cipro IV'], metric: 'crcl',
    regimens: [
      reg('uti', 'NKTN', ciproIv('200 đến 400 mg mỗi 8 đến 12 giờ')),
      reg('cbp', 'Viêm tuyến tiền liệt mạn, ổ bụng phức tạp, viêm xoang', ciproIv('400 mg mỗi 12 giờ')),
      reg('hap', 'Viêm phổi bệnh viện, sốt giảm bạch cầu hạt', ciproIv('400 mg mỗi 8 giờ')),
      reg('other', 'Da, xương khớp, hô hấp dưới', ciproIv('400 mg mỗi 8 đến 12 giờ')),
    ],
    note: 'Nhãn ghi các khoảng trên 30 và 5 đến 29 mL/phút; ứng dụng xếp mốc 30 vào bậc liều thấp hơn.',
    source: label('Sagent', 'f406e796-17d9-4465-b8a7-00d966a4ba74', 'mục 2.1 và 2.3, bảng 4', '04/08/2026'),
    quote: '>30 See Usual Dosage. 5 to 29 200 to 400 mg every 18 to 24 hours',
  },
  {
    id: 'levofloxacin', name: 'Levofloxacin (uống)', aliases: ['Tavanic', 'Levaquin', 'Cravit'], metric: 'crcl',
    regimens: [
      { id: 'uti750', name: '750 mg, 5 ngày: NKTN phức tạp, viêm thận bể thận cấp', usual: '750 mg mỗi 24 giờ', tiers: null },
      { id: 'uti250', name: '250 mg, 10 ngày: NKTN phức tạp, viêm thận bể thận cấp', usual: '250 mg mỗi 24 giờ', tiers: [
        at(20, 'usual', '250 mg mỗi 24 giờ'), at(10, 'reduce', '250 mg mỗi 48 giờ'), at(0, 'nodata', NO_DATA)] },
      { id: 'cystitis', name: '250 mg, 3 ngày: NKTN không phức tạp', usual: '250 mg mỗi 24 giờ', tiers: [at(10, 'usual', '250 mg mỗi 24 giờ'), at(0, 'nodata', NO_DATA)] },
      { id: 'cbp', name: '500 mg, 28 ngày: viêm tuyến tiền liệt mạn do vi khuẩn', usual: '500 mg mỗi 24 giờ', tiers: null },
      { id: 'lung750', name: '750 mg: viêm phổi, da và mô mềm phức tạp', usual: '750 mg mỗi 24 giờ', tiers: null },
      { id: 'lung500', name: '500 mg: viêm phổi cộng đồng, da và mô mềm không phức tạp', usual: '500 mg mỗi 24 giờ', tiers: null },
    ].map(r => ({ ...r, tiers: r.tiers ?? (r.usual.startsWith('750')
      ? [at(50, 'usual', '750 mg mỗi 24 giờ'), at(20, 'reduce', '750 mg mỗi 48 giờ'), at(10, 'reduce', '750 mg liều đầu, sau đó 500 mg mỗi 48 giờ'), at(0, 'nodata', NO_DATA)]
      : [at(50, 'usual', '500 mg mỗi 24 giờ'), at(20, 'reduce', '500 mg liều đầu, sau đó 250 mg mỗi 24 giờ'), at(10, 'reduce', '500 mg liều đầu, sau đó 250 mg mỗi 48 giờ'), at(0, 'nodata', NO_DATA)]) })),
    source: label('Chartwell RX', '5c6c117c-9d91-48f4-9aaa-ee70b99218c2', 'mục 2.1 và 2.3', '29/06/2026'),
    quote: '750 mg every 24 hours 750 mg every 48 hours 750 mg initial dose, then 500 mg every 48 hours 750 mg initial dose, then 500 mg every 48 hours 500 mg every 24 hours 500 mg initial dose, then 250 mg every 24 hours 500 mg initial dose, then 250 mg every 48 hours 500 mg initial dose, then 250 mg every 48 hours 250 mg every 24 hours No dosage adjustment required 250 mg every 48 hours. If treating uncomplicated UTI, then no dosage adjustment is required',
  },
  {
    id: 'moxifloxacin', name: 'Moxifloxacin (uống, tĩnh mạch)', aliases: ['Avelox'], metric: 'crcl',
    regimens: [{
      ...reg('std', 'Mọi chỉ định trên nhãn', [at(0, 'usual', '400 mg mỗi 24 giờ')]),
      hd: at(0, 'usual', '400 mg mỗi 24 giờ (không cần chỉnh)'), pd: at(0, 'usual', '400 mg mỗi 24 giờ (không cần chỉnh, nhãn nêu CAPD)'),
    }],
    note: 'Nhãn không có chỉ định NKTN: chỉ khoảng 20% liều thải nguyên dạng qua nước tiểu. Thuốc kéo dài khoảng QT. Dạng tĩnh mạch truyền trong 60 phút.',
    source: label('Mylan Institutional', 'c6fa4129-2f92-4179-ac5d-bb7b4a538789', 'mục 2.1 và 8.6', '16/03/2026'),
    quote: 'No dosage adjustment is necessary in patients with renal impairment, including those patients requiring hemodialysis (HD) or continuous ambulatory peritoneal dialysis (CAPD)',
  },
  {
    id: 'ofloxacin', name: 'Ofloxacin (uống)', aliases: ['Oflocet', 'Floxin'], metric: 'crcl',
    regimens: [
      reg('d200', '200 mg: viêm bàng quang, NKTN phức tạp', ofloxacin(200, 100)),
      reg('d300', '300 mg: viêm tuyến tiền liệt, viêm niệu đạo do Chlamydia', ofloxacin(300, 150)),
      reg('d400', '400 mg: hô hấp, da và mô mềm, viêm vùng chậu', ofloxacin(400, 200)),
    ],
    note: 'Rối loạn chức năng gan nặng: không quá 400 mg/ngày.',
    source: label('Modavar', '93ed9f70-b44f-496b-bdfc-c1bd5f1c260b', DA, '06/06/2026'),
    quote: '20 to 50 mL/min the usual recommended unit dose q24h < 20 mL/min ½ the usual recommended unit dose q24h',
  },
  {
    id: 'delafloxacin', name: 'Delafloxacin', aliases: ['Baxdela', 'Quofenix'], metric: 'egfr',
    regimens: [
      reg('iv', 'Tĩnh mạch: da và mô mềm, viêm phổi cộng đồng', [at(30, 'usual', '300 mg mỗi 12 giờ'), at(15, 'reduce', '200 mg mỗi 12 giờ'), at(0, 'avoid', 'Không khuyến cáo dùng')]),
      reg('po', 'Uống: da và mô mềm, viêm phổi cộng đồng', [at(15, 'usual', '450 mg mỗi 12 giờ'), at(0, 'avoid', 'Không khuyến cáo dùng')]),
    ],
    note: 'eGFR 15 đến 29, dùng đường tĩnh mạch: theo dõi sát creatinin, nếu tăng thì cân nhắc chuyển sang uống. Nhãn tính eGFR bằng MDRD; ứng dụng dùng CKD-EPI 2021.',
    source: label('Melinta (Baxdela)', 'fb77637a-88d9-4aea-958f-e270030ce30d', 'mục 2.2 và 2.3, bảng 2', '01/08/2025'),
    quote: '30-89 No dosage adjustment No dosage adjustment 15-29 No dosage adjustment 200 mg every 12 hours End Stage Renal Disease (ESRD) (< 15 including hemodialysis) Not Recommended',
  },
];

export const AMINOGLYCOSIDES = [
  {
    id: 'gentamicin', name: 'Gentamicin (tĩnh mạch, tiêm bắp)', aliases: ['Gentamycin', 'Garamycin'], metric: 'crcl', doseWeight: 'idealIfObese',
    regimens: [
      gentamicin('serious', 'Nhiễm khuẩn nặng: 3 mg/kg/ngày chia 3 lần', 1),
      gentamicin('life', 'Đe dọa tính mạng: khoảng 5 mg/kg/ngày chia 3 lần', 1.7),
    ],
    note: `${TDM} Nhãn chỉ có cách dùng nhiều lần trong ngày, không có liều một lần/ngày. Người béo phì: nhãn tính liều theo khối nạc, ứng dụng lấy cân nặng lý tưởng thay thế khi BMI từ 30. Nhãn cũng cho chỉnh theo creatinin; ứng dụng dùng cột ClCr của cùng bảng. Các khoảng ClCr trên nhãn chung ranh giới; ứng dụng xếp giá trị ranh giới vào bậc liều thấp hơn.`,
    source: label('Hospira', '977180b3-a222-4282-d485-4a3217674305', `${DA}, bảng 2`, '20/05/2026'),
    quote: '≤1.0 >100 100 1.1 — 1.3 70 — 100 80 1.4 — 1.6 55 — 70 65 1.7 — 1.9 45 — 55 55 2.0 — 2.2 40 — 45 50 2.3 — 2.5 35 — 40 40 2.6 — 3.0 30 — 35 35 3.1 — 3.5 25 — 30 30 3.6 — 4.0 20 — 25 25 4.1 — 5.1 15 — 20 20 5.2 — 6.6 10 — 15 15 6.7 — 8.0 <10 10',
  },
  {
    id: 'amikacin', name: 'Amikacin (tĩnh mạch, tiêm bắp)', aliases: ['Amikin', 'Amikacin sulfat'], metric: 'crcl',
    regimens: [reg('std', 'Liều người lớn: 15 mg/kg/ngày chia 2 lần', [
      at(100, 'usual', '7,5 mg/kg mỗi 12 giờ', { mgPerKg: 7.5, maxMg: 750 }),
      at(0, 'reduce', 'Liều đầu 7,5 mg/kg, sau đó 7,5 mg/kg x ClCr/100 mỗi 12 giờ', { firstMgPerKg: 7.5, perCl: 0.075, maxMg: 750 })])],
    note: `${TDM} Nhãn giảm liều theo tỉ lệ ClCr đo được chia cho ClCr bình thường nhưng không ghi con số bình thường; ứng dụng lấy 100 mL/phút. Tối đa 1,5 g/ngày. Nhãn không có liều một lần/ngày. Người béo phì: nhãn không nêu cân nặng tính liều, ứng dụng dùng cân nặng thực.`,
    source: label('Mullan', '840ba25a-d60c-4f0d-a084-71b0c68237df', DA, '13/01/2026'),
    quote: 'Maintenance Dose Every 12 Hours = observed CC in mL/min ----------------------------- normal CC in mL/min × calculate loading dose in mg',
  },
  {
    id: 'plazomicin', name: 'Plazomicin (tĩnh mạch)', aliases: ['Zemdri'], metric: 'crclIbw25', doseWeight: 'adjustedOver25',
    regimens: [reg('cuti', 'NKTN phức tạp, viêm thận bể thận', [
      at(90, 'usual', '15 mg/kg mỗi 24 giờ', { mgPerKg: 15 }), at(60, 'usual', '15 mg/kg mỗi 24 giờ', { mgPerKg: 15, label: 'Không cần chỉnh liều đầu, cần theo dõi nồng độ' }),
      at(30, 'reduce', '10 mg/kg mỗi 24 giờ', { mgPerKg: 10 }), at(15, 'reduce', '10 mg/kg mỗi 48 giờ', { mgPerKg: 10 }), at(0, 'nodata', NO_DATA)])],
    note: `${TDM} Theo nhãn, khi cân nặng thực vượt cân nặng lý tưởng từ 25%: ClCr tính theo cân nặng lý tưởng, liều tính theo cân nặng hiệu chỉnh.`,
    source: label('Cipla (Zemdri)', 'eccf9fd9-53ac-4252-a106-5567b3a82a70', 'mục 2.1 và 2.3, bảng 2', '20/12/2024'),
    quote: 'Greater than or equal to 60 to less than 90 15 mg/kg Every 24 hours Greater than or equal to 30 to less than 60 10 mg/kg Every 24 hours Greater than or equal to 15 to less than 30 10 mg/kg Every 48 hours',
  },
  {
    id: 'colistimethate', name: 'Colistin (colistimethate, tĩnh mạch, tiêm bắp)', aliases: ['Colistimethat', 'Coly-Mycin M', 'Colomycin'], metric: 'crcl', doseWeight: 'idealIfObese',
    regimens: [reg('std', 'Liều người lớn', [
      at(80, 'usual', '2,5 đến 5 mg/kg/ngày, chia 2 đến 4 lần', { mgPerKg: [2.5, 5], per: 'ngày' }),
      at(50, 'reduce', '2,5 đến 3,8 mg/kg/ngày, chia 2 lần', { mgPerKg: [2.5, 3.8], per: 'ngày' }),
      at(30, 'reduce', '2,5 mg/kg/ngày, dùng 1 lần hoặc chia 2 lần', { mgPerKg: 2.5, per: 'ngày' }),
      at(10, 'reduce', '1,5 mg/kg mỗi 36 giờ', { mgPerKg: 1.5 }), at(0, 'nodata', NO_DATA)])],
    note: 'Đơn vị là mg colistin base, không phải mg colistimethate và không phải IU: kiểm tra đơn vị trên lọ thuốc trước khi quy đổi. Người béo phì: nhãn tính theo cân nặng lý tưởng, ứng dụng áp dụng khi BMI từ 30. Nhãn này không có liều nạp; hướng dẫn quốc tế 2019 dùng cách tính khác (Tsuji BT, et al. Pharmacotherapy 2019;39:10-39).',
    source: label('Avet', '6a335659-03b0-4a2d-9cd4-7dcf7da96fe6', DA, '04/11/2026'),
    quote: '≥80 50 to 79 30 to 49 10 to 29 Dosage Schedule 2.5 to 5 mg/kg, divided into 2 to 4 doses per day 2.5 to 3.8 mg/kg, divided into 2 doses per day 2.5 mg/kg, once daily or divided into 2 doses per day 1.5 mg/kg every 36 hours',
  },
];

export const GLYCOPEPTIDES = [
  {
    id: 'vancomycin', name: 'Vancomycin (tĩnh mạch)', aliases: ['Vancocin'], metric: 'crcl',
    regimens: [reg('std', 'Liều người lớn', [
      over(100, 'usual', '500 mg mỗi 6 giờ hoặc 1 g mỗi 12 giờ'),
      ...VANCOMYCIN.map(([from, lo, hi]) => at(from, 'reduce', `Liều đầu ít nhất 15 mg/kg, sau đó tổng ${lo} đến ${hi} mg mỗi 24 giờ`, { firstMgPerKg: 15 })),
      at(0, 'nodata', 'Bảng liều trên nhãn dừng ở 10 mL/phút. Dùng liều đầu 15 mg/kg rồi chỉnh theo nồng độ thuốc')])],
    note: `Liều đầu không dưới 15 mg/kg ở mọi mức suy thận. ${TDM} Nhãn cho tổng liều tại từng mốc ClCr cách nhau 10 mL/phút; ứng dụng ghi khoảng giữa hai mốc gần nhất. Trên 100 mL/phút nằm ngoài bảng, ứng dụng ghi liều thường. Người vô niệu: nhãn nêu liều duy trì 1,9 mg/kg/24 giờ. MRSA nặng: đích AUC/MIC 400 đến 600 (Rybak MJ, et al. Am J Health Syst Pharm 2020;77:835-64).`,
    source: label('Civica', '7125a7f5-88dd-4cc2-8e8b-25fad1fc366f', DA, '22/11/2026'),
    quote: '100 1,545 90 1,390 80 1,235 70 1,080 60 925 50 770 40 620 30 465 20 310 10 155 The initial dose should be no less than 15 mg/kg, even in patients with mild to moderate renal insufficiency.',
  },
  {
    id: 'telavancin', name: 'Telavancin (tĩnh mạch)', aliases: ['Vibativ'], metric: 'crclIdeal',
    regimens: [reg('std', 'Da và mô mềm phức tạp, viêm phổi bệnh viện', [
      over(50, 'usual', '10 mg/kg mỗi 24 giờ', { mgPerKg: 10 }), at(30, 'reduce', '7,5 mg/kg mỗi 24 giờ', { mgPerKg: 7.5 }),
      at(10, 'reduce', '10 mg/kg mỗi 48 giờ', { mgPerKg: 10 }), at(0, 'nodata', NO_DATA)])],
    note: 'Nhãn tính ClCr theo cân nặng lý tưởng, hoặc cân nặng thực nếu thấp hơn. Liều mg/kg tính theo cân nặng thực. Viêm phổi bệnh viện có ClCr từ 50 mL/phút trở xuống: nhãn cảnh báo tử vong cao hơn vancomycin, chỉ dùng khi lợi ích vượt nguy cơ.',
    source: label('Cumberland (Vibativ)', '5359b759-db7c-4672-9e8a-59c93869bd91', 'mục 2.1 đến 2.3, bảng 1, và mục 5.1', '19/12/2025'),
    quote: '>50 10 mg/kg every 24 hours 30-50 7.5 mg/kg every 24 hours 10-<30 10 mg/kg every 48 hours',
  },
  {
    id: 'dalbavancin', name: 'Dalbavancin (tĩnh mạch)', aliases: ['Dalvance', 'Xydalba'], metric: 'crcl',
    regimens: [reg('single', 'Da và mô mềm, một liều duy nhất', [at(30, 'usual', '1500 mg một liều duy nhất'), at(0, 'reduce', '1125 mg một liều duy nhất')])],
    note: 'Người lọc máu chu kỳ đều đặn: nhãn không giảm liều.',
    source: label('Long Grove', '39c9013f-2c63-4369-9dc5-618d18f6ca1c', 'mục 2.1 và 2.3', '23/11/2026'),
    quote: 'less than 30 mL/min and who are not receiving regularly scheduled hemodialysis, the recommended dosage regimen of dalbavancin for injection is 1,125 mg, administered as a single dose regimen.',
  },
  {
    id: 'daptomycin', name: 'Daptomycin (tĩnh mạch)', aliases: ['Cubicin'], metric: 'crcl',
    regimens: [
      reg('sab', 'Nhiễm khuẩn huyết do S. aureus', [at(30, 'usual', '6 mg/kg mỗi 24 giờ', { mgPerKg: 6 }), at(0, 'reduce', '6 mg/kg mỗi 48 giờ', { mgPerKg: 6 })]),
      reg('skin', 'Da và mô mềm phức tạp', [at(30, 'usual', '4 mg/kg mỗi 24 giờ', { mgPerKg: 4 }), at(0, 'reduce', '4 mg/kg mỗi 48 giờ', { mgPerKg: 4 })]),
    ],
    note: 'Không dùng cho viêm phổi. Theo dõi CPK, sát hơn khi suy thận. Nhãn cảnh báo hiệu quả giảm ở người suy thận mức vừa. Liều mg/kg tính theo cân nặng thực.',
    source: label('BluePoint', 'd6c3df37-8481-46c2-8048-199bad37c933', 'mục 2.2, 2.4 và 2.6, bảng 3', '14/12/2026'),
    quote: 'Greater than or equal to 30 mL/min 4 mg/kg once every 24 hours 6 mg/kg once every 24 hours Less than 30 mL/min, including hemodialysis and CAPD 4 mg/kg once every 48 hours* 6 mg/kg once every 48 hours*',
  },
];

export const OTHER_ANTIBACTERIALS = [
  {
    id: 'tmpsmx', name: 'Trimethoprim/sulfamethoxazole (uống)', aliases: ['Cotrimoxazole', 'Bactrim', 'Biseptol', 'TMP-SMX'], metric: 'crcl',
    regimens: [
      { id: 'uti', name: 'NKTN', usual: '160/800 mg mỗi 12 giờ', tiers: [
        over(30, 'usual', '160/800 mg mỗi 12 giờ'), at(15, 'reduce', 'Nửa liều thường: 80/400 mg mỗi 12 giờ'), at(0, 'avoid', 'Không khuyến cáo dùng')] },
    ],
    note: 'Liều ghi theo thứ tự trimethoprim/sulfamethoxazole. Thời gian điều trị NKTN trên nhãn: 10 đến 14 ngày.',
    source: label('Amneal', 'f0e73842-6002-43c2-97fc-0cadc1bf6346', 'mục Dosage and Administration', '02/04/2026'),
    quote: 'Above 30 Usual standard regimen 15 to 30 1/2 the usual regimen Below 15 Use not recommended',
  },
  {
    id: 'trimethoprim', name: 'Trimethoprim (uống)', aliases: ['Proloprim', 'TMP đơn chất'], metric: 'crcl',
    regimens: [reg('uti', 'NKTN không phức tạp', [
      over(30, 'usual', '100 mg mỗi 12 giờ hoặc 200 mg mỗi 24 giờ'), at(15, 'reduce', '50 mg mỗi 12 giờ'), at(0, 'avoid', 'Không khuyến cáo dùng')])],
    note: 'Thời gian điều trị trên nhãn: 10 ngày.',
    source: label('Bionpharma', '5eb9dc80-229b-3581-e063-6394a90aa244', DA, '17/11/2026'),
    quote: 'The use of trimethoprim in patients with a creatinine clearance of less than 15 mL/min is not recommended. For patients with a creatinine clearance of 15 to 30 mL/min, the dose should be 50 mg every 12 hours.',
  },
  {
    id: 'nitrofurantoin', name: 'Nitrofurantoin (uống)', aliases: ['Macrobid'], metric: 'crcl',
    regimens: [
      { id: 'uti', name: 'Viêm bàng quang cấp không phức tạp', usual: '100 mg mỗi 12 giờ trong 7 ngày', tiers: [
        at(60, 'usual', '100 mg mỗi 12 giờ trong 7 ngày'), at(0, 'avoid', 'Chống chỉ định khi ClCr dưới 60 mL/phút')] },
    ],
    note: 'Áp dụng cho dạng monohydrat/đại tinh thể. Nhãn cũng chống chỉ định khi vô niệu, thiểu niệu, creatinin tăng có ý nghĩa lâm sàng và thai đủ tháng (38 đến 42 tuần).',
    source: label('Major', '85c7d4ee-99f5-4324-a5fa-601c2fe664ab', 'mục Dosage and Administration và Contraindications', '03/12/2026'),
    quote: 'Anuria, oliguria, or significant impairment of renal function (creatinine clearance under 60 mL per minute or clinically significant elevated serum creatinine) are contraindications.',
  },
  {
    id: 'gepotidacin', name: 'Gepotidacin (uống)', aliases: ['Blujepa'], metric: 'egfrBsa',
    regimens: [
      reg('uti', 'NKTN không phức tạp ở nữ', [at(30, 'usual', '1500 mg x 2 lần/ngày trong 5 ngày'), at(0, 'avoid', 'Tránh dùng')]),
      reg('gc', 'Lậu niệu sinh dục không phức tạp', [at(30, 'usual', '3000 mg, nhắc lại 3000 mg sau 12 giờ'), at(0, 'avoid', 'Tránh dùng')],
        'eGFR 30 đến 59: tránh dùng nếu có thêm yếu tố làm tăng nồng độ thuốc.'),
    ],
    note: 'Nguy cơ kéo dài QTc. Nhãn ghi ngưỡng eGFR theo mL/phút, nên dùng eGFR theo BSA thực.',
    source: label('GlaxoSmithKline (Blujepa)', '80b57cfe-7819-4d95-a57d-014af42f118d', 'mục 2.1, 2.2 và 8.6', '10/02/2026'),
    quote: 'Avoid use of BLUJEPA in patients with severe renal impairment or kidney failure (eGFR <30 mL/min), including those receiving dialysis, due to increased exposure to gepotidacin and the risk of QTc prolongation',
  },
  {
    id: 'clarithromycin', name: 'Clarithromycin (uống)', aliases: ['Klacid', 'Biaxin'], metric: 'crcl',
    regimens: [
      reg('std', 'Liều 250 đến 500 mg mỗi 12 giờ', [at(30, 'usual', '250 đến 500 mg mỗi 12 giờ'), at(0, 'reduce', 'Giảm 50% liều thường')]),
      reg('pi', 'Dùng cùng atazanavir hoặc phác đồ có ritonavir', [
        over(60, 'usual', '250 đến 500 mg mỗi 12 giờ'), at(30, 'reduce', 'Giảm 50% liều thường'), at(0, 'reduce', 'Giảm 75% liều thường')],
        'Riêng atazanavir: nhãn giảm 50% liều clarithromycin ngay cả khi chức năng thận bình thường.'),
    ],
    note: 'Chống chỉ định phối hợp colchicine ở người suy thận hoặc suy gan.',
    source: label('Sandoz', '22457862-0f88-4be8-b507-1c8f264269f2', 'mục 2.6, 2.7 và 4', '25/03/2025'),
    quote: 'Patients with severe renal impairment (CL cr of <30 mL/min) Reduce the dosage of Clarithromycin by 50%',
  },
];
