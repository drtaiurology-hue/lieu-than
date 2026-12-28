// Thuốc và thai kỳ. Mỗi thuốc có một câu trả lời, lấy từ mục 8.1 của nhãn FDA (hoặc hướng dẫn chuyên ngành khi ghi rõ).
// kind: 'ok' dùng được khi có chỉ định; 'care' chỉ dùng khi lợi ích vượt nguy cơ; 'avoid' tránh dùng.
// Phần này nói về an toàn cho thai, không thay cho liều theo chức năng thận ở trên.

const L = (name, date, id) => ({ title: `Nhãn FDA, ${name}, bản ${date}`, url: `https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=${id}` });
const ACOG = { title: 'ACOG Committee Opinion 717, Obstet Gynecol 2017;130:e150-2', url: 'https://pubmed.ncbi.nlm.nih.gov/28832488/' };
const LANCET_ART = { title: 'Dellicour S, et al. Lancet 2023;401:118-30', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9874756/' };

const e = (kind, text, from) => ({ kind, text, from });
const group = (ids, entry) => Object.fromEntries(ids.map(id => [id, entry]));

const PENICILLIN = e('ok', 'Penicillin qua được rau thai. Nghiên cứu trên động vật và kinh nghiệm lâu dài ở người không thấy tăng dị tật. Nhãn xếp nhóm B và ghi chỉ dùng khi thật cần vì chưa có nghiên cứu đối chứng ở phụ nữ mang thai.',
  L('Amoxicillin/clavulanate (NuCare)', '17/12/2026', '36efc48d-f5cf-fdb4-e063-6294a90a720b'));
const CEPH = e('ok', 'Dữ liệu dịch tễ nhiều thập niên với cephalosporin không thấy tăng dị tật lớn, sẩy thai hay kết cục xấu cho mẹ và thai. Đây là nhóm kháng sinh thường dùng nhất trong thai kỳ.',
  L('Cephalexin (Bryant Ranch)', '23/12/2026', 'a8f14231-5d43-46f7-ba1f-d6de8162d5e7'));
const QUINOLONE = e('care', 'Dữ liệu quan sát nhiều thập niên với ciprofloxacin và levofloxacin không thấy tăng dị tật lớn hay sẩy thai, nhưng nhóm quinolon gây tổn thương sụn khớp trên động vật non nên chỉ dùng khi không có lựa chọn phù hợp khác.',
  L('Ciprofloxacin (St. Mary\u2019s)', '09/12/2026', '5bb4a02e-d5ce-7132-e063-6394a90a3010'));
const AMINOGLYCOSIDE = e('care', 'Hộp cảnh báo: aminoglycosid có thể gây hại cho thai. Đã có báo cáo điếc bẩm sinh hai bên không hồi phục ở con của người mẹ dùng streptomycin. Chỉ dùng khi nhiễm khuẩn nặng và không có lựa chọn khác, theo dõi nồng độ thuốc chặt.',
  L('Gentamicin (Henry Schein)', '02/11/2026', '84f6eb1c-a287-489a-8c3e-aa5954cf1992'));
const TETRACYCLINE = e('avoid', 'Tetracyclin qua rau thai, gây đổi màu răng vĩnh viễn và ức chế tạm thời sự phát triển xương khi dùng từ nửa sau thai kỳ; động vật có độc tính phôi. Chọn thuốc khác, trừ khi không còn lựa chọn nào.',
  L('Doxycycline (JG Pharma)', '23/12/2026', '10b8bf71-4311-41e8-a891-bab8bc86863f'));
const COBICISTAT = e('avoid', 'Không khuyến cáo dùng trong thai kỳ: nồng độ cobicistat và thuốc đi kèm giảm mạnh trong ba tháng giữa và cuối, nguy cơ thất bại điều trị và lây truyền cho con. Chuyển sang phác đồ khác khi có thai.',
  L('Genvoya (Gilead)', '04/12/2026', '34784acf-15ed-4715-b504-eb30430518e9'));
const DOAC = e('avoid', 'Thuốc chống đông đường uống thế hệ mới chưa đủ dữ liệu ở thai kỳ, qua được rau thai và làm tăng nguy cơ chảy máu cho mẹ và thai, lại không có thuốc giải sẵn có. Heparin trọng lượng phân tử thấp là lựa chọn trong thai kỳ.',
  L('Pradaxa (Boehringer Ingelheim)', '01/12/2026', '9ac0a64a-8666-45f7-9d4f-40fd894f7e6d'));
const RAS = e('avoid', 'Hộp cảnh báo: thuốc tác động hệ renin angiotensin dùng trong ba tháng giữa và cuối làm giảm chức năng thận của thai, gây thiểu ối, thiểu sản phổi, biến dạng xương, vô niệu, suy thận và tử vong sơ sinh. Ngừng thuốc ngay khi biết có thai.',
  L('Lisinopril (NuCare)', '08/12/2026', '4aa518e1-d989-1fde-e054-00144ff88e88'));
const AZOLE = e('avoid', 'Azol kháng nấm đường toàn thân gây dị tật trên động vật ở mức phơi nhiễm gần liều người. Chỉ dùng khi nhiễm nấm xâm lấn đe dọa tính mạng và không có lựa chọn an toàn hơn; amphotericin B là lựa chọn thay thế trong thai kỳ.',
  L('Voriconazole (Glenmark)', '22/12/2026', '4cbac6ad-0faa-4181-a830-27a9f1536b7a'));
const GANCICLOVIR = e('avoid', 'Hộp cảnh báo: dựa trên dữ liệu động vật, thuốc có thể gây dị tật ở người. Ganciclovir gây độc cho mẹ và thai, chết phôi thai ở chuột nhắt và thỏ, gây quái thai ở thỏ ở mức phơi nhiễm gấp hai lần liều người.',
  L('Ganciclovir (Par Health)', '25/09/2026', '87afd103-6e64-444f-971d-0e732e9ae995'));
const NRTI_OK = e('ok', 'Dữ liệu từ Sổ bộ thai kỳ thuốc kháng retrovirus (APR) với hàng nghìn ca phơi nhiễm không thấy khác biệt về tỉ lệ dị tật lớn so với nền 2,7%. Đây là các thuốc nền thường dùng cho phụ nữ mang thai nhiễm HIV.',
  L('Emtricitabine/tenofovir disoproxil (Aurobindo)', '09/12/2026', '974d2ec8-1b51-4e69-991d-0d5dea8360f4'));
const DTG = e('ok', 'Hai nghiên cứu theo dõi kết cục sinh ở Botswana và Eswatini trên hơn 14.000 người cho thấy tỉ lệ dị tật ống thần kinh ở con của người dùng dolutegravir lúc thụ thai tương đương nhóm không dùng dolutegravir.',
  L('Tivicay (ViiV)', '25/08/2026', '63df5af3-b8ac-4e76-9830-2dbb340af922'));
const RPV = e('care', 'Nồng độ rilpivirine giảm khoảng 30 đến 40% trong thai kỳ. Dữ liệu APR trên hơn 550 ca phơi nhiễm ba tháng đầu không thấy tăng dị tật, nhưng phải theo dõi tải lượng virus chặt trong suốt thai kỳ.',
  L('Edurant (Janssen)', '28/08/2025', '03880372-2c68-45c6-a53a-f420c49541d6'));
const EFV = e('care', 'Có báo cáo hồi cứu dị tật ống thần kinh khi phơi nhiễm efavirenz trong ba tháng đầu và dị tật tương tự trên khỉ. Dữ liệu APR hiện không thấy khác biệt về dị tật chung, nhưng nhãn của viên phối hợp không khuyến cáo dùng trong ba tháng đầu.',
  L('Efavirenz (Aurobindo)', '01/12/2026', 'c5eedb5d-4cab-4056-a14a-ffdf67701355'));

export const PREGNANCY = {
  /* Penicillin */
  ...group(['amoxicillin', 'amoxclav', 'ampsulb', 'piptazo', 'peng', 'ampicillin', 'oxacillin', 'penv'], PENICILLIN),

  /* Cephalosporin */
  ...group(['cephalexin', 'cefadroxil', 'cefuroxime', 'cefprozil', 'cefdinir', 'cefpodoxime', 'cefixime',
    'cefazolin', 'cefuroximeiv', 'cefoxitin', 'cefotetan', 'cefotaxime', 'ceftazidime', 'cefepime',
    'ceftaroline', 'ceftobiprole', 'ceftolozane', 'ceftazavi', 'cefiderocol', 'ceftriaxone'], CEPH),

  /* Carbapenem, monobactam */
  ertapenem: e('ok', 'Dữ liệu hậu mãi ở người còn ít nhưng không thấy tín hiệu bất thường; trên chuột cống và khỉ không có dị tật ở mức phơi nhiễm quanh liều người.',
    L('Ertapenem (Apotex)', '01/12/2026', '468105b9-48b3-4477-82c7-e7fb92460e28')),
  meropenem: e('ok', 'Không thấy độc tính hay dị tật ở chuột cống và khỉ ở mức gấp khoảng 2,3 đến 2,4 lần liều tối đa cho người. Dữ liệu ở người chưa đủ để kết luận nhưng không có tín hiệu bất lợi.',
    L('Meropenem (Savior Lifetec)', '02/11/2026', '31dd2160-7dbd-51fa-e054-00144ff88e88')),
  imipenem: e('care', 'Quan sát thấy mất phôi ở khỉ dùng imipenem/cilastatin. Dữ liệu ở người không đủ để kết luận; chỉ dùng khi lợi ích vượt nguy cơ.',
    L('Imipenem/cilastatin (WG Critical Care)', '16/01/2025', '46f54df9-5afe-430c-aa19-0d84c2044b0b')),
  imirel: e('care', 'Mất phôi ở khỉ với imipenem/cilastatin và bất thường thai ở chuột nhắt với relebactam; nhãn yêu cầu báo cho thai phụ biết nguy cơ.',
    L('Recarbrio (Merck)', '09/12/2025', 'be32f468-738b-40df-a425-591e12f65159')),
  merovab: e('care', 'Thỏ dùng vaborbactam có dị tật (thừa thùy phổi, thông liên thất); nhãn yêu cầu báo cho thai phụ biết nguy cơ.',
    L('Vabomere (Melinta)', '27/02/2026', 'e237fd0f-3050-42a3-b43e-b6fb4824e93d')),
  sulopenem: e('care', 'Chuột nhắt mang thai có độc tính mẹ và tăng tỉ lệ khe hở vòm miệng ở thai. Chưa có dữ liệu ở người.',
    L('Orlynvah (Iterum)', '06/12/2025', '24c451c0-4cfb-37f3-e063-6394a90a895e')),
  aztreonam: e('ok', 'Aztreonam qua rau thai vào tuần hoàn thai. Nghiên cứu trên chuột cống và thỏ ở mức gấp 2,2 đến 2,9 lần liều người không thấy độc tính phôi thai hay quái thai.',
    L('Aztreonam (Hospira)', '20/11/2026', 'd4500795-3b07-4a7d-b432-73cafbb3dbc6')),
  aztavi: e('care', 'Báo cáo nhiều thập niên với aztreonam và khoảng một thập niên với avibactam không thấy tăng dị tật, nhưng chưa có dữ liệu riêng cho viên phối hợp ở thai phụ.',
    L('Emblaveo (AbbVie)', '24/06/2026', 'be1a6c99-d4b3-46d7-9e99-6e5f9fab556a')),

  /* Quinolon */
  ...group(['ciprofloxacin', 'ciproiv', 'levofloxacin', 'ofloxacin'], QUINOLONE),
  moxifloxacin: e('care', 'Chưa có dữ liệu ở người. Trên động vật, moxifloxacin không gây dị tật ở mức 0,24 đến 2,5 lần liều lâm sàng nhưng có độc tính thai ở liều cao hơn. Chỉ dùng khi không có lựa chọn phù hợp khác.',
    L('Moxifloxacin (Mylan)', '16/03/2026', 'c6fa4129-2f92-4179-ac5d-bb7b4a538789')),
  delafloxacin: e('care', 'Dữ liệu ở thai phụ còn quá ít để kết luận; trên chuột cống không thấy dị tật đến mức gấp 7 lần phơi nhiễm lâm sàng. Chỉ dùng khi không có lựa chọn khác.',
    L('Baxdela (Melinta)', '01/08/2025', 'fb77637a-88d9-4aea-958f-e270030ce30d')),

  /* Aminoglycosid, polymyxin */
  ...group(['gentamicin', 'amikacin', 'tobramycin'], AMINOGLYCOSIDE),
  plazomicin: e('care', 'Hộp cảnh báo: aminoglycosid có thể gây hại cho thai, đã có báo cáo điếc bẩm sinh hai bên không hồi phục với streptomycin. Chưa có dữ liệu riêng của plazomicin ở người.',
    L('Zemdri (Cipla)', '20/12/2024', 'eccf9fd9-53ac-4252-a106-5567b3a82a70')),
  ...group(['colistimethate', 'colistininh'], e('care', 'Colistimethat qua được hàng rào rau thai ở người. Chưa có nghiên cứu đối chứng ở thai phụ; trên thỏ có dị tật bàn chân khoèo ở liều 0,25 đến 0,55 lần liều người. Chỉ dùng khi lợi ích vượt nguy cơ.',
    L('Colistimethate sodium (Avet)', '04/11/2026', '6a335659-03b0-4a2d-9cd4-7dcf7da96fe6'))),
  polymyxinb: e('care', 'Nhãn ghi độ an toàn của thuốc trong thai kỳ ở người chưa được xác lập, chưa có nghiên cứu sinh sản trên động vật. Chỉ dùng khi không có lựa chọn khác.',
    L('Polymyxin B (Xellia)', '22/06/2026', 'b56f18c0-ef5e-4ed9-a5af-f79f3cd189b6')),

  /* Glycopeptid, lipopeptid */
  vancomycin: e('care', 'Một nghiên cứu có đối chứng ở thai phụ dùng vancomycin tĩnh mạch ba tháng giữa và cuối không thấy độc tính tai hay thận ở trẻ. Nhãn ghi chỉ dùng khi thật cần; đo nồng độ thuốc khi dùng kéo dài.',
    L('Vancomycin (Civica)', '22/11/2026', '7125a7f5-88dd-4cc2-8e8b-25fad1fc366f')),
  telavancin: e('avoid', 'Hộp cảnh báo độc tính phôi thai: telavancin gây dị tật chi và xương ở chuột cống, thỏ và lợn mini. Phải thử thai trước khi dùng cho người có khả năng mang thai; tránh dùng trong thai kỳ.',
    L('Vibativ (Cumberland)', '19/12/2025', '5359b759-db7c-4672-9e8a-59c93869bd91')),
  dalbavancin: e('care', 'Không thấy dị tật hay độc tính phôi thai ở chuột cống và thỏ ở mức phơi nhiễm tương đương lâm sàng, nhưng chưa có nghiên cứu ở thai phụ.',
    L('Dalbavancin (Long Grove)', '23/11/2026', '39c9013f-2c63-4369-9dc5-618d18f6ca1c')),
  daptomycin: e('care', 'Dữ liệu ở thai phụ còn ít. Trên chuột cống và thỏ dùng trong giai đoạn tạo cơ quan ở mức gấp 2 đến 4 lần liều 6 mg/kg không thấy bất thường phát triển.',
    L('Daptomycin (BluePoint)', '14/12/2026', 'd6c3df37-8481-46c2-8048-199bad37c933')),
  vancomycinpo: e('ok', 'Vancomycin uống hấp thu toàn thân rất ít. Dữ liệu đã công bố với vancomycin tĩnh mạch ba tháng giữa và cuối không thấy dị tật.',
    L('Vancomycin viên nang (Cameron)', '17/08/2026', 'bc737938-ae36-460b-a2a8-609f3fe59156')),

  /* Kháng sinh khác */
  ...group(['tmpsmx', 'trimethoprim'], e('care', 'Trimethoprim là chất đối kháng folat; vài nghiên cứu dịch tễ gợi ý tăng dị tật ống thần kinh, tim mạch và tiết niệu khi phơi nhiễm ba tháng đầu. ACOG cho rằng vẫn dùng được trong ba tháng đầu nếu không có kháng sinh thay thế phù hợp, và là lựa chọn hàng đầu cho nhiễm khuẩn tiết niệu ở ba tháng giữa và cuối. Tránh gần ngày sinh vì nguy cơ vàng da nhân. Bổ sung acid folic.',
    ACOG)),
  nitrofurantoin: e('care', 'Chống chỉ định từ tuần 38 đến 42, khi chuyển dạ hoặc sắp chuyển dạ, vì nguy cơ thiếu máu tán huyết ở trẻ sơ sinh. ACOG xem nitrofurantoin là lựa chọn hàng đầu cho nhiễm khuẩn tiết niệu ở ba tháng giữa và cuối, và chấp nhận được trong ba tháng đầu khi không có thuốc thay thế phù hợp.',
    ACOG),
  gepotidacin: e('care', 'Chưa có dữ liệu ở thai phụ. Trên chuột nhắt và chuột cống thấy giảm cân nặng thai và tăng tỉ lệ chết thai muộn ở mức phơi nhiễm dưới liều tối đa cho người.',
    L('Blujepa (GSK)', '10/02/2026', '80b57cfe-7819-4d95-a57d-014af42f118d')),
  clarithromycin: e('avoid', 'Nhãn ghi không khuyến cáo dùng clarithromycin cho phụ nữ mang thai trừ khi không có liệu pháp thay thế phù hợp: thuốc gây dị tật thai trên động vật.',
    L('Clarithromycin (Chartwell)', '09/12/2026', 'dea5bd78-7f93-4bc4-a2e4-1b021f5fe098')),
  azithromycin: e('ok', 'Dữ liệu y văn và hậu mãi nhiều thập niên không thấy tăng dị tật lớn, sẩy thai hay kết cục xấu cho mẹ và thai.',
    L('Azithromycin (Bionpharma)', '18/12/2026', 'a2754618-3df1-4b89-aa09-fdff4b71b7e4')),
  clindamycin: e('ok', 'Dùng toàn thân trong ba tháng giữa và cuối không làm tăng tỉ lệ dị tật trong các thử nghiệm ở thai phụ. Ba tháng đầu chỉ dùng khi thật cần vì chưa có nghiên cứu đối chứng.',
    L('Cleocin (Pharmacia & Upjohn)', '16/12/2026', 'df9a2a41-b132-4f43-8940-b2d773b1369a')),
  ...group(['doxycycline', 'minocycline'], TETRACYCLINE),
  omadacycline: e('avoid', 'Cùng nhóm tetracyclin: gây đổi màu răng sữa và ức chế tạm thời phát triển xương khi dùng từ ba tháng giữa. Dữ liệu ở thai phụ chưa đủ để đánh giá nguy cơ dị tật.',
    L('Nuzyra (Paratek)', '29/10/2026', '51591524-4703-44c6-8bde-dce3e6a463d1')),
  tigecycline: e('avoid', 'Cùng nhóm tetracyclin: gây đổi màu răng vĩnh viễn và ức chế tạm thời phát triển xương khi dùng từ ba tháng giữa. Chưa có dữ liệu ở thai phụ.',
    L('Tigecycline (Meitheal)', '17/02/2026', '6e9a34af-8dee-4ba2-9157-2f5cb46958a9')),
  linezolid: e('care', 'Báo cáo đã công bố và hậu mãi không thấy tăng dị tật, sẩy thai hay kết cục xấu. Trên chuột nhắt có độc tính phôi ở mức gấp khoảng 6,5 lần phơi nhiễm người.',
    L('Linezolid (Sun)', '11/12/2026', '870c9600-04d5-4b44-a5b5-02252a310f22')),
  tedizolid: e('care', 'Dựa trên nghiên cứu sinh sản ở động vật, thuốc có thể gây hại cho thai: độc tính phát triển ở chuột nhắt và chuột cống. Dữ liệu ở thai phụ chưa đủ.',
    L('Sivextro (Merck)', '27/02/2026', '75672079-589f-451a-bdbf-eaebcfcc80a9')),
  metronidazole: e('care', 'Dữ liệu hơn 5000 thai phụ, nhiều ca phơi nhiễm ba tháng đầu, phần lớn không thấy tăng dị tật; một nghiên cứu thấy tăng nguy cơ khe hở môi. Tránh dùng liều cao một lần trong thai kỳ; thường vẫn dùng được khi có chỉ định rõ.',
    L('Metronidazole (St. Mary\u2019s)', '18/12/2026', '60689b96-cb58-925a-e053-2a91aa0a32a3')),
  fosfomycin: e('ok', 'Fosfomycin qua được rau thai; không gây quái thai ở chuột cống đến liều 1000 mg/kg/ngày. Nhãn ghi chỉ dùng khi thật cần, nhưng đây là một lựa chọn liều đơn thường dùng cho viêm bàng quang ở thai phụ.',
    L('Fosfomycin tromethamine (ANI)', '10/09/2026', '36bca22f-49ea-42ce-926b-035c42eb6038')),
  fidaxomicin: e('ok', 'Hấp thu toàn thân rất ít. Nghiên cứu phôi thai ở chuột cống và thỏ không thấy hại thai ở mức phơi nhiễm gấp từ 65 lần lâm sàng; dữ liệu ở thai phụ còn ít.',
    L('Fidaxomicin (American Health Packaging)', '16/12/2026', '66e9bbd2-b4e6-4967-b525-26a0419fc719')),
  sulfadiazine: e('care', 'Sulfonamid làm tăng nguy cơ vàng da nhân nên tránh dùng khi gần ngày sinh. Trong điều trị toxoplasma bẩm sinh, sulfadiazine phối hợp pyrimethamine vẫn được dùng từ ba tháng giữa, kèm acid folinic.',
    ACOG),

  /* Lao, phong, ký sinh trùng */
  isoniazid: e('ok', 'Nhãn ghi nên dùng isoniazid để điều trị lao hoạt động trong thai kỳ vì lợi ích vượt nguy cơ cho thai. Bổ sung pyridoxin.',
    L('Isoniazid (Bryant Ranch)', '16/02/2026', '03bf3bd5-64f9-4491-89fd-96c5c10d0129')),
  rifampin: e('ok', 'Dữ liệu nhiều thập niên không thấy liên quan với dị tật lớn hay sẩy thai, dù gây quái thai ở loài gặm nhấm liều cao. Dùng trong vài tuần cuối thai kỳ có thể gây xuất huyết sau sinh cho mẹ và con, cần vitamin K.',
    L('Rifampin (American Health Packaging)', '23/09/2026', '50f706f9-5003-4e15-bece-85b6213b1f5c')),
  ethambutol: e('care', 'Có báo cáo bất thường mắt ở trẻ sinh ra từ người mẹ điều trị lao có ethambutol, và thuốc gây quái thai trên chuột nhắt, chuột cống. Chỉ dùng khi lợi ích vượt nguy cơ, tức khi cần điều trị lao.',
    L('Ethambutol (REMEDYREPACK)', '13/10/2026', 'e0d4a594-d3e0-47b0-9f11-f4dbd4552d5a')),
  pyrazinamide: e('care', 'Chưa có nghiên cứu sinh sản trên động vật và chưa biết thuốc có gây hại cho thai hay không. Nhãn ghi chỉ dùng khi thật cần; nhiều hướng dẫn quốc tế vẫn dùng pyrazinamide trong phác đồ lao ở thai phụ.',
    L('Pyrazinamide (ANI)', '02/03/2026', '262d8829-728c-48db-b89b-88d13b87e684')),
  rifabutin: e('care', 'Chưa có nghiên cứu đối chứng ở thai phụ. Trên chuột cống và thỏ đến mức gấp 6 đến 13 lần liều người không thấy quái thai. Chỉ dùng khi lợi ích vượt nguy cơ.',
    L('Rifabutin (Marlex)', '01/12/2026', 'df7d4103-42e4-4e4f-e053-2a95a90a8ce8')),
  dapsone: e('care', 'Kinh nghiệm rộng nhưng không đối chứng và hai khảo sát đã công bố không thấy dapsone làm tăng dị tật khi dùng ở mọi giai đoạn thai kỳ. Nhãn ghi chỉ dùng khi thật cần; theo dõi tán huyết và bổ sung folat.',
    L('Dapsone (Everest Life Sciences)', '29/10/2026', '1d026bb6-05da-e9cf-e063-6394a90a2485')),
  atovaquone: e('care', 'Dữ liệu hậu mãi ở thai phụ chưa đủ để kết luận; trên chuột cống và thỏ không thấy độc tính phát triển. Thai phụ nhiễm HIV mắc viêm phổi do Pneumocystis có nguy cơ kết cục xấu cao nên cần điều trị.',
    L('Atovaquone (Bionpharma)', '18/12/2026', 'bff4f4fc-6307-f414-e053-2a95a90ac0de')),
  pentamidine: e('care', 'Chưa có nghiên cứu đối chứng ở thai phụ; pentamidine tiêm tĩnh mạch gây chết phôi ở chuột cống liều 4 mg/kg/ngày. Nhãn ghi chỉ dùng khi thật cần.',
    L('Pentamidine (XGen)', '07/10/2026', '490a231d-bb24-403d-9733-1a562ecd5917')),
  primaquine: e('avoid', 'Chống chỉ định trong thai kỳ: thuốc có thể gây thiếu máu tán huyết ở thai thiếu G6PD, kể cả khi mẹ có G6PD bình thường. Phải thử thai trước khi dùng cho người có khả năng mang thai.',
    L('Primaquine (PD-Rx)', '12/05/2026', '3f16166d-678e-51aa-e054-00144ff88e88')),
  pyrimethamine: e('care', 'Chất đối kháng folat, chưa có nghiên cứu đối chứng ở thai phụ. Nhãn ghi chỉ dùng khi lợi ích vượt nguy cơ và khuyến cáo mạnh việc dùng kèm acid folinic.',
    L('Pyrimethamine (Aurobindo)', '19/01/2024', '7aca002e-a538-4715-9121-a17bdb7f200c')),
  artemether: e('ok', 'Dữ liệu lâm sàng và cảnh giác dược không thấy liên quan giữa artemether/lumefantrine và dị tật lớn hay sẩy thai. Phân tích gộp dữ liệu từng bệnh nhân trên hơn 34.000 thai kỳ cũng không thấy tăng nguy cơ khi dùng dẫn chất artemisinin trong ba tháng đầu.',
    LANCET_ART),
  artesunate: e('ok', 'Artesunat tĩnh mạch là điều trị được khuyến cáo cho sốt rét nặng ở mọi giai đoạn thai kỳ vì sốt rét nặng nguy hiểm hơn nhiều so với nguy cơ của thuốc. Phân tích gộp dữ liệu từng bệnh nhân không thấy tăng dị tật hay sẩy thai khi dùng dẫn chất artemisinin ở ba tháng đầu.',
    LANCET_ART),

  /* Kháng virus, kháng nấm */
  ...group(['acyclovir', 'acycloviriv', 'valacyclovir', 'famciclovir'], e('ok', 'Sổ bộ thai kỳ theo dõi 749 thai kỳ phơi nhiễm acyclovir toàn thân trong ba tháng đầu không thấy tăng dị tật so với dân số chung; dữ liệu nhiều thập niên với valacyclovir cũng không thấy nguy cơ. Nhiễm herpes không điều trị có nguy cơ cho thai.',
    L('Acyclovir (REMEDYREPACK)', '17/12/2026', '8fdabab2-bc93-48ab-9c13-d22ec90fdcfc'))),
  ganciclovir: GANCICLOVIR,
  valganciclovir: e('avoid', 'Hộp cảnh báo: dựa trên dữ liệu động vật, thuốc có thể gây dị tật ở người. Valganciclovir chuyển thành ganciclovir, chất gây độc cho mẹ và thai, chết phôi thai ở chuột nhắt và thỏ, gây quái thai ở thỏ ở mức phơi nhiễm gấp hai lần liều người.',
    L('Valcyte (H2-Pharma)', '30/11/2026', '4c517a39-2ded-4c5a-8d56-276853414b31')),
  oseltamivir: e('ok', 'Dữ liệu dịch tễ đã công bố cho thấy oseltamivir dùng ở bất kỳ giai đoạn nào của thai kỳ không làm tăng nguy cơ dị tật. Cúm ở thai phụ có nguy cơ biến chứng nặng nên cần điều trị sớm.',
    L('Oseltamivir (Preferred Pharmaceuticals)', '18/12/2026', '16fcbcb4-609c-4d4e-a134-013823207dc7')),
  zanamivir: e('ok', 'Các nghiên cứu đã công bố gợi ý dùng zanamivir hít trong thai kỳ không làm tăng dị tật hay kết cục xấu, dù cỡ mẫu còn nhỏ. Hấp thu toàn thân thấp.',
    L('Relenza (A-S Medication Solutions)', '23/07/2026', 'b4e68930-4e6d-4d27-b1f0-abf60d12e28d')),
  peramivir: e('care', 'Dữ liệu ở thai phụ còn quá ít để kết luận; trên chuột cống không thấy bất thường phát triển ở liều cao nhất khả thi. Nếu cần điều trị cúm mà uống được thì ưu tiên oseltamivir vì có nhiều dữ liệu hơn.',
    L('Rapivab (BioCryst)', '19/11/2026', 'fe04f6cd-e71c-4bd4-abac-97720bba2a0d')),
  paxlovid: e('care', 'Dữ liệu về nirmatrelvir trong thai kỳ chưa đủ; các nghiên cứu quan sát với ritonavir không thấy tăng dị tật. COVID-19 ở thai phụ làm tăng nguy cơ bệnh nặng, cần cân nhắc lợi ích và nguy cơ.',
    L('Paxlovid (Pfizer)', '19/02/2026', '8a99d6d6-fd9e-45bb-b1bf-48c7f761232a')),
  amantadine: e('care', 'Có báo cáo tứ chứng Fallot, thiểu sản xương chày và dị tật tim ở trẻ phơi nhiễm amantadine trong những tuần đầu thai kỳ; nghiên cứu trên động vật chưa đầy đủ. Nhãn ghi chỉ dùng khi lợi ích vượt nguy cơ cho phôi thai.',
    L('Amantadine (Aurobindo)', '08/12/2026', '132a1ed2-39ab-418e-abb1-91497a3f3689')),
  entecavir: e('care', 'Số ca phơi nhiễm trong Sổ bộ thai kỳ thuốc kháng retrovirus chưa đủ để đánh giá nguy cơ. Với viêm gan B trong thai kỳ, tenofovir disoproxil là thuốc có nhiều dữ liệu an toàn hơn.',
    L('Entecavir (Yaopharma)', '13/12/2026', '73dea2a4-a596-477f-b66d-5a80dd019837')),
  adefovir: e('care', 'Số ca phơi nhiễm adefovir trong Sổ bộ thai kỳ chưa đủ để đánh giá nguy cơ so với dân số chung. Với viêm gan B trong thai kỳ, tenofovir disoproxil có nhiều dữ liệu hơn.',
    L('Adefovir dipivoxil (Sigmapharm)', '24/03/2023', 'e047f3b2-feae-4c5e-9d07-1fefb4c0ec25')),
  fluconazole: e('avoid', 'Nhãn ghi tránh dùng trong thai kỳ, trừ nhiễm nấm nặng hoặc đe dọa tính mạng. Liều cao 400 đến 800 mg/ngày trong phần lớn ba tháng đầu gây một kiểu dị tật bẩm sinh đặc trưng; liều đơn 150 mg cũng bị nghi làm tăng sẩy thai và dị tật.',
    L('Fluconazole (Redpharm)', '16/12/2026', '62bd55be-3b18-6c15-e063-6394a90a0cd6')),
  foscarnet: e('care', 'Chưa có nghiên cứu đối chứng ở thai phụ; nghiên cứu động vật chưa đủ mức phơi nhiễm để kết luận. Thuốc lắng đọng ở xương và răng động vật non. Nhãn ghi chỉ dùng khi thật cần.',
    L('Foscavir (Clinigen)', '11/12/2026', '90e3da4e-3b1f-428b-99ca-e4bed1c80028')),
  letermovir: e('care', 'Chưa có dữ liệu ở người. Chuột cống có độc tính và dị tật thai ở mức phơi nhiễm gấp 11 lần liều người; thỏ không thấy. Dạng tiêm chứa hydroxypropyl betadex.',
    L('Prevymis (Merck)', '14/01/2026', '1b49df80-be4f-47e0-a0b7-123f3e69395b')),
  maribavir: e('care', 'Chưa có dữ liệu ở người. Giảm sống sót phôi thai ở chuột cống ở mức phơi nhiễm thấp hơn liều khuyến cáo cho người; thỏ không thấy.',
    L('Livtencity (Takeda)', '27/01/2026', 'c94fc2c5-e840-4f18-b7d8-d5eacb26d3a0')),
  remdesivir: e('ok', 'Dữ liệu từ thử nghiệm IMPAACT 2032, sổ bộ thai kỳ COVID-PR và dùng nhân đạo không thấy tăng dị tật hay kết cục xấu khi phơi nhiễm ở ba tháng giữa và cuối; dữ liệu ba tháng đầu còn ít.',
    L('Veklury (Gilead)', '16/12/2026', 'c0978fa8-53ff-4ca2-82a7-567fd3e958ca')),
  ribavirin: e('avoid', 'Chống chỉ định ở phụ nữ mang thai và ở nam giới có bạn tình đang mang thai: thuốc gây quái thai và chết phôi trên mọi loài đã nghiên cứu, tồn lưu nhiều tháng trong cơ thể.',
    L('Ribavirin (Aurobindo)', '06/02/2024', '35f99f76-f2ef-4a81-91ff-285419664be3')),
  ...group(['amphob', 'lamb'], e('ok', 'Chưa có nghiên cứu đối chứng, nhưng nhiễm nấm toàn thân ở thai phụ đã được điều trị thành công bằng amphotericin B và thuốc không gây quái thai trên chuột cống, thỏ. Đây là lựa chọn thay thế azol trong thai kỳ.',
    L('Amphotericin B (Sun)', '20/04/2026', '02aadef1-390b-4270-b56d-33452eb89dde'))),
  flucytosine: e('avoid', 'Flucytosine gây quái thai trên chuột cống: dính đốt sống ở liều thấp, khe hở môi, vòm miệng và hàm nhỏ ở liều cao hơn. Nhãn ghi chỉ dùng khi lợi ích vượt nguy cơ cho thai.',
    L('Flucytosine (Major)', '10/11/2026', '01d874f9-e073-4092-94ad-da361551d4bf')),
  voriconazole: AZOLE,
  posaconazole: AZOLE,
  isavuconazonium: AZOLE,
  itraconazole: e('avoid', 'Không dùng itraconazole điều trị nấm móng cho người mang thai hoặc đang dự định có thai. Chỉ dùng cho nhiễm nấm toàn thân khi lợi ích vượt nguy cơ; thuốc gây dị tật trên động vật.',
    L('Itraconazole (Amneal)', '22/10/2026', '2ab38a8a-3708-4b97-9f7f-8e554a15348d')),
  micafungin: e('care', 'Dựa trên dữ liệu động vật, micafungin có thể gây hại cho thai; dữ liệu ở người chưa đủ. Nhãn yêu cầu báo cho thai phụ biết nguy cơ.',
    L('Micafungin (Hisun)', '14/04/2026', '230fcff4-ad4b-ea25-e063-6394a90a1fab')),

  /* HIV, thuốc đơn */
  ...group(['tenofovir', 'emtricitabine', 'lamivudine', 'abacavir', 'zidovudine', 'taf'], NRTI_OK),
  stavudine: e('avoid', 'Đã có báo cáo toan lactic gây tử vong ở thai phụ dùng stavudine phối hợp didanosine. Nhãn ghi chỉ dùng khi lợi ích rõ ràng vượt nguy cơ; hiện có nhiều thuốc nền an toàn hơn.',
    L('Zerit (stavudine)', '13/08/2010', '8bb73c56-74cb-4602-b9a3-57bd1082b434')),
  efavirenz: EFV,
  nevirapine: e('ok', 'Dữ liệu Sổ bộ thai kỳ không thấy khác biệt về tỉ lệ dị tật lớn so với nền 2,7%. Lưu ý nguy cơ độc gan khi bắt đầu nevirapine ở người có CD4 cao.',
    L('Nevirapine (Aurobindo)', '08/10/2026', '5f6c3eed-2a5d-46ed-9a7c-59715f338a15')),
  etravirine: e('care', 'Dữ liệu còn ít: Sổ bộ thai kỳ ghi nhận 1 dị tật trên 66 ca phơi nhiễm ba tháng đầu, chưa đủ để đánh giá nguy cơ.',
    L('Etravirine (AvKARE)', '13/01/2026', 'ea3856f6-fedf-ee88-e053-2a95a90a33ce')),
  rilpivirine: RPV,
  doravirine: e('care', 'Chưa có dữ liệu đầy đủ ở người. Trên động vật không thấy ảnh hưởng xấu đến phát triển ở mức phơi nhiễm từ 8 lần liều người.',
    L('Pifeltro (Merck)', '08/07/2026', '76ce1f00-28c0-4314-bd2c-d473fe3d0970')),
  dolutegravir: DTG,
  raltegravir: e('ok', 'Hơn 850 ca phơi nhiễm trong Sổ bộ thai kỳ, trong đó hơn 450 ca ba tháng đầu, không thấy khác biệt về tỉ lệ dị tật so với nền 2,7%.',
    L('Raltegravir (A-S Medication Solutions)', '08/12/2026', 'a74c27fa-1240-4259-bcfc-11f2db158ddd')),
  elvitegravir: COBICISTAT,
  maraviroc: e('care', 'Dữ liệu từ Sổ bộ thai kỳ và báo cáo ca còn ít, chưa đủ kết luận. Trên chuột cống và thỏ không thấy kết cục phát triển bất lợi ở mức gấp 5 đến 20 lần phơi nhiễm người.',
    L('Maraviroc (Rhodes)', '30/09/2026', 'c35f72dc-d90e-43f8-9899-f7d1da89460d')),
  enfuvirtide: e('care', 'Enfuvirtide hầu như không qua rau thai trong mô hình tưới máu rau người, nên ít ảnh hưởng trực tiếp đến thai; nhưng dữ liệu lâm sàng ở thai phụ chỉ gồm vài ca.',
    { title: 'Ceccaldi PF, et al. Am J Obstet Gynecol 2008;198:433.e1-2', url: 'https://pubmed.ncbi.nlm.nih.gov/18241815/' }),
  atazanavir: e('ok', 'Dữ liệu ở người và động vật gợi ý atazanavir không làm tăng dị tật. Lưu ý chỉnh liều: thai phụ đã từng điều trị ARV, nếu dùng kèm thuốc kháng H2 hoặc tenofovir disoproxil trong ba tháng giữa hoặc cuối thì dùng atazanavir 400 mg với ritonavir 100 mg. Cảnh báo tăng bilirubin ở trẻ.',
    L('Reyataz (Bristol-Myers Squibb)', '19/11/2026', '165cff62-b284-4a27-a65d-9ec8a5bfcdd8')),
  darunavir: e('care', 'Liều khuyến cáo cho thai phụ là darunavir 600 mg với ritonavir 100 mg hai lần mỗi ngày; phác đồ 800 mg một lần mỗi ngày chỉ dùng tiếp nếu đã ổn định trước khi có thai và tải lượng virus dưới 50 bản sao/mL.',
    L('Prezista (Janssen)', '03/12/2026', '814301f9-c990-46a5-b481-2879a521a16f')),
  lopinavir: e('care', 'Trong thai kỳ dùng lopinavir/ritonavir 400/100 mg hai lần mỗi ngày; không dùng phác đồ một lần mỗi ngày và tránh dung dịch uống vì chứa ethanol. Dữ liệu Sổ bộ thai kỳ không thấy tăng dị tật.',
    L('Kaletra (AbbVie)', '16/07/2026', '8290add3-4449-4e58-6c97-8fe1eec972e3')),
  ritonavir: e('ok', 'Khoảng 6100 ca sinh sống phơi nhiễm phác đồ có ritonavir trong Sổ bộ thai kỳ không thấy khác biệt về tỉ lệ dị tật so với dân số chung.',
    L('Ritonavir (Bryant Ranch)', '02/12/2026', 'd2f8c6ba-5e06-4b03-8ca5-b4fd7e5a8925')),
  fosamprenavir: e('care', 'Chỉ nên tiếp tục fosamprenavir 700 mg với ritonavir 100 mg hai lần mỗi ngày ở người đã ổn định phác đồ này trước khi có thai và có tải lượng virus dưới 50 bản sao/mL; nồng độ amprenavir giảm trong thai kỳ.',
    L('Fosamprenavir (Mylan)', '15/09/2023', '3a1424d8-844c-4e24-9ebd-b2c2b61b61a3')),
  nelfinavir: e('care', 'Nhãn khuyên cân nhắc thuốc kháng retrovirus khác trong thai kỳ vì nguy cơ biến cố gan và nồng độ thuốc giảm trong ba tháng giữa và cuối.',
    L('Viracept (Agouron)', '11/12/2025', 'e72c2bc6-9462-4a2e-8e1d-b97592376cbd')),
  saquinavir: e('care', 'Không thấy độc tính phôi hay quái thai ở chuột cống và thỏ, nhưng kinh nghiệm lâm sàng ở thai phụ còn hạn chế. Nhãn ghi chỉ dùng khi lợi ích vượt nguy cơ.',
    L('Invirase (Genentech)', '22/09/2010', 'b8b53129-06ab-4143-b9b7-7675e49a52ef')),
  tipranavir: e('care', 'Dữ liệu Sổ bộ thai kỳ và chương trình tiếp cận mở rộng còn quá ít (13 ca phơi nhiễm ba tháng đầu, không có dị tật) để đánh giá nguy cơ.',
    L('Aptivus (Boehringer Ingelheim)', '13/11/2026', '08982e49-d2eb-4b25-b01a-1be52fd669ef')),

  /* HIV, viên phối hợp */
  ...group(['tdfftc', 'combivir', 'cimduo', 'epzicom'], NRTI_OK),
  ...group(['triumeq', 'dovato', 'trizivir', 'biktarvy'], DTG),
  ...group(['complera', 'odefsey', 'juluca'], RPV),
  ...group(['atripla', 'symfi'], EFV),
  descovy: NRTI_OK,
  delstrigo: e('care', 'Chưa có dữ liệu đủ về doravirine trong thai kỳ; lamivudine và tenofovir disoproxil thì không thấy tăng dị tật trong Sổ bộ thai kỳ.',
    L('Delstrigo (Merck)', '08/07/2026', 'cd1e9f84-607a-46d3-b01e-2736018d67b6')),
  ...group(['symtuza', 'genvoya', 'stribild', 'evotaz', 'prezcobix'], COBICISTAT),

  /* Chống đông, kháng kết tập tiểu cầu */
  enoxaparin: e('ok', 'Nghiên cứu đoàn hệ hồi cứu trên 693 ca sinh sống gợi ý enoxaparin không làm tăng dị tật lớn. Heparin trọng lượng phân tử thấp không qua rau thai và là thuốc chống đông được chọn trong thai kỳ.',
    L('Enoxaparin (Cardinal Health)', '04/12/2026', '45a66675-b159-42b8-9f18-ff80f28e1503')),
  fondaparinux: e('care', 'Dữ liệu y văn và hậu mãi không thấy liên quan rõ với kết cục phát triển xấu; đo nồng độ ở 4 thai phụ và con cho thấy thuốc qua rau thai ít. Dữ liệu vẫn ít hơn heparin trọng lượng phân tử thấp.',
    L('Fondaparinux (Zydus)', '28/10/2025', 'dffbf7c9-495e-4a33-ac76-57b52f014fc2')),
  dabigatran: DOAC,
  rivaroxaban: DOAC,
  edoxaban: DOAC,
  eptifibatide: e('care', 'Dữ liệu ở thai phụ chưa đủ để kết luận; trên động vật không thấy ảnh hưởng xấu đến phát triển. Nhồi máu cơ tim không điều trị có thể gây tử vong cho cả mẹ và thai.',
    L('Eptifibatide (Avenacy)', '02/10/2026', 'c0781dae-3ef6-4cab-b084-01d2e45f3764')),

  /* Tim mạch */
  atenolol: e('avoid', 'Atenolol có thể gây hại cho thai: dùng từ ba tháng giữa liên quan với trẻ nhẹ cân so với tuổi thai. Nếu buộc phải chẹn beta trong thai kỳ thì labetalol hoặc metoprolol có nhiều dữ liệu hơn.',
    L('Atenolol (REMEDYREPACK)', '21/12/2026', 'cca517a3-e433-41b9-b9e5-c023b3547393')),
  sotalol: e('care', 'Cả rối loạn nhịp không điều trị lẫn sotalol đều gây kết cục xấu cho mẹ và con. Trên chuột cống tăng tiêu phôi sớm ở mức gấp 15 lần liều người; không thấy quái thai. Theo dõi sát mẹ và thai.',
    L('Sotalol (Bryant Ranch)', '11/12/2026', '27c73b70-99e8-40e8-8aa9-36d3addd3bb4')),
  lisinopril: RAS,
  enalapril: RAS,

  /* Thần kinh, giảm đau */
  gabapentin: e('care', 'Tổng hợp các nghiên cứu đoàn hệ tiến cứu và hồi cứu không thấy tăng dị tật lớn hay sẩy thai, nhưng các nghiên cứu có hạn chế về phương pháp; trên động vật có độc tính phát triển.',
    L('Gabapentin (Bryant Ranch)', '22/12/2026', 'abb56036-88df-4720-ba78-529971671545')),
  pregabalin: e('care', 'Các nghiên cứu quan sát gợi ý khả năng tăng nhẹ tỉ lệ dị tật lớn, tuy không theo một kiểu dị tật nhất định. Dữ liệu về sẩy thai và phát triển lâu dài còn thiếu.',
    L('Pregabalin (Preferred Pharmaceuticals)', '18/12/2026', '25345672-1368-4e3a-95b2-ca45fe120294')),
  levetiracetam: e('ok', 'Kinh nghiệm hơn hai thập niên, gồm dữ liệu từ các sổ bộ thai kỳ, không thấy levetiracetam làm tăng dị tật lớn hay sẩy thai. Nồng độ thuốc giảm trong thai kỳ nên có thể phải tăng liều.',
    L('Levetiracetam (Preferred Pharmaceuticals)', '18/12/2026', '8c16bc7b-672c-420a-a457-350060533375')),
  topiramate: e('avoid', 'Topiramate gây hại cho thai: dữ liệu sổ bộ cho thấy tăng dị tật bẩm sinh lớn, nhất là khe hở môi và vòm miệng, và trẻ nhẹ cân so với tuổi thai ở mọi mức liều.',
    L('Topiramate (Unichem)', '21/12/2026', '6ee00e82-799d-445e-b658-a9712c49a28e')),
  lacosamide: e('care', 'Dữ liệu từ sổ bộ thuốc chống động kinh Bắc Mỹ và các báo cáo ca chưa đủ để đánh giá nguy cơ; trên chuột cống có độc tính phát triển.',
    L('Lacosamide (REMEDYREPACK)', '16/12/2026', 'e3658b3c-f193-41a2-acc7-0bb912e27173')),
  memantine: e('care', 'Chưa có dữ liệu đầy đủ ở người. Chuột cống dùng memantine trong thai kỳ có giảm cân nặng và chậm cốt hóa ở con, ở mức liều cao hơn liều người.',
    L('Memantine (REMEDYREPACK)', '20/11/2026', '0e6977ef-6a0a-4bd9-b500-6ceb15abbd5e')),
  pramipexole: e('care', 'Chưa có dữ liệu đầy đủ ở người. Thỏ không thấy ảnh hưởng xấu; ở chuột cống không đánh giá được giai đoạn phôi thai nhưng tăng trưởng sau sinh bị ức chế ở mức phơi nhiễm gần lâm sàng.',
    L('Pramipexole (A-S Medication Solutions)', '09/09/2026', '29b639e3-25a5-4c2f-b4ea-a119db79fe0c')),
  tramadol: e('care', 'Hộp cảnh báo: dùng opioid kéo dài trong thai kỳ có thể gây hội chứng cai ở trẻ sơ sinh, có thể nguy hiểm tính mạng nếu không được nhận biết và điều trị. Dữ liệu về dị tật còn chưa đủ.',
    L('Tramadol (Strides)', '23/12/2026', 'a6cbd5de-8ae5-49e3-b89b-e35536b115d8')),
  varenicline: e('care', 'Dữ liệu hiện có không gợi ý tăng dị tật so với người mẹ hút thuốc. Hút thuốc trong thai kỳ có nguy cơ rõ cho mẹ và con, nên cần cân nhắc lợi ích của việc cai thuốc.',
    L('Varenicline (AvKARE)', '08/12/2026', '0552d7ff-9fe8-9c9f-e063-6394a90a79fe')),

  /* Tiết niệu */
  silodosin: e('avoid', 'Nhãn ghi silodosin không có chỉ định cho nữ, nên không dùng trong thai kỳ; không có dữ liệu ở thai phụ.',
    L('Silodosin (PD-Rx)', '24/11/2026', '365a86b3-748a-465d-b489-dba1479be670')),
  tadalafil: e('avoid', 'Nhãn ghi tadalafil không có chỉ định cho nữ. Không có dữ liệu ở thai phụ; trên chuột cống và chuột nhắt không thấy ảnh hưởng xấu đến phát triển ở mức gấp 11 lần liều 20 mg.',
    L('Tadalafil (AustarPharma)', '14/12/2026', '78509a43-a907-4359-9022-f38c4f765880')),
  solifenacin: e('care', 'Chưa có nghiên cứu ở thai phụ; trên chuột nhắt không thấy kết cục phát triển bất lợi ở mức phơi nhiễm gấp 1,2 lần liều tối đa cho người. Bàng quang tăng hoạt không phải chỉ định cấp cứu, nên thường hoãn điều trị.',
    L('Solifenacin (Bostal)', '14/12/2026', 'd155c739-6870-4938-ba91-8c1b4b90afe4')),
  trospium: e('care', 'Dữ liệu động vật gợi ý nguy cơ thấp: không thấy bất thường liên quan liều ở chuột cống và thỏ ở mức phơi nhiễm tương đương liều 40 mg. Chưa có nghiên cứu ở thai phụ.',
    L('Trospium (American Health Packaging)', '08/12/2026', 'cdbb462c-c7a8-4b04-8abe-4de9b88591a0')),
  mirabegron: e('care', 'Chưa có nghiên cứu ở thai phụ. Trên chuột cống có biến đổi xương hồi phục ở mức gấp 22 lần liều 50 mg và giảm cân nặng thai ở thỏ ở mức gấp 14 lần.',
    L('Mirabegron (REMEDYREPACK)', '23/11/2026', '0562af5d-1a1a-4174-be46-ca37f9d2bdbe')),

  /* Đái tháo đường, gút, xương */
  allopurinol: e('care', 'Dựa trên dữ liệu động vật, allopurinol có thể gây hại cho thai; thuốc và chất chuyển hóa oxypurinol qua được rau thai. Dữ liệu ở người còn ít và chưa thấy một kiểu dị tật rõ.',
    L('Allopurinol (Unichem)', '16/12/2026', 'e3face45-f920-46a0-b707-6a66aa9735bd')),
  colchicine: e('ok', 'Dữ liệu y văn nhiều thập niên không thấy colchicine làm tăng dị tật, sẩy thai hay kết cục xấu cho mẹ và thai, dù thuốc qua được rau thai người.',
    L('Colchicine (Bryant Ranch)', '11/12/2026', '4cdda5d9-e13b-4ed6-8787-8342314dfe89')),
  metformin: e('ok', 'Các nghiên cứu đã công bố không thấy liên quan rõ giữa metformin và dị tật lớn hay sẩy thai. Đái tháo đường kiểm soát kém trong thai kỳ mới là nguy cơ chính; nhiều phác đồ vẫn chuyển sang insulin.',
    L('Metformin (Preferred Pharmaceuticals)', '18/12/2026', '0f251f2c-97f3-4048-84f2-81fea03685aa')),
  sitagliptin: e('care', 'Dữ liệu ở thai phụ còn ít, chưa đủ để kết luận; trên chuột cống và thỏ không thấy ảnh hưởng xấu đến phát triển. Insulin là lựa chọn có nhiều dữ liệu nhất trong thai kỳ.',
    L('Sitagliptin (Novadoz)', '03/12/2026', '6809489b-cd3e-468a-b59c-3d8f88fe1b92')),
  alogliptin: e('care', 'Dữ liệu ở thai phụ còn ít, chưa đủ để kết luận. Insulin là lựa chọn có nhiều dữ liệu nhất trong thai kỳ.',
    L('Alogliptin (Padagis)', '30/11/2026', '14d98490-4f8f-4d2f-a4e9-7a3d7a0199ba')),
  zoledronic: e('avoid', 'Ngừng acid zoledronic khi biết có thai. Trên chuột cống dùng trong giai đoạn tạo cơ quan thấy tăng dị tật xương, nội tạng và ngoài cơ thể, giảm sống sót sau làm tổ. Bisphosphonat tồn lưu nhiều năm trong xương.',
    L('Zoledronic acid (Gland)', '10/12/2026', 'd761011b-edd6-4d3f-bacd-8607dc2414fc')),

  /* Tiêu hóa, dị ứng */
  famotidine: e('ok', 'Famotidine được dùng rộng rãi cho trào ngược trong thai kỳ. Nhãn thuốc không kê đơn khuyên hỏi nhân viên y tế trước khi dùng khi mang thai hoặc cho con bú.',
    L('Famotidine (Pepcid Complete)', '21/12/2026', 'd08984b8-ce03-9e95-e053-2995a90ae6f0')),
  metoclopramide: e('ok', 'Các nghiên cứu đoàn hệ hồi cứu, sổ bộ quốc gia và phân tích gộp không thấy tăng kết cục xấu khi dùng metoclopramide trong thai kỳ. Lưu ý nguy cơ cho trẻ nếu phơi nhiễm lúc chuyển dạ.',
    L('Metoclopramide (Redpharm)', '16/12/2026', '62bbb17d-267c-ff18-e063-6394a90ae8c6')),
  levocetirizine: e('care', 'Dữ liệu y văn và hậu mãi chưa đủ để xác định nguy cơ; trên chuột cống và thỏ không thấy hại thai ở mức gấp 390 đến 470 lần liều người.',
    L('Levocetirizine (A-S Medication Solutions)', '21/12/2026', 'b6e1c33b-31b2-4d33-8d4b-20eb408d9e92')),
};

// Lời chung về liều trong thai kỳ, hiện ở mọi thuốc.
export const PREGNANCY_NOTE = 'Mức lọc cầu thận tăng khoảng 40 đến 50% từ ba tháng giữa nên creatinin máu thường thấp hơn và các công thức ước tính ở trên chưa được thẩm định cho thai kỳ. Với người có chức năng thận bình thường, phần lớn thuốc không cần giảm liều; vài thuốc còn cần liều cao hơn hoặc đo nồng độ. Liều ở trên chỉ áp dụng khi chức năng thận giảm thật sự.';
