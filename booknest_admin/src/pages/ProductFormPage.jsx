import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../api/axiosClient.js';
import { useToast } from '../context/ToastContext.jsx';
import { validateProduct } from '../utils/validateProduct.js';

const INITIAL_VALUES = {
  name: '',
  sku: '',
  category: '',
  price: '',
  stock: '',
  status: 'active',
};

export default function ProductFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const showToast = useToast();

  const [values, setValues] = useState(INITIAL_VALUES);
  const [categories, setCategories] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadForm() {
      setLoading(true);
      setLoadError('');
      try {
        const catRes = await api.get('/categories');
        if (cancelled) return;
        setCategories(catRes.data);

        if (isEdit) {
          const prodRes = await api.get(`/products/${id}`);
          if (cancelled) return;
          const p = prodRes.data;
          setValues({
            name: p.name ?? '',
            sku: p.sku ?? '',
            category: p.category ?? '',
            price: String(p.price ?? ''),
            stock: String(p.stock ?? ''),
            status: p.status ?? 'active',
          });
        }
      } catch (err) {
        if (cancelled) return;
        if (err.response?.status === 404) {
          setLoadError('Không tìm thấy sản phẩm');
        } else {
          setLoadError(err.response?.data?.message || 'Không tải được dữ liệu');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadForm();
    return () => {
      cancelled = true;
    };
  }, [id, isEdit]);

  function handleChange(e) {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => (prev[name] ? { ...prev, [name]: '' } : prev));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting) return;

    const nextErrors = validateProduct(values);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    setSubmitError('');
    const payload = {
      name: values.name.trim(),
      sku: values.sku,
      category: values.category,
      price: Number(values.price),
      stock: Number(values.stock),
      status: values.status,
    };

    try {
      if (isEdit) {
        await api.put(`/products/${id}`, payload);
        showToast('Đã cập nhật sản phẩm');
      } else {
        await api.post('/products', payload);
        showToast('Đã thêm sản phẩm');
      }
      navigate('/products');
    } catch (err) {
      const status = err.response?.status;
      const body = err.response?.data;
      if ((status === 400 || status === 409) && body?.field) {
        setErrors((prev) => ({ ...prev, [body.field]: body.message }));
      } else if (status === 404) {
        setSubmitError('Không tìm thấy sản phẩm');
      } else {
        setSubmitError(body?.message || 'Lưu sản phẩm thất bại');
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <section className="form-section">
        <div className="state-box" data-testid="loading">
          Đang tải...
        </div>
      </section>
    );
  }

  if (loadError) {
    return (
      <section className="form-section">
        <div className="state-box state-error" data-testid="error-message">
          <p>{loadError}</p>
          <Link to="/products" className="btn btn-outline">
            Quay lại danh sách
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="form-section">
      <div className="page-header">
        <h1>{isEdit ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}</h1>
        <Link to="/products" className="btn btn-outline">
          Quay lại
        </Link>
      </div>

      <form className="form-card" data-testid="product-form" onSubmit={handleSubmit} noValidate>
        {submitError && (
          <div className="form-alert" data-testid="error-message">
            {submitError}
          </div>
        )}

        <div className="form-group">
          <label htmlFor="field-name">Tên sản phẩm</label>
          <input
            id="field-name"
            name="name"
            type="text"
            value={values.name}
            onChange={handleChange}
          />
          {errors.name && (
            <p className="field-error" data-testid="field-error-name">
              {errors.name}
            </p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="field-sku">SKU</label>
          <input
            id="field-sku"
            name="sku"
            type="text"
            placeholder="Ví dụ: VH-00001"
            value={values.sku}
            onChange={handleChange}
          />
          {errors.sku && (
            <p className="field-error" data-testid="field-error-sku">
              {errors.sku}
            </p>
          )}
        </div>

        <div className="form-row-2">
          <div className="form-group">
            <label htmlFor="field-category">Danh mục</label>
            <select
              id="field-category"
              name="category"
              value={values.category}
              onChange={handleChange}
            >
              <option value="">-- Chọn danh mục --</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
            {errors.category && (
              <p className="field-error" data-testid="field-error-category">
                {errors.category}
              </p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="field-status">Trạng thái</label>
            <select
              id="field-status"
              name="status"
              value={values.status}
              onChange={handleChange}
            >
              <option value="active">Đang phát hành</option>
              <option value="inactive">Ngừng phát hành</option>
            </select>
            {errors.status && (
              <p className="field-error" data-testid="field-error-status">
                {errors.status}
              </p>
            )}
          </div>
        </div>

        <div className="form-row-2">
          <div className="form-group">
            <label htmlFor="field-price">Giá (đ)</label>
            <input
              id="field-price"
              name="price"
              type="number"
              min="1"
              value={values.price}
              onChange={handleChange}
            />
            {errors.price && (
              <p className="field-error" data-testid="field-error-price">
                {errors.price}
              </p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="field-stock">Tồn kho</label>
            <input
              id="field-stock"
              name="stock"
              type="number"
              min="0"
              step="1"
              value={values.stock}
              onChange={handleChange}
            />
            {errors.stock && (
              <p className="field-error" data-testid="field-error-stock">
                {errors.stock}
              </p>
            )}
          </div>
        </div>

        <div className="form-actions">
          <Link to="/products" className="btn btn-outline">
            Huỷ
          </Link>
          <button
            type="submit"
            className="btn btn-primary"
            data-testid="submit-button"
            disabled={submitting}
          >
            {submitting ? 'Đang lưu...' : 'Lưu'}
          </button>
        </div>
      </form>
    </section>
  );
}
