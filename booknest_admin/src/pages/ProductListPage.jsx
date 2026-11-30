import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axiosClient.js';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import ProductTable from '../components/ProductTable.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function ProductListPage() {
  const navigate = useNavigate();
  const showToast = useToast();

  const [products, setProducts] = useState([]);
  const [categoryMap, setCategoryMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let cancelled = false;

    api.get('/categories').then((res) => {
      if (cancelled) return;
      const map = {};
      for (const cat of res.data) {
        map[cat.id] = cat.name;
      }
      setCategoryMap(map);
    }).catch(() => {});

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadProducts() {
      setLoading(true);
      setError('');
      try {
        const res = await api.get('/products', { params: { page: 1, limit: 8 } });
        if (cancelled) return;
        setProducts(res.data.data);
      } catch (err) {
        if (cancelled) return;
        setError(err.response?.data?.message || err.message || 'Không tải được danh sách');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadProducts();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  async function handleConfirmDelete() {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    try {
      await api.delete(`/products/${deleteTarget.id}`);
      setProducts((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      setDeleteTarget(null);
      showToast('Đã xoá sản phẩm');
    } catch (err) {
      setDeleteTarget(null);
      setError(err.response?.data?.message || 'Xoá sản phẩm thất bại');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <section>
      <div className="page-header">
        <h1>Sản phẩm</h1>
        <button
          type="button"
          className="btn btn-primary"
          data-testid="add-button"
          onClick={() => navigate('/products/new')}
        >
          Thêm sản phẩm
        </button>
      </div>

      {loading && (
        <div className="state-box" data-testid="loading">
          Đang tải danh sách sản phẩm...
        </div>
      )}

      {!loading && error && (
        <div className="state-box state-error" data-testid="error-message">
          <p>{error}</p>
          <button
            type="button"
            className="btn btn-outline"
            data-testid="retry-button"
            onClick={() => setReloadKey((k) => k + 1)}
          >
            Thử lại
          </button>
        </div>
      )}

      {!loading && !error && products.length === 0 && (
        <div className="state-box" data-testid="empty-state">
          Không có sản phẩm nào.
        </div>
      )}

      {!loading && !error && products.length > 0 && (
        <ProductTable
          products={products}
          categoryMap={Object.keys(categoryMap).length > 0 ? categoryMap : undefined}
          onEdit={(id) => navigate(`/products/${id}/edit`)}
          onDelete={(product) => setDeleteTarget(product)}
        />
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Xác nhận xoá"
        message={deleteTarget ? `Bạn có chắc muốn xoá "${deleteTarget.name}"?` : ''}
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </section>
  );
}
