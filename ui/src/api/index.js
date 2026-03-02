const BASE = import.meta.env.VITE_API_URL ?? '/api';

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || '서버 오류가 발생했습니다.');
  return data;
}

/** 메뉴 목록 조회 (옵션, 재고 포함) */
export function fetchMenus() {
  return request('/menus');
}

/** 재고 조정: delta 양수=증가, 음수=감소 */
export function updateMenuStock(id, delta) {
  return request(`/menus/${id}/stock`, {
    method: 'PATCH',
    body: JSON.stringify({ delta }),
  });
}

/** 주문 목록 조회 */
export function fetchOrders() {
  return request('/orders');
}

/** 주문 생성 */
export function createOrder(payload) {
  return request('/orders', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

/** 주문 상태 변경 */
export function updateOrderStatus(id, status) {
  return request(`/orders/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}
