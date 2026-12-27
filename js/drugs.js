// Danh mục thuốc. Dữ liệu từng nhóm nằm trong js/data/.
// Mọi con số lấy từ nhãn thuốc FDA nêu ở `source`; `quote` là nguyên văn đoạn chỉnh liều.
import { PENICILLINS, CEPHALOSPORINS_ORAL, CEPHALOSPORINS_IV, CARBAPENEMS } from './data/beta-lactams.js';
import { QUINOLONES, AMINOGLYCOSIDES, GLYCOPEPTIDES, OTHER_ANTIBACTERIALS } from './data/antibacterials.js';
import { ANTIVIRALS } from './data/antivirals.js';
import { ANTITHROMBOTICS, CARDIOVASCULAR, NEUROLOGY, UROLOGY, METABOLIC, OTHERS } from './data/others.js';

// Ghi tên và ngày duyệt sau khi dược sĩ lâm sàng đã so toàn bộ bảng với nhãn thuốc, ví dụ "DS. A, 01/01/2027".
export const REVIEWED_BY = null;

export const GROUPS = [
  { name: 'Penicillin', drugs: PENICILLINS },
  { name: 'Cephalosporin uống', drugs: CEPHALOSPORINS_ORAL },
  { name: 'Cephalosporin tiêm', drugs: CEPHALOSPORINS_IV },
  { name: 'Carbapenem, penem, monobactam', drugs: CARBAPENEMS },
  { name: 'Quinolon', drugs: QUINOLONES },
  { name: 'Aminoglycosid, polymyxin', drugs: AMINOGLYCOSIDES },
  { name: 'Glycopeptid, lipopeptid', drugs: GLYCOPEPTIDES },
  { name: 'Kháng sinh khác', drugs: OTHER_ANTIBACTERIALS },
  { name: 'Kháng virus, kháng nấm', drugs: ANTIVIRALS },
  { name: 'Chống đông, kháng kết tập tiểu cầu', drugs: ANTITHROMBOTICS },
  { name: 'Tim mạch', drugs: CARDIOVASCULAR },
  { name: 'Thần kinh, giảm đau', drugs: NEUROLOGY },
  { name: 'Tiết niệu', drugs: UROLOGY },
  { name: 'Đái tháo đường, gút, xương', drugs: METABOLIC },
  { name: 'Tiêu hóa, dị ứng', drugs: OTHERS },
];
export const DRUGS = GROUPS.flatMap(g => g.drugs.map(d => ({ ...d, group: g.name })));
