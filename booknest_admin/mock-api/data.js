// Dữ liệu mẫu của API mock (không sửa). Sinh cố định 120 sản phẩm, id 1 là cũ nhất.
export const categories = [
  { id: 'novel', name: 'Văn học' },
  { id: 'comic', name: 'Truyện tranh' },
  { id: 'skill', name: 'Kỹ năng' },
  { id: 'science', name: 'Khoa học' },
  { id: 'kids', name: 'Thiếu nhi' },
];

const NAMES = {
  novel: ["Tiểu thuyết Mùa Gió Chướng", "Tiểu thuyết Phố Cũ", "Tiểu thuyết Dòng Sông Đỏ", "Tiểu thuyết Ngõ Hẹp", "Tiểu thuyết Đêm Trăng", "Tiểu thuyết Hoa Sữa"],
  comic: ["Truyện tranh Thám Tử Mèo", "Truyện tranh Siêu Nhân Lúa", "Truyện tranh Làng Mây", "Truyện tranh Cậu Bé Gió", "Truyện tranh Hiệp Sĩ Tre", "Truyện tranh Biển Xanh"],
  skill: ["Quản lý thời gian hiệu quả", "Nghệ thuật thuyết trình", "Làm việc nhóm thông minh", "Tư duy phản biện", "Giao tiếp tự tin", "Phương pháp tự học"],
  science: ["Khám phá vũ trụ", "Bí ẩn đại dương", "Cơ thể người kỳ diệu", "Khí hậu và Trái Đất", "Robot quanh ta", "Thế giới ánh sáng"],
  kids: ["Chú gấu nhỏ", "Vườn cổ tích", "Bé học đếm số", "Khu rừng vui vẻ", "Chuyến tàu sắc màu", "Ông trăng tròn"],
};
const VARIANTS = ['', ' Plus', ' Mini', ' Pro'];
const SKU_PREFIX = { novel: 'VH', comic: 'TT', skill: 'KN', science: 'KH', kids: 'TN' };
const BASE_PRICE = { novel: 120000, comic: 45000, skill: 150000, science: 180000, kids: 60000 };

function taoDuLieu() {
  let seed = 20261202;
  const rand = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  const cats = categories.map((c) => c.id);
  const dem = { novel: 0, comic: 0, skill: 0, science: 0, kids: 0 };
  const ds = [];
  for (let id = 1; id <= 120; id += 1) {
    const category = cats[(id - 1) % cats.length];
    const k = dem[category]++;
    const name = NAMES[category][k % 6] + VARIANTS[Math.floor(k / 6) % 4];
    const price = Math.round((BASE_PRICE[category] * (0.6 + rand() * 1.8)) / 1000) * 1000;
    const stock = rand() < 0.12 ? 0 : Math.floor(rand() * 80) + 1;
    const status = rand() < 0.2 ? 'inactive' : 'active';
    const createdAt = new Date(Date.UTC(2026, 6, 1) + id * 9 * 3600 * 1000).toISOString();
    ds.push({ id, name, sku: `${SKU_PREFIX[category]}-${String(id).padStart(5, '0')}`, category, price, stock, status, createdAt });
  }
  // Cố định vài giá trị trong 8 sản phẩm đầu (dùng cho Mục 4.1).
  Object.assign(ds[0], { price: 135000, stock: 35, status: 'active' });
  Object.assign(ds[1], { stock: 12, status: 'active' });
  Object.assign(ds[2], { stock: 0, status: 'active' });
  Object.assign(ds[3], { stock: 6, status: 'active' });
  Object.assign(ds[4], { stock: 18, status: 'inactive' });
  Object.assign(ds[5], { stock: 40, status: 'active' });
  Object.assign(ds[6], { stock: 9, status: 'inactive' });
  Object.assign(ds[7], { stock: 3, status: 'active' });
  return ds;
}

export const allProducts = taoDuLieu();
