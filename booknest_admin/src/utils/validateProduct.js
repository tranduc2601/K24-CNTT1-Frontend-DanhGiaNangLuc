const SKU_RE = /^[A-Z]{2}-\d{5}$/;

export function validateProduct(values) {
  const errors = {};
  const trimmedName = String(values.name ?? '').trim();

  if (!trimmedName) {
    errors.name = 'Vui lòng nhập tên sản phẩm';
  } else if (trimmedName.length < 3 || trimmedName.length > 100) {
    errors.name = 'Tên sản phẩm phải từ 3 đến 100 ký tự';
  }

  const sku = String(values.sku ?? '');
  if (!sku.trim()) {
    errors.sku = 'Vui lòng nhập mã SKU';
  } else if (!SKU_RE.test(sku)) {
    errors.sku = 'SKU phải đúng định dạng AB-12345 (2 chữ in hoa, dấu gạch ngang, 5 chữ số)';
  }

  if (!values.category) {
    errors.category = 'Vui lòng chọn danh mục';
  }

  const priceRaw = String(values.price ?? '').trim();
  const priceNum = Number(priceRaw);
  if (!priceRaw || !Number.isFinite(priceNum) || priceNum <= 0) {
    errors.price = 'Giá phải là số lớn hơn 0';
  }

  const stockRaw = String(values.stock ?? '').trim();
  const stockNum = Number(stockRaw);
  if (!stockRaw || !Number.isInteger(stockNum) || stockNum < 0) {
    errors.stock = 'Tồn kho phải là số nguyên không âm';
  }

  return errors;
}
