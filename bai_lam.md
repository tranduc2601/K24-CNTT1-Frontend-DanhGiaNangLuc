# BÀI LÀM – ĐÁNH GIÁ NĂNG LỰC FRONTEND (K24)

- **Mã đề:** 02
- **Họ tên:** Trần Minh Đức
- **Lớp:** K24-CNTT1
- **Link repository:** https://github.com/tranduc2601/K24-CNTT1-Frontend-DanhGiaNangLuc
- **Hệ điều hành (Windows/macOS):** Windows
- **Mã commit P2 đã nộp trước phút 90 (gõ `git log --oneline -1`):** 61a861f
- **Phiên bản Node.js (gõ `node -v`):** v24.16.0

## 4.1. Giao diện danh sách sản phẩm

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục booknest_admin. Đánh dấu `[x]` vào các mục đã làm để tự kiểm tra.

- [x] 4.1.1. Bố cục trang
- [x] 4.1.2. Bảng sản phẩm
- [x] 4.1.3. Định dạng dữ liệu
- [x] 4.1.4. Hiển thị trên điện thoại

## 4.2. Thêm, sửa, xoá sản phẩm qua API

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục booknest_admin.

- [x] 4.2.1. Tải danh sách
- [x] 4.2.2. Form thêm sản phẩm
- [x] 4.2.3. Gửi form
- [x] 4.2.4. Sửa sản phẩm
- [x] 4.2.5. Xoá sản phẩm

## 4.3. Tìm kiếm, lọc và phân trang

> Pha 2 – mức AI-2 (được dùng AI, ghi nhật ký ở Mục 4.3.5).

> Mục 4.3.1 đến 4.3.3 và ý c của Mục 4.3.4 chấm trực tiếp trên mã nguồn.

- [x] 4.3.1. Tìm kiếm và lọc
- [x] 4.3.2. Phân trang
- [x] 4.3.3. Đồng bộ URL

### 4.3.4. Phản biện mã do AI sinh

#### a) Thao tác làm danh sách hiển thị sai

Các bước thao tác:

```text
1. Gắn hook src/ai/useProductSearch_ai.js vào ProductListPage.
2. Chạy server chậm `npm run api:cham` và `npm run dev`, mở http://localhost:5173/products.
3. Gõ "tieu" vào ô tìm kiếm, chờ hơn 500 ms để request GET /api/products?q=tieu (trễ 2,5 giây) được gửi đi.
4. Xoá ngay và gõ "truyen" (request GET /api/products?q=truyen chỉ trễ 0,1 giây).
5. Quan sát bảng sản phẩm sau 0,8 giây và chờ tiếp tới giây thứ 3.
```

Kết quả hiển thị:

```text
Ở giây 0,8, ô tìm kiếm đang là "truyen", URL là /products?q=truyen và bảng hiện đúng các sách truyện tranh ("Truyện tranh Biển Xanh Pro", "Truyện tranh Hiệp Sĩ Tre Pro"...). Tới giây thứ 3, ô tìm kiếm và URL vẫn giữ "truyen", nhưng bảng tự bị ghi đè thành các sách tiểu thuyết ("Tiểu thuyết Hoa Sữa Pro", "Tiểu thuyết Đêm Trăng Pro"...).
```

Kết quả đúng:

```text
Bảng phải giữ nguyên danh sách khớp với từ khoá mới nhất "truyen" ("Truyện tranh Biển Xanh Pro"...), còn request cũ "tieu" phải bị huỷ hoặc bỏ qua.
```

#### b) Vì sao hook hiển thị sai

`useProductSearch_ai.js` không dùng `AbortController` để huỷ request cũ khi tham số đổi và cũng không kiểm tra request còn hiệu lực trước khi gọi `setData` và `setTotal`. Khi chạy `npm run api:cham`, request gửi trước (`q=tieu`, trễ 2,5 giây) hoàn thành sau request gửi sau (`q=truyen`, trễ 0,1 giây) nên kết quả cũ ghi đè lên kết quả mới. Ngoài ra hook chỉ gán `err.message` thay vì đọc `err.response?.data?.message` từ server.

#### c) Hook đã sửa

> Chấm trực tiếp trên file src/hooks/useProductSearch.js và trang danh sách.

### 4.3.5. Nhật ký dùng AI (giữ – sửa – loại bỏ)

> Ghi ít nhất 2 lần dùng AI có ảnh hưởng đến mã nộp. Không dùng AI trong Pha 2 thì xoá bảng và ghi "Không sử dụng AI trong Pha 2".

| Lần | Câu lệnh chính gửi cho AI | Đoạn mã hoặc ý AI đưa ra (file) | Quyết định (giữ/sửa/loại bỏ) | Lý do | Bằng chứng kiểm chứng (chạy thử gì, kết quả) |
|---|---|---|---|---|---|
| 1 | Viết hook gọi `/api/products` theo từ khoá, danh mục, trạng thái, trang | Tạo hook gọi `api.get('/products', { params })` trong `src/ai/useProductSearch_ai.js` | Loại bỏ (viết lại thành `src/hooks/useProductSearch.js`) | Thiếu `AbortController` nên bị ghi đè dữ liệu khi mạng chậm; chưa lấy `err.response.data.message` | Chạy `npm run api:cham` với `"tieu"` rồi `"truyen"`: bản AI bị ghi đè sang `"Tiểu thuyết Hoa Sữa Pro"`; bản sửa giữ đúng `"Truyện tranh Biển Xanh Pro"`, test Vitest báo `signal.aborted === true` |
| 2 | Đồng bộ ô tìm kiếm debounce 500 ms, bộ lọc và trang với `useSearchParams` | Dùng `useDebounce` và đồng bộ `debouncedSearch` sang URL trong `src/hooks/useDebounce.js`, `src/pages/ProductListPage.jsx` | Sửa | Cách viết mặc định dễ đặt `page=1` khi mở URL có sẵn `?page=2` hoặc khi bấm Back; thêm kiểm tra `debouncedSearch.trim() === searchInput.trim() && debouncedSearch.trim() !== qParam` | Chạy Playwright gõ liền `"tieu"` chỉ gửi 1 request sau 500 ms; mở `/products?q=truyen&category=comic&status=active&page=2`, bấm Next sang `2 / 3` rồi Back thì quay lại `1 / 3` |
| 3 | Dựa vào ảnh mẫu giao diện được cung cấp, viết CSS khớp bố cục desktop và mobile dưới 768px | AI sinh/clone mã CSS bố cục trang, bảng, badge, form và thẻ dọc dưới 768px từ 2 ảnh `public/mockup/desktop.png` và `public/mockup/mobile.png` (`src/App.css`) | Giữ (có chỉnh gọn cho thanh tìm kiếm, bộ lọc và phân trang ở Pha 2) | Bám sát thiết kế mẫu và giữ nguyên một thẻ `<table>` với `data-label` thay vì nhân đôi DOM | Mở trên Playwright ở `1280x800` và `375x812`: giao diện khớp ảnh mẫu, `mobileOverflow: false` (không có thanh cuộn ngang) |

## Ghi chú (không tính điểm)

1. Từ khoá chỉ có khoảng trắng (ví dụ `"   "`): cắt khoảng trắng ở đầu và cuối bằng `.trim()`, không đẩy `q` rỗng lên URL và không gọi lại API dư thừa.
2. Số trang không hợp lệ trên URL (`page=-3`, `page=abc`): chuẩn hoá về `1` trong `parsePage`.
3. Số trang vượt tổng số trang (`page=999`): khi tải xong và `total > 0` mà `pageParam > totalPages`, tự chuyển `replace: true` về trang cuối (`15 / 15`) để không rơi vào trang rỗng.
4. Lỗi server khi tải danh sách (`npm run api:loi`): hiển thị `err.response.data.message` ("Lỗi máy chủ, vui lòng thử lại") cùng nút "Thử lại".
