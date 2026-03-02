import { formatPrice } from '../../data/menu';
import './AdminOrderList.css';

function formatOrderTime(isoString) {
  const d = new Date(isoString);
  const month = d.getMonth() + 1;
  const day = d.getDate();
  const hours = d.getHours();
  const minutes = d.getMinutes();
  return `${month}월 ${day}일 ${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

function getOrderItemsSummary(items) {
  return items
    .map((i) => {
      const opt = [];
      if (i.add_shot) opt.push('샷 추가');
      if (i.add_syrup) opt.push('시럽 추가');
      const optStr = opt.length ? ` (${opt.join(', ')})` : '';
      return `${i.menu_name}${optStr} x ${i.quantity}`;
    })
    .join(', ');
}

export default function AdminOrderList({ orders, onStatusChange }) {
  return (
    <section className="admin-orders" aria-label="주문 현황">
      <h2 className="admin-section-title">주문 현황</h2>
      {!orders || orders.length === 0 ? (
        <p className="admin-orders-empty">대기 중인 주문이 없습니다.</p>
      ) : (
        <ul className="admin-order-list">
          {orders.map((order) => (
            <li key={order.id} className="admin-order-item">
              <div className="admin-order-meta">
                <span className="admin-order-time">{formatOrderTime(order.created_at)}</span>
                <span className="admin-order-menus">{getOrderItemsSummary(order.items)}</span>
                <span className="admin-order-price">{formatPrice(order.total_price)}</span>
              </div>
              <div className="admin-order-actions">
                {order.status === '주문 접수' && (
                  <button
                    type="button"
                    className="admin-btn-action"
                    onClick={() => onStatusChange(order.id, '제조 중')}
                  >
                    제조 시작
                  </button>
                )}
                {order.status === '제조 중' && (
                  <button
                    type="button"
                    className="admin-btn-action"
                    onClick={() => onStatusChange(order.id, '제조 완료')}
                  >
                    제조 완료
                  </button>
                )}
                {order.status === '제조 완료' && (
                  <span className="admin-order-done">완료</span>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
