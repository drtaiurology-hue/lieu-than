// Liều khi lọc máu, tách khỏi bậc liều theo ClCr. HD: thận nhân tạo. PD: lọc màng bụng.
// FDA_DIALYSIS: lời nhãn FDA, nguyên văn nằm trong dialysis-quotes.js. NM_DIALYSIS: phần Nebraska Medicine không nêu, lấy từ nhãn FDA hoặc bài tổng quan.
// Khóa '*' áp dụng cho mọi phác đồ của thuốc. Thuốc không có ở đây: dosing.js lấy nguồn còn lại hoặc bậc ClCr thấp nhất và ghi rõ như vậy.
// basis: câu giải thích thay cho câu mặc định. from: tài liệu khác với nguồn đang chọn. derived: ứng dụng suy ra, nguồn không nêu.
import { RRT_SOURCE } from './rrt.js';

const REVIEW = { title: 'Cimino C, et al. Drugs 2021;81:555-74', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7884963/' };
const labelOf = (title, date, id) => ({ title: `Nhãn FDA, ${title}, bản ${date}`, url: `https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=${id}` });

const x = (kind, dose, more) => ({ kind, dose, ...more });
const dose = (text, more) => x('reduce', text, more);
// Nhãn ghi dùng liều ở bậc ClCr thấp nhất, kèm phần thêm vào khi lọc máu.
const last = (tail = '', more) => tier => ({ ...tier, dose: tier.dose + tail, ...more });
const LAST = last(), AFTER = last(', ngày lọc cho sau buổi lọc');
const both = v => ({ hd: v, pd: v });

const TROUGH = 'chỉnh theo nồng độ trước buổi lọc';
const vancomycinHd = dose(`Liều nạp 15 đến 25 mg/kg, sau đó 5 đến 10 mg/kg sau mỗi buổi lọc, ${TROUGH} (đích 15 đến 20 mcg/mL)`, { firstMgPerKg: [15, 25], mgPerKg: [5, 10], per: 'buổi lọc', from: REVIEW });
const aminoglycosideHd = dose(`Liều nạp 2 đến 3 mg/kg, sau đó 1 đến 2 mg/kg sau mỗi buổi lọc, ${TROUGH}`, { firstMgPerKg: [2, 3], mgPerKg: [1, 2], per: 'buổi lọc', from: REVIEW, basis: 'Liều cao một lần mỗi ngày không dùng cho người lọc máu.' });
const GHARIBIAN = { title: 'Gharibian KN, et al. J Antimicrob Chemother 2022;77:174-80', url: 'https://pubmed.ncbi.nlm.nih.gov/34613416/' };
const telavancinHd = x('care', '5 mg/kg mỗi 48 giờ, cho sau buổi lọc', { mgPerKg: 5, per: '48 giờ', from: GHARIBIAN, basis: 'Nghiên cứu dược động học ở người thận nhân tạo: một buổi lọc 3,5 giờ lấy đi khoảng một phần ba lượng thuốc trong cơ thể. Nhãn FDA ghi không đủ dữ liệu để khuyến cáo liều.' });
const telavancinPd = x('care', '5 mg/kg mỗi 48 giờ', { mgPerKg: 5, per: '48 giờ', from: GHARIBIAN, derived: true, basis: 'Chưa có nghiên cứu ở lọc màng bụng; ứng dụng lấy liều của thận nhân tạo, bỏ phần căn giờ lọc.' });
const EARLE = { title: 'Earle W, et al. BMJ Case Rep 2021;14:e243849', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8378394/' };
const plazomicinHd = x('care', '10 mg/kg mỗi 48 giờ, cho sau buổi lọc, chỉnh theo nồng độ (đáy dưới 3 mcg/mL)', { mgPerKg: 10, per: '48 giờ', from: EARLE, basis: 'Nhãn FDA không nêu liều cho người lọc máu. Báo cáo ca dùng mức này kèm đo nồng độ ở người thận nhân tạo.' });
const plazomicinPd = { ...plazomicinHd, dose: '10 mg/kg mỗi 48 giờ, chỉnh theo nồng độ (đáy dưới 3 mcg/mL)', derived: true, basis: 'Chưa có dữ liệu ở lọc màng bụng; ứng dụng lấy liều của thận nhân tạo. Bắt buộc đo nồng độ.' };
const DAPSONE_BASIS = 'Nhãn và tài liệu không nêu mức chỉnh liều. Dapsone chuyển hóa chủ yếu ở gan; báo cáo ca cho thấy thận nhân tạo thanh thải thuốc khoảng 62 mL/phút nên nên cho sau buổi lọc. Theo dõi tán huyết và methemoglobin.';
const GHANNOUM = { title: 'Ghannoum M, et al. Clin Toxicol 2016;54:886-9', url: 'https://pubmed.ncbi.nlm.nih.gov/27424534/' };
const LUCAS = { title: 'Lucas GM, et al. Clin Infect Dis 2014;59:e96-138', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4271038/' };
const MOLTO = { title: 'Moltó J, et al. J Antimicrob Chemother 2022;77:1989-91', url: 'https://pubmed.ncbi.nlm.nih.gov/35425985/' };
const GUPTA = { title: 'Gupta SK, et al. AIDS 2025;39:356-8', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11864889/' };
const CHAN = { title: 'Chan KE, et al. Circulation 2015;131:972-9', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4363265/' };
const HANSET = { title: 'Hanset N, et al. Clin Kidney J 2019;12:376-9', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6448051/' };
const KAMEL = { title: 'Kamel KS, et al. J Nephrol 2025', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12166007/' };

const PD_FROM_HD = { derived: true, basis: 'Nguồn không nêu liều cho lọc màng bụng; ứng dụng lấy liều của thận nhân tạo, bỏ phần căn giờ lọc. Lọc màng bụng lấy thuốc đi ít hơn nên theo dõi tác dụng phụ.' };

const levo250 = dose('250 mg mỗi 48 giờ', { derived: true, basis: 'Nguồn không nêu riêng liều khi lọc máu cho mức 250 mg. Đây là liều ở bậc ClCr dưới 20.' });
const enoxaparinAny = last('', { kind: 'care', derived: true, basis: 'Nhãn không nêu riêng liều khi lọc máu. Đây là liều ở bậc ClCr dưới 30. Nhãn ghi AUC ở người thận nhân tạo cao gấp hai lần nhóm chứng, nguy cơ chảy máu tăng.' });
const rivaroxabanHd = last('', { kind: 'care', basis: 'Nhãn ghi liều này cho nồng độ thuốc tương đương nghiên cứu gốc, chưa có dữ liệu về hiệu quả và chảy máu ở người lọc máu.' });
const rivaroxabanPd = last('', { kind: 'care', derived: true, basis: 'Nhãn chỉ nêu thận nhân tạo ngắt quãng, chưa có dữ liệu cho lọc màng bụng. Đây là liều ở bậc ClCr thấp nhất.' });
const tail = mg => ({ hd: last(`, thêm ${mg} mg sau mỗi buổi lọc 4 giờ`) });
const NO_PD = x('nodata', 'Nhãn ghi không đủ thông tin để khuyến cáo khi lọc màng bụng');

export const FDA_DIALYSIS = {
  amoxicillin: { '*': { hd: dose('500 mg hoặc 250 mg mỗi 24 giờ, tùy mức độ nặng, thêm một liều trong buổi lọc và một liều cuối buổi lọc') } },
  amoxclav: { '*': { hd: dose('500/125 mg hoặc 250/125 mg mỗi 24 giờ, tùy mức độ nặng, thêm một liều trong buổi lọc và một liều cuối buổi lọc') } },
  piptazo: {
    std: { hd: dose('2,25 g mỗi 12 giờ, thêm 0,75 g sau mỗi buổi lọc'), pd: dose('2,25 g mỗi 12 giờ') },
    hap: { hd: dose('2,25 g mỗi 8 giờ, thêm 0,75 g sau mỗi buổi lọc'), pd: dose('2,25 g mỗi 8 giờ') },
  },
  cefuroxime: { d250: { hd: last(', thêm 250 mg cuối mỗi buổi lọc') }, d500: { hd: last(', thêm 500 mg cuối mỗi buổi lọc') } },
  cefprozil: { '*': { hd: AFTER } },
  cefdinir: { '*': { hd: dose('300 mg cách ngày, thêm 300 mg cuối mỗi buổi lọc') } },
  cefpodoxime: Object.fromEntries([100, 200, 400].map(n => [`d${n}`, { hd: dose(`${n} mg x 3 lần/tuần, sau buổi lọc`) }])),
  cefixime: { std: { hd: dose('260 mg mỗi ngày, dạng hỗn dịch'), pd: LAST } },
  cefuroximeiv: { std: { hd: last(', thêm 750 mg cuối mỗi buổi lọc') } },
  cefoxitin: { std: { hd: last(', thêm 1 đến 2 g sau mỗi buổi lọc') } },
  cefotetan: {
    std: { hd: dose('Ngày không lọc 250 đến 500 mg mỗi 24 giờ, ngày lọc 500 mg đến 1 g') },
    life: { hd: dose('Ngày không lọc 750 mg mỗi 24 giờ, ngày lọc 1,5 g') },
  },
  ceftazidime: { '*': { hd: dose('Liều nạp 1 g, sau đó 1 g sau mỗi buổi lọc'), pd: dose('Liều nạp 1 g, sau đó 500 mg mỗi 24 giờ') } },
  cefepime: Object.fromEntries([['uti05', '500 mg'], ['uti1', '1 g'], ['uti2', '2 g'], ['fn', '2 g']].map(([id, pd]) => [id, {
    hd: dose(id === 'fn' ? '1 g mỗi 24 giờ, ngày lọc cho sau buổi lọc' : '1 g ngày 1, sau đó 500 mg mỗi 24 giờ, ngày lọc cho sau buổi lọc'), pd: dose(`${pd} mỗi 48 giờ`),
  }])),
  ceftaroline: { std: { hd: AFTER } },
  ceftobiprole: { '*': { hd: AFTER } },
  ceftolozane: {
    cuti: { hd: dose('Liều nạp 750 mg, sau đó 150 mg mỗi 8 giờ, ngày lọc cho ngay sau buổi lọc'), pd: dose('Liều nạp 750 mg, sau đó 150 mg mỗi 8 giờ', PD_FROM_HD) },
    hap: { hd: dose('Liều nạp 2,25 g, sau đó 450 mg mỗi 8 giờ, ngày lọc cho ngay sau buổi lọc'), pd: dose('Liều nạp 2,25 g, sau đó 450 mg mỗi 8 giờ', PD_FROM_HD) },
  },
  ceftazavi: { std: { hd: dose('0,94 g mỗi 48 giờ (ClCr từ 5 trở xuống) hoặc mỗi 24 giờ (ClCr 6 đến 15), ngày lọc cho sau buổi lọc') } },
  cefiderocol: { std: { hd: last(', ngày lọc cho ngay sau buổi lọc') } },
  ertapenem: { std: { hd: last('. Nếu đã dùng trong 6 giờ trước buổi lọc, thêm 150 mg sau buổi lọc') } },
  imipenem: {
    d500q6: { hd: dose('200 mg mỗi 6 giờ, ngày lọc cho sau buổi lọc'), pd: NO_PD },
    ...Object.fromEntries(['d1000q8', 'd1000q6'].map(id => [id, { hd: dose('500 mg mỗi 12 giờ, ngày lọc cho sau buổi lọc'), pd: NO_PD }])),
  },
  imirel: { std: {
    hd: dose('0,5 g mỗi 6 giờ, ngày lọc cho sau buổi lọc'),
    pd: x('care', '0,5 g mỗi 6 giờ', { derived: true, basis: 'Nhãn ghi không đủ thông tin để khuyến cáo khi lọc màng bụng; ứng dụng lấy liều của thận nhân tạo. Lọc màng bụng lấy thuốc đi ít hơn nên theo dõi dấu hiệu quá liều, nhất là co giật, và cân nhắc giãn khoảng cách liều.' }),
  } },
  merovab: { cuti: { hd: AFTER } },
  aztreonam: { uti: { hd: LAST }, mod: { hd: LAST }, severe: { hd: last(', thêm 250 mg sau mỗi buổi lọc') } },
  aztavi: { ciai: { hd: AFTER } },
  ciprofloxacin: { '*': both(dose('250 đến 500 mg mỗi 24 giờ, sau khi lọc')) },
  levofloxacin: {
    ...Object.fromEntries(['uti750', 'lung750'].map(id => [id, both(dose('750 mg liều đầu, sau đó 500 mg mỗi 48 giờ'))])),
    ...Object.fromEntries(['cbp', 'lung500'].map(id => [id, both(dose('500 mg liều đầu, sau đó 250 mg mỗi 48 giờ'))])),
    uti250: both(levo250), cystitis: both(levo250),
  },
  gentamicin: { '*': { hd: dose(`1 đến 1,7 mg/kg cuối mỗi buổi lọc, tùy mức độ nặng, ${TROUGH}`, { mgPerKg: [1, 1.7], per: 'buổi lọc' }) } },
  vancomycin: { std: { hd: vancomycinHd, pd: dose('Liều đầu 15 mg/kg, sau đó 1,9 mg/kg mỗi 24 giờ, chỉnh theo nồng độ', { firstMgPerKg: 15, mgPerKg: 1.9, per: 'ngày', basis: 'Nhãn nêu liều này cho người vô niệu.' }) } },
  telavancin: { std: { hd: telavancinHd, pd: telavancinPd } },
  plazomicin: { cuti: { hd: plazomicinHd, pd: plazomicinPd } },
  dalbavancin: { single: { hd: x('usual', '1500 mg một liều duy nhất, không phụ thuộc giờ lọc') } },
  daptomycin: { '*': { hd: AFTER, pd: LAST } },
  acyclovir: { '*': { hd: last(', thêm một liều sau mỗi buổi lọc'), pd: LAST } },
  acycloviriv: { '*': { hd: last(', thêm một liều sau mỗi buổi lọc'), pd: LAST } },
  valacyclovir: { '*': { hd: AFTER, pd: LAST } },
  famciclovir: {
    zoster: { hd: dose('250 mg sau mỗi buổi lọc') }, sup: { hd: dose('125 mg sau mỗi buổi lọc') }, hiv: { hd: dose('250 mg sau mỗi buổi lọc') },
    gh: { hd: dose('250 mg một liều duy nhất, sau buổi lọc') }, labial: { hd: dose('250 mg một liều duy nhất, sau buổi lọc') },
  },
  ganciclovir: {
    ind: { hd: dose('1,25 mg/kg x 3 lần/tuần, sau buổi lọc', { mgPerKg: 1.25 }) },
    main: { hd: dose('0,625 mg/kg x 3 lần/tuần, sau buổi lọc', { mgPerKg: 0.625 }) },
  },
  oseltamivir: {
    treat: { hd: dose('30 mg ngay, sau đó 30 mg sau mỗi buổi lọc, không quá 5 ngày'), pd: dose('30 mg một liều duy nhất') },
    proph: { hd: dose('30 mg ngay, sau đó 30 mg cách một buổi lọc một lần, sau lọc'), pd: dose('30 mg ngay, sau đó 30 mg mỗi tuần một lần') },
  },
  peramivir: { flu: {
    hd: dose('100 mg một liều duy nhất, sau buổi lọc', { basis: 'Nhãn ghi dùng theo chức năng thận, sau lọc máu. Đây là bậc thấp nhất trên nhãn (ClCr 10 đến 29).' }),
    pd: dose('100 mg một liều duy nhất', PD_FROM_HD),
  } },
  paxlovid: { covid: { hd: AFTER } },
  amantadine: { std: { hd: LAST } },
  entecavir: { '*': { hd: AFTER, pd: LAST } },
  adefovir: { hbv: { hd: dose('10 mg mỗi 7 ngày, sau buổi lọc'), pd: dose('10 mg mỗi 7 ngày', PD_FROM_HD) } },
  fluconazole: {
    vag: both(LAST),
    oro: { hd: dose('200 mg liều đầu, sau đó 100 mg sau mỗi buổi lọc, ngày không lọc 50 mg') },
    uti: { hd: dose('50 đến 200 mg sau mỗi buổi lọc, ngày không lọc 25 đến 100 mg') },
    crypto: { hd: dose('400 mg liều đầu, sau đó 200 mg sau mỗi buổi lọc, ngày không lọc 100 mg') },
  },
  tenofovir: { std: {
    hd: dose('300 mg mỗi 7 ngày hoặc sau tổng cộng khoảng 12 giờ lọc máu, cho sau buổi lọc'),
    pd: x('care', '300 mg mỗi 7 ngày', { from: LUCAS, derived: true, basis: 'Hướng dẫn của IDSA ghi chưa rõ liều khi lọc màng bụng, cần giảm liều và dùng thận trọng; ứng dụng lấy liều của thận nhân tạo. Theo dõi chức năng ống thận và phosphat máu.' }),
  } },
  emtricitabine: { hiv: { hd: AFTER } },
  lamivudine: { hiv: both(last(' (không thêm liều sau lọc)')) },
  enoxaparin: { '*': both(enoxaparinAny) },
  rivaroxaban: { af: { hd: rivaroxabanHd, pd: rivaroxabanPd }, cad: { hd: rivaroxabanHd, pd: rivaroxabanPd } },
  dabigatran: { '*': both(x('avoid', 'Không dùng', { from: CHAN, basis: 'Nhãn ghi không khuyến cáo dùng cho người lọc máu. Nghiên cứu trên người thận nhân tạo bị rung nhĩ cho thấy nguy cơ chảy máu tăng 1,5 lần và tử vong do xuất huyết tăng 1,8 lần so với warfarin.' })) },
  eptifibatide: { '*': both(x('avoid', 'Chống chỉ định')) },
  atenolol: { '*': { hd: dose('25 đến 50 mg sau mỗi buổi lọc, theo dõi tại bệnh viện vì huyết áp có thể tụt mạnh') } },
  sotalol: { arr: both(x('care', '80 mg liều đầu, khoảng cách các liều sau cá thể hóa', { basis: 'Nhãn không nêu khoảng cách liều cụ thể khi lọc máu; thuốc bị lọc một phần.' })) },
  lisinopril: { '*': { hd: dose('2,5 mg x 1 lần/ngày') } },
  enalapril: { htn: { hd: dose('2,5 mg vào ngày lọc, ngày không lọc chỉnh theo đáp ứng huyết áp') } },
  gabapentin: Object.fromEntries([['g300', 125], ['g400', 150], ['g600', 200], ['g800', 250], ['g1200', 350]].map(([id, mg]) => [id, tail(mg)])),
  pregabalin: Object.fromEntries([['p150', '25 hoặc 50'], ['p300', '50 hoặc 75'], ['p450', '75 hoặc 100'], ['p600', '100 hoặc 150']].map(([id, mg]) => [id, tail(mg)])),
  levetiracetam: { std: { hd: dose('500 đến 1000 mg mỗi 24 giờ, thêm 250 đến 500 mg sau mỗi buổi lọc'), pd: dose('500 đến 1000 mg mỗi 24 giờ') } },
  topiramate: { '*': { hd: last('. Có thể cần thêm liều bổ sung khi lọc máu (nhãn không nêu số)') } },
  lacosamide: { std: { hd: last(', thêm tối đa 50% liều sau buổi lọc 4 giờ') } },
  memantine: { ad: both(x('care', '5 mg x 2 lần/ngày', { derived: true, basis: 'Nhãn ghi chưa có khuyến cáo cho người suy thận nặng hoặc lọc máu. Đây là liều ở bậc ClCr 5 đến 29; thuốc thải chủ yếu qua thận nên theo dõi tác dụng phụ thần kinh.' })) },
  pramipexole: { pd: both(x('care', '0,125 mg x 1 lần/ngày', { from: HANSET, derived: true, basis: 'Nhãn không nêu liều khi lọc máu. Báo cáo ca cho thấy thanh thải rất thấp và nồng độ cao gấp 2 đến 4 lần bình thường, thuốc hầu như không bị lọc. Đây là liều khởi đầu ở bậc ClCr 15 đến 29, tăng rất chậm theo đáp ứng.' })) },
  tramadol: { pain: { hd: last(' (ngày lọc dùng như ngày thường)') } },
  varenicline: { smoke: { hd: dose('Tối đa 0,5 mg x 1 lần/ngày nếu dung nạp'), pd: dose('Tối đa 0,5 mg x 1 lần/ngày nếu dung nạp', { derived: true, basis: 'Nhãn chỉ nêu liều này cho thận nhân tạo; ứng dụng dùng cùng liều cho lọc màng bụng.' }) } },
  tadalafil: { prn: { hd: LAST } },
  allopurinol: {
    cancer: both(dose('50 mg mỗi 12 giờ hoặc 100 mg mỗi 24 giờ')),
    stone: both(x('care', '50 mg mỗi 12 giờ hoặc 100 mg mỗi 24 giờ, ngày lọc cho sau buổi lọc', { from: KAMEL, derived: true, basis: 'Nhãn chỉ nêu mức liều này cho người lọc máu ở chỉ định tăng acid uric do ung thư, không nêu cho sỏi. Tổng quan về gút ở người lọc máu khuyên cho thuốc sau buổi lọc và dò liều theo acid uric máu.' })),
  },
  colchicine: { pro: both(dose('Khởi đầu 0,3 mg x 2 lần/tuần')), flare: both(dose('0,6 mg một liều duy nhất, không lặp lại trong 2 tuần')) },
  sitagliptin: { t2d: both(last(', không phụ thuộc giờ lọc')) },
  alogliptin: { t2d: { hd: last(', không phụ thuộc giờ lọc'), pd: last('', { kind: 'care', derived: true, basis: 'Nhãn ghi thuốc chưa được nghiên cứu ở người lọc màng bụng. Đây là liều ở bậc ClCr thấp nhất.' }) } },
  metoclopramide: { '*': both(LAST) },
};

const HD_LABEL = {
  nevirapine: labelOf('Nevirapine (Aurobindo)', '08/10/2026', '5f6c3eed-2a5d-46ed-9a7c-59715f338a15'),
  linezolid: labelOf('Linezolid (Sun)', '11/12/2026', '870c9600-04d5-4b44-a5b5-02252a310f22'),
  raltegravir: labelOf('Raltegravir (A-S Medication Solutions)', '08/12/2026', 'a74c27fa-1240-4259-bcfc-11f2db158ddd'),
  atazanavir: labelOf('Reyataz (Bristol-Myers Squibb)', '19/11/2026', '165cff62-b284-4a27-a65d-9ec8a5bfcdd8'),
  odefsey: labelOf('Odefsey (Gilead)', '10/12/2026', 'ea3b9ec8-e04a-412c-8b3f-e5cbc7e641d5'),
  descovy: labelOf('Descovy (Gilead)', '10/12/2026', '06f66e98-e6ee-4538-9506-6c1282cc14c1'),
};
const oneTablet = (from, basis) => ({ hd: x('usual', '1 viên mỗi 24 giờ, ngày lọc cho sau buổi lọc', { from, basis }) });
const DTG = { kind: 'care', derived: true, basis: 'Nhãn FDA ghi chưa đủ thông tin về liều khi lọc máu; thuốc gắn protein cao nên ít bị lọc. Đây là liều thường.' };
const gentamicinPd = dose('1 mg/kg x 3 lần/tuần, chỉnh theo nồng độ', { mgPerKg: 1, derived: true, basis: 'Tài liệu nêu liều này ở mức phối hợp. Liều cao một lần mỗi ngày không dùng cho người lọc máu.' });
const tobramycinPd = dose('0,3 đến 0,75 mg/kg mỗi 24 đến 48 giờ, chỉnh theo nồng độ', { mgPerKg: [0.3, 0.75], derived: true, basis: 'Tài liệu chỉ ghi chỉnh theo nồng độ khi lọc màng bụng. Đây là liều kinh nghiệm ở bậc ClCr dưới 10 của cách dùng nhiều lần mỗi ngày.' });
const tobramycinHd = { ...aminoglycosideHd, basis: 'Nebraska Medicine chỉ ghi chỉnh theo nồng độ.' };

const acinetobacter = x('care', '1,5 đến 3 g mỗi 24 giờ', { derived: true, basis: 'Tài liệu không nêu mức chỉnh riêng cho Acinetobacter. Đây là liều lọc máu của mức chuẩn, có thể thấp hơn nhu cầu.' });

export const NM_DIALYSIS = {
  ampsulb: { acin: both(acinetobacter), crab: both(acinetobacter) },
  doravirine: { std: {
    hd: x('usual', '100 mg mỗi 24 giờ, ngày lọc cho sau buổi lọc', { from: MOLTO, basis: 'Nghiên cứu dược động học ở người thận nhân tạo cho thấy nồng độ doravirine tương đương người không lọc máu; buổi lọc lấy đi rất ít thuốc.' }),
    pd: x('usual', '100 mg mỗi 24 giờ', { from: MOLTO, derived: true, basis: 'Chưa có nghiên cứu ở lọc màng bụng; dữ liệu ở thận nhân tạo cho thấy không cần chỉnh liều.' }),
  } },
  juluca: { std: {
    hd: x('usual', '1 viên mỗi 24 giờ cùng bữa ăn, ngày lọc cho sau buổi lọc', { from: GUPTA, basis: 'Nghiên cứu dược động học ở người thận nhân tạo cho thấy nồng độ dolutegravir và rilpivirine đạt mức điều trị với liều thường.' }),
    pd: x('usual', '1 viên mỗi 24 giờ cùng bữa ăn', { from: GUPTA, derived: true, basis: 'Chưa có nghiên cứu ở lọc màng bụng; cả hai thuốc gắn protein cao nên ít bị lọc.' }),
  } },
  evotaz: { std: { pd: last('', { kind: 'care', derived: true, basis: 'Tài liệu không nêu riêng lọc màng bụng; với thận nhân tạo thì không khuyến cáo dùng.' }) } },
  levofloxacin: { d250: both(levo250) },
  sulfadiazine: { std: both(x('reduce', '1 đến 1,5 g mỗi 24 giờ', { from: LUCAS, basis: 'Tài liệu của Nebraska Medicine không có dữ liệu. Hướng dẫn của IDSA nêu mức này cho ClCr dưới 10 hoặc thận nhân tạo; uống nhiều nước và theo dõi tinh thể niệu.' })) },
  dapsone: { std: {
    hd: x('usual', '50 đến 100 mg mỗi 24 giờ, ngày lọc cho sau buổi lọc', { from: GHANNOUM, derived: true, basis: DAPSONE_BASIS }),
    pd: x('usual', '50 đến 100 mg mỗi 24 giờ', { from: GHANNOUM, derived: true, basis: DAPSONE_BASIS }),
  } },
  letermovir: { '*': both(x('usual', '480 mg mỗi 24 giờ, ưu tiên đường uống', { from: RRT_SOURCE, derived: true, basis: 'Nhãn ghi không đủ dữ liệu cho người lọc máu, nhưng dưới 2% thuốc thải qua thận, AUC chỉ tăng 1,4 lần khi suy thận nặng, và Nebraska Medicine xếp letermovir vào nhóm không cần chỉnh liều khi lọc máu liên tục. Dạng tiêm chứa hydroxypropyl betadex có thể tích lũy.' })) },
  maribavir: { std: both(x('usual', '400 mg mỗi 12 giờ', { derived: true, basis: 'Nhãn ghi chưa nghiên cứu ở người bệnh thận giai đoạn cuối, nhưng thuốc gắn protein 98% và chuyển hóa ở gan nên nhãn ghi lọc máu khó làm giảm nồng độ đáng kể.' })) },
  stavudine: { w60: { pd: x('reduce', '20 mg mỗi 24 giờ', PD_FROM_HD) }, u60: { pd: x('reduce', '15 mg mỗi 24 giờ', PD_FROM_HD) } },
  peramivir: { severe: { hd: x('reduce', '100 mg mỗi 24 giờ, sau buổi lọc', { derived: true, basis: 'Tài liệu dẫn sang hướng dẫn khác. Đây là liều ở bậc ClCr 10 đến 29 của chính phác đồ này, cho sau buổi lọc.' }), pd: x('reduce', '100 mg mỗi 24 giờ', PD_FROM_HD) } },
  gentamicin: { ext7: { hd: aminoglycosideHd, pd: gentamicinPd }, ext5: { hd: aminoglycosideHd, pd: gentamicinPd } },
  tobramycin: { ext7: { hd: aminoglycosideHd, pd: tobramycinPd }, ext5: { hd: aminoglycosideHd, pd: tobramycinPd }, trad: { hd: tobramycinHd, pd: tobramycinPd } },
  vancomycin: { std: { hd: { ...vancomycinHd, basis: 'Nebraska Medicine dẫn sang quy trình riêng, không có trong tệp.' } } },
  telavancin: { std: { hd: telavancinHd, pd: telavancinPd } },
  linezolid: { std: { hd: x('usual', '600 mg mỗi 12 giờ, ngày lọc cho sau buổi lọc', { from: HD_LABEL.linezolid }) } },
  nevirapine: { std: {
    hd: x('raise', '200 mg mỗi 24 giờ trong 14 ngày, sau đó 200 mg mỗi 12 giờ, thêm 200 mg sau mỗi buổi lọc', { from: HD_LABEL.nevirapine }),
    pd: x('usual', '200 mg mỗi 24 giờ trong 14 ngày, sau đó 200 mg mỗi 12 giờ', { from: LUCAS, derived: true, basis: 'Hướng dẫn của IDSA ghi nhóm NNRTI không cần chỉnh liều ở bệnh thận mạn và bệnh thận giai đoạn cuối; không cần liều thêm sau thay dịch.' }),
  } },
  raltegravir: { '*': { hd: last(', không uống ngay trước buổi lọc', { from: HD_LABEL.raltegravir }) } },
  dolutegravir: { '*': both(last('', DTG)) },
  atazanavir: { '*': { hd: x('care', '300 mg kèm ritonavir 100 mg mỗi 24 giờ, chỉ cho người chưa từng điều trị', { from: HD_LABEL.atazanavir, basis: 'Không khuyến cáo ở người thận nhân tạo đã từng điều trị ARV.' }) } },
  odefsey: { std: oneTablet(HD_LABEL.odefsey) },
  descovy: { std: oneTablet(HD_LABEL.descovy, 'Chưa xác lập độ an toàn khi dùng cùng thuốc ức chế protease có ritonavir hoặc cobicistat.') },
};
