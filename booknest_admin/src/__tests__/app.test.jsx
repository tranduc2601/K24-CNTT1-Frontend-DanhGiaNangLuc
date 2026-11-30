import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App.jsx';
import api from '../api/axiosClient.js';
import sampleProducts from '../data/sample.js';

const categories = [
  { id: 'novel', name: 'Văn học' },
  { id: 'comic', name: 'Truyện tranh' },
  { id: 'skill', name: 'Kỹ năng' },
  { id: 'science', name: 'Khoa học' },
  { id: 'kids', name: 'Thiếu nhi' },
];

function renderApp(initialEntry = '/products') {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <App />
    </MemoryRouter>,
  );
}

describe('BookNest Admin - Kiem tra tong hop 4.1 -> 4.3', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('Dieu huong / sang /products, hien thi loading, bang san pham va dinh dang du lieu', async () => {
    let resolveProducts;
    vi.spyOn(api, 'get').mockImplementation((url) => {
      if (url === '/categories') return Promise.resolve({ data: categories });
      if (url === '/products') {
        return new Promise((resolve) => {
          resolveProducts = resolve;
        });
      }
      return Promise.reject(new Error('Unknown URL'));
    });

    renderApp('/');
    expect(screen.getByText('BookNest Admin')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Sản phẩm' })).toBeInTheDocument();
    expect(screen.getByTestId('add-button')).toBeInTheDocument();
    expect(screen.getByTestId('loading')).toBeInTheDocument();

    await act(async () => {
      resolveProducts({ data: { data: sampleProducts, total: 120 } });
    });

    expect(screen.getByTestId('product-table')).toBeInTheDocument();
    expect(screen.getAllByTestId('product-row')).toHaveLength(8);
    expect(screen.getByText('135.000 đ')).toBeInTheDocument();
    expect(screen.getByText('Hết sách')).toBeInTheDocument();
    expect(screen.getByTestId('page-current')).toHaveTextContent('1 / 15');
    expect(screen.getByTestId('page-prev')).toBeDisabled();
    expect(screen.getByTestId('page-next')).not.toBeDisabled();
  });

  it('Hien thi loi kem message server va bam Thu lai goi lai API', async () => {
    let calls = 0;
    vi.spyOn(api, 'get').mockImplementation((url) => {
      if (url === '/categories') return Promise.resolve({ data: categories });
      if (url === '/products') {
        calls += 1;
        if (calls === 1) {
          return Promise.reject({ response: { status: 500, data: { message: 'Lỗi máy chủ, vui lòng thử lại' } } });
        }
        return Promise.resolve({ data: { data: [], total: 0 } });
      }
      return Promise.reject(new Error('Unknown'));
    });

    renderApp('/products');
    const errorBox = await screen.findByTestId('error-message');
    expect(errorBox).toHaveTextContent('Lỗi máy chủ, vui lòng thử lại');

    fireEvent.click(screen.getByTestId('retry-button'));
    expect(await screen.findByTestId('empty-state')).toBeInTheDocument();
    expect(calls).toBe(2);
  });

  it('Kiem tra validate form, chong double submit va xu ly 409 trung SKU', async () => {
    vi.spyOn(api, 'get').mockImplementation((url) => {
      if (url === '/categories') return Promise.resolve({ data: categories });
      if (url === '/products') return Promise.resolve({ data: { data: sampleProducts, total: 8 } });
      return Promise.reject(new Error('Unknown'));
    });

    let resolvePost;
    const postSpy = vi.spyOn(api, 'post').mockImplementationOnce(
      () => new Promise((resolve) => { resolvePost = resolve; }),
    );

    renderApp('/products/new');
    const form = await screen.findByTestId('product-form');
    expect(form).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('submit-button'));
    expect(screen.getByTestId('field-error-name')).toBeInTheDocument();
    expect(screen.getByTestId('field-error-sku')).toBeInTheDocument();
    expect(screen.getByTestId('field-error-category')).toBeInTheDocument();
    expect(screen.getByTestId('field-error-price')).toBeInTheDocument();
    expect(screen.getByTestId('field-error-stock')).toBeInTheDocument();
    expect(postSpy).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText('Tên sản phẩm'), { target: { value: 'Sách Mới Hay' } });
    fireEvent.change(screen.getByLabelText('SKU'), { target: { value: 'VH-99999' } });
    fireEvent.change(screen.getByLabelText('Danh mục'), { target: { value: 'novel' } });
    fireEvent.change(screen.getByLabelText('Giá (đ)'), { target: { value: '120000' } });
    fireEvent.change(screen.getByLabelText('Tồn kho'), { target: { value: '5' } });

    const submitBtn = screen.getByTestId('submit-button');
    fireEvent.click(submitBtn);
    fireEvent.click(submitBtn);
    expect(submitBtn).toBeDisabled();
    expect(postSpy).toHaveBeenCalledTimes(1);

    await act(async () => {
      resolvePost({ data: { id: 999 } });
    });

    expect(await screen.findByTestId('toast')).toHaveTextContent('Đã thêm sản phẩm');
  });

  it('Form tra ve 409 giu nguyen du lieu va hien thi loi o field-error-sku', async () => {
    vi.spyOn(api, 'get').mockResolvedValue({ data: categories });
    vi.spyOn(api, 'post').mockRejectedValue({
      response: { status: 409, data: { message: 'SKU đã tồn tại', field: 'sku' } },
    });

    renderApp('/products/new');
    await screen.findByTestId('product-form');

    fireEvent.change(screen.getByLabelText('Tên sản phẩm'), { target: { value: 'Sách Trùng Mã' } });
    fireEvent.change(screen.getByLabelText('SKU'), { target: { value: 'VH-00001' } });
    fireEvent.change(screen.getByLabelText('Danh mục'), { target: { value: 'novel' } });
    fireEvent.change(screen.getByLabelText('Giá (đ)'), { target: { value: '50000' } });
    fireEvent.change(screen.getByLabelText('Tồn kho'), { target: { value: '10' } });
    fireEvent.click(screen.getByTestId('submit-button'));

    expect(await screen.findByTestId('field-error-sku')).toHaveTextContent('SKU đã tồn tại');
    expect(screen.getByLabelText('Tên sản phẩm')).toHaveValue('Sách Trùng Mã');
  });

  it('Sua san pham 404 hien thi Khong tim thay san pham, va xoa voi confirm-dialog', async () => {
    vi.spyOn(api, 'get').mockImplementation((url) => {
      if (url === '/categories') return Promise.resolve({ data: categories });
      if (url === '/products/9999') {
        return Promise.reject({ response: { status: 404, data: { message: 'Không tìm thấy sản phẩm' } } });
      }
      if (url === '/products') return Promise.resolve({ data: { data: sampleProducts.slice(0, 2), total: 2 } });
      return Promise.reject(new Error('Unknown'));
    });

    const { unmount } = renderApp('/products/9999/edit');
    expect(await screen.findByTestId('error-message')).toHaveTextContent('Không tìm thấy sản phẩm');
    unmount();

    const deleteSpy = vi.spyOn(api, 'delete').mockResolvedValue({ status: 204 });
    renderApp('/products');
    await screen.findByTestId('product-table');

    fireEvent.click(screen.getAllByTestId('delete-button')[0]);
    expect(screen.getByTestId('confirm-dialog')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('confirm-no'));
    expect(screen.queryByTestId('confirm-dialog')).not.toBeInTheDocument();
    expect(deleteSpy).not.toHaveBeenCalled();

    fireEvent.click(screen.getAllByTestId('delete-button')[0]);
    fireEvent.click(screen.getByTestId('confirm-yes'));
    await waitFor(() => expect(deleteSpy).toHaveBeenCalledTimes(1));
    expect(await screen.findByTestId('toast')).toHaveTextContent('Đã xoá sản phẩm');
  });

  it('Debounce 500ms, huy request bang AbortController va dong bo URL', async () => {
    vi.useFakeTimers();
    const signals = [];
    const queries = [];

    vi.spyOn(api, 'get').mockImplementation((url, config) => {
      if (url === '/categories') return Promise.resolve({ data: categories });
      if (url === '/products') {
        signals.push(config?.signal);
        queries.push(config?.params);
        return Promise.resolve({ data: { data: sampleProducts, total: 120 } });
      }
      return Promise.reject(new Error('Unknown'));
    });

    renderApp('/products?q=truyen&category=comic&status=active&page=2');
    await act(async () => {
      await Promise.resolve();
    });

    expect(screen.getByTestId('search-input')).toHaveValue('truyen');
    expect(screen.getByTestId('category-filter')).toHaveValue('comic');
    expect(screen.getByTestId('status-filter')).toHaveValue('active');
    expect(screen.getByTestId('page-current')).toHaveTextContent('2 / 15');
    expect(queries[0]).toMatchObject({ q: 'truyen', category: 'comic', status: 'active', page: 2, limit: 8 });

    const input = screen.getByTestId('search-input');
    fireEvent.change(input, { target: { value: 't' } });
    fireEvent.change(input, { target: { value: 'ti' } });
    fireEvent.change(input, { target: { value: 'tie' } });
    fireEvent.change(input, { target: { value: 'tieu' } });

    await act(async () => {
      vi.advanceTimersByTime(400);
    });
    expect(queries).toHaveLength(1);

    await act(async () => {
      vi.advanceTimersByTime(150);
      await Promise.resolve();
    });
    expect(queries).toHaveLength(2);
    expect(queries[1]).toMatchObject({ q: 'tieu', page: 1 });

    fireEvent.change(screen.getByTestId('category-filter'), { target: { value: 'novel' } });
    await act(async () => {
      await Promise.resolve();
    });
    expect(signals[1].aborted).toBe(true);
    expect(queries[2]).toMatchObject({ q: 'tieu', category: 'novel', page: 1 });
  });
});
