# Liều Thận

Ứng dụng web cài được trên iPhone: tính ClCr, eGFR và đưa liều cho người lớn. Danh mục có 187 thuốc, trong đó 74 thuốc kháng khuẩn. Chạy khi mất mạng, không lưu và không gửi dữ liệu người bệnh.

Có hai nguồn liều, không trộn số liệu với nhau:
- **Nhãn FDA** (DailyMed): 100 thuốc.
- **Nebraska Medicine**, Renal Dosage Adjustment Guidelines for Antimicrobials, duyệt 11/2021: 134 mục, có liều thận nhân tạo và lọc màng bụng khi tài liệu nêu. Đã có bản mới duyệt 4/2026 với nhiều liều thay đổi, chưa nạp.

Thuốc có ở cả hai nguồn (47 thuốc) thì chọn nguồn ở ô "Nguồn liều".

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
- `npm test`: công thức, ngưỡng liều, ca mẫu viết từ tài liệu gốc trong `tests/cases.txt` (FDA) và `tests/cases-nm.txt` (Nebraska Medicine).
- `node tests/ui.cjs`: giao diện trên iPhone giả lập (cần Playwright).
