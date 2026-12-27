import { at, over, reg, label, DA, NO_DATA, PER173, shared } from './helpers.js';

const gabapentin = (tid, bid, qd, low) => ({
  id: `g${tid}`, name: `Liều đích ${tid} mg x 3 lần/ngày`, usual: `${tid} mg x 3 lần/ngày`,
  tiers: [
    at(60, 'usual', `${tid} mg x 3 lần/ngày`),
    over(30, 'reduce', `${bid} mg x 2 lần/ngày`),
    over(15, 'reduce', `${qd} mg x 1 lần/ngày`),
    at(0, 'reduce', `${low} mg x 1 lần/ngày khi ClCr bằng 15; dưới 15 giảm tiếp theo tỉ lệ ClCr`),
  ],
});

const pregabalin = (total, a, b, c) => reg(`p${total}`, `Tổng ${total} mg/ngày`, [
  at(60, 'usual', `${total} mg/ngày, chia 2 đến 3 lần`),
  over(30, 'reduce', `${a} mg/ngày, chia 2 đến 3 lần`),
  at(15, 'reduce', `${b} mg/ngày, chia 1 đến 2 lần`),
  at(0, 'reduce', `${c} mg/ngày, uống 1 lần`),
]);
const fondaTreat = (id, who, mg, weightOk) => ({ ...reg(id, `Điều trị DVT, thuyên tắc phổi: ${who}`, [
  at(30, 'usual', `${mg} mg mỗi 24 giờ`), at(0, 'avoid', 'Chống chỉ định')]), weightOk });

export const ANTITHROMBOTICS = [
  {
    id: 'enoxaparin', name: 'Enoxaparin (tiêm dưới da)', aliases: ['Lovenox', 'Gemapaxane'], metric: 'crcl',
    regimens: [
      { id: 'pro', name: 'Dự phòng: phẫu thuật bụng, bệnh nội khoa cấp', usual: '40 mg mỗi 24 giờ', tiers: [at(30, 'usual', '40 mg mỗi 24 giờ'), at(0, 'reduce', '30 mg mỗi 24 giờ')] },
      { id: 'ortho', name: 'Dự phòng: thay khớp háng hoặc gối', usual: '30 mg mỗi 12 giờ', tiers: [at(30, 'usual', '30 mg mỗi 12 giờ'), at(0, 'reduce', '30 mg mỗi 24 giờ')] },
      { id: 'dvt', name: 'Điều trị huyết khối tĩnh mạch sâu', usual: '1 mg/kg mỗi 12 giờ', tiers: [at(30, 'usual', '1 mg/kg mỗi 12 giờ', { mgPerKg: 1 }), at(0, 'reduce', '1 mg/kg mỗi 24 giờ', { mgPerKg: 1 })] },
      { id: 'acs', name: 'Đau thắt ngực không ổn định, NMCT không sóng Q', usual: '1 mg/kg mỗi 12 giờ', tiers: [at(30, 'usual', '1 mg/kg mỗi 12 giờ', { mgPerKg: 1 }), at(0, 'reduce', '1 mg/kg mỗi 24 giờ', { mgPerKg: 1 })], note: 'Phối hợp aspirin.' },
    ],
    note: 'ClCr 30 đến 80 mL/phút: không chỉnh liều nhưng cần theo dõi sát dấu hiệu chảy máu. Liều mg/kg tính theo cân nặng thực.',
    source: label('Sun Pharma', 'b08eb00c-b2a7-4d06-ad82-7b6c90de98aa', 'mục 2.2 và 2.3', '24/11/2026'),
    quote: 'Prophylaxis in abdominal surgery 30 mg administered subcutaneously once daily Prophylaxis in hip or knee replacement surgery 30 mg administered subcutaneously once daily Prophylaxis in medical patients during acute illness 30 mg administered subcutaneously once daily Inpatient treatment of acute deep vein thrombosis with or without pulmonary embolism, when administered in conjunction with warfarin sodium 1 mg/kg administered subcutaneously once daily',
  },
  {
    id: 'fondaparinux', name: 'Fondaparinux (tiêm dưới da)', aliases: ['Arixtra'], metric: 'crcl',
    regimens: [
      { ...reg('pro', 'Dự phòng huyết khối sau phẫu thuật khớp háng, khớp gối, ổ bụng', [at(30, 'usual', '2,5 mg mỗi 24 giờ'), at(0, 'avoid', 'Chống chỉ định')],
        'Dưới 50 kg: nhãn chống chỉ định dùng để dự phòng.'), weightOk: w => w >= 50 },
      fondaTreat('t5', 'dưới 50 kg', '5', w => w < 50), fondaTreat('t75', '50 đến 100 kg', '7,5', w => w >= 50 && w <= 100), fondaTreat('t10', 'trên 100 kg', '10', w => w > 100),
    ],
    note: 'ClCr 30 đến 50 mL/phút: tác dụng chống đông có thể kéo dài, cần theo dõi chảy máu.',
    source: label('Zydus', 'dffbf7c9-495e-4a33-ac76-57b52f014fc2', 'mục 2.2 đến 2.4, mục 4', '28/10/2025'),
    quote: 'renal impairment (creatinine clearance [CrCl] <30 mL/min).',
  },
  {
    id: 'dabigatran', name: 'Dabigatran etexilate (uống)', aliases: ['Pradaxa'], metric: 'crclActual',
    regimens: [
      reg('af', 'Rung nhĩ không do bệnh van tim', [over(30, 'usual', '150 mg x 2 lần/ngày'), at(15, 'reduce', '75 mg x 2 lần/ngày'), at(0, 'nodata', 'Nhãn không đưa ra khuyến cáo liều')],
        'Dùng cùng dronedarone hoặc ketoconazole toàn thân: 75 mg x 2 lần/ngày khi ClCr 30 đến 50. Dưới 30 mL/phút tránh phối hợp với thuốc ức chế P-gp.'),
      reg('vte', 'Điều trị và phòng tái phát DVT, thuyên tắc phổi', [over(30, 'usual', '150 mg x 2 lần/ngày'), at(0, 'nodata', 'Nhãn không đưa ra khuyến cáo liều')],
        'Điều trị: bắt đầu sau 5 đến 10 ngày chống đông đường tiêm. ClCr dưới 50 mL/phút: tránh phối hợp với thuốc ức chế P-gp.'),
      reg('hip', 'Dự phòng sau thay khớp háng', [over(30, 'usual', '110 mg ngày đầu, sau đó 220 mg x 1 lần/ngày'), at(0, 'nodata', 'Nhãn không đưa ra khuyến cáo liều')],
        'ClCr dưới 50 mL/phút: tránh phối hợp với thuốc ức chế P-gp.'),
    ],
    note: 'Liều theo nhãn Hoa Kỳ; nhãn châu Âu khác (viên 110 mg trong rung nhĩ, chống chỉ định khi ClCr dưới 30). Nhãn không nêu cân nặng dùng để tính ClCr; ứng dụng dùng cân nặng thực, như nhãn rivaroxaban.',
    source: label('Apotex', 'dd47a015-ff90-d7a7-8dcb-4e6e31a68071', 'mục 2.2', '13/07/2026'),
    quote: 'CrCl > 30 mL/min: 150 mg twice daily CrCl 15 to 30 mL/min: 75 mg twice daily CrCl < 15 mL/min or on dialysis: Dosing recommendations cannot be provided',
  },
  {
    id: 'rivaroxaban', name: 'Rivaroxaban (uống)', aliases: ['Xarelto'], metric: 'crclActual',
    regimens: [
      reg('af', 'Rung nhĩ không do bệnh van tim', [over(50, 'usual', '20 mg x 1 lần/ngày, cùng bữa tối'), at(0, 'reduce', '15 mg x 1 lần/ngày, cùng bữa tối')],
        'Người có ClCr dưới 30 mL/phút không được đưa vào thử nghiệm; nhãn dự đoán nồng độ thuốc tương tự mức suy thận vừa.'),
      reg('vte', 'Điều trị DVT, thuyên tắc phổi', [at(15, 'usual', '15 mg x 2 lần/ngày trong 21 ngày, sau đó 20 mg x 1 lần/ngày, cùng thức ăn'), at(0, 'avoid', 'Tránh dùng')]),
      reg('ext', 'Giảm nguy cơ tái phát DVT, thuyên tắc phổi', [at(15, 'usual', '10 mg x 1 lần/ngày'), at(0, 'avoid', 'Tránh dùng')], 'Sau ít nhất 6 tháng điều trị chuẩn.'),
      reg('ortho', 'Dự phòng sau thay khớp háng hoặc gối', [at(15, 'usual', '10 mg x 1 lần/ngày: 35 ngày (khớp háng), 12 ngày (khớp gối)'), at(0, 'avoid', 'Tránh dùng')]),
      reg('med', 'Dự phòng ở bệnh nhân nội khoa cấp tính', [at(15, 'usual', '10 mg x 1 lần/ngày trong 31 đến 39 ngày'), at(0, 'avoid', 'Tránh dùng')], 'Chỉ khi nguy cơ chảy máu không cao.'),
      reg('cad', 'Bệnh mạch vành, bệnh động mạch ngoại biên', [at(0, 'usual', '2,5 mg x 2 lần/ngày, cùng aspirin 75 đến 100 mg/ngày')]),
    ],
    note: 'Nhãn tính ClCr theo cân nặng thực.',
    source: label('Janssen (Xarelto)', '10db92f9-2300-4a80-836b-673e1ae91610', 'mục 2.1, bảng 1', '10/09/2026'),
    quote: '15 mg once daily Take with evening meal Treatment of DVT and/or PE CrCl ≥15 mL/min 15 mg twice daily ▼ after 21 days, transition to ▼ 20 mg once daily Take with food, at the same time each day CrCl <15 mL/min Avoid Use',
  },
  {
    id: 'edoxaban', name: 'Edoxaban (uống)', aliases: ['Lixiana', 'Savaysa'], metric: 'crclActual',
    regimens: [
      reg('af', 'Rung nhĩ không do bệnh van tim', [over(95, 'avoid', 'Không dùng: nguy cơ đột quỵ thiếu máu tăng so với warfarin'), over(50, 'usual', '60 mg x 1 lần/ngày'),
        at(15, 'reduce', '30 mg x 1 lần/ngày'), at(0, 'avoid', 'Không khuyến cáo dùng')]),
      { ...reg('vte', 'Điều trị DVT, thuyên tắc phổi: trên 60 kg', [over(50, 'usual', '60 mg x 1 lần/ngày'), at(15, 'reduce', '30 mg x 1 lần/ngày'), at(0, 'avoid', 'Không khuyến cáo dùng')],
        'Bắt đầu sau 5 đến 10 ngày chống đông đường tiêm.'), weightOk: w => w > 60 },
      reg('vte60', 'Điều trị DVT, thuyên tắc phổi: từ 60 kg trở xuống, hoặc dùng cùng thuốc ức chế P-gp', [at(15, 'usual', '30 mg x 1 lần/ngày'), at(0, 'avoid', 'Không khuyến cáo dùng')],
        'Bắt đầu sau 5 đến 10 ngày chống đông đường tiêm.'),
    ],
    note: 'Nhãn dùng Cockcroft-Gault nhưng không nêu loại cân nặng; ứng dụng dùng cân nặng thực, như nhãn rivaroxaban.',
    source: label('Daiichi Sankyo (Savaysa)', 'e77d3400-56ad-11e3-949a-0800200c9a66', 'mục 2.1, 2.2 và 8.6', '10/07/2025'),
    quote: 'Do not use SAVAYSA in patients with CrCL > 95 mL/min. Reduce SAVAYSA dose to 30 mg once daily in patients with CrCL 15 to 50 mL/min',
  },
  {
    id: 'eptifibatide', name: 'Eptifibatide (tĩnh mạch)', aliases: ['Integrilin'], metric: 'crcl',
    regimens: [
      reg('acs', 'Hội chứng vành cấp', [at(50, 'usual', 'Bolus 180 µg/kg, sau đó truyền 2 µg/kg/phút'), at(0, 'reduce', 'Bolus 180 µg/kg, sau đó truyền 1 µg/kg/phút')]),
      reg('pci', 'Can thiệp mạch vành qua da', [at(50, 'usual', 'Hai bolus 180 µg/kg cách nhau 10 phút, truyền 2 µg/kg/phút'), at(0, 'reduce', 'Hai bolus 180 µg/kg cách nhau 10 phút, truyền 1 µg/kg/phút')]),
    ],
    note: 'Chống chỉ định khi lệ thuộc lọc máu. Trên 121 kg: dùng thể tích tối đa trong bảng cân nặng trên nhãn.',
    source: label('Avenacy', 'c0781dae-3ef6-4cab-b084-01d2e45f3764', 'mục 2.1 và 2.2', '02/10/2026'),
    quote: '180 mcg/kg intravenous (IV) bolus as soon as possible after diagnosis, followed by continuous infusion of 2 mcg/kg/min 180 mcg/kg IV bolus as soon as possible after diagnosis, followed by continuous infusion of 1 mcg/kg/min',
  },
];

export const CARDIOVASCULAR = [
  {
    id: 'atenolol', name: 'Atenolol (uống)', aliases: ['Tenormin'], metric: 'crcl',
    regimens: [
      reg('htn', 'Tăng huyết áp', [over(35, 'usual', '50 đến 100 mg x 1 lần/ngày'), at(15, 'reduce', 'Tối đa 50 mg/ngày'), at(0, 'reduce', 'Tối đa 25 mg/ngày')]),
      reg('angina', 'Đau thắt ngực', [over(35, 'usual', '50 đến 100 mg x 1 lần/ngày, có thể tới 200 mg'), at(15, 'reduce', 'Tối đa 50 mg/ngày'), at(0, 'reduce', 'Tối đa 25 mg/ngày')]),
    ],
    note: `Một số người suy thận hoặc cao tuổi cần khởi đầu 25 mg/ngày. ${PER173}`,
    source: label('Mylan', 'a7048c81-6769-436b-8397-fbaa7489fcdf', DA, '15/02/2026'),
    quote: '15-35 16-27 50 mg daily < 15 > 27 25 mg daily',
  },
  {
    id: 'sotalol', name: 'Sotalol (uống)', aliases: ['Betapace', 'Sotalex'], metric: 'crcl',
    regimens: [reg('arr', 'Loạn nhịp thất, dự phòng tái phát rung nhĩ, liều khởi đầu', [
      over(60, 'usual', '80 mg mỗi 12 giờ'), at(30, 'reduce', '80 mg mỗi 24 giờ'), at(10, 'reduce', '80 mg mỗi 36 đến 48 giờ'), at(0, 'nodata', 'Nhãn chỉ ghi cần cá thể hóa liều')])],
    note: 'Khởi trị có theo dõi điện tâm đồ và QTc. Khi suy thận, chỉ tăng liều sau ít nhất 5 liều ở khoảng cách phù hợp.',
    source: label('Apotex', '1a56c82e-7ecd-43b0-2899-f89e47adf7db', 'mục 2.2, 2.3 và 2.5, bảng 1', '17/09/2026'),
    quote: '> 60 12 30–59 24 10–29 36–48 < 10 Dose should be individualized',
  },
  {
    id: 'lisinopril', name: 'Lisinopril (uống)', aliases: ['Zestril', 'Prinivil'], metric: 'crcl',
    regimens: [
      reg('htn', 'Tăng huyết áp, liều khởi đầu', [over(30, 'usual', '10 mg x 1 lần/ngày'), at(10, 'reduce', '5 mg x 1 lần/ngày'), at(0, 'reduce', '2,5 mg x 1 lần/ngày')]),
      reg('hf', 'Suy tim, liều khởi đầu', [over(30, 'usual', '5 mg x 1 lần/ngày'), at(0, 'reduce', '2,5 mg x 1 lần/ngày')]),
      reg('mi', 'Nhồi máu cơ tim cấp, liều khởi đầu', [over(30, 'usual', '5 mg trong 24 giờ đầu'), at(0, 'reduce', '2,5 mg x 1 lần/ngày')]),
    ],
    note: 'Tăng dần theo dung nạp, tối đa 40 mg/ngày. Kiểm tra kali và creatinin sau khi khởi trị.',
    source: label('BluePoint', '34ebeea1-6812-4697-84c4-b2ae4f39e55f', 'mục 2.1 đến 2.4', '07/10/2026'),
    quote: 'In patients with creatinine clearance ≥ 10 mL/min and ≤ 30 mL/min, reduce the initial dose of lisinopril to half of the usual recommended dose i.e., hypertension, 5 mg; systolic heart failure, 2.5 mg and acute MI, 2.5 mg.',
  },
  {
    id: 'enalapril', name: 'Enalapril (uống)', aliases: ['Renitec', 'Vasotec'], metric: 'crcl',
    regimens: [reg('htn', 'Tăng huyết áp, liều khởi đầu', [over(30, 'usual', '5 mg x 1 lần/ngày'), at(0, 'reduce', '2,5 mg x 1 lần/ngày')])],
    note: 'Tăng dần theo huyết áp, tối đa 40 mg/ngày. Suy tim kèm natri máu dưới 130 mEq/L hoặc creatinin trên 1,6 mg/dL (141 µmol/L): khởi đầu 2,5 mg/ngày.',
    source: label('Chartwell RX', 'b1df1832-dce4-443f-87fc-e4177d069035', DA, '09/12/2026'),
    quote: 'Normal Renal Function >80 mL/min 5 mg Mild Impairment ≤80 >30 mL/min 5 mg Moderate to Severe Impairment ≤30 mL/min 2.5 mg',
  },
];

export const NEUROLOGY = [
  {
    id: 'gabapentin', name: 'Gabapentin (uống)', aliases: ['Neurontin'], metric: 'crcl',
    regimens: [gabapentin(300, 200, 200, 100), gabapentin(400, 300, 300, 125), gabapentin(600, 400, 400, 150), gabapentin(800, 500, 500, 200), gabapentin(1200, 700, 700, 300)],
    note: 'Đây là liều đích, cần tăng dần từ liều khởi đầu. Khi giảm hoặc ngừng thuốc, giảm dần trong ít nhất 1 tuần.',
    source: label('Teva', 'c7f21eaa-68ee-420c-9c98-e997cc73a297', 'mục 2.3', '21/12/2026'),
    quote: '≥60 900 to 3,600 300 TID 400 TID 600 TID 800 TID 1,200 TID >30 to 59 400 to 1,400 200 BID 300 BID 400 BID 500 BID 700 BID >15 to 29 200 to 700 200 QD 300 QD 400 QD 500 QD 700 QD 15 a 100 to 300 100 QD 125 QD 150 QD 200 QD 300 QD',
  },
  {
    id: 'pregabalin', name: 'Pregabalin (uống)', aliases: ['Lyrica'], metric: 'crcl',
    regimens: [pregabalin(150, '75', '25 đến 50', '25'), pregabalin(300, '150', '75', '25 đến 50'), pregabalin(450, '225', '100 đến 150', '50 đến 75'), pregabalin(600, '300', '150', '75')],
    note: `Chọn tổng liều theo chỉ định khi chức năng thận bình thường, ứng dụng quy ra liều tương ứng. ${shared('30')}`,
    source: label('Unichem', '284f2c15-24ef-466b-8110-3c2e87483509', 'mục 2.8, bảng 2', '17/12/2026'),
    quote: 'Greater than or equal to 60 150 300 450 600 BID or TID 30–60 75 150 225 300 BID or TID 15–30 25–50 75 100–150 150 QD or BID Less than 15 25 25–50 50–75 75 QD',
  },
  {
    id: 'levetiracetam', name: 'Levetiracetam (uống)', aliases: ['Keppra'], metric: 'crclBsa',
    regimens: [reg('std', 'Động kinh', [
      over(80, 'usual', '500 đến 1500 mg mỗi 12 giờ'), over(50, 'reduce', '500 đến 1000 mg mỗi 12 giờ'), at(30, 'reduce', '250 đến 750 mg mỗi 12 giờ'), at(0, 'reduce', '250 đến 500 mg mỗi 12 giờ')])],
    note: `Nhãn yêu cầu quy đổi ClCr về 1,73 m² diện tích da. ${shared('50')}`,
    source: label('Aurobindo', '2471ee03-d747-4113-86d0-1aa93c8f3eba', 'mục 2.5, bảng 1', '09/12/2026'),
    quote: 'Normal > 80 500 to 1,500 Every 12 hours Mild 50 to 80 500 to 1,000 Every 12 hours Moderate 30 to 50 250 to 750 Every 12 hours Severe < 30 250 to 500 Every 12 hours',
  },
  {
    id: 'topiramate', name: 'Topiramate (uống)', aliases: ['Topamax'], metric: 'crcl',
    regimens: [
      reg('mono', 'Động kinh, đơn trị liệu', [at(70, 'usual', '400 mg/ngày, chia 2 lần'), at(0, 'reduce', '200 mg/ngày, chia 2 lần')]),
      reg('add', 'Động kinh, phối hợp', [at(70, 'usual', '200 đến 400 mg/ngày, chia 2 lần'), at(0, 'reduce', '100 đến 200 mg/ngày, chia 2 lần')]),
      reg('mig', 'Dự phòng migraine', [at(70, 'usual', '100 mg/ngày, chia 2 lần'), at(0, 'reduce', '50 mg/ngày, chia 2 lần')]),
    ],
    note: `Đây là liều đích, cần tăng dần. Nhãn khuyên dùng một nửa liều người lớn khi ClCr dưới 70. ${PER173}`,
    source: label('Unichem', '6ee00e82-799d-445e-b658-a9712c49a28e', 'mục 2.1 đến 2.3 và 2.5', '21/12/2026'),
    quote: 'creatinine clearance less than 70 mL/min/1.73 m 2 ), one-half of the usual adult dose of topiramate tablets is recommended',
  },
  {
    id: 'lacosamide', name: 'Lacosamide (uống, tĩnh mạch)', aliases: ['Vimpat'], metric: 'crcl',
    regimens: [reg('std', 'Động kinh cục bộ, liều duy trì', [at(30, 'usual', '100 đến 200 mg x 2 lần/ngày, tối đa 400 mg/ngày'), at(0, 'reduce', 'Tối đa 300 mg/ngày, chia 2 lần')])],
    note: 'Nhãn giảm 25% liều tối đa khi ClCr dưới 30 mL/phút; 300 mg là số ứng dụng tính từ liều tối đa 400 mg/ngày.',
    source: label('ANI', '68033c90-d9cc-4d5f-896c-9a61a0c3b529', 'mục 2.1 và 2.4', '10/12/2026'),
    quote: 'or end-stage renal disease, a reduction of 25% of the maximum dosage is recommended.',
  },
  {
    id: 'memantine', name: 'Memantine (uống)', aliases: ['Ebixa', 'Namenda'], metric: 'crcl',
    regimens: [reg('ad', 'Alzheimer mức vừa đến nặng, liều đích', [at(30, 'usual', '10 mg x 2 lần/ngày'), at(5, 'reduce', '5 mg x 2 lần/ngày'), at(0, 'nodata', NO_DATA)])],
    note: 'Khởi đầu 5 mg/ngày, tăng 5 mg mỗi tuần.',
    source: label('Apotex', '4076d3ef-d0a9-96c5-1a15-812c1e42929c', DA, '14/09/2026'),
    quote: 'A target dose of 5 mg (2.5 mL) twice daily is recommended in patients with severe renal impairment (creatinine clearance of 5 to 29 mL/min based on the Cockcroft-Gault equation).',
  },
  {
    id: 'pramipexole', name: 'Pramipexole (uống)', aliases: ['Sifrol', 'Mirapex'], metric: 'crcl',
    regimens: [reg('pd', 'Parkinson, viên phóng thích nhanh', [
      over(50, 'usual', 'Khởi đầu 0,125 mg x 3 lần/ngày, tối đa 1,5 mg x 3 lần/ngày'), at(30, 'reduce', 'Khởi đầu 0,125 mg x 2 lần/ngày, tối đa 0,75 mg x 3 lần/ngày'),
      at(15, 'reduce', 'Khởi đầu 0,125 mg x 1 lần/ngày, tối đa 1,5 mg x 1 lần/ngày'), at(0, 'nodata', 'Nhãn ghi chưa được nghiên cứu đầy đủ ở mức này')])],
    source: label('Torrent', '60167d7c-469f-455a-a113-561841af5e59', 'mục 2.2, bảng 2', '31/03/2026'),
    quote: 'Moderate impairment (creatinine Cl = 30 to 50 mL/min) 0.125 twice a day 0.75 three times a day Severe impairment (creatinine Cl = 15 to <30 mL/min) 0.125 once a day 1.5 once a day',
  },
  {
    id: 'tramadol', name: 'Tramadol (uống)', aliases: ['Tramal', 'Ultram'], metric: 'crcl',
    regimens: [reg('pain', 'Đau, viên phóng thích nhanh', [at(30, 'usual', '50 đến 100 mg mỗi 4 đến 6 giờ, tối đa 400 mg/ngày'), at(0, 'reduce', '50 đến 100 mg mỗi 12 giờ, tối đa 200 mg/ngày')])],
    note: 'Trên 75 tuổi: tối đa 300 mg/ngày.',
    source: label('Strides', 'a6cbd5de-8ae5-49e3-b89b-e35536b115d8', 'mục Dosage and Administration, phần suy thận nặng', '23/12/2026'),
    quote: 'creatinine clearance less than 30 mL/min, it is recommended that the dosing interval of tramadol hydrochloride tablets be increased to 12 hours, with a maximum daily dose of 200 mg.',
  },
  {
    id: 'varenicline', name: 'Varenicline (uống)', aliases: ['Champix', 'Chantix'], metric: 'crcl',
    regimens: [reg('smoke', 'Cai thuốc lá, từ ngày 8', [at(30, 'usual', '1 mg x 2 lần/ngày'), at(0, 'reduce', 'Khởi đầu 0,5 mg x 1 lần/ngày, tối đa 0,5 mg x 2 lần/ngày')])],
    note: 'Chức năng thận bình thường: ngày 1 đến 3 uống 0,5 mg x 1 lần, ngày 4 đến 7 uống 0,5 mg x 2 lần.',
    source: label('Lupin', 'bf20c4cc-1731-4873-8de1-b93d17591e9f', 'mục 2.1 và 2.2', '19/11/2026'),
    quote: '(estimated creatinine clearance less than 30 mL per min), the recommended starting dose of varenicline tablet is 0.5 mg once daily. The dose may then be titrated as needed to a maximum dose of 0.5 mg twice daily.',
  },
];

export const UROLOGY = [
  {
    id: 'silodosin', name: 'Silodosin (uống)', aliases: ['Urief', 'Rapaflo', 'Silodyx'], metric: 'crcl',
    regimens: [reg('bph', 'Tăng sinh lành tính tuyến tiền liệt', [over(50, 'usual', '8 mg x 1 lần/ngày, cùng bữa ăn'), at(30, 'reduce', '4 mg x 1 lần/ngày, cùng bữa ăn'), at(0, 'avoid', 'Chống chỉ định')])],
    note: shared('50'),
    source: label('Novadoz', 'ee8d577e-948d-4164-9671-c876544ac83b', 'mục 2.1, 2.2 và 4', '18/08/2026'),
    quote: 'In patients with moderate renal impairment (CCr 30 to 50 mL/min), the dose should be reduced to 4 mg once daily taken with a meal.',
  },
  {
    id: 'tadalafil', name: 'Tadalafil (uống)', aliases: ['Cialis'], metric: 'crcl',
    regimens: [
      reg('bph', 'Tăng sinh lành tính tuyến tiền liệt, có hoặc không kèm rối loạn cương, uống hằng ngày', [over(50, 'usual', '5 mg x 1 lần/ngày'),
        at(30, 'reduce', 'Khởi đầu 2,5 mg x 1 lần/ngày, có thể tăng lên 5 mg'), at(0, 'avoid', 'Không khuyến cáo dùng hằng ngày')]),
      reg('prn', 'Rối loạn cương, uống khi cần', [over(50, 'usual', 'Khởi đầu 10 mg, chỉnh trong khoảng 5 đến 20 mg, tối đa 1 lần/ngày'),
        at(30, 'reduce', 'Khởi đầu 5 mg, tối đa 1 lần/ngày; liều tối đa 10 mg mỗi 48 giờ'), at(0, 'reduce', 'Tối đa 5 mg mỗi 72 giờ')]),
      reg('daily', 'Rối loạn cương, uống hằng ngày', [at(30, 'usual', '2,5 mg x 1 lần/ngày, có thể tăng lên 5 mg'), at(0, 'avoid', 'Không khuyến cáo dùng hằng ngày')]),
    ],
    note: 'Chống chỉ định dùng cùng nitrat.',
    source: label('Austar', '78509a43-a907-4359-9022-f38c4f765880', 'mục 2.1 đến 2.4 và phần suy thận', '14/12/2026'),
    quote: 'Creatinine clearance 30 to 50 mL/min: A starting dose of 5 mg not more than once per day is recommended, and the maximum dose is 10 mg not more than once in every 48 hours. Creatinine clearance less than 30 mL/min or on hemodialysis: The maximum dose is 5 mg not more than once in every 72 hours',
  },
  {
    id: 'solifenacin', name: 'Solifenacin (uống)', aliases: ['Vesicare'], metric: 'crcl',
    regimens: [reg('oab', 'Bàng quang tăng hoạt', [at(30, 'usual', '5 mg x 1 lần/ngày, có thể tăng lên 10 mg'), at(0, 'reduce', 'Tối đa 5 mg x 1 lần/ngày')])],
    note: PER173,
    source: label('Bostal', 'd155c739-6870-4938-ba91-8c1b4b90afe4', 'mục 2.1 và 2.2', '14/12/2026'),
    quote: 'Do not exceed 5 mg once daily in patients with severe renal impairment (CL cr < 30 mL/min/1.73 m 2 )',
  },
  {
    id: 'trospium', name: 'Trospium (uống)', aliases: ['Sanctura', 'Spasmex'], metric: 'crcl',
    regimens: [reg('oab', 'Bàng quang tăng hoạt', [at(30, 'usual', '20 mg x 2 lần/ngày'), at(0, 'reduce', '20 mg x 1 lần/ngày, trước khi ngủ')])],
    note: 'Uống lúc đói, trước ăn ít nhất 1 giờ. Từ 75 tuổi có thể giảm còn 20 mg x 1 lần/ngày tùy dung nạp.',
    source: label('Chartwell RX', '801f2143-6816-4f34-b65d-16bb2cf07975', 'mục 2', '03/12/2026'),
    quote: 'severe renal impairment (creatinine clearance less than 30 mL/min), the recommended dose is 20 mg once daily at bedtime',
  },
  {
    id: 'mirabegron', name: 'Mirabegron (uống)', aliases: ['Betmiga', 'Myrbetriq'], metric: 'egfr',
    regimens: [reg('oab', 'Bàng quang tăng hoạt', [at(30, 'usual', '25 mg x 1 lần/ngày, có thể tăng lên 50 mg sau 4 đến 8 tuần'), at(15, 'reduce', 'Tối đa 25 mg x 1 lần/ngày'), at(0, 'avoid', 'Không khuyến cáo dùng')])],
    note: 'Nhãn tính eGFR bằng MDRD; ứng dụng dùng CKD-EPI 2021.',
    source: label('Amneal', 'e597023d-6dcc-4d9e-8ce0-2d28a5d862f3', 'mục 2.2 và 2.4, bảng 2', '26/03/2026'),
    quote: 'eGFR 30 to 89 mL/min/1.73 m 2 25 mg 50 mg eGFR 15 to 29 mL/min/1.73 m 2 25 mg 25 mg eGFR < 15 mL/min/1.73 m 2 or requiring dialysis Not recommended',
  },
];

export const METABOLIC = [
  {
    id: 'allopurinol', name: 'Allopurinol', aliases: ['Zyloric', 'Zyloprim'], metric: 'egfrBsa',
    regimens: [
      { id: 'gout', name: 'Gút, liều khởi đầu', usual: '100 mg mỗi ngày, tăng dần', tiers: [
        over(60, 'usual', '100 mg mỗi ngày, tăng dần'), over(30, 'reduce', '50 mg mỗi ngày'), over(15, 'reduce', '50 mg cách ngày'),
        at(5, 'reduce', '50 mg x 2 lần/tuần'), at(0, 'reduce', '50 mg x 1 lần/tuần')],
        note: 'Suy thận: tăng mỗi lần 50 mg/ngày, cách 2 đến 4 tuần, tới khi đạt acid uric mục tiêu.' },
      { id: 'stone', name: 'Sỏi calci oxalat tái phát kèm tăng acid uric niệu', usual: '200 đến 300 mg mỗi ngày', tiers: [
        over(60, 'usual', '200 đến 300 mg mỗi ngày'), at(0, 'nodata', 'Nhãn thuốc không đủ dữ liệu để khuyến cáo liều khi suy thận')],
        note: 'Nhãn không nêu ngưỡng suy thận cho chỉ định này; ứng dụng dùng mốc 60 mL/phút như bảng liều gút.' },
      { id: 'cancer', name: 'Tăng acid uric do điều trị ung thư', usual: '300 đến 800 mg mỗi ngày', tiers: [
        over(20, 'usual', '300 đến 800 mg mỗi ngày'), at(10, 'reduce', '200 mg mỗi ngày'), at(0, 'reduce', '100 mg mỗi ngày')] },
    ],
    note: 'Nhãn chỉnh liều theo eGFR tính bằng mL/phút, nên dùng eGFR theo BSA thực.',
    source: label('Unichem', 'e3face45-f920-46a0-b707-6a66aa9735bd', 'mục 2.3 đến 2.6', '16/12/2026'),
    quote: '> 60 mL/minute No dosage modification > 30 to 60 mL/minute 50 mg daily > 15 to 30 mL/minute 50 mg every other day 5 to 15 mL/minute 50 mg twice weekly < 5 mL/minute 50 mg once weekly',
  },
  {
    id: 'colchicine', name: 'Colchicine (uống)', aliases: ['Colchicin', 'Colcrys'], metric: 'crcl',
    regimens: [
      reg('pro', 'Dự phòng cơn gút', [at(30, 'usual', '0,6 mg x 1 đến 2 lần/ngày'), at(0, 'reduce', 'Khởi đầu 0,3 mg/ngày, tăng liều cần theo dõi sát')]),
      reg('flare', 'Điều trị cơn gút cấp', [at(30, 'usual', '1,2 mg, sau 1 giờ uống thêm 0,6 mg'), at(0, 'reduce', '1,2 mg, sau 1 giờ uống thêm 0,6 mg; không lặp lại trong 2 tuần')],
        'Nhãn không khuyến cáo điều trị cơn cấp bằng colchicine ở người suy thận đang dùng colchicine dự phòng.'),
    ],
    note: 'Chống chỉ định khi suy thận kèm dùng thuốc ức chế P-gp hoặc ức chế mạnh CYP3A4.',
    source: label('Chartwell RX', '16d8e0f4-567d-4de1-ac25-6e2527f1d58e', 'mục 2.1, 2.5 và 4', '02/12/2026'),
    quote: 'in patients with severe impairment, the starting dose should be 0.3 mg/day and any increase in dose should be done with close monitoring.',
  },
  {
    id: 'metformin', name: 'Metformin (uống)', aliases: ['Glucophage'], metric: 'egfr',
    regimens: [
      { id: 'std', name: 'Đái tháo đường típ 2, viên phóng thích nhanh', usual: 'Khởi đầu 500 mg x 2 lần/ngày hoặc 850 mg x 1 lần/ngày, tối đa 2550 mg/ngày', tiers: [
        over(45, 'usual', 'Khởi đầu 500 mg x 2 lần/ngày hoặc 850 mg x 1 lần/ngày, tối đa 2550 mg/ngày'),
        at(30, 'reduce', 'Không khởi trị mới. Nếu đang dùng, cân nhắc lại lợi ích và nguy cơ', { label: 'Thận trọng' }),
        at(0, 'avoid', 'Chống chỉ định. Ngừng thuốc nếu đang dùng')] },
    ],
    note: 'eGFR 30 đến 60 và chụp có thuốc cản quang iod: ngừng metformin trước hoặc lúc chụp, đánh giá lại eGFR sau 48 giờ.',
    source: label('NuCare', '5ba1c159-5e1d-68ab-e063-6294a90a9139', 'mục 2.1, 2.3 và 2.4', '17/12/2026'),
    quote: 'contraindicated in patients with an estimated glomerular filtration rate (eGFR) below 30 mL/minute/1.73 m 2 . Initiation of metformin hydrochloride tablets in patients with an eGFR between 30 to 45 mL/minute/1.73 m 2 is not recommended.',
  },
  {
    id: 'sitagliptin', name: 'Sitagliptin (uống)', aliases: ['Januvia'], metric: 'egfr',
    regimens: [reg('t2d', 'Đái tháo đường típ 2', [at(45, 'usual', '100 mg x 1 lần/ngày'), at(30, 'reduce', '50 mg x 1 lần/ngày'), at(0, 'reduce', '25 mg x 1 lần/ngày')])],
    source: label('Novadoz', '6809489b-cd3e-468a-b59c-3d8f88fe1b92', 'mục 2.1 và 2.2', '03/12/2026'),
    quote: '(eGFR greater than or equal to 30 mL/min/1.73 m 2 to less than 45 mL/min/1.73 m 2 ), the dose of sitagliptin tablets are 50 mg once daily.',
  },
  {
    id: 'alogliptin', name: 'Alogliptin (uống)', aliases: ['Nesina', 'Vipidia'], metric: 'crcl',
    regimens: [reg('t2d', 'Đái tháo đường típ 2', [at(60, 'usual', '25 mg x 1 lần/ngày'), at(30, 'reduce', '12,5 mg x 1 lần/ngày'), at(0, 'reduce', '6,25 mg x 1 lần/ngày')])],
    source: label('Takeda (Nesina)', 'a3768c7e-aa4c-44d3-bc53-43bb7346c0b0', 'mục 2.1 và 2.2', '30/11/2026'),
    quote: 'The dose of NESINA is 12.5 mg once daily for patients with moderate renal impairment (CrCl ≥30 to <60 mL/min). The dose of NESINA is 6.25 mg once daily for patients with severe renal impairment (CrCl ≥15 to <30 mL/min)',
  },
  {
    id: 'zoledronic', name: 'Acid zoledronic 4 mg (tĩnh mạch)', aliases: ['Zometa', 'Zoledronate'], metric: 'crcl',
    regimens: [reg('onc', 'Di căn xương của u đặc, đa u tủy', [
      over(60, 'usual', '4 mg mỗi 3 đến 4 tuần'), at(50, 'reduce', '3,5 mg mỗi 3 đến 4 tuần'), at(40, 'reduce', '3,3 mg mỗi 3 đến 4 tuần'),
      at(30, 'reduce', '3 mg mỗi 3 đến 4 tuần'), at(0, 'avoid', 'Không khuyến cáo dùng')])],
    note: 'Truyền ít nhất 15 phút. Nhãn không khuyến cáo dùng cho di căn xương khi suy thận nặng; bảng liều dừng ở 30 mL/phút. Đo creatinin trước mỗi liều, tạm ngừng nếu chức năng thận xấu đi. Dạng 5 mg trị loãng xương (Aclasta, Reclast) là chế phẩm khác: nhãn Reclast chống chỉ định khi ClCr dưới 35 mL/phút.',
    source: label('Avenacy', '4b699dd8-d232-4bdb-88ce-9b42ed93e036', 'mục 2.2, bảng 1, và mục 5.3', '12/11/2026'),
    quote: 'greater than 60 4 50 to 60 3.5 40 to 49 3.3 30 to 39 3',
  },
];

export const OTHERS = [
  {
    id: 'famotidine', name: 'Famotidine (uống)', aliases: ['Pepcid', 'Famotidin'], metric: 'crcl',
    regimens: [
      reg('ulcer', 'Loét dạ dày hoặc tá tràng tiến triển', [at(60, 'usual', '40 mg x 1 lần/ngày'), at(30, 'reduce', 'Tối đa 20 mg/ngày hoặc 40 mg cách ngày'), at(0, 'reduce', 'Tối đa 20 mg cách ngày hoặc 10 mg/ngày')]),
      reg('gerd', 'Trào ngược dạ dày thực quản không viêm trợt', [at(60, 'usual', '20 mg x 2 lần/ngày'), at(30, 'reduce', 'Tối đa 20 mg/ngày'), at(0, 'reduce', 'Tối đa 20 mg cách ngày hoặc 10 mg/ngày')]),
    ],
    note: 'Suy thận nặng, cao tuổi: có thể gây rối loạn ý thức và kéo dài QT.',
    source: label('Chartwell RX', '70714491-1368-4824-98af-03fda52139a9', 'mục 2.1 và 2.2, bảng 2', '18/12/2026'),
    quote: 'Active gastric ulcer 20 mg once daily; or 40 mg every other day 20 mg every other day a Symptomatic nonerosive GERD 20 mg once daily 20 mg every other day a',
  },
  {
    id: 'metoclopramide', name: 'Metoclopramide (uống)', aliases: ['Primperan', 'Reglan'], metric: 'crcl',
    regimens: [
      reg('gerd', 'Trào ngược dạ dày thực quản', [over(60, 'usual', '10 đến 15 mg x 4 lần/ngày, tối đa 60 mg/ngày'),
        at(15, 'reduce', '5 mg x 4 lần/ngày hoặc 10 mg x 3 lần/ngày, tối đa 30 mg/ngày'), at(0, 'reduce', '5 mg x 4 lần/ngày hoặc 10 mg x 2 lần/ngày, tối đa 20 mg/ngày')]),
      reg('dgp', 'Liệt dạ dày do đái tháo đường', [over(60, 'usual', '10 mg x 4 lần/ngày, tối đa 40 mg/ngày'),
        at(15, 'reduce', '5 mg x 4 lần/ngày, tối đa 20 mg/ngày'), at(0, 'reduce', '5 mg x 2 lần/ngày, tối đa 10 mg/ngày')]),
    ],
    note: 'Bậc thấp nhất trên nhãn là "bệnh thận giai đoạn cuối", không kèm số; ứng dụng lấy ClCr dưới 15 mL/phút. Không dùng quá 12 tuần vì nguy cơ rối loạn vận động muộn.',
    source: label('Genus', '74358569-7a24-4a59-a7fc-500d2341d6cb', 'mục 2.2 và 2.3, bảng 1 và 2', '02/12/2026'),
    quote: 'Patients with End-Stage Renal Disease (ESRD) including those treated with hemodialysis and continuous ambulatory peritoneal dialysis [see Use in Specific Populations (8.6) ] 5 mg four times daily (thirty minutes before each meal and at bedtime) or 10 mg twice daily 20 mg',
  },
  {
    id: 'levocetirizine', name: 'Levocetirizine (uống)', aliases: ['Xyzal', 'Levocetirizin'], metric: 'crcl',
    regimens: [reg('std', 'Mày đay mạn vô căn', [
      over(80, 'usual', '5 mg x 1 lần/ngày, buổi tối'), over(50, 'reduce', '2,5 mg x 1 lần/ngày'), over(30, 'reduce', '2,5 mg cách ngày'),
      at(10, 'reduce', '2,5 mg x 2 lần/tuần'), at(0, 'avoid', 'Chống chỉ định')])],
    note: shared('80, 50 và 30'),
    source: label('Annora', '50ccc700-72cf-4d1e-92f6-6dc98c20928a', 'mục 2.2 và 4.2', '11/12/2026'),
    quote: 'a dose of 2.5 mg once daily is recommended; • Moderate renal impairment (CL CR = 30 to 50 mL/min): a dose of 2.5 mg once every other day is recommended; • Severe renal impairment (CL CR = 10 to 30 mL/min): a dose of 2.5 mg twice weekly (administered once every 3 to 4 days) is recommended;',
  },
];
