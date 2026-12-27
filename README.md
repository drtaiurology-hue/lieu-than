# Liều Thận

Ứng dụng web cài được trên iPhone: tính ClCr, eGFR và đưa liều theo nhãn thuốc FDA cho người lớn. Danh mục có 100 thuốc, trong đó 50 thuốc kháng khuẩn. Chạy khi mất mạng, không lưu và không gửi dữ liệu người bệnh.

**Chưa dùng cho người bệnh khi dược sĩ lâm sàng chưa duyệt bảng liều.**

## Đưa lên mạng bằng GitHub Pages
1. Tạo repository công khai và đưa toàn bộ thư mục này lên nhánh `main`.
2. Vào Settings, Pages. Ở Source chọn "Deploy from a branch", chọn `main` và `/ (root)`, rồi Save.
3. Sau vài phút, GitHub hiện địa chỉ dạng `https://<tài-khoản>.github.io/<tên-repository>/`.

## Cài lên iPhone
Mở địa chỉ trên bằng Safari, chạm nút Chia sẻ, chọn "Thêm vào MH chính".

## Duyệt và sửa bảng liều
- Mở màn hình "Bảng liều" trong ứng dụng, so từng thuốc với nhãn (có liên kết và nguyên văn đoạn chỉnh liều).
- Dữ liệu nằm trong `js/data/`, chia theo nhóm: `beta-lactams.js`, `antibacterials.js`, `antivirals.js`, `others.js`. Sửa xong chạy `npm test`.
- Duyệt xong, ghi tên và ngày vào `REVIEWED_BY` trong `js/drugs.js` để bỏ dòng cảnh báo.

## Kiểm thử
- `npm test`: công thức, ngưỡng liều, 554 ca mẫu ghi trong `tests/cases.txt`.
- `node tests/ui.cjs`: giao diện trên iPhone giả lập (cần Playwright).
