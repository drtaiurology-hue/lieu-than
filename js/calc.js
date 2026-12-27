// Ước tính chức năng thận ở người lớn. Hàm thuần, không phụ thuộc giao diện.

export const UMOL_PER_MGDL = 88.4;

export const LIMITS = {
  age: [18, 120],
  weight: [30, 250],
  height: [130, 220],
  scr: { umol: [20, 2500], mgdl: [0.2, 25] },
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
  return { errors, values };
}

export function renal({ sex, age, weight, height, scr, unit }) {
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

  const cockcroft = kg => (((140 - age) * kg) / (72 * scrMgDl)) * (male ? 1 : 0.85);
  const crcl = cockcroft(weightUsed);

  // Quy tắc cân nặng của Nebraska Medicine: hiệu chỉnh khi vượt 120% cân nặng lý tưởng
  const [nmWeightType, nmWeight] = weight > 1.2 * ibw ? ['adjusted', ibw + 0.4 * (weight - ibw)]
    : weight > ibw ? ['ideal', ibw] : ['actual', weight];

  // CKD-EPI 2021 creatinine, không có hệ số chủng tộc
  const ratio = scrMgDl / (male ? 0.9 : 0.7);
  const egfr = 142 * Math.min(ratio, 1) ** (male ? -0.302 : -0.241) * Math.max(ratio, 1) ** -1.2
    * 0.9938 ** age * (male ? 1 : 1.012);

  return {
    scrMgDl, bmi, bsa, ibw, weightUsed, weightType, crcl, egfr, egfrBsa: (egfr * bsa) / 1.73,
    // Vài nhãn thuốc quy định cách tính ClCr riêng
    crclActual: cockcroft(weight),
    crclIdeal: cockcroft(Math.min(ibw, weight)),
    crclIbw25: cockcroft(weight >= 1.25 * ibw ? ibw : weight),
    crclBsa: (crcl * 1.73) / bsa,
    crclNm: cockcroft(nmWeight), nmWeight, nmWeightType,
    crclKg: cockcroft(1),                                             // mL/phút/kg, cân nặng triệt tiêu
  };
}
