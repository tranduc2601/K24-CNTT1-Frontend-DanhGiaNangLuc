import { useEffect, useState } from 'react';
import api from '../api/axiosClient.js';

export default function useProductSearch(params) {
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [reloadTick, setReloadTick] = useState(0);

  const q = params.q || '';
  const category = params.category || '';
  const status = params.status || '';
  const page = params.page || 1;
  const limit = params.limit || 8;

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await api.get('/products', {
          params: { q, category, status, page, limit },
          signal: controller.signal,
        });
        if (!controller.signal.aborted) {
          setData(res.data.data);
          setTotal(res.data.total);
        }
      } catch (err) {
        if (controller.signal.aborted || err.code === 'ERR_CANCELED' || err.name === 'CanceledError') {
          return;
        }
        setError(err.response?.data?.message || err.message || 'Không tải được danh sách');
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    load();
    return () => controller.abort();
  }, [q, category, status, page, limit, reloadTick]);

  const refetch = () => setReloadTick((n) => n + 1);

  return { data, total, loading, error, refetch };
}
