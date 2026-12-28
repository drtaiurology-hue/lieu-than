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

Không nguồn nào có liều, ứng dụng ghi "Chưa có liều được công bố" (danh sách được khóa trong `tests/drugs.test.js`):
- HD và PD: plazomicin, dabigatran, memantin, pramipexol, allopurinol dự phòng sỏi, sulfadiazin, dapson, letermovir, maribavir, doravirin, Juluca.
- Chỉ PD: ceftolozan/tazobactam, imipenem/relebactam, telavancin, peramivir, adefovir, tenofovir disoproxil, stavudin, nevirapin, pyrazinamid.

Chưa có: liều khi lọc máu liên tục (CRRT).
