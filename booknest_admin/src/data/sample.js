// 8 sản phẩm mẫu cho Mục 4.1 (không sửa). Trường category là id danh mục; tên hiển thị lấy trong categoryNames.
export const categoryNames = {
  novel: 'Văn học',
  comic: 'Truyện tranh',
  skill: 'Kỹ năng',
  science: 'Khoa học',
  kids: 'Thiếu nhi',
};

const sampleProducts = [
  { id: 1, name: 'Tiểu thuyết Mùa Gió Chướng', sku: 'VH-00001', category: 'novel', price: 135000, stock: 35, status: 'active', createdAt: '2026-07-01T09:00:00.000Z' },
  { id: 2, name: 'Truyện tranh Thám Tử Mèo', sku: 'TT-00002', category: 'comic', price: 85000, stock: 12, status: 'active', createdAt: '2026-07-01T18:00:00.000Z' },
  { id: 3, name: 'Quản lý thời gian hiệu quả', sku: 'KN-00003', category: 'skill', price: 108000, stock: 0, status: 'active', createdAt: '2026-07-02T03:00:00.000Z' },
  { id: 4, name: 'Khám phá vũ trụ', sku: 'KH-00004', category: 'science', price: 230000, stock: 6, status: 'active', createdAt: '2026-07-02T12:00:00.000Z' },
  { id: 5, name: 'Chú gấu nhỏ', sku: 'TN-00005', category: 'kids', price: 129000, stock: 18, status: 'inactive', createdAt: '2026-07-02T21:00:00.000Z' },
  { id: 6, name: 'Tiểu thuyết Phố Cũ', sku: 'VH-00006', category: 'novel', price: 179000, stock: 40, status: 'active', createdAt: '2026-07-03T06:00:00.000Z' },
  { id: 7, name: 'Truyện tranh Siêu Nhân Lúa', sku: 'TT-00007', category: 'comic', price: 52000, stock: 9, status: 'inactive', createdAt: '2026-07-03T15:00:00.000Z' },
  { id: 8, name: 'Nghệ thuật thuyết trình', sku: 'KN-00008', category: 'skill', price: 355000, stock: 3, status: 'active', createdAt: '2026-07-04T00:00:00.000Z' },
];

export default sampleProducts;
