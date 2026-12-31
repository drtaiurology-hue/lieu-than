// Ước tính chức năng thận ở người lớn. Hàm thuần, không phụ thuộc giao diện.

export const UMOL_PER_MGDL = 88.4;

export const LIMITS = {
  age: [18, 120],
  weight: [30, 250],
  height: [130, 220],
  scr: { umol: [20, 2500], mgdl: [0.2, 25] },
};
// Các ô nhập thêm của tình huống đặc biệt, để trống thì bỏ qua.
export const EXTRA = {
  scrPrev: { range: { umol: [20, 2500], mgdl: [0.2, 25] }, unit: 'theo đơn vị đang chọn' },
  hours: { range: [1, 168], unit: 'giờ' },
  cys: { range: [0.3, 8], unit: 'mg/L' },
  measured: { range: [1, 200], unit: 'mL/phút' },
};

// Bàn phím số tiếng Việt trên iPhone nhập dấu phẩy thập phân.
export function parseNumber(text) {
  const s = String(text ?? '').trim();
  return /^\d+([.,]\d+)?$/.test(s) ? Number(s.replace(',', '.')) : NaN;
}

export function validate(raw) {
  const errors = {};
  const values = { sex: raw.sex, unit: raw.unit };
  if (raw.sex !== 'M' && raw.sex !== 'F') errors.sex = 'Chọn giới.';

  const range = (key, [lo, hi], unit) => {
    const n = (values[key] = parseNumber(raw[key]));
    if (Number.isNaN(n)) errors[key] = 'Nhập một số.';
    else if (n < lo || n > hi) errors[key] = `Nhập từ ${lo} đến ${hi} ${unit}.`;
  };
  range('age', LIMITS.age, 'tuổi');
  if (values.age < 18) errors.age = 'Chỉ dùng cho người từ 18 tuổi.';
  range('weight', LIMITS.weight, 'kg');
  range('height', LIMITS.height, 'cm');

  const [lo, hi] = LIMITS.scr[raw.unit];
  const scr = (values.scr = parseNumber(raw.scr));
  if (Number.isNaN(scr)) errors.scr = 'Nhập một số.';
  else if (raw.unit === 'umol' && scr < lo) errors.scr = 'Quá thấp với µmol/L. Kết quả có phải mg/dL không?';
  else if (raw.unit === 'mgdl' && scr > hi) errors.scr = 'Quá cao với mg/dL. Kết quả có phải µmol/L không?';
  else if (scr < lo || scr > hi) errors.scr = `Nhập từ ${String(lo).replace('.', ',')} đến ${hi}.`;

  // Ô nhập thêm: để trống thì bỏ qua, nhập sai thì báo lỗi và không dùng.
  for (const [key, { range, unit }] of Object.entries(EXTRA)) {
    const text = String(raw[key] ?? '').trim();
    if (!text) continue;
    const [a, b] = Array.isArray(range) ? range : range[raw.unit];
    const n = parseNumber(text);
    if (Number.isNaN(n)) errors[key] = 'Nhập một số.';
    else if (n < a || n > b) errors[key] = `Nhập từ ${String(a).replace('.', ',')} đến ${b} ${unit === 'theo đơn vị đang chọn' ? '' : unit}.`.replace('  ', ' ');
    else values[key] = n;
  }
  if (values.scrPrev != null && values.hours == null) errors.hours ??= 'Cần số giờ giữa hai lần xét nghiệm.';
  if (values.hours != null && values.scrPrev == null) errors.scrPrev ??= 'Cần creatinin của lần trước.';
  return { errors, values };
}

// Hệ số động học của Chen (JASN 2013;24:877-88): chức năng thận thực khi creatinin chưa ổn định.
// 1,5 mg/dL/ngày là mức creatinin tăng tối đa khi thận ngừng lọc hoàn toàn.
export const MAX_RISE = 1.5;
export function kinetic(scrMgDl, prevMgDl, hours) {
  const factor = 1 - (24 * (scrMgDl - prevMgDl)) / (hours * MAX_RISE);
  return { meanScr: (scrMgDl + prevMgDl) / 2, factor: Math.min(Math.max(factor, 0), 3), raw: factor };
}

// eGFR theo cystatin C, CKD-EPI 2012 (Inker LA, et al. N Engl J Med 2012;367:20-9), mL/phút/1,73 m².
export function egfrCystatin(cys, age, male) {
  return 133 * Math.min(cys / 0.8, 1) ** -0.499 * Math.max(cys / 0.8, 1) ** -1.328 * 0.996 ** age * (male ? 1 : 0.932);
}

export function renal({ sex, age, weight, height, scr, unit, scrPrev, hours, cys, measured }) {
  const male = sex === 'M';
  const scrMgDl = unit === 'umol' ? scr / UMOL_PER_MGDL : scr;
  const bmi = (weight * 10000) / (height * height);                   // tránh sai số ở ngưỡng 18,5 và 25
  const bsa = Math.sqrt((height * weight) / 3600);                    // Mosteller
  const ibw = (male ? 50 : 45.5) + 0.91 * (height - 152.4);           // Devine

  // Winter MA et al. Pharmacotherapy 2012;32:604-12
  let weightType = 'actual';
  let weightUsed = weight;
  if (bmi >= 25) {
    weightType = 'adjusted';
    weightUsed = ibw + 0.4 * (weight - ibw);
  } else if (bmi >= 18.5 && ibw < weight) {
    weightType = 'ideal';
    weightUsed = ibw;
  }

  // Quy tắc cân nặng của Nebraska Medicine: hiệu chỉnh khi vượt 120% cân nặng lý tưởng
  const [nmWeightType, nmWeight] = weight > 1.2 * ibw ? ['adjusted', ibw + 0.4 * (weight - ibw)]
    : weight > ibw ? ['ideal', ibw] : ['actual', weight];

  // Tất cả các cách tính thanh thải, ứng với một giá trị creatinin.
  const at = s => {
    const cockcroft = kg => (((140 - age) * kg) / (72 * s)) * (male ? 1 : 0.85);
    const crcl = cockcroft(weightUsed);
    // CKD-EPI 2021 creatinine, không có hệ số chủng tộc
    const ratio = s / (male ? 0.9 : 0.7);
    const egfr = 142 * Math.min(ratio, 1) ** (male ? -0.302 : -0.241) * Math.max(ratio, 1) ** -1.2
      * 0.9938 ** age * (male ? 1 : 1.012);
    return {
      crcl, egfr, egfrBsa: (egfr * bsa) / 1.73,
      // Vài nhãn thuốc quy định cách tính ClCr riêng
      crclActual: cockcroft(weight),
      crclIdeal: cockcroft(Math.min(ibw, weight)),
      crclIbw25: cockcroft(weight >= 1.25 * ibw ? ibw : weight),
      crclBsa: (crcl * 1.73) / bsa,
      crclNm: cockcroft(nmWeight),
      crclKg: cockcroft(1),                                           // mL/phút/kg, cân nặng triệt tiêu
    };
  };
  const KEYS = ['crcl', 'egfr', 'egfrBsa', 'crclActual', 'crclIdeal', 'crclIbw25', 'crclBsa', 'crclNm', 'crclKg'];
  const scale = (m, f) => Object.fromEntries(KEYS.map(k => [k, m[k] * f]));
  // Thanh thải đo được thay cho mọi cách ước tính; thuốc tính theo 1,73 m² thì quy đổi.
  const fromClearance = cl => Object.fromEntries(KEYS.map(k => [k,
    k === 'crclKg' ? cl / weight : k === 'egfrBsa' ? cl : k === 'crclBsa' || k === 'egfr' ? (cl * 1.73) / bsa : cl]));

  const base = at(scrMgDl);
  const prevMgDl = scrPrev == null ? null : unit === 'umol' ? scrPrev / UMOL_PER_MGDL : scrPrev;
  // Thứ tự ưu tiên: thanh thải đo được, rồi cystatin C, rồi động học. Các ô còn lại được ghi là không dùng.
  const have = [measured != null && 'measured', cys != null && 'cystatin', prevMgDl != null && hours != null && 'kinetic'].filter(Boolean);
  let used = base;
  let estimate = null;
  if (have[0] === 'measured') {
    used = fromClearance(measured);
    estimate = { kind: 'measured', value: measured };
  } else if (have[0] === 'cystatin') {
    const egfrCys = egfrCystatin(cys, age, male);
    const factor = egfrCys / base.egfr;
    used = scale(base, factor);
    estimate = { kind: 'cystatin', cys, egfrCys, factor };
  } else if (have[0] === 'kinetic') {
    const { meanScr, factor, raw } = kinetic(scrMgDl, prevMgDl, hours);
    used = scale(at(meanScr), factor);
    estimate = { kind: 'kinetic', factor, raw, meanScr, prevMgDl, hours, rising: scrMgDl > prevMgDl };
  }
  if (estimate) estimate.ignored = have.slice(1);

  return { scrMgDl, bmi, bsa, ibw, weightUsed, weightType, nmWeight, nmWeightType, ...used, base, estimate };
}
