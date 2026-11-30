import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../api/axiosClient.js';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import ProductTable from '../components/ProductTable.jsx';
import { useToast } from '../context/ToastContext.jsx';
import useDebounce from '../hooks/useDebounce.js';
import useProductSearch from '../hooks/useProductSearch.js';

const PAGE_LIMIT = 8;

function parsePage(raw) {
  const num = Number(raw);
  return Number.isInteger(num) && num >= 1 ? num : 1;
}

export default function ProductListPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const showToast = useToast();

  const qParam = (searchParams.get('q') || '').trim();
  const categoryParam = searchParams.get('category') || '';
  const statusParam = searchParams.get('status') || '';
  const pageParam = parsePage(searchParams.get('page'));

  const [searchInput, setSearchInput] = useState(qParam);
  const debouncedSearch = useDebounce(searchInput, 500);

  const [categories, setCategories] = useState([]);
  const [categoryMap, setCategoryMap] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const { data: products, total, loading, error, refetch } = useProductSearch({
    q: qParam,
    category: categoryParam,
    status: statusParam,
    page: pageParam,
    limit: PAGE_LIMIT,
  });

  const totalPages = Math.max(1, Math.ceil(total / PAGE_LIMIT));

  useEffect(() => {
    let cancelled = false;

    api.get('/categories').then((res) => {
      if (cancelled) return;
      setCategories(res.data);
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
    setSearchInput((prev) => (prev.trim() === qParam ? prev : qParam));
  }, [qParam]);

  function updateQuery(next, options = {}) {
    const merged = {
      q: qParam,
      category: categoryParam,
      status: statusParam,
      page: pageParam,
      ...next,
    };
    const params = new URLSearchParams();
    if (merged.q) params.set('q', merged.q);
    if (merged.category) params.set('category', merged.category);
    if (merged.status) params.set('status', merged.status);
    if (merged.page > 1) params.set('page', String(merged.page));
    setSearchParams(params, options);
  }

  useEffect(() => {
    const trimmedDebounced = debouncedSearch.trim();
    if (trimmedDebounced === searchInput.trim() && trimmedDebounced !== qParam) {
      updateQuery({ q: trimmedDebounced, page: 1 });
    }
  }, [debouncedSearch, searchInput, qParam]);

  useEffect(() => {
    if (!loading && !error && total > 0 && pageParam > totalPages) {
      updateQuery({ page: totalPages }, { replace: true });
    }
  }, [loading, error, total, pageParam, totalPages]);

  async function handleConfirmDelete() {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    setDeleteError('');
    try {
      await api.delete(`/products/${deleteTarget.id}`);
      setDeleteTarget(null);
      showToast('Đã xoá sản phẩm');
      if (products.length === 1 && pageParam > 1) {
        updateQuery({ page: pageParam - 1 }, { replace: true });
      } else {
        refetch();
      }
    } catch (err) {
      setDeleteTarget(null);
      setDeleteError(err.response?.data?.message || 'Xoá sản phẩm thất bại');
    } finally {
      setDeleting(false);
    }
  }

  const displayError = error || deleteError;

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

      <div className="toolbar">
        <div className="toolbar-search">
          <label htmlFor="search-input" className="toolbar-label">Tìm kiếm</label>
          <input
            id="search-input"
            type="search"
            className="toolbar-input"
            data-testid="search-input"
            placeholder="Tìm theo tên hoặc SKU..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
        </div>
        <div className="toolbar-filter">
          <label htmlFor="category-filter" className="toolbar-label">Danh mục</label>
          <select
            id="category-filter"
            className="toolbar-select"
            data-testid="category-filter"
            value={categoryParam}
            onChange={(e) => updateQuery({ category: e.target.value, page: 1 })}
          >
            <option value="">Tất cả</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>
        <div className="toolbar-filter">
          <label htmlFor="status-filter" className="toolbar-label">Trạng thái</label>
          <select
            id="status-filter"
            className="toolbar-select"
            data-testid="status-filter"
            value={statusParam}
            onChange={(e) => updateQuery({ status: e.target.value, page: 1 })}
          >
            <option value="">Tất cả</option>
            <option value="active">Đang phát hành</option>
            <option value="inactive">Ngừng phát hành</option>
          </select>
        </div>
      </div>

      {loading && (
        <div className="state-box" data-testid="loading">
          Đang tải danh sách sản phẩm...
        </div>
      )}

      {!loading && displayError && (
        <div className="state-box state-error" data-testid="error-message">
          <p>{displayError}</p>
          <button
            type="button"
            className="btn btn-outline"
            data-testid="retry-button"
            onClick={() => {
              setDeleteError('');
              refetch();
            }}
          >
            Thử lại
          </button>
        </div>
      )}

      {!loading && !displayError && products.length === 0 && (
        <div className="state-box" data-testid="empty-state">
          Không có sản phẩm nào.
        </div>
      )}

      {!loading && !displayError && products.length > 0 && (
        <>
          <ProductTable
            products={products}
            categoryMap={Object.keys(categoryMap).length > 0 ? categoryMap : undefined}
            onEdit={(id) => navigate(`/products/${id}/edit`)}
            onDelete={(product) => setDeleteTarget(product)}
          />
          <div className="pagination" data-testid="pagination">
            <button
              type="button"
              className="btn btn-outline"
              data-testid="page-prev"
              disabled={pageParam <= 1}
              onClick={() => updateQuery({ page: pageParam - 1 })}
            >
              Trước
            </button>
            <span className="page-current" data-testid="page-current">
              {pageParam} / {totalPages}
            </span>
            <button
              type="button"
              className="btn btn-outline"
              data-testid="page-next"
              disabled={pageParam >= totalPages}
              onClick={() => updateQuery({ page: pageParam + 1 })}
            >
              Sau
            </button>
          </div>
        </>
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
