import { formatPrice } from '../data/menu';
import './Cart.css';

function getLinePrice(item) {
  const optionPrice = (item.addShot ? 500 : 0) + (item.addSyrup ? 0 : 0);
  return (item.basePrice + optionPrice) * item.quantity;
}

function getOptionLabel(item) {
  const parts = [];
  if (item.addShot) parts.push('샷 추가');
  if (item.addSyrup) parts.push('시럽 추가');
  return parts.length ? ` (${parts.join(', ')})` : '';
}

export default function Cart({ items, onQuantityChange, onRemove, onOrder }) {
  const total = items.reduce((sum, item) => sum + getLinePrice(item), 0);

  return (
    <section className="cart" aria-label="장바구니">
      <div className="cart-left">
        <h2 className="cart-title">주문 내역</h2>
        {items.length === 0 ? (
          <p className="cart-empty">담긴 상품이 없습니다.</p>
        ) : (
          <ul className="cart-list">
            {items.map((item, index) => {
              const linePrice = getLinePrice(item);
              const optionLabel = getOptionLabel(item);
              return (
                <li key={`${item.productId}-${item.addShot}-${item.addSyrup}`} className="cart-item">
                  <span className="cart-item-name">
                    {item.name}{optionLabel} X {item.quantity}
                  </span>
                  <span className="cart-item-price">{formatPrice(linePrice)}</span>
                  <div className="cart-item-actions">
                    <button
                      type="button"
                      className="btn-qty"
                      onClick={() => onQuantityChange(index, -1)}
                      aria-label="수량 줄이기"
                    >
                      −
                    </button>
                    <span className="qty-value">{item.quantity}</span>
                    <button
                      type="button"
                      className="btn-qty"
                      onClick={() => onQuantityChange(index, 1)}
                      aria-label="수량 늘리기"
                    >
                      +
                    </button>
                    <button
                      type="button"
                      className="btn-remove"
                      onClick={() => onRemove(index)}
                      aria-label="삭제"
                    >
                      삭제
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
      <div className="cart-right">
        <span className="cart-total">총 금액 {formatPrice(total)}</span>
        <button type="button" className="btn-order" onClick={onOrder} disabled={items.length === 0}>
          주문하기
        </button>
      </div>
    </section>
  );
}
