// Danh mục thuốc. Dữ liệu từng nhóm nằm trong js/data/.
// Hai nguồn, không trộn số liệu: nhãn thuốc FDA và hướng dẫn của Nebraska Medicine. `quote` là nguyên văn.
import { PENICILLINS, CEPHALOSPORINS_ORAL, CEPHALOSPORINS_IV, CARBAPENEMS } from './data/beta-lactams.js';
import { QUINOLONES, AMINOGLYCOSIDES, GLYCOPEPTIDES, OTHER_ANTIBACTERIALS } from './data/antibacterials.js';
import { ANTIVIRALS } from './data/antivirals.js';
import { ANTITHROMBOTICS, CARDIOVASCULAR, NEUROLOGY, UROLOGY, METABOLIC, OTHERS } from './data/others.js';
import { NEBRASKA, NEBRASKA_ONLY } from './data/nebraska.js';
import { NEBRASKA_QUOTES } from './data/nebraska-quotes.js';
import { FDA_DIALYSIS, NM_DIALYSIS } from './data/dialysis.js';
import { DIALYSIS_QUOTES } from './data/dialysis-quotes.js';

// Ghi tên và ngày duyệt sau khi dược sĩ lâm sàng đã so toàn bộ bảng với nhãn thuốc, ví dụ "DS. A, 01/01/2027".
export const REVIEWED_BY = null;

export const SOURCES = { fda: 'Nhãn FDA', nm: 'Nebraska Medicine' };
const HIV_SINGLE = ['emtricitabine', 'lamivudine', 'tenofovir'], HIV_COMBO = ['tdfftc'];
const byId = (ids, keep) => ANTIVIRALS.filter(d => ids.includes(d.id) === keep);

const BASE = [
  { name: 'Penicillin', drugs: PENICILLINS },
  { name: 'Cephalosporin uống', drugs: CEPHALOSPORINS_ORAL },
  { name: 'Cephalosporin tiêm', drugs: CEPHALOSPORINS_IV },
  { name: 'Carbapenem, penem, monobactam', drugs: CARBAPENEMS },
  { name: 'Quinolon', drugs: QUINOLONES },
  { name: 'Aminoglycosid, polymyxin', drugs: AMINOGLYCOSIDES },
  { name: 'Glycopeptid, lipopeptid', drugs: GLYCOPEPTIDES },
  { name: 'Kháng sinh khác', drugs: OTHER_ANTIBACTERIALS },
  { name: 'Lao, phong, ký sinh trùng', drugs: [] },
  { name: 'Kháng virus, kháng nấm', drugs: byId([...HIV_SINGLE, ...HIV_COMBO], false) },
  { name: 'HIV, thuốc đơn', drugs: byId(HIV_SINGLE, true) },
  { name: 'HIV, viên phối hợp', drugs: byId(HIV_COMBO, true) },
  { name: 'Chống đông, kháng kết tập tiểu cầu', drugs: ANTITHROMBOTICS },
  { name: 'Tim mạch', drugs: CARDIOVASCULAR },
  { name: 'Thần kinh, giảm đau', drugs: NEUROLOGY },
  { name: 'Tiết niệu', drugs: UROLOGY },
  { name: 'Đái tháo đường, gút, xương', drugs: METABOLIC },
  { name: 'Tiêu hóa, dị ứng', drugs: OTHERS },
];

const nebraska = (id, data) => {
  const { page, usual, adjust } = NEBRASKA_QUOTES[id];
  return {
    key: 'nm', metric: 'crclNm', ...data, quote: `${usual} → ${adjust}`,
    source: {
      title: 'Nebraska Medicine, Renal Dosage Adjustment Guidelines for Antimicrobials', section: `trang ${page}`, date: 'duyệt 4/2026',
      url: 'https://www.unmc.edu/intmed/_documents/id/asp/dose-nm-anti-infective-renal-dosing-guidelines.pdf',
    },
  };
};
// Gắn liều khi lọc máu vào từng phác đồ. Giá trị là hàm khi liều dựa trên bậc ClCr thấp nhất.
const withDialysis = (guide, map = {}) => ({ ...guide, regimens: guide.regimens.map(r => {
  const own = { ...map['*'], ...map[r.id] };
  return { ...r, ...Object.fromEntries(Object.entries(own).map(([k, v]) => [k, typeof v === 'function' ? v(r.tiers.at(-1)) : v])) };
}) });
// guides: các nguồn liều của một thuốc, nhãn FDA đứng trước.
const complete = (d, group) => {
  const { id, name, aliases, nm, ...fda } = d;
  const own = nm ?? NEBRASKA[id];
  return { id, name, aliases, group, guides: [!nm && withDialysis({ key: 'fda', ...fda, dialysisQuote: DIALYSIS_QUOTES[id] }, FDA_DIALYSIS[id]), own && withDialysis(nebraska(id, own), NM_DIALYSIS[id])].filter(Boolean) };
};
export const GROUPS = BASE.map(g => ({ name: g.name, drugs: [...g.drugs, ...(NEBRASKA_ONLY[g.name] ?? [])].map(d => complete(d, g.name)) }));
export const DRUGS = GROUPS.flatMap(g => g.drugs);
