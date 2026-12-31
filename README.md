# Liều Thận

Ứng dụng web cài được trên iPhone: tính ClCr, eGFR và đưa liều cho người lớn. Danh mục có 188 thuốc, trong đó 71 thuốc kháng khuẩn. Chạy khi mất mạng, không lưu và không gửi dữ liệu người bệnh.

Có hai nguồn liều, không trộn số liệu với nhau:
- **Nhãn FDA** (DailyMed): 101 thuốc.
- **Nebraska Medicine**, Renal Dosage Adjustment Guidelines for Antimicrobials, duyệt 4/2026: 137 mục, có liều thận nhân tạo và lọc màng bụng khi tài liệu nêu.

## Các tình huống đặc biệt
Mỗi tình huống đều ra liều hoặc ghi rõ "không dùng", không có chỗ nào bảo đi hỏi người khác.

- **Lọc máu**: chọn một trong bốn kiểu.
  - *Thận nhân tạo (HD)* và *lọc màng bụng (PD)*: lấy liều theo thứ tự nguồn đang chọn, nguồn còn lại, rồi liều ở bậc ClCr thấp nhất của nguồn đang chọn; liều suy ra luôn có dòng ghi rõ căn cứ. Dữ liệu trong `js/data/dialysis.js`, nguyên văn nhãn trong `js/data/dialysis-quotes.js`. Liều vancomycin, tobramycin khi thận nhân tạo lấy từ Cimino C, et al. Drugs 2021;81:555-74; telavancin từ Gharibian KN, et al. J Antimicrob Chemother 2022;77:174-80.
  - *Lọc máu liên tục (CRRT)*: liều theo lưu lượng dịch lọc 1, 2 hoặc 3 đến 4 L/giờ, từ Nebraska Medicine CRRT/PIRRT 1/2023 và Pistolesi V, et al. Antimicrob Agents Chemother 2019;63:e00583-19. Thuốc chưa có nghiên cứu riêng: ứng dụng ước tính thanh thải của màng lọc bằng tỉ lệ thuốc tự do nhân lưu lượng dịch lọc rồi tra bậc liều, và nói rõ đó là suy ra.
  - *Lọc máu kéo dài (PIRRT, SLED)*: bảng riêng của Nebraska Medicine, kèm thời điểm cho thuốc so với buổi lọc.
  - Dữ liệu CRRT và PIRRT trong `js/data/rrt.js`.
- **Creatinin chưa ổn định (AKI)**: nhập thêm creatinin lần trước và số giờ cách nhau, ứng dụng tính thanh thải động học theo Chen S. J Am Soc Nephrol 2013;24:877-88 (lấy creatinin trung bình rồi nhân hệ số động học, chặn ở 0 khi creatinin tăng nhanh hơn mức thận ngừng lọc hoàn toàn).
- **Khối cơ bất thường**: nhập cystatin C (eGFR theo CKD-EPI 2012, Inker LA, et al. N Engl J Med 2012;367:20-9) hoặc thanh thải creatinin đo từ nước tiểu 24 giờ.
- Nhập nhiều ô cùng lúc thì thứ tự ưu tiên là: thanh thải đo được, rồi cystatin C, rồi hệ số động học; ứng dụng ghi rõ ô nào không được dùng. Khi đang lọc máu, liều không tính theo creatinin nên các ô này không làm đổi liều, và ứng dụng cũng nói vậy.
- **Thai kỳ**: mỗi thuốc có một câu trả lời (dùng được, chỉ dùng khi lợi ích vượt nguy cơ, tránh dùng) kèm lý do và nguồn, trong `js/data/pregnancy.js`. Lấy từ mục 8.1 của nhãn FDA, riêng sulfonamid và nitrofurantoin theo ACOG Committee Opinion 717.

Thuốc có ở cả hai nguồn (50 thuốc) thì chọn nguồn ở ô "Nguồn liều".

**Chưa dùng cho người bệnh khi dược sĩ lâm sàng chưa duyệt bảng liều.**

## Đưa lên mạng bằng GitHub Pages
1. Tạo repository công khai và đưa toàn bộ thư mục này lên nhánh `main`.
2. Vào Settings, Pages. Ở Source chọn "Deploy from a branch", chọn `main` và `/ (root)`, rồi Save.
3. Sau vài phút, GitHub hiện địa chỉ dạng `https://<tài-khoản>.github.io/<tên-repository>/`.

## Cài lên iPhone
Mở địa chỉ trên bằng Safari, chạm nút Chia sẻ, chọn "Thêm vào MH chính".

## Duyệt và sửa bảng liều
- Mở màn hình "Bảng liều" trong ứng dụng, so từng thuốc với tài liệu gốc (có liên kết và nguyên văn đoạn chỉnh liều).
- Dữ liệu nằm trong `js/data/`. Nhãn FDA: `beta-lactams.js`, `antibacterials.js`, `antivirals.js`, `others.js`. Nebraska Medicine: `nebraska.js`, nguyên văn ở `nebraska-quotes.js`. Sửa xong chạy `npm test`.
- Duyệt xong, ghi tên và ngày vào `REVIEWED_BY` trong `js/drugs.js` để bỏ dòng cảnh báo.

## Kiểm thử
- `npm test`: công thức (gồm thanh thải động học và cystatin C), ngưỡng liều, liều lọc máu bốn kiểu, lời thai kỳ của từng thuốc, và ca mẫu viết từ tài liệu gốc trong `tests/cases.txt` (FDA) và `tests/cases-nm.txt` (Nebraska Medicine).
- `node tests/ui.cjs`: giao diện trên iPhone giả lập (cần Playwright).
