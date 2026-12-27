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

**Do người làm quyết định:** lọc máu thì không tự đưa liều (công thức không áp dụng); làm tròn chỉ số 1 chữ số thập phân rồi mới so ngưỡng, để số hiển thị luôn khớp bậc liều; có trang "Bảng liều" để thẩm định; phát hành qua GitHub Pages.

## Bổ sung khi mở rộng lên 100 thuốc

- Thuốc cần TDM (vancomycin, gentamicin, amikacin, plazomicin) chỉ có liều khởi đầu theo nhãn, kèm nhắc định lượng nồng độ.
- Nhãn quy định cách tính ClCr riêng thì theo nhãn: cân nặng thực (rivaroxaban), cân nặng lý tưởng (telavancin, tenofovir, emtricitabine/tenofovir, adefovir), cân nặng lý tưởng khi vượt từ 25% (plazomicin), quy về 1,73 m² (levetiracetam).
- Cân nặng tính liều mg/kg: cân nặng thực, trừ acyclovir tĩnh mạch, colistin, gentamicin (cân nặng lý tưởng khi BMI từ 30) và plazomicin (cân nặng hiệu chỉnh khi vượt từ 25%).
- Mốc nằm trong hai khoảng liền nhau trên nhãn được xếp vào bậc liều thấp hơn.
- Bậc "tăng liều" khi thanh thải cao: cefiderocol, ceftobiprole. Edoxaban trong rung nhĩ: không dùng khi ClCr trên 95.
- Phác đồ chia theo cân nặng (fondaparinux, edoxaban) báo khi cân nặng đã nhập không khớp.

Người làm tự diễn giải, cần dược sĩ lâm sàng xem lại: ClCr bình thường bằng 100 khi tính amikacin; cân nặng lý tưởng thay cho khối nạc khi tính gentamicin ở người béo phì; "bệnh thận giai đoạn cuối" là ClCr dưới 15 với metoclopramide; khoảng liều giữa hai mốc của vancomycin và liều thường khi ClCr trên 100; cân nặng thực với dabigatran và edoxaban; CKD-EPI 2021 thay cho MDRD với meropenem/vaborbactam, delafloxacin và mirabegron.

Không đưa vào: streptomycin (nhãn không có liều theo mức suy thận bằng số), tobramycin (bảng chỉnh liều là toán đồ dạng hình), acid tranexamic (nhãn chỉnh theo creatinin máu).
