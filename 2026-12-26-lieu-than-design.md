# Liều Thận: thiết kế (đã duyệt 26/12/2026)

**Mục đích.** Tra nhanh liều thuốc theo chức năng thận ở người lớn khi kê đơn, dùng trên iPhone.

**Mục tiêu**
- Nhập: thuốc, chỉ định, giới, tuổi, cân nặng, chiều cao, creatinin (µmol/L hoặc mg/dL).
- Xuất: ClCr (Cockcroft-Gault), eGFR (CKD-EPI 2021), eGFR theo BSA thực (mL/phút), liều thường, liều hiệu chỉnh, nguồn.
- Mỗi thuốc chỉnh liều theo đúng chỉ số mà nhãn thuốc dùng (ClCr hoặc eGFR).
- Danh mục: 100 thuốc, trong đó 50 thuốc kháng khuẩn (bản đầu có 20 thuốc).

**Quy tắc**
- Cân nặng tính ClCr: BMI < 18,5 dùng cân nặng thực; 18,5 đến < 25 dùng cân nặng lý tưởng (hoặc thực nếu thấp hơn); >= 25 dùng cân nặng hiệu chỉnh hệ số 0,4 (Winter 2012).
- Liều lấy từ nhãn FDA/DailyMed kèm nguồn. Không có dữ liệu thì báo "không có dữ liệu", không suy đoán.
- Cảnh báo: creatinin chưa ổn định/AKI, lọc máu, thai kỳ, khối cơ bất thường. Không tính cho < 18 tuổi.
- Không lưu, không gửi dữ liệu người bệnh.

**Không làm.** App Store; trẻ em; tính liều theo nồng độ thuốc trong máu; kiểm tra tương tác thuốc.

**Coi là hỏng nếu:** hiện liều không có nguồn, hiện sai bậc liều ở ngưỡng, hoặc nhận nhầm đơn vị creatinin.

**Cách làm đã cân nhắc**
- Ứng dụng web cài qua Safari (đã chọn): không cần Mac, không qua App Store, chạy ngoại tuyến.
- Ứng dụng native SwiftUI: cần Mac/Xcode, và App Store hạn chế ứng dụng tính liều của cá nhân (mục 1.4.2).

**Do người làm quyết định:** lọc máu dùng bảng liều riêng, không dùng ClCr (xem mục Liều khi lọc máu); làm tròn chỉ số 1 chữ số thập phân rồi mới so ngưỡng, để số hiển thị luôn khớp bậc liều; có trang "Bảng liều" để thẩm định; phát hành qua GitHub Pages.

## Bổ sung khi mở rộng lên 100 thuốc

- Thuốc cần TDM (vancomycin, gentamicin, amikacin, plazomicin) chỉ có liều khởi đầu theo nhãn, kèm nhắc định lượng nồng độ.
- Nhãn quy định cách tính ClCr riêng thì theo nhãn: cân nặng thực (rivaroxaban), cân nặng lý tưởng (telavancin, tenofovir, emtricitabine/tenofovir, adefovir), cân nặng lý tưởng khi vượt từ 25% (plazomicin), quy về 1,73 m² (levetiracetam).
- Cân nặng tính liều mg/kg: cân nặng thực, trừ acyclovir tĩnh mạch, colistin, gentamicin (cân nặng lý tưởng khi BMI từ 30) và plazomicin (cân nặng hiệu chỉnh khi vượt từ 25%).
- Mốc nằm trong hai khoảng liền nhau trên nhãn được xếp vào bậc liều thấp hơn.
- Bậc "tăng liều" khi thanh thải cao: cefiderocol, ceftobiprole. Edoxaban trong rung nhĩ: không dùng khi ClCr trên 95.
- Phác đồ chia theo cân nặng (fondaparinux, edoxaban) báo khi cân nặng đã nhập không khớp.

Người làm tự diễn giải, cần dược sĩ lâm sàng xem lại: ClCr bình thường bằng 100 khi tính amikacin; cân nặng lý tưởng thay cho khối nạc khi tính gentamicin ở người béo phì; "bệnh thận giai đoạn cuối" là ClCr dưới 15 với metoclopramide; khoảng liều giữa hai mốc của vancomycin và liều thường khi ClCr trên 100; cân nặng thực với dabigatran và edoxaban; CKD-EPI 2021 thay cho MDRD với meropenem/vaborbactam, delafloxacin và mirabegron.

Không đưa vào: streptomycin (nhãn không có liều theo mức suy thận bằng số), tobramycin (bảng chỉnh liều là toán đồ dạng hình), acid tranexamic (nhãn chỉnh theo creatinin máu).

## Bổ sung nguồn Nebraska Medicine (27/12/2026)

Nạp phần người lớn của "Renal Dosage Adjustment Guidelines for Antimicrobials" (Nebraska Medicine, duyệt 4/2026, 71 trang): 137 mục, 50 thuốc trùng với nhãn FDA và 87 thuốc chỉ có ở nguồn này. Bản này thay hoàn toàn bản 11/2021.

- Hai nguồn đứng riêng, người dùng chọn. Mặc định là nhãn FDA. Không trộn số liệu.
- Khi một nguồn cho liều mà nguồn kia ghi không dùng ở cùng mức chức năng thận, ứng dụng cảnh báo.
- Thuốc không có bảng liều FDA trong ứng dụng nhưng nhãn FDA hạn chế khi suy thận còn tài liệu này thì không (Triumeq, abacavir/lamivudine, Trizivir, Dovato, ribavirin, voriconazole và posaconazole tĩnh mạch): cảnh báo kèm liên kết đến nhãn.
- ClCr theo quy tắc của tài liệu: cân nặng thực nếu thấp hơn lý tưởng, hiệu chỉnh hệ số 0,4 nếu vượt 120% lý tưởng, còn lại dùng lý tưởng. Foscarnet dùng mL/phút/kg.
- Lọc máu: hiện liều thận nhân tạo và lọc màng bụng khi tài liệu nêu. Tài liệu có hướng dẫn CRRT riêng, chưa nạp.
- Phần trăm trong tài liệu là phần của liều thường được dùng.
- Dấu < và > có gạch chân trong tệp PDF nghĩa là ≤ và ≥; công cụ trích chữ thường làm mất gạch chân nên phải kiểm riêng.
- Mốc nằm trong hai khoảng liền nhau, hoặc lọt giữa hai khoảng số nguyên, xếp vào bậc ClCr thấp hơn.

Thuốc có ở bản 11/2021 nhưng không còn ở bản 4/2026: cefotaxime, delafloxacin, amantadine (còn nhãn FDA trong ứng dụng); dicloxacillin, moxifloxacin, oritavancin, erythromycin, chloramphenicol, rimantadine, didanosine, indinavir (bỏ khỏi danh mục).

Chỗ tài liệu thiếu hoặc lỗi, để trống và ghi rõ, không tự sửa: emtricitabine khi ClCr > 20 đến < 30 (in "15-20"); ampicillin/sulbactam liều Acinetobacter và CRAB khi ClCr < 30; imipenem trị Mycobacteria không lao; ceftolozane/tazobactam khi ClCr < 15 và peramivir khi ClCr < 10 mà không lọc máu.

Người làm tự diễn giải, cần dược sĩ lâm sàng xem lại: "ESRD" của maribavir là ClCr < 15; "severe renal impairment" của artemether/lumefantrine là ClCr < 30; dòng "0" của colistin áp cho ClCr < 5; khối nạc của ethambutol và pyrazinamide lấy bằng cân nặng lý tưởng (hoặc thực nếu thấp hơn); liều lọc máu của acyclovir và cefuroxime chỉ áp cho đường tĩnh mạch; ciprofloxacin tĩnh mạch liều mỗi 8 giờ khi lọc máu là 400 mg mỗi 24 giờ; ribavirin 15 đến 20 mg/kg là tổng liều mỗi ngày; phần trăm của TMP/SMX đổi ra số cụ thể cho từng chỉ định, kể cả dự phòng; bậc theo ClCr của amikacin chỉ áp cho liều 15 và 20 mg/kg.

Không nạp: liều trẻ em.

## Bổ sung moxifloxacin (27/12/2026)

Moxifloxacin theo nhãn FDA (Mylan Institutional, 16/03/2026), vì Nebraska Medicine 4/2026 không còn thuốc này. Nhãn ghi không chỉnh liều ở mọi mức suy thận, kể cả HD và CAPD, nên nguồn FDA cũng hiện liều lọc máu khi nhãn có nêu. Tổng cộng 188 thuốc, 101 thuốc có nhãn FDA.

## Liều khi lọc máu và các tình huống đặc biệt (28/12/2026)

Yêu cầu của người dùng: tình huống đặc biệt phải ra liều ngay, không bảo hội chẩn hay tra nhãn.

- Lọc máu, thứ tự lấy liều cho từng mục HD và PD: (1) nguồn đang chọn nêu; (2) nguồn còn lại nêu; (3) liều ở bậc ClCr thấp nhất, kèm câu ghi rõ là suy ra. Bậc thấp nhất ghi không dùng thì hiện "không dùng", kèm liều của nguồn còn lại nếu có.
- Liều lấy từ tài liệu thứ ba (Cimino 2021, hoặc nhãn FDA của thuốc chỉ có ở Nebraska Medicine) có liên kết ngay dưới liều.
- Liều aminoglycosid cao một lần mỗi ngày không dùng làm liều lọc máu. Eptifibatid có liều ở bậc thấp nhất nhưng nhãn chống chỉ định khi lọc máu, nên ghi "Chống chỉ định".
- Descovy, Odefsey: Nebraska Medicine ghi không dùng khi ClCr < 30, nhãn FDA cho dùng khi thận nhân tạo định kỳ. Ứng dụng theo nhãn FDA cho HD, giữ "không dùng" cho PD.
- Khi bậc đang chọn là "không dùng" hoặc không có dữ liệu (không lọc máu), ứng dụng hiện thêm liều của nguồn còn lại ở mức đó.
- AKI, thai kỳ, khối cơ bất thường: liều hiện trước, lưu ý nằm dưới liều. Khi lọc máu bỏ hai lưu ý về creatinin.

Không nguồn nào có liều, ứng dụng ghi "Chưa có liều được công bố". Danh sách này nay rỗng: `tests/drugs.test.js` khóa ở mức không còn chỗ trống nào.

## Đủ bốn kiểu lọc máu và các tình huống đặc biệt (28/12/2026)

Yêu cầu của người dùng: cập nhật hết cho các trường hợp đặc biệt.

**Chọn kiểu lọc máu.** Bật "Lọc máu" thì chọn một trong bốn: thận nhân tạo (HD), lọc màng bụng (PD), lọc liên tục (CRRT), lọc kéo dài (PIRRT, SLED). Trước đây HD và PD hiện cùng lúc; nay mỗi lần một kiểu để không nhầm liều. CRRT có thêm ô lưu lượng dịch lọc 1, 2 hoặc 3 đến 4 L/giờ (mặc định 2 L/giờ), kèm dòng quy đổi mL/kg/giờ.

**Thứ tự lấy liều CRRT và PIRRT** (`rrtDose` trong `js/dosing.js`, dữ liệu trong `js/data/rrt.js`):
1. Bảng đã công bố: Nebraska Medicine CRRT/PIRRT 1/2023 cho 30 thuốc; Pistolesi 2019 cho cefotetan, cefuroxim, cefotaxim, ciprofloxacin tiêm, itraconazol; Li 2020 cho peramivir; Chaijamorn 2021 và 2023 cho levetiracetam, lacosamid; Aszkiełowicz 2023 cho enoxaparin dự phòng. Liều hiện theo đúng lưu lượng đang chọn, kèm liều nạp và liều khi máy ngừng chạy.
2. Thuốc trong danh sách không cần chỉnh liều của hai tài liệu trên: dùng liều thường.
3. Thuốc mà liều thận nhân tạo là "không dùng": cũng không dùng khi lọc liên tục.
4. Chưa có nghiên cứu riêng: ước tính thanh thải của màng lọc bằng tỉ lệ thuốc tự do nhân lưu lượng dịch lọc (Pistolesi 2019), coi như thận không còn chức năng, rồi tra bậc liều của nguồn ở mức thanh thải đó. Tỉ lệ gắn protein lấy từ nhãn FDA, lưu trong `FREE`.
5. Còn lại: lấy liều thận nhân tạo làm liều khởi đầu, nói rõ là suy ra.

**Creatinin chưa ổn định.** Thêm hai ô: creatinin lần trước và số giờ cách nhau. Ứng dụng tính theo Chen 2013: lấy creatinin trung bình rồi nhân hệ số 1 − 24·ΔSCr/(Δt·1,5), chặn trong khoảng 0 đến 3. Hệ số áp cho mọi cách tính (ClCr, eGFR, mL/phút/kg) nên liều của mọi nhãn đều đổi theo. Bảng giá trị thêm dòng "Nếu chỉ tính theo creatinin hiện tại" để so sánh.

**Khối cơ bất thường.** Thêm hai ô: cystatin C và thanh thải creatinin đo từ nước tiểu 24 giờ. Có số đo thì dùng thẳng số đo; không thì nhân các ước tính với tỉ số eGFR cystatin C (CKD-EPI 2012) trên eGFR creatinin.

**Khi nhiều tình huống cùng bật.** Không gian tổ hợp: 7 trạng thái lọc máu (tắt, HD, PD, CRRT ở ba mức lưu lượng, PIRRT) x 6 trạng thái AKI x 6 trạng thái khối cơ x giới và thai kỳ = 756 tổ hợp. Thứ tự ưu tiên của ước tính: thanh thải đo được, rồi cystatin C, rồi hệ số động học; ô bị bỏ qua được nêu tên. Ô nhập sai coi như chưa nhập. Khi lọc máu, liều không phụ thuộc creatinin nên ứng dụng nói rõ các ô kia không làm đổi liều. Kiểm tra: `combo.mjs` chạy 756 tổ hợp trên toàn bộ 571 phác đồ (281.232 lần tính liều) và `combo-ui.cjs` chạy 756 tổ hợp trên giao diện cho 9 thuốc đại diện.

**Thai kỳ.** Mỗi thuốc một câu trả lời trong `js/data/pregnancy.js`: dùng được, chỉ dùng khi lợi ích vượt nguy cơ, hoặc tránh dùng, kèm lý do rút từ mục 8.1 nhãn FDA và liên kết nhãn. Sulfonamid và nitrofurantoin theo ACOG 717; artemisinin theo phân tích gộp Lancet 2023. Kèm câu chung: mức lọc cầu thận tăng 40 đến 50% trong thai kỳ nên công thức ước tính chưa được thẩm định, phần lớn thuốc không giảm liều nếu chức năng thận bình thường.

**Chỗ trống đã lấp.** Telavancin thận nhân tạo sửa từ 10 mg/kg sau mỗi buổi lọc thành 5 mg/kg mỗi 48 giờ (Gharibian 2022). Thêm liều cho plazomicin, dabigatran (không dùng, Chan 2015), memantin, pramipexol, allopurinol sỏi, sulfadiazin, dapson, letermovir, maribavir, doravirin, Juluca, và phần lọc màng bụng của ceftolozan, imipenem/relebactam, peramivir, adefovir, tenofovir, stavudin, nevirapin, pyrazinamid.
