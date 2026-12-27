// Hàm dựng bậc liều, dùng chung cho các tệp dữ liệu.
// tiers xếp giảm dần. at(50) nghĩa là >= 50, over(50) nghĩa là > 50.
// kind: usual (không chỉnh), reduce (chỉnh), raise (tăng liều vì thanh thải cao), avoid (không dùng), nodata (nhãn không có dữ liệu).
// Thuộc tính thêm: firstMgPerKg (liều đầu), mgPerKg (số hoặc [thấp, cao]), per ('lần' hoặc 'ngày'), perCl (mg/kg cho mỗi mL/phút ClCr), maxMg.
export const at = (from, kind, dose, more = {}) => ({ from, kind, dose, ...more });
export const over = (from, kind, dose, more = {}) => ({ from, open: true, kind, dose, ...more });

export const NO_DATA = 'Nhãn thuốc không nêu liều cho mức này nếu không lọc máu';
export const TDM = 'Đây là liều khởi đầu theo nhãn. Cần định lượng nồng độ thuốc trong máu để chỉnh các liều sau.';
export const PER173 = 'Nhãn ghi ngưỡng ClCr theo mL/phút/1,73 m²; ứng dụng dùng ClCr (mL/phút).';
export const shared = points => `Trên nhãn, mốc ${points} mL/phút nằm trong cả hai khoảng liền nhau; ứng dụng xếp vào bậc liều thấp hơn.`;

export const label = (title, id, section, date) => ({
  title: `Nhãn FDA, ${title}`, section, date, url: `https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=${id}`,
});
export const DA = 'mục Dosage and Administration';

// weightOk (tùy chọn, thêm vào phác đồ): hàm kiểm tra cân nặng có thuộc mức liều này không.
// Phác đồ: bậc có kind 'usual' đầu tiên là liều thường.
export const reg = (id, name, tiers, note) => ({ id, name, usual: tiers.find(t => t.kind === 'usual').dose, tiers, ...(note && { note }) });
