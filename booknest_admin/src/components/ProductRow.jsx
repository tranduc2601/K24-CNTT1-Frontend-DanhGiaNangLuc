import { categoryNames } from '../data/sample.js';
import { formatPrice } from '../utils/format.js';

export default function ProductRow({ product, categoryMap = categoryNames, onEdit, onDelete }) {
  const isActive = product.status === 'active';

  return (
    <tr data-testid="product-row">
      <td data-label="Tên" className="cell-name">{product.name}</td>
      <td data-label="SKU">{product.sku}</td>
      <td data-label="Danh mục">{categoryMap[product.category] || product.category}</td>
      <td data-label="Giá">{formatPrice(product.price)}</td>
      <td data-label="Tồn kho">
        {product.stock === 0 ? <span className="stock-empty">Hết sách</span> : product.stock}
      </td>
      <td data-label="Trạng thái">
        <span
          data-testid="product-status"
          className={`status-badge ${isActive ? 'status-active' : 'status-inactive'}`}
        >
          {isActive ? 'Đang phát hành' : 'Ngừng phát hành'}
        </span>
      </td>
      <td data-label="Thao tác">
        <div className="row-actions">
          <button
            type="button"
            className="btn btn-outline"
            data-testid="edit-button"
            onClick={() => onEdit?.(product.id)}
          >
            Sửa
          </button>
          <button
            type="button"
            className="btn btn-danger-outline"
            data-testid="delete-button"
            onClick={() => onDelete?.(product)}
          >
            Xoá
          </button>
        </div>
      </td>
    </tr>
  );
}
