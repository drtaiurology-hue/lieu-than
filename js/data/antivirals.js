import { at, over, reg, label, DA, NO_DATA, PER173, shared } from './helpers.js';

const acycloIv = (id, name, mg) => {
  const dose = (h, k = 1) => [`${String(mg * k).replace('.', ',')} mg/kg mỗi ${h} giờ`, { mgPerKg: mg * k }];
  return reg(id, name, [over(50, 'usual', ...dose(8)), over(25, 'reduce', ...dose(12)), over(10, 'reduce', ...dose(24)), at(0, 'reduce', ...dose(24, 0.5))]);
};

export const ANTIVIRALS = [
  {
    id: 'acyclovir', name: 'Acyclovir (uống)', aliases: ['Aciclovir', 'Zovirax'], metric: 'crcl',
    regimens: [
      reg('zoster', 'Zona', [over(25, 'usual', '800 mg mỗi 4 giờ, 5 lần/ngày'), over(10, 'reduce', '800 mg mỗi 8 giờ'), at(0, 'reduce', '800 mg mỗi 12 giờ')]),
      reg('gh1', 'Herpes sinh dục, lần đầu', [over(10, 'usual', '200 mg mỗi 4 giờ, 5 lần/ngày'), at(0, 'reduce', '200 mg mỗi 12 giờ')]),
      reg('sup', 'Ức chế herpes sinh dục tái phát', [over(10, 'usual', '400 mg mỗi 12 giờ'), at(0, 'reduce', '200 mg mỗi 12 giờ')]),
    ],
    note: `${shared('10')} ${PER173}`,
    source: label('Chartwell RX', '8cd22728-34b4-4e55-8339-580138fe46d8', `${DA}, bảng 3`, '10/11/2026'),
    quote: '200 mg every 4 hours >10 0-10 200 200 every 4 hours, 5x daily every 12 hours 400 mg every 12 hours >10 0-10 400 200 every 12 hours every 12 hours 800 mg every 4 hours >25 10-25 0-10 800 800 800 every 4 hours, 5x daily every 8 hours every 12 hours',
  },
  {
    id: 'acycloviriv', name: 'Acyclovir (tĩnh mạch)', aliases: ['Aciclovir tĩnh mạch', 'Zovirax IV'], metric: 'crcl', doseWeight: 'idealIfObese',
    regimens: [
      acycloIv('hsv', 'Herpes da niêm mạc, herpes sinh dục nặng', 5),
      acycloIv('enc', 'Viêm não herpes, zona ở người suy giảm miễn dịch', 10),
    ],
    note: `Truyền trong ít nhất 1 giờ, bù đủ dịch để tránh lắng đọng tinh thể ở thận. Người béo phì: nhãn tính theo cân nặng lý tưởng, ứng dụng áp dụng khi BMI từ 30. ${shared('25 và 10')} ${PER173}`,
    source: label('ProPharma', '23a7cf9e-f21b-06c2-e063-6394a90aa623', `${DA}, bảng 5`, '18/07/2025'),
    quote: '>50 100% 8 25 to 50 100% 12 10 to 25 100% 24 0 to 10 50% 24',
  },
  {
    id: 'valacyclovir', name: 'Valacyclovir (uống)', aliases: ['Valtrex', 'Valaciclovir'], metric: 'crcl',
    regimens: [
      { id: 'zoster', name: 'Zona', usual: '1 g mỗi 8 giờ', tiers: [
        at(50, 'usual', '1 g mỗi 8 giờ'), at(30, 'reduce', '1 g mỗi 12 giờ'), at(10, 'reduce', '1 g mỗi 24 giờ'), at(0, 'reduce', '500 mg mỗi 24 giờ')] },
      { id: 'gh1', name: 'Herpes sinh dục, lần đầu', usual: '1 g mỗi 12 giờ', tiers: [
        at(30, 'usual', '1 g mỗi 12 giờ'), at(10, 'reduce', '1 g mỗi 24 giờ'), at(0, 'reduce', '500 mg mỗi 24 giờ')] },
      { id: 'gh2', name: 'Herpes sinh dục, tái phát', usual: '500 mg mỗi 12 giờ', tiers: [at(30, 'usual', '500 mg mỗi 12 giờ'), at(0, 'reduce', '500 mg mỗi 24 giờ')] },
      { id: 'sup', name: 'Ức chế herpes sinh dục, miễn dịch bình thường', usual: '1 g mỗi 24 giờ', tiers: [at(30, 'usual', '1 g mỗi 24 giờ'), at(0, 'reduce', '500 mg mỗi 24 giờ')] },
      { id: 'sup9', name: 'Ức chế herpes sinh dục, tối đa 9 đợt/năm', usual: '500 mg mỗi 24 giờ', tiers: [at(30, 'usual', '500 mg mỗi 24 giờ'), at(0, 'reduce', '500 mg mỗi 48 giờ')] },
      { id: 'hiv', name: 'Ức chế herpes sinh dục, nhiễm HIV', usual: '500 mg mỗi 12 giờ', tiers: [at(30, 'usual', '500 mg mỗi 12 giờ'), at(0, 'reduce', '500 mg mỗi 24 giờ')] },
      { id: 'labial', name: 'Herpes môi, điều trị 1 ngày', usual: '2 liều 2 g cách nhau 12 giờ', tiers: [
        at(50, 'usual', '2 liều 2 g cách nhau 12 giờ'), at(30, 'reduce', '2 liều 1 g cách nhau 12 giờ'), at(10, 'reduce', '2 liều 500 mg cách nhau 12 giờ'), at(0, 'reduce', '500 mg một liều duy nhất')] },
    ],
    source: label('Chartwell RX', 'e59f15d0-c32a-4848-bdd5-fc2542e561c0', 'mục 2.1 và 2.4', '03/12/2026'),
    quote: 'Genital herpes: Initial episode 1 gram every 12 hours no reduction 1 gram every 24 hours 500 mg every 24 hours Genital herpes: Recurrent episode 500 mg every 12 hours no reduction 500 mg every 24 hours 500 mg every 24 hours',
  },
  {
    id: 'famciclovir', name: 'Famciclovir (uống)', aliases: ['Famvir'], metric: 'crcl',
    regimens: [
      reg('zoster', 'Zona', [at(60, 'usual', '500 mg mỗi 8 giờ'), at(40, 'reduce', '500 mg mỗi 12 giờ'), at(20, 'reduce', '500 mg mỗi 24 giờ'), at(0, 'reduce', '250 mg mỗi 24 giờ')]),
      reg('gh', 'Herpes sinh dục tái phát, điều trị 1 ngày', [at(60, 'usual', '1000 mg mỗi 12 giờ trong 1 ngày'), at(40, 'reduce', '500 mg mỗi 12 giờ trong 1 ngày'),
        at(20, 'reduce', '500 mg một liều duy nhất'), at(0, 'reduce', '250 mg một liều duy nhất')]),
      reg('labial', 'Herpes môi tái phát, một liều', [at(60, 'usual', '1500 mg một liều duy nhất'), at(40, 'reduce', '750 mg một liều duy nhất'),
        at(20, 'reduce', '500 mg một liều duy nhất'), at(0, 'reduce', '250 mg một liều duy nhất')]),
      reg('sup', 'Ức chế herpes sinh dục tái phát', [at(40, 'usual', '250 mg mỗi 12 giờ'), at(20, 'reduce', '125 mg mỗi 12 giờ'), at(0, 'reduce', '125 mg mỗi 24 giờ')]),
      reg('hiv', 'Herpes tái phát ở người nhiễm HIV', [at(40, 'usual', '500 mg mỗi 12 giờ'), at(20, 'reduce', '500 mg mỗi 24 giờ'), at(0, 'reduce', '250 mg mỗi 24 giờ')]),
    ],
    source: label('Macleods', 'eeeee9c4-8566-4100-8ca4-3df936a3365d', 'mục 2.3, bảng 1', '17/09/2025'),
    quote: 'Herpes Zoster 500 mg every 8 hours ≥60 500 every 8 hours 40 to 59 500 every 12 hours 20 to 39 500 every 24 hours <20 250 every 24 hours',
  },
  {
    id: 'ganciclovir', name: 'Ganciclovir (tĩnh mạch)', aliases: ['Cymevene', 'Cytovene'], metric: 'crcl',
    regimens: [
      reg('ind', 'CMV, tấn công', [
        at(70, 'usual', '5 mg/kg mỗi 12 giờ', { mgPerKg: 5 }), at(50, 'reduce', '2,5 mg/kg mỗi 12 giờ', { mgPerKg: 2.5 }), at(25, 'reduce', '2,5 mg/kg mỗi 24 giờ', { mgPerKg: 2.5 }),
        at(10, 'reduce', '1,25 mg/kg mỗi 24 giờ', { mgPerKg: 1.25 }), at(0, 'nodata', 'Nhãn chỉ nêu liều cho người lọc máu: 1,25 mg/kg x 3 lần/tuần, sau lọc máu')]),
      reg('main', 'CMV, duy trì', [
        at(70, 'usual', '5 mg/kg mỗi 24 giờ', { mgPerKg: 5 }), at(50, 'reduce', '2,5 mg/kg mỗi 24 giờ', { mgPerKg: 2.5 }), at(25, 'reduce', '1,25 mg/kg mỗi 24 giờ', { mgPerKg: 1.25 }),
        at(10, 'reduce', '0,625 mg/kg mỗi 24 giờ', { mgPerKg: 0.625 }), at(0, 'nodata', 'Nhãn chỉ nêu liều cho người lọc máu: 0,625 mg/kg x 3 lần/tuần, sau lọc máu')]),
    ],
    note: 'Theo dõi công thức máu. Truyền trong 1 giờ.',
    source: label('Par', '87afd103-6e64-444f-971d-0e732e9ae995', 'mục 2.3 đến 2.5, bảng 1', '25/09/2026'),
    quote: 'Greater than or equal to 70 5 12 5 24 50 to 69 2.5 12 2.5 24 25 to 49 2.5 24 1.25 24 10 to 24 1.25 24 0.625 24 Less than 10 1.25 3 times per week, following hemodialysis 0.625 3 times per week, following hemodialysis',
  },
  {
    id: 'valganciclovir', name: 'Valganciclovir (uống)', aliases: ['Valcyte'], metric: 'crcl',
    regimens: [
      reg('ind', 'CMV, tấn công', [at(60, 'usual', '900 mg x 2 lần/ngày'), at(40, 'reduce', '450 mg x 2 lần/ngày'), at(25, 'reduce', '450 mg x 1 lần/ngày'),
        at(10, 'reduce', '450 mg mỗi 2 ngày'), at(0, 'avoid', 'Không khuyến cáo dùng')]),
      reg('main', 'CMV, duy trì hoặc dự phòng sau ghép tạng', [at(60, 'usual', '900 mg x 1 lần/ngày'), at(40, 'reduce', '450 mg x 1 lần/ngày'), at(25, 'reduce', '450 mg mỗi 2 ngày'),
        at(10, 'reduce', '450 mg x 2 lần/tuần'), at(0, 'avoid', 'Không khuyến cáo dùng')]),
    ],
    note: 'Uống cùng thức ăn. Theo dõi công thức máu.',
    source: label('H2-Pharma (Valcyte)', '4c517a39-2ded-4c5a-8d56-276853414b31', 'mục 2.2 và 2.5, bảng 2', '30/11/2026'),
    quote: '≥ 60 900 mg twice daily 900 mg once daily 40 – 59 450 mg twice daily 450 mg once daily 25 – 39 450 mg once daily 450 mg every 2 days 10 – 24 450 mg every 2 days 450 mg twice weekly < 10 (on hemodialysis) not recommended not recommended',
  },
  {
    id: 'oseltamivir', name: 'Oseltamivir (uống)', aliases: ['Tamiflu'], metric: 'crcl',
    regimens: [
      reg('treat', 'Điều trị cúm', [over(60, 'usual', '75 mg x 2 lần/ngày trong 5 ngày'), over(30, 'reduce', '30 mg x 2 lần/ngày trong 5 ngày'),
        over(10, 'reduce', '30 mg x 1 lần/ngày trong 5 ngày'), at(0, 'avoid', 'Không khuyến cáo nếu không lọc máu')]),
      reg('proph', 'Dự phòng cúm', [over(60, 'usual', '75 mg x 1 lần/ngày'), over(30, 'reduce', '30 mg x 1 lần/ngày'), over(10, 'reduce', '30 mg cách ngày'),
        at(0, 'avoid', 'Không khuyến cáo nếu không lọc máu')]),
    ],
    source: label('Zhejiang Poly', '339778ee-0b6f-6d81-e063-6394a90a2d32', 'mục 2.4, bảng 2, và mục 8.6', '11/11/2026'),
    quote: 'Moderate (>30-60 mL/minute) 30 mg twice daily for 5 days 30 mg once daily Severe (>10-30 mL/minute) 30 mg once daily for 5 days 30 mg every other day',
  },
  {
    id: 'peramivir', name: 'Peramivir (tĩnh mạch)', aliases: ['Rapivab'], metric: 'crcl',
    regimens: [reg('flu', 'Cúm cấp không biến chứng', [at(50, 'usual', '600 mg một liều duy nhất'), at(30, 'reduce', '200 mg một liều duy nhất'),
      at(10, 'reduce', '100 mg một liều duy nhất'), at(0, 'nodata', NO_DATA)])],
    source: label('BioCryst (Rapivab)', 'fe04f6cd-e71c-4bd4-abac-97720bba2a0d', 'mục 2.1 và 2.2, bảng 1', '19/11/2026'),
    quote: '≥50 30 to 49 10 to 29 a Calculated using the Cockcroft and Gault equation. Recommended Dose (mg) 600 mg 200 mg 100 mg',
  },
  {
    id: 'paxlovid', name: 'Nirmatrelvir/ritonavir (uống)', aliases: ['Paxlovid'], metric: 'egfrBsa',
    regimens: [reg('covid', 'COVID-19 nhẹ đến vừa, 5 ngày', [
      at(60, 'usual', '300 mg nirmatrelvir và 100 mg ritonavir x 2 lần/ngày'), at(30, 'reduce', '150 mg nirmatrelvir và 100 mg ritonavir x 2 lần/ngày'),
      at(0, 'reduce', 'Ngày 1: 300 mg nirmatrelvir và 100 mg ritonavir, 1 lần. Ngày 2 đến 5: 150 mg và 100 mg x 1 lần/ngày')])],
    note: 'Nhiều tương tác thuốc qua CYP3A. Nhãn ghi ngưỡng eGFR theo mL/phút, nên dùng eGFR theo BSA thực.',
    source: label('Pfizer (Paxlovid)', '8a99d6d6-fd9e-45bb-b1bf-48c7f761232a', 'mục 2.2 và 2.3, bảng 1', '19/02/2026'),
    quote: 'Moderate renal impairment (eGFR ≥30 to <60 mL/min) Days 1-5 150 mg nirmatrelvir (one 150 mg tablet) with 100 mg ritonavir (one 100 mg tablet) twice daily',
  },
  {
    id: 'amantadine', name: 'Amantadine (uống)', aliases: ['Symmetrel', 'Amantadin'], metric: 'crcl',
    regimens: [reg('std', 'Cúm A, hội chứng Parkinson', [
      over(50, 'usual', '200 mg/ngày, uống 1 lần hoặc chia 2 lần'), at(30, 'reduce', '200 mg ngày đầu, sau đó 100 mg mỗi ngày'),
      at(15, 'reduce', '200 mg ngày đầu, sau đó 100 mg cách ngày'), at(0, 'reduce', '200 mg mỗi 7 ngày')])],
    note: `Từ 65 tuổi, nhãn khuyên 100 mg/ngày cho cúm A ngay cả khi chức năng thận bình thường. ${PER173}`,
    source: label('Aurobindo', '132a1ed2-39ab-418e-abb1-91497a3f3689', DA, '08/12/2026'),
    quote: '30 to 50 200 mg 1 st day and 100 mg each day thereafter 15 to 29 200 mg 1 st day followed by 100 mg on alternate days <15 200 mg every 7 days',
  },
  {
    id: 'entecavir', name: 'Entecavir (uống)', aliases: ['Baraclude'], metric: 'crcl',
    regimens: [
      reg('naive', 'Viêm gan B mạn, chưa điều trị nucleosid', [at(50, 'usual', '0,5 mg mỗi 24 giờ'), at(30, 'reduce', '0,25 mg mỗi 24 giờ hoặc 0,5 mg mỗi 48 giờ'),
        at(10, 'reduce', '0,15 mg mỗi 24 giờ hoặc 0,5 mg mỗi 72 giờ'), at(0, 'reduce', '0,05 mg mỗi 24 giờ hoặc 0,5 mg mỗi 7 ngày')]),
      reg('lam', 'Kháng lamivudine hoặc xơ gan mất bù', [at(50, 'usual', '1 mg mỗi 24 giờ'), at(30, 'reduce', '0,5 mg mỗi 24 giờ hoặc 1 mg mỗi 48 giờ'),
        at(10, 'reduce', '0,3 mg mỗi 24 giờ hoặc 1 mg mỗi 72 giờ'), at(0, 'reduce', '0,1 mg mỗi 24 giờ hoặc 1 mg mỗi 7 ngày')]),
    ],
    note: 'Nhãn ưu tiên cách dùng mỗi ngày; liều dưới 0,5 mg cần dung dịch uống. Uống lúc đói.',
    source: label('Yaopharma', '73dea2a4-a596-477f-b66d-5a80dd019837', 'mục 2.2 và 2.4, bảng 2', '13/12/2026'),
    quote: '30 to less than 50 0.25 mg once daily a OR 0.5 mg every 48 hours 0.5 mg once daily OR 1 mg every 48 hours 10 to less than 30 0.15 mg once daily a OR 0.5 mg every 72 hours 0.3 mg once daily a OR 1 mg every 72 hours',
  },
  {
    id: 'tenofovir', name: 'Tenofovir disoproxil fumarate (uống)', aliases: ['Viread', 'TDF'], metric: 'crclIdeal',
    regimens: [reg('std', 'Viêm gan B mạn, HIV', [
      at(50, 'usual', '300 mg mỗi 24 giờ'), at(30, 'reduce', '300 mg mỗi 48 giờ'), at(10, 'reduce', '300 mg mỗi 72 đến 96 giờ'), at(0, 'nodata', NO_DATA)])],
    note: 'Nhãn tính ClCr theo cân nặng lý tưởng. Theo dõi creatinin, phospho máu, glucose và protein niệu. Không áp dụng cho tenofovir alafenamide.',
    source: label('Gilead (Viread)', '33fd6418-fbdc-42ca-a50d-ce2a476a5418', 'mục 2.2 và phần chỉnh liều khi suy thận', '08/12/2026'),
    quote: '50 or greater 30–49 10–29 Recommended 300 mg Dosing Interval Every 24 hours Every 48 hours Every 72 to 96 hours',
  },
  {
    id: 'tdfftc', name: 'Emtricitabine/tenofovir disoproxil (uống)', aliases: ['Truvada', 'TDF/FTC'], metric: 'crclIdeal',
    regimens: [
      reg('hiv', 'Điều trị HIV-1', [at(50, 'usual', '1 viên (200/300 mg) mỗi 24 giờ'), at(30, 'reduce', '1 viên (200/300 mg) mỗi 48 giờ'), at(0, 'avoid', 'Không khuyến cáo dùng')]),
      reg('prep', 'Dự phòng trước phơi nhiễm HIV (PrEP)', [at(60, 'usual', '1 viên (200/300 mg) mỗi 24 giờ'), at(0, 'avoid', 'Không khuyến cáo khi ClCr dưới 60 mL/phút')]),
    ],
    note: 'Nhãn tính ClCr theo cân nặng lý tưởng.',
    source: label('Aurobindo', '974d2ec8-1b51-4e69-991d-0d5dea8360f4', 'mục 2.6, bảng 2', '09/12/2026'),
    quote: '> 50 30 to 49 <30 (Including Patients Requiring Hemodialysis) Recommended Dosing Interval Every 24 hours Every 48 hours Emtricitabine and tenofovir disoproxil fumarate tablets are not recommended.',
  },
  {
    id: 'emtricitabine', name: 'Emtricitabine (uống)', aliases: ['Emtriva', 'FTC'], metric: 'crcl',
    regimens: [reg('hiv', 'HIV-1, viên nang 200 mg', [at(50, 'usual', '200 mg mỗi 24 giờ'), at(30, 'reduce', '200 mg mỗi 48 giờ'), at(15, 'reduce', '200 mg mỗi 72 giờ'), at(0, 'reduce', '200 mg mỗi 96 giờ')])],
    source: label('Gilead (Emtriva)', 'd6599395-3944-44f9-97f2-e0424c6b6a1f', 'mục 2.3 và 2.6, bảng 1', '01/12/2026'),
    quote: 'Capsule (200 mg) 200 mg every 24 hours 200 mg every 48 hours 200 mg every 72 hours 200 mg every 96 hours',
  },
  {
    id: 'lamivudine', name: 'Lamivudine (uống)', aliases: ['Epivir', '3TC', 'Lamivudin'], metric: 'crcl',
    regimens: [reg('hiv', 'HIV-1', [
      at(50, 'usual', '150 mg x 2 lần/ngày hoặc 300 mg x 1 lần/ngày'), at(30, 'reduce', '150 mg x 1 lần/ngày'), at(15, 'reduce', '150 mg liều đầu, sau đó 100 mg x 1 lần/ngày'),
      at(5, 'reduce', '150 mg liều đầu, sau đó 50 mg x 1 lần/ngày'), at(0, 'reduce', '50 mg liều đầu, sau đó 25 mg x 1 lần/ngày')])],
    note: 'Đây là liều điều trị HIV. Liều điều trị viêm gan B mạn thấp hơn và có nhãn riêng.',
    source: label('Aurobindo', 'ba7ee31e-e8d4-4e17-b27a-d2ce69e3bb00', 'mục 2.1 và 2.3, bảng 2', '23/09/2026'),
    quote: '≥50 150 mg twice daily or 300 mg once daily 30 to 49 150 mg once daily 15 to 29 150 mg first dose, then 100 mg once daily 5 to 14 150 mg first dose, then 50 mg once daily <5 50 mg first dose, then 25 mg once daily',
  },
  {
    id: 'adefovir', name: 'Adefovir dipivoxil (uống)', aliases: ['Hepsera'], metric: 'crclIdeal',
    regimens: [reg('hbv', 'Viêm gan B mạn', [at(50, 'usual', '10 mg mỗi 24 giờ'), at(30, 'reduce', '10 mg mỗi 48 giờ'), at(10, 'reduce', '10 mg mỗi 72 giờ'), at(0, 'nodata', NO_DATA)])],
    note: 'Nhãn tính ClCr theo cân nặng nạc hoặc cân nặng lý tưởng.',
    source: label('Sigmapharm', 'e047f3b2-feae-4c5e-9d07-1fefb4c0ec25', 'mục 2.1 và 2.2, bảng 1', '24/03/2023'),
    quote: 'Greater than or equal to 50 30 - 49 10 - 29 Recommended dose and dosing interval 10 mg every 24 hours 10 mg every 48 hours 10 mg every 72 hours',
  },
  {
    id: 'fluconazole', name: 'Fluconazole (uống)', aliases: ['Diflucan', 'Fluconazol'], metric: 'crcl',
    regimens: [
      { id: 'vag', name: 'Candida âm đạo, liều duy nhất', usual: '150 mg một liều duy nhất', tiers: [at(0, 'usual', '150 mg một liều duy nhất')] },
      { id: 'oro', name: 'Candida hầu họng, thực quản', usual: '200 mg ngày đầu, sau đó 100 mg mỗi 24 giờ', tiers: [
        over(50, 'usual', '200 mg ngày đầu, sau đó 100 mg mỗi 24 giờ'), at(0, 'reduce', '200 mg ngày đầu, sau đó 50 mg mỗi 24 giờ')] },
      { id: 'uti', name: 'Candida đường tiết niệu, phúc mạc', usual: '50 đến 200 mg mỗi 24 giờ', tiers: [
        over(50, 'usual', '50 đến 200 mg mỗi 24 giờ'), at(0, 'reduce', 'Liều nạp 50 đến 400 mg, sau đó 25 đến 100 mg mỗi 24 giờ')] },
      { id: 'crypto', name: 'Viêm màng não do Cryptococcus', usual: '400 mg ngày đầu, sau đó 200 mg mỗi 24 giờ', tiers: [
        over(50, 'usual', '400 mg ngày đầu, sau đó 200 mg mỗi 24 giờ'), at(0, 'reduce', '400 mg ngày đầu, sau đó 100 mg mỗi 24 giờ')] },
    ],
    note: 'Dùng nhiều ngày: ClCr từ 50 mL/phút trở xuống giữ nguyên liều nạp, liều duy trì bằng 50% liều thường.',
    source: label('Zydus', '0adb2f88-8a6f-4f33-9e2d-73f537e05313', 'mục Dosage and Administration', '21/09/2026'),
    quote: '>50 100 ≤50 (no dialysis) 50 Hemodialysis 100% after each hemodialysis',
  },
];
