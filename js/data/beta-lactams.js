import { at, over, reg, label, DA, NO_DATA, PER173, shared } from './helpers.js';

const amoxclav = usual => [
  at(30, 'usual', usual),
  at(10, 'reduce', '500/125 mg hoặc 250/125 mg mỗi 12 giờ, tùy mức độ nặng'),
  at(0, 'reduce', '500/125 mg hoặc 250/125 mg mỗi 24 giờ, tùy mức độ nặng'),
];
const ceftazidime = usual => [
  over(50, 'usual', usual),
  over(30, 'reduce', '1 g mỗi 12 giờ'),
  over(15, 'reduce', '1 g mỗi 24 giờ'),
  at(6, 'reduce', '500 mg mỗi 24 giờ'),
  at(0, 'reduce', '500 mg mỗi 48 giờ'),
];
const cefepime = (a, b, c, d) => [over(60, 'usual', a), at(30, 'reduce', b), at(11, 'reduce', c), at(0, 'reduce', d)];
const interval = (id, name, dose, low) => ({
  id, name, usual: `${dose} mỗi 12 giờ`,
  tiers: [at(30, 'usual', `${dose} mỗi 12 giờ`), ...low.map(([from, hours]) => at(from, 'reduce', `${dose} mỗi ${hours} giờ`))],
});

const amoxicillin = usual => [
  at(30, 'usual', usual),
  at(10, 'reduce', '500 mg hoặc 250 mg mỗi 12 giờ, tùy mức độ nặng'),
  at(0, 'reduce', '500 mg hoặc 250 mg mỗi 24 giờ, tùy mức độ nặng'),
];
const penG = usual => [
  at(10, 'usual', usual),
  at(0, 'reduce', 'Liều nạp đủ, sau đó một nửa liều nạp mỗi 8 đến 10 giờ'),
];
const cephalexin = (usual, mild) => [
  at(60, 'usual', usual),
  mild,
  at(15, 'reduce', '250 mg mỗi 8 giờ hoặc mỗi 12 giờ'),
  at(5, 'reduce', '250 mg mỗi 24 giờ'),
  at(0, 'reduce', '250 mg mỗi 48 giờ hoặc mỗi 60 giờ'),
];
const aztreonam = (usual, half, quarter) => [
  over(30, 'usual', usual),
  at(10, 'reduce', `Liều nạp 1 g hoặc 2 g, sau đó ${half}`),
  at(0, 'reduce', `Liều đầu như thường, sau đó ${quarter}`),
];

export const PENICILLINS = [
  {
    id: 'amoxicillin', name: 'Amoxicillin (uống)', aliases: ['Amoxicilin', 'Clamoxyl', 'Amoxil'], metric: 'crcl',
    regimens: [
      reg('severe', 'Nhiễm khuẩn nặng, nhiễm khuẩn hô hấp dưới', amoxicillin('875 mg mỗi 12 giờ hoặc 500 mg mỗi 8 giờ')),
      reg('mild', 'Tai mũi họng, da, tiết niệu sinh dục mức nhẹ đến vừa', amoxicillin('500 mg mỗi 12 giờ hoặc 250 mg mỗi 8 giờ')),
    ],
    note: 'Dưới 30 mL/phút không dùng viên 875 mg. Nhãn ghi ngưỡng là mức lọc cầu thận (mL/phút); ứng dụng dùng ClCr.',
    source: label('Micro Labs', '42f935ca-45ba-4b3e-8b40-9b2d4eb56281', 'mục 2.4', '15/12/2026'),
    quote: 'Patients with a glomerular filtration rate of 10 to 30 m L/min should receive 500 mg or 250 mg every 12 hours, depending on the severity of the infection. Patients with a glomerular filtration rate less than 10 m L/min should receive 500 mg or 250 mg every 24 hours, depending on severity of the infection.',
  },
  {
    id: 'amoxclav', name: 'Amoxicillin/clavulanate (uống)', aliases: ['Augmentin', 'Klamentin', 'Amoxicilin acid clavulanic', 'Co-amoxiclav'], metric: 'crcl',
    regimens: [
      { id: 'severe', name: 'Nhiễm khuẩn nặng, nhiễm khuẩn hô hấp', usual: '875/125 mg mỗi 12 giờ hoặc 500/125 mg mỗi 8 giờ', tiers: amoxclav('875/125 mg mỗi 12 giờ hoặc 500/125 mg mỗi 8 giờ') },
      { id: 'mild', name: 'Nhiễm khuẩn nhẹ hơn', usual: '500/125 mg mỗi 12 giờ hoặc 250/125 mg mỗi 8 giờ', tiers: amoxclav('500/125 mg mỗi 12 giờ hoặc 250/125 mg mỗi 8 giờ') },
    ],
    note: 'Dưới 30 mL/phút không dùng viên 875/125 mg. Nhãn ghi ngưỡng là GFR (mL/phút); ứng dụng dùng ClCr. Hai viên 250/125 mg không thay được một viên 500/125 mg.',
    source: label('Micro Labs', '0c2d1fbc-f80c-4737-a15e-9cfa6bf99769', 'mục 2.2 và 2.4', '09/06/2026'),
    quote: 'GFR 10 mL/min to 30 mL/min 500 mg or 250 mg every 12 hours, depending on the severity of the infection GFR less than 10 mL/min 500 mg or 250 mg every 24 hours, depending on severity of the infection',
  },
  {
    id: 'ampsulb', name: 'Ampicillin/sulbactam (tĩnh mạch, tiêm bắp)', aliases: ['Unasyn', 'Ampicilin sulbactam'], metric: 'crcl',
    regimens: [reg('std', 'Liều người lớn', [
      at(30, 'usual', '1,5 đến 3 g mỗi 6 đến 8 giờ'), at(15, 'reduce', '1,5 đến 3 g mỗi 12 giờ'),
      at(5, 'reduce', '1,5 đến 3 g mỗi 24 giờ'), at(0, 'nodata', NO_DATA)])],
    note: `Liều tính bằng tổng gam ampicillin và sulbactam. Khi chức năng thận bình thường, nhãn khuyến cáo mỗi 6 giờ. ${PER173}`,
    source: label('Meitheal', '9f2ff165-2a21-4155-a4f0-57885a83c7dc', DA, '18/11/2026'),
    quote: '≥30 1 1.5-3 g q 6h-q 8h 15-29 5 1.5-3 g q 12h 5-14 9 1.5-3 g q 24h',
  },
  {
    id: 'piptazo', name: 'Piperacillin/tazobactam (tĩnh mạch)', aliases: ['Tazocin', 'Zosyn', 'Piperacilin'], metric: 'crcl',
    regimens: [
      { id: 'std', name: 'Các chỉ định trừ viêm phổi bệnh viện', usual: '3,375 g mỗi 6 giờ', tiers: [
        over(40, 'usual', '3,375 g mỗi 6 giờ'), at(20, 'reduce', '2,25 g mỗi 6 giờ'), at(0, 'reduce', '2,25 g mỗi 8 giờ')] },
      { id: 'hap', name: 'Viêm phổi bệnh viện', usual: '4,5 g mỗi 6 giờ', tiers: [
        over(40, 'usual', '4,5 g mỗi 6 giờ'), at(20, 'reduce', '3,375 g mỗi 6 giờ'), at(0, 'reduce', '2,25 g mỗi 6 giờ')] },
    ],
    note: 'Liều tính bằng tổng gam piperacillin và tazobactam, truyền trong 30 phút.',
    source: label('Fresenius Kabi', 'c5cddf50-e486-4ffb-9bc6-ed67ad6bc154', 'mục 2.1 đến 2.3', '01/12/2026'),
    quote: 'Greater than 40 mL/min 3.375 every 6 hours 4.5 every 6 hours 20 to 40 mL/min* 2.25 every 6 hours 3.375 every 6 hours Less than 20 mL/min* 2.25 every 8 hours 2.25 every 6 hours',
  },
  {
    id: 'peng', name: 'Penicillin G kali (tĩnh mạch)', aliases: ['Benzylpenicillin', 'Penicilin G'], metric: 'crcl',
    regimens: [
      reg('strep', 'Nhiễm khuẩn nặng do liên cầu, phế cầu', penG('12 đến 24 triệu đơn vị/ngày, chia đều mỗi 4 đến 6 giờ')),
      reg('staph', 'Nhiễm khuẩn nặng do tụ cầu còn nhạy', penG('5 đến 24 triệu đơn vị/ngày, chia đều mỗi 4 đến 6 giờ')),
    ],
    note: `Người có hội chứng urê huyết cao mà ClCr trên 10 mL/phút: nhãn khuyên dùng liều nạp đủ rồi một nửa liều nạp mỗi 4 đến 5 giờ. Nhãn không nêu ngưỡng ClCr nào khác. Chú ý lượng kali đưa vào. ${PER173}`,
    source: label('Avenacy', '969a421e-37d8-499e-9e89-67e210bd5d9d', DA, '12/11/2026'),
    quote: 'Creatinine clearance less than 10 mL/min/1.73 m 2 ; administer a full loading dose (see recommended dosages in the tables above) followed by one-half of the loading dose every 8 to 10 hours. Uremic patients with a creatinine clearance greater than 10 mL/min/1.73 m 2 ; administer a full loading dose (see recommended dosages in the tables above) followed by one-half of the loading dose every 4 to 5 hours.',
  },
];

export const CEPHALOSPORINS_ORAL = [
  {
    id: 'cephalexin', name: 'Cephalexin (uống)', aliases: ['Cefalexin', 'Keflex'], metric: 'crcl',
    regimens: [
      reg('std', 'Liều thường', cephalexin('250 mg mỗi 6 giờ hoặc 500 mg mỗi 12 giờ', at(30, 'usual', '250 mg mỗi 6 giờ hoặc 500 mg mỗi 12 giờ'))),
      reg('severe', 'Nhiễm khuẩn nặng', cephalexin('Tối đa 4 g/ngày, chia 2 đến 4 lần', at(30, 'reduce', 'Tối đa 1 g/ngày'))),
    ],
    note: 'ClCr 30 đến 59 mL/phút: không quá 1 g/ngày. Bậc thấp nhất trên nhãn là 1 đến 4 mL/phút, chưa lọc máu.',
    source: label('Chartwell RX', '3c459965-2d42-488b-80c4-ce801f94839c', 'mục 2.1 và 2.3', '03/12/2026'),
    quote: 'Creatinine clearance 30 to 59 mL/min No dose adjustment; maximum daily dose should not exceed 1 g Creatinine clearance 15 to 29 mL/min 250 mg, every 8 hours or every 12 hours',
  },
  {
    id: 'cefadroxil', name: 'Cefadroxil (uống)', aliases: ['Duricef'], metric: 'crcl',
    regimens: [
      reg('cystitis', 'Viêm bàng quang không phức tạp', cefadroxil('1 đến 2 g/ngày, chia 1 đến 2 lần')),
      reg('uti', 'NKTN khác', cefadroxil('1 g mỗi 12 giờ')),
      reg('skin', 'Da và mô mềm, viêm họng do liên cầu', cefadroxil('1 g/ngày, chia 1 đến 2 lần')),
    ],
    note: `${shared('25 và 10')} ${PER173}`,
    source: label('Lupin', '5fe066ce-2f97-49d7-81bd-a672be1ebecd', DA, '10/10/2025'),
    quote: 'In adults, the initial dose is 1000 mg of cefadroxil monohydrate and the maintenance dose (based on the creatinine clearance rate [mL/min/1.73 M 2 ]) is 500 mg at the time intervals listed below. Creatinine Clearance Dosage Interval 0-10 mL/min 36 hours 10-25 mL/min 24 hours 25-50 mL/min 12 hours',
  },
  {
    id: 'cefuroxime', name: 'Cefuroxime axetil (uống)', aliases: ['Zinnat', 'Ceftin', 'Cefuroxim'], metric: 'crcl',
    regimens: [
      interval('d250', 'NKTN không phức tạp, viêm họng, viêm xoang', '250 mg', [[10, 24], [0, 48]]),
      interval('d500', '500 mg: đợt cấp viêm phế quản mạn, da và mô mềm', '500 mg', [[10, 24], [0, 48]]),
    ],
    source: label('Ascend', 'dd11e4b9-7730-4d3a-81ca-16f15de09759', 'mục 2.2 và 2.5', '03/10/2025'),
    quote: '≥30 No dosage adjustment 10 to ˂30 Standard individual dose given every 24 hours ˂10 (without hemodialysis) Standard individual dose given every 48 hours',
  },
  {
    id: 'cefprozil', name: 'Cefprozil (uống)', aliases: ['Cefzil', 'Pricefil'], metric: 'crcl',
    regimens: [
      reg('d500q12', '500 mg mỗi 12 giờ: đợt cấp viêm phế quản mạn, viêm xoang vừa đến nặng', [at(30, 'usual', '500 mg mỗi 12 giờ'), at(0, 'reduce', '250 mg mỗi 12 giờ')]),
      reg('d250q12', '250 mg mỗi 12 giờ: viêm xoang, da và mô mềm', [at(30, 'usual', '250 mg mỗi 12 giờ'), at(0, 'reduce', '125 mg mỗi 12 giờ')]),
      reg('d500q24', '500 mg mỗi 24 giờ: viêm họng, da và mô mềm', [at(30, 'usual', '500 mg mỗi 24 giờ'), at(0, 'reduce', '250 mg mỗi 24 giờ')]),
    ],
    source: label('NorthStar', '8e3943b5-8c30-4c81-bcfa-aeaaa1d75fb4', DA, '09/07/2026'),
    quote: '30 to 120 0 to 29* standard 50% of standard standard standard',
  },
  {
    id: 'cefdinir', name: 'Cefdinir (uống)', aliases: ['Omnicef'], metric: 'crcl',
    regimens: [
      reg('bid', 'Viêm phổi cộng đồng, da và mô mềm', [at(30, 'usual', '300 mg mỗi 12 giờ'), at(0, 'reduce', '300 mg mỗi 24 giờ')]),
      reg('any', 'Đợt cấp viêm phế quản mạn, viêm xoang, viêm họng', [at(30, 'usual', '300 mg mỗi 12 giờ hoặc 600 mg mỗi 24 giờ'), at(0, 'reduce', '300 mg mỗi 24 giờ')]),
    ],
    source: label('Lupin', 'cb7366ce-1778-451f-aba5-65cf73c9b87a', DA, '14/10/2025'),
    quote: 'For adult patients with creatinine clearance <30 mL/min, the dose of cefdinir should be 300 mg given once daily.',
  },
  {
    id: 'cefpodoxime', name: 'Cefpodoxime (uống)', aliases: ['Vantin', 'Cefpodoxim'], metric: 'crcl',
    regimens: [
      interval('d100', 'NKTN không phức tạp, viêm họng', '100 mg', [[0, 24]]),
      interval('d200', 'Viêm phổi cộng đồng, đợt cấp viêm phế quản mạn, viêm xoang', '200 mg', [[0, 24]]),
      interval('d400', 'Da và mô mềm', '400 mg', [[0, 24]]),
    ],
    source: label('Ascend', 'ce5646cb-a450-4c2c-8499-6ecf71b12b0e', 'mục Dosage and Administration', '22/10/2026'),
    quote: 'For patients with severe renal impairment (<30 mL/min creatinine clearance), the dosing intervals should be increased to Q 24 hours.',
  },
  {
    id: 'cefixime', name: 'Cefixime (uống)', aliases: ['Suprax', 'Cefixim'], metric: 'crcl',
    regimens: [
      { id: 'std', name: 'Liều người lớn', usual: '400 mg mỗi ngày', tiers: [
        at(60, 'usual', '400 mg mỗi ngày'),
        over(20, 'reduce', '260 mg mỗi ngày, dạng hỗn dịch'),
        at(0, 'reduce', '200 mg mỗi ngày (nửa viên 400 mg)')] },
    ],
    note: 'ClCr 21 đến 59: nhãn ghi viên 400 mg và viên nhai 200 mg không phù hợp, dùng hỗn dịch 13 mL loại 100 mg/5 mL. ClCr từ 20 trở xuống có thể dùng hỗn dịch 8,6 mL loại 100 mg/5 mL (172 mg).',
    source: label('Aurobindo', '068e6edd-a5fe-40d8-8dcf-ac82b78dced4', 'mục 2.1 và 2.3', '02/12/2026'),
    quote: '60 or greater Normal dose Normal dose Normal dose Normal dose Normal dose 21 to 59 * OR renal hemodialysis* 13 6.5 2.6 Not Appropriate Not Appropriate 20 or less OR continuous peritoneal dialysis 8.6 4.4 1.8 0.5 tablet 1 tablet',
  },
];

export const CEPHALOSPORINS_IV = [
  {
    id: 'cefazolin', name: 'Cefazolin (tĩnh mạch)', aliases: ['Cefazolin natri', 'Ancef'], metric: 'crcl',
    regimens: [
      { id: 'uti', name: 'NKTN cấp không phức tạp', usual: '1 g mỗi 12 giờ', tiers: [
        at(35, 'usual', '1 g mỗi 12 giờ'), over(10, 'reduce', '500 mg mỗi 12 giờ'), at(0, 'reduce', '500 mg mỗi 18 đến 24 giờ')] },
      { id: 'moderate', name: 'Nhiễm khuẩn vừa đến nặng', usual: '500 mg đến 1 g mỗi 6 đến 8 giờ', tiers: [
        at(55, 'usual', '500 mg đến 1 g mỗi 6 đến 8 giờ'), at(35, 'reduce', '500 mg đến 1 g, cách nhau ít nhất 8 giờ'),
        over(10, 'reduce', '250 đến 500 mg mỗi 12 giờ'), at(0, 'reduce', '250 đến 500 mg mỗi 18 đến 24 giờ')] },
      { id: 'severe', name: 'Nhiễm khuẩn nặng, đe dọa tính mạng', usual: '1 đến 1,5 g mỗi 6 giờ', tiers: [
        at(55, 'usual', '1 đến 1,5 g mỗi 6 giờ'), at(35, 'reduce', '1 đến 1,5 g, cách nhau ít nhất 8 giờ'),
        over(10, 'reduce', '500 đến 750 mg mỗi 12 giờ'), at(0, 'reduce', '500 đến 750 mg mỗi 18 đến 24 giờ')] },
    ],
    note: 'Liều giảm chỉ áp dụng sau liều nạp đầu tiên phù hợp với mức độ nặng.',
    source: label('WG Critical Care', '1999084a-124c-45f9-801f-416a1b942c96', 'mục Dosage and Administration', '24/06/2026'),
    quote: 'Patients with creatinine clearance rates of 11 to 34 mL/min. or serum creatinine of 3.1 to 4.5 mg % should be given 1 / 2 the usual dose every 12 hours. Patients with creatinine clearance rates of 10 mL/min. or less or serum creatinine of 4.6 mg % or greater should be given 1 / 2 the usual dose every 18 to 24 hours.',
  },
  {
    id: 'cefuroximeiv', name: 'Cefuroxime natri (tĩnh mạch, tiêm bắp)', aliases: ['Zinacef', 'Cefuroxim tiêm'], metric: 'crcl',
    regimens: [reg('std', 'Liều người lớn', [
      over(20, 'usual', '750 mg đến 1,5 g mỗi 8 giờ'), at(10, 'reduce', '750 mg mỗi 12 giờ'), at(0, 'reduce', '750 mg mỗi 24 giờ')])],
    source: label('Sagent', '0a145288-733a-4966-b7ae-dc96eb103d8c', DA, '27/03/2025'),
    quote: '> 20 750 mg to 1.5 grams q8h 10 to 20 750 mg q12h < 10 750 mg q24h',
  },
  {
    id: 'cefoxitin', name: 'Cefoxitin (tĩnh mạch)', aliases: ['Mefoxin'], metric: 'crcl',
    regimens: [reg('std', 'Liều người lớn', [
      over(50, 'usual', '1 đến 2 g mỗi 6 đến 8 giờ'), at(30, 'reduce', '1 đến 2 g mỗi 8 đến 12 giờ'), at(10, 'reduce', '1 đến 2 g mỗi 12 đến 24 giờ'),
      at(5, 'reduce', '0,5 đến 1 g mỗi 12 đến 24 giờ'), at(0, 'reduce', '0,5 đến 1 g mỗi 24 đến 48 giờ')])],
    note: 'Bảng áp dụng cho liều duy trì. Người suy thận có thể dùng liều nạp ban đầu 1 đến 2 g.',
    source: label('WG Critical Care', '658a0dc6-6da5-44dc-94f2-1211619297f7', `${DA}, bảng 2`, '24/08/2026'),
    quote: 'Mild impairment 50 to 30 1 to 2 Every 8 to 12 hours Moderate impairment 29 to 10 1 to 2 Every 12 to 24 hours Severe impairment 9 to 5 0.5 to 1 Every 12 to 24 hours Essentially no function < 5 0.5 to 1 Every 24 to 48 hours',
  },
  {
    id: 'cefotetan', name: 'Cefotetan (tĩnh mạch, tiêm bắp)', aliases: ['Cefotan'], metric: 'crcl',
    regimens: [
      reg('std', 'Liều thông thường', [over(30, 'usual', '1 đến 2 g mỗi 12 giờ'), at(10, 'reduce', '1 đến 2 g mỗi 24 giờ'), at(0, 'reduce', '1 đến 2 g mỗi 48 giờ')]),
      reg('life', 'Nhiễm khuẩn đe dọa tính mạng (tĩnh mạch)', [over(30, 'usual', '3 g mỗi 12 giờ'), at(10, 'reduce', '3 g mỗi 24 giờ'), at(0, 'reduce', '3 g mỗi 48 giờ')]),
    ],
    note: 'Cách khác trên nhãn: giữ khoảng 12 giờ, giảm còn một nửa liều khi ClCr 10 đến 30 và một phần tư liều khi ClCr dưới 10 mL/phút.',
    source: label('Fresenius Kabi', 'bd22c66b-8a1c-44c8-b5b6-3ab0ce5c800e', DA, '08/01/2025'),
    quote: 'Greater than 30 Usual Recommended Dosage* Every 12 hours 10 to 30 Usual Recommended Dosage* Every 24 hours Less than 10 Usual Recommended Dosage* Every 48 hours',
  },
  {
    id: 'cefotaxime', name: 'Cefotaxime (tĩnh mạch, tiêm bắp)', aliases: ['Claforan', 'Cefotaxim'], metric: 'crcl',
    regimens: [
      reg('mild', 'Nhiễm khuẩn không phức tạp', [at(20, 'usual', '1 g mỗi 12 giờ'), at(0, 'reduce', '500 mg mỗi 12 giờ')]),
      reg('mod', 'Nhiễm khuẩn vừa đến nặng', [at(20, 'usual', '1 đến 2 g mỗi 8 giờ'), at(0, 'reduce', '500 mg đến 1 g mỗi 8 giờ')]),
      reg('sepsis', 'Nhiễm khuẩn huyết', [at(20, 'usual', '2 g mỗi 6 đến 8 giờ'), at(0, 'reduce', '1 g mỗi 6 đến 8 giờ')]),
      reg('life', 'Đe dọa tính mạng', [at(20, 'usual', '2 g mỗi 4 giờ'), at(0, 'reduce', '1 g mỗi 4 giờ')]),
    ],
    note: `Nhãn khuyên giảm một nửa liều khi ClCr dưới 20 mL/phút và không nêu khoảng cách khác. ${PER173}`,
    source: label('SteriMax (Claforan)', '434fb630-c8d6-4583-b3ee-8e4ba6552c3d', 'mục Precautions, General', '14/08/2026'),
    quote: 'the dose of cefotaxime sodium be halved in patients with estimated creatinine clearances of less than 20 mL/min/1.73 m 2 .',
  },
  {
    id: 'ceftazidime', name: 'Ceftazidime (tĩnh mạch)', aliases: ['Fortum', 'Tazicef', 'Ceftazidim'], metric: 'crcl',
    regimens: [
      { id: 'std', name: 'Liều thông thường', usual: '1 g mỗi 8 đến 12 giờ', tiers: ceftazidime('1 g mỗi 8 đến 12 giờ') },
      { id: 'severe', name: 'Nhiễm khuẩn rất nặng, viêm màng não, ổ bụng', usual: '2 g mỗi 8 giờ', tiers: ceftazidime('2 g mỗi 8 giờ'),
        note: 'Người đáng ra cần 6 g/ngày: nhãn cho phép tăng 50% mỗi liều trong bảng hoặc rút ngắn khoảng cách liều cho phù hợp.' },
    ],
    note: 'Có thể cho liều nạp 1 g. Nếu liều thường của chỉ định thấp hơn bảng này thì dùng liều thấp hơn (ví dụ NKTN phức tạp 500 mg mỗi 8 đến 12 giờ, NKTN không phức tạp 250 mg mỗi 12 giờ). Bậc thấp nhất trên nhãn ghi là dưới 5 mL/phút; khoảng 5 đến 6 không được nêu, ứng dụng xếp vào bậc thấp hơn.',
    source: label('Sagent', '112c5457-8d71-49f5-b531-9761d7d38c93', 'mục Dosage and Administration, bảng 3 và 4', '03/08/2026'),
    quote: '50 to 31 1 gram every 12 hours 30 to 16 1 gram every 24 hours 15 to 6 500 mg every 24 hours less than 5 500 mg every 48 hours',
  },
  {
    id: 'cefepime', name: 'Cefepime (tĩnh mạch)', aliases: ['Maxipime', 'Cefepim'], metric: 'crcl',
    regimens: [
      { id: 'uti05', name: '500 mg: NKTN nhẹ đến vừa', usual: '500 mg mỗi 12 giờ', tiers: cefepime('500 mg mỗi 12 giờ', '500 mg mỗi 24 giờ', '500 mg mỗi 24 giờ', '250 mg mỗi 24 giờ') },
      { id: 'uti1', name: '1 g: NKTN nhẹ đến vừa, viêm phổi vừa đến nặng', usual: '1 g mỗi 12 giờ', tiers: cefepime('1 g mỗi 12 giờ', '1 g mỗi 24 giờ', '500 mg mỗi 24 giờ', '250 mg mỗi 24 giờ') },
      { id: 'uti2', name: 'NKTN nặng, da và mô mềm, ổ bụng', usual: '2 g mỗi 12 giờ', tiers: cefepime('2 g mỗi 12 giờ', '2 g mỗi 24 giờ', '1 g mỗi 24 giờ', '500 mg mỗi 24 giờ') },
      { id: 'fn', name: 'Sốt giảm bạch cầu hạt, P. aeruginosa', usual: '2 g mỗi 8 giờ', tiers: cefepime('2 g mỗi 8 giờ', '2 g mỗi 12 giờ', '2 g mỗi 24 giờ', '1 g mỗi 24 giờ') },
    ],
    note: 'Liều đầu tiên giữ như người có chức năng thận bình thường; bảng này áp dụng cho liều duy trì.',
    source: label('Sagent', 'de477f37-40f6-4295-ae72-a2ee36a8922e', 'mục 2.1 và 2.3', '03/08/2026'),
    quote: 'Greater than 60 500 mg every 12 hours 1 g every 12 hours 2 g every 12 hours 2 g every 8 hours 30 to 60 500 mg every 24 hours 1 g every 24 hours 2 g every 24 hours 2 g every 12 hours 11 to 29 500 mg every 24 hours 500 mg every 24 hours 1 g every 24 hours 2 g every 24 hours Less than 11 250 mg every 24 hours 250 mg every 24 hours 500 mg every 24 hours 1 g every 24 hours',
  },
  {
    id: 'ceftaroline', name: 'Ceftaroline fosamil (tĩnh mạch)', aliases: ['Teflaro', 'Zinforo'], metric: 'crcl',
    regimens: [reg('std', 'Da và mô mềm, viêm phổi cộng đồng', [
      over(50, 'usual', '600 mg mỗi 12 giờ'), over(30, 'reduce', '400 mg mỗi 12 giờ'), at(15, 'reduce', '300 mg mỗi 12 giờ'), at(0, 'reduce', '200 mg mỗi 12 giờ')])],
    source: label('Apotex', '9ec2cc88-fbec-a5aa-df85-ecff7350d813', 'mục 2.3, bảng 4', '07/10/2026'),
    quote: '> 50 No dosage adjustment necessary > 30 to ≤ 50 400 mg IV (over 5 to 60 minutes) every 12 hours ≥ 15 to ≤ 30 300 mg IV (over 5 to 60 minutes) every 12 hours',
  },
  {
    id: 'ceftobiprole', name: 'Ceftobiprole medocaril (tĩnh mạch)', aliases: ['Zevtera'], metric: 'crcl',
    regimens: [
      reg('skin', 'Da và mô mềm, viêm phổi cộng đồng', [
        over(150, 'raise', '667 mg mỗi 6 giờ'), at(50, 'usual', '667 mg mỗi 8 giờ'), at(30, 'reduce', '667 mg mỗi 12 giờ'),
        at(15, 'reduce', '333 mg mỗi 12 giờ'), at(0, 'reduce', '333 mg mỗi 24 giờ')]),
      reg('sab', 'Nhiễm khuẩn huyết do S. aureus', [
        over(150, 'raise', '667 mg mỗi 6 giờ'), at(50, 'usual', '667 mg mỗi 6 giờ ngày 1 đến 8, mỗi 8 giờ từ ngày 9'),
        at(30, 'reduce', '667 mg mỗi 8 giờ ngày 1 đến 8, mỗi 12 giờ từ ngày 9'), at(15, 'reduce', '333 mg mỗi 8 giờ ngày 1 đến 8, mỗi 12 giờ từ ngày 9'),
        at(0, 'reduce', '333 mg mỗi 24 giờ')]),
    ],
    note: 'Liều ghi theo ceftobiprole medocaril natri: 667 mg tương đương 500 mg ceftobiprole. Truyền trong 2 giờ. Không dùng cho viêm phổi thở máy: nhãn cảnh báo tử vong tăng.',
    source: label('La Jolla (Zevtera)', '2bd685df-7dc6-78a6-e063-6294a90a580b', 'mục 2.1 và 2.3', '13/10/2026'),
    quote: 'ABSSSI or CABP 30 to less than 50 667 mg Every 12 hours 15 to less than 30 333 mg Every 12 hours Less than 15 mL/min, including hemodialysis 333 mg Every 24 hours',
  },
  {
    id: 'ceftolozane', name: 'Ceftolozane/tazobactam (tĩnh mạch)', aliases: ['Zerbaxa'], metric: 'crcl',
    regimens: [
      reg('cuti', 'NKTN phức tạp, ổ bụng phức tạp', [
        over(50, 'usual', '1,5 g mỗi 8 giờ'), at(30, 'reduce', '750 mg mỗi 8 giờ'), at(15, 'reduce', '375 mg mỗi 8 giờ'), at(0, 'nodata', NO_DATA)]),
      reg('hap', 'Viêm phổi bệnh viện, viêm phổi thở máy', [
        over(50, 'usual', '3 g mỗi 8 giờ'), at(30, 'reduce', '1,5 g mỗi 8 giờ'), at(15, 'reduce', '750 mg mỗi 8 giờ'), at(0, 'nodata', NO_DATA)]),
    ],
    note: 'Liều tính bằng tổng ceftolozane và tazobactam, truyền trong 1 giờ. Ổ bụng phức tạp: phối hợp metronidazole; nhãn cảnh báo hiệu quả giảm khi ClCr ban đầu từ 30 đến 50 mL/phút.',
    source: label('Merck (Zerbaxa)', '70ac1d90-eff3-4f0b-9f46-5846c571b32f', 'mục 2.1 và 2.3, bảng 3', '12/05/2026'),
    quote: '30 to 50 ZERBAXA 750 mg Provides 500 mg ceftolozane and 250 mg tazobactam. intravenously every 8 hours ZERBAXA 1.5 g intravenously every 8 hours 15 to 29 ZERBAXA 375 mg Provides 250 mg ceftolozane and 125 mg tazobactam. intravenously every 8 hours ZERBAXA 750 mg intravenously every 8 hours Less than 15 (not receiving intermittent hemodialysis) ZERBAXA dosage not established',
  },
  {
    id: 'ceftazavi', name: 'Ceftazidime/avibactam (tĩnh mạch)', aliases: ['Zavicefta', 'Avycaz'], metric: 'crcl',
    regimens: [reg('std', 'NKTN phức tạp, ổ bụng phức tạp, viêm phổi bệnh viện', [
      over(50, 'usual', '2,5 g mỗi 8 giờ'), over(30, 'reduce', '1,25 g mỗi 8 giờ'), over(15, 'reduce', '0,94 g mỗi 12 giờ'),
      over(5, 'reduce', '0,94 g mỗi 24 giờ'), at(0, 'reduce', '0,94 g mỗi 48 giờ')])],
    note: 'Liều tính bằng tổng ceftazidime và avibactam, truyền trong 2 giờ. Ổ bụng phức tạp: phối hợp metronidazole; nhãn cảnh báo đáp ứng lâm sàng giảm khi ClCr ban đầu từ 30 đến 50 mL/phút.',
    source: label('Allergan (Avycaz)', 'd9c2803f-dc9c-4b19-b4a3-8303bc8c15fd', 'mục 2.1 và 2.3, bảng 3', '30/04/2025'),
    quote: '31 to 50 AVYCAZ 1.25 grams (ceftazidime 1 gram and avibactam 0.25 grams) intravenously Every 8 hours 16 to 30 AVYCAZ 0.94 grams (ceftazidime 0.75 grams and avibactam 0.19 grams) intravenously Every 12 hours 6 to 15 c AVYCAZ 0.94 grams (ceftazidime 0.75 grams and avibactam 0.19 grams) intravenously Every 24 hours Less than or equal to 5 c AVYCAZ 0.94 grams (ceftazidime 0.75 grams and avibactam 0.19 grams) intravenously Every 48 hours',
  },
  {
    id: 'cefiderocol', name: 'Cefiderocol (tĩnh mạch)', aliases: ['Fetroja', 'Fetcroja'], metric: 'crcl',
    regimens: [reg('std', 'NKTN phức tạp, viêm phổi bệnh viện', [
      at(120, 'raise', '2 g mỗi 6 giờ'), at(60, 'usual', '2 g mỗi 8 giờ'), at(30, 'reduce', '1,5 g mỗi 8 giờ'),
      at(15, 'reduce', '1 g mỗi 8 giờ'), at(0, 'reduce', '0,75 g mỗi 12 giờ')])],
    note: 'Truyền trong 3 giờ.',
    source: label('Shionogi (Fetroja)', '75c0c785-38e0-4049-a6fb-b77581f5b35c', 'mục 2.1 và 2.2', '24/02/2026'),
    quote: 'CLcr 30 to 59 mL/min 1.5 grams Every 8 hours 3 hours CLcr 15 to 29 mL/min 1 gram Every 8 hours 3 hours',
  },
];

export const CARBAPENEMS = [
  {
    id: 'ertapenem', name: 'Ertapenem (tĩnh mạch, tiêm bắp)', aliases: ['Invanz'], metric: 'crcl',
    regimens: [
      { id: 'std', name: 'Điều trị nhiễm khuẩn (gồm NKTN phức tạp)', usual: '1 g mỗi 24 giờ', tiers: [over(30, 'usual', '1 g mỗi 24 giờ'), at(0, 'reduce', '500 mg mỗi 24 giờ')] },
    ],
    note: 'Nhãn ghi ngưỡng ClCr theo mL/phút/1,73 m² nhưng hướng dẫn tính bằng Cockcroft-Gault; ứng dụng dùng ClCr.',
    source: label('Apotex', '468105b9-48b3-4477-82c7-e7fb92460e28', 'mục 2.2 và 2.4', '01/12/2026'),
    quote: 'In patients whose creatinine clearance is >30 mL/min/1.73 m 2 , no dosage adjustment is necessary. Adult patients with severe renal impairment (creatinine clearance ≤30 mL/min/1.73 m 2 ) and end-stage renal disease (creatinine clearance ≤10 mL/min/1.73 m 2 ) should receive 500 mg daily.',
  },
  {
    id: 'meropenem', name: 'Meropenem (tĩnh mạch)', aliases: ['Meronem', 'Merrem'], metric: 'crcl',
    regimens: [
      { id: 'd500', name: 'Da và mô mềm phức tạp', usual: '500 mg mỗi 8 giờ', tiers: [
        over(50, 'usual', '500 mg mỗi 8 giờ'), over(25, 'reduce', '500 mg mỗi 12 giờ'), at(10, 'reduce', '250 mg mỗi 12 giờ'), at(0, 'reduce', '250 mg mỗi 24 giờ')] },
      { id: 'd1000', name: 'Ổ bụng; da và mô mềm do P. aeruginosa', usual: '1 g mỗi 8 giờ', tiers: [
        over(50, 'usual', '1 g mỗi 8 giờ'), over(25, 'reduce', '1 g mỗi 12 giờ'), at(10, 'reduce', '500 mg mỗi 12 giờ'), at(0, 'reduce', '500 mg mỗi 24 giờ')] },
    ],
    source: label('Savior Lifetec', '31dd2160-7dbd-51fa-e054-00144ff88e88', 'mục 2.1 và 2.2', '02/11/2026'),
    quote: '26-50 Recommended dose Every 12 hours 10-25 One-half recommended dose Every 12 hours Less than 10 One-half recommended dose Every 24 hours',
  },
  {
    id: 'imipenem', name: 'Imipenem/cilastatin (tĩnh mạch)', aliases: ['Tienam', 'Primaxin'], metric: 'crcl',
    regimens: [
      reg('d500q6', '500 mg mỗi 6 giờ: vi khuẩn nhạy cảm', imipenem('500 mg mỗi 6 giờ', '400 mg mỗi 6 giờ', '300 mg mỗi 6 giờ', '200 mg mỗi 6 giờ')),
      reg('d1000q8', '1 g mỗi 8 giờ: vi khuẩn nhạy cảm', imipenem('1 g mỗi 8 giờ', '500 mg mỗi 6 giờ', '500 mg mỗi 8 giờ', '500 mg mỗi 12 giờ')),
      reg('d1000q6', '1 g mỗi 6 giờ: vi khuẩn nhạy cảm trung gian', imipenem('1 g mỗi 6 giờ', '750 mg mỗi 8 giờ', '500 mg mỗi 6 giờ', '500 mg mỗi 12 giờ')),
    ],
    note: 'Liều tính theo imipenem, tối đa 4 g/ngày. ClCr 15 đến dưới 30 mL/phút: nguy cơ co giật tăng.',
    source: label('WG Critical Care', '46f54df9-5afe-430c-aa19-0d84c2044b0b', 'mục 2.1 và 2.3, bảng 3', '16/01/2025'),
    quote: '500 mg every 6 hours 400 mg every 6 hours 300 mg every 6 hours 200 mg every 6 hours OR 1000 mg every 8 hours 500 mg every 6 hours 500 mg every 8 hours 500 mg every 12 hours',
  },
  {
    id: 'imirel', name: 'Imipenem/cilastatin/relebactam (tĩnh mạch)', aliases: ['Recarbrio'], metric: 'crcl',
    regimens: [reg('std', 'NKTN phức tạp, ổ bụng phức tạp, viêm phổi bệnh viện', [
      at(90, 'usual', '1,25 g mỗi 6 giờ'), at(60, 'reduce', '1 g mỗi 6 giờ'), at(30, 'reduce', '0,75 g mỗi 6 giờ'), at(15, 'reduce', '0,5 g mỗi 6 giờ'),
      at(0, 'avoid', 'Không khuyến cáo, trừ khi bắt đầu lọc máu trong vòng 48 giờ')])],
    note: 'Liều tính bằng tổng ba thành phần: 1,25 g gồm imipenem 500 mg, cilastatin 500 mg, relebactam 250 mg.',
    source: label('Merck (Recarbrio)', 'be32f468-738b-40df-a425-591e12f65159', 'mục 2.1 và 2.3, bảng 2', '09/12/2025'),
    quote: '15 to 29 not receiving hemodialysis RECARBRIO 0.5 grams Provides 200 mg imipenem, 200 mg cilastatin, and 100 mg relebactam Every 6 hours 30 minutes',
  },
  {
    id: 'merovab', name: 'Meropenem/vaborbactam (tĩnh mạch)', aliases: ['Vabomere', 'Vaborem'], metric: 'egfr',
    regimens: [reg('cuti', 'NKTN phức tạp, viêm thận bể thận', [
      at(50, 'usual', '4 g mỗi 8 giờ'), at(30, 'reduce', '2 g mỗi 8 giờ'), at(15, 'reduce', '2 g mỗi 12 giờ'), at(0, 'reduce', '1 g mỗi 12 giờ')])],
    note: 'Liều tính bằng tổng meropenem và vaborbactam, truyền trong 3 giờ. Nhãn tính eGFR bằng công thức MDRD; ứng dụng dùng CKD-EPI 2021.',
    source: label('Melinta (Vabomere)', 'e237fd0f-3050-42a3-b43e-b6fb4824e93d', 'mục 2.1 và 2.2, bảng 1', '27/02/2026'),
    quote: '30 to 49 VABOMERE 2 grams (meropenem 1 gram and vaborbactam 1 gram) Every 8 hours 15 to 29 VABOMERE 2 grams (meropenem 1 gram and vaborbactam 1 gram) Every 12 hours Less than 15 VABOMERE 1 gram (meropenem 0.5 grams and vaborbactam 0.5 grams) Every 12 hours',
  },
  {
    id: 'sulopenem', name: 'Sulopenem etzadroxil/probenecid (uống)', aliases: ['Orlynvah'], metric: 'crcl',
    regimens: [reg('uti', 'NKTN không phức tạp ở nữ', [
      at(15, 'usual', '1 viên (500/500 mg) x 2 lần/ngày trong 5 ngày'), at(0, 'avoid', 'Không khuyến cáo dùng')])],
    source: label('Iterum (Orlynvah)', '24c451c0-4cfb-37f3-e063-6394a90a895e', 'mục 2.1 và 2.2', '06/12/2025'),
    quote: 'Administration of ORLYNVAH is not recommended in patients with creatinine clearance (CrCL) less than 15 mL/min or patients on hemodialysis.',
  },
  {
    id: 'aztreonam', name: 'Aztreonam (tĩnh mạch, tiêm bắp)', aliases: ['Azactam'], metric: 'crcl',
    regimens: [
      reg('uti', 'NKTN', aztreonam('500 mg đến 1 g mỗi 8 đến 12 giờ', '250 đến 500 mg mỗi 8 đến 12 giờ', '125 đến 250 mg mỗi 8 đến 12 giờ')),
      reg('mod', 'Nhiễm khuẩn toàn thân mức vừa đến nặng', aztreonam('1 đến 2 g mỗi 8 đến 12 giờ', '500 mg đến 1 g mỗi 8 đến 12 giờ', '250 đến 500 mg mỗi 8 đến 12 giờ')),
      reg('severe', 'Đe dọa tính mạng, P. aeruginosa', aztreonam('2 g mỗi 6 đến 8 giờ', '1 g mỗi 6 đến 8 giờ', '500 mg mỗi 6 đến 8 giờ')),
    ],
    note: `Số liều duy trì do ứng dụng tính từ quy tắc trên nhãn: một nửa liều khi ClCr 10 đến 30, một phần tư liều khi ClCr dưới 10. ${PER173}`,
    source: label('Hospira', 'd4500795-3b07-4a7d-b432-73cafbb3dbc6', DA, '20/11/2026'),
    quote: 'the dosage of aztreonam for injection should be halved in patients with estimated creatinine clearances between 10 and 30 mL/min/1.73 m 2 after an initial loading dose of 1 g or 2 g.',
  },
  {
    id: 'aztavi', name: 'Aztreonam/avibactam (tĩnh mạch)', aliases: ['Emblaveo'], metric: 'crcl',
    regimens: [reg('ciai', 'Ổ bụng phức tạp', [
      over(50, 'usual', 'Liều nạp 2,67 g, sau đó 2 g mỗi 6 giờ'), over(30, 'reduce', 'Liều nạp 2,67 g, sau đó 1 g mỗi 6 giờ'),
      over(15, 'reduce', 'Liều nạp 1,8 g, sau đó 0,9 g mỗi 8 giờ'), at(0, 'reduce', 'Liều nạp 1,33 g, sau đó 0,9 g mỗi 12 giờ')])],
    note: 'Liều tính bằng tổng aztreonam và avibactam (tỉ lệ 3:1), truyền trong 3 giờ. Liều duy trì bắt đầu sau liều nạp một khoảng cách liều. Phối hợp metronidazole.',
    source: label('AbbVie (Emblaveo)', 'be1a6c99-d4b3-46d7-9e99-6e5f9fab556a', 'mục 2.1 và 2.2, bảng 1 và 2', '24/06/2026'),
    quote: 'Greater than 30 to less than or equal to 50 mL/min Loading EMBLAVEO 2.67 g (aztreonam 2 grams and avibactam 0.67 grams) Every 6 hours Maintenance EMBLAVEO 1 g (aztreonam 0.75 grams and avibactam 0.25 grams) Greater than 15 to less than or equal to 30 mL/min Loading EMBLAVEO 1.8 g (aztreonam 1.35 grams and avibactam 0.45 grams) Every 8 hours Maintenance EMBLAVEO 0.9 g (aztreonam 0.675 grams and avibactam 0.225 grams)',
  },
];

function cefadroxil(usual) {
  return [over(50, 'usual', usual), over(25, 'reduce', 'Liều đầu 1 g, sau đó 500 mg mỗi 12 giờ'),
    over(10, 'reduce', 'Liều đầu 1 g, sau đó 500 mg mỗi 24 giờ'), at(0, 'reduce', 'Liều đầu 1 g, sau đó 500 mg mỗi 36 giờ')];
}
function imipenem(a, b, c, d) {
  return [at(90, 'usual', a), at(60, 'reduce', b), at(30, 'reduce', c), at(15, 'reduce', d),
    at(0, 'avoid', 'Không dùng, trừ khi bắt đầu lọc máu trong vòng 48 giờ')];
}
