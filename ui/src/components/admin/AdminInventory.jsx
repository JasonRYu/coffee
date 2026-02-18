import './AdminInventory.css';

function getStatus(count) {
  if (count <= 0) return { text: '품절', type: 'soldout' };
  if (count < 5) return { text: '주의', type: 'warning' };
  return { text: '정상', type: 'normal' };
}

export default function AdminInventory({ menuItems, inventory, onIncrease, onDecrease }) {
  return (
    <section className="admin-inventory" aria-label="재고 현황">
      <h2 className="admin-section-title">재고 현황</h2>
      <div className="admin-inventory-grid">
        {menuItems.map((item) => {
          const count = inventory[item.id] ?? 0;
          const { text: statusText, type: statusType } = getStatus(count);
          return (
            <div key={item.id} className="admin-inventory-card">
              <div className="admin-inventory-name">{item.name}</div>
              <div className="admin-inventory-count">{count}개</div>
              <span className={`admin-inventory-status admin-inventory-status--${statusType}`}>
                {statusText}
              </span>
              <div className="admin-inventory-actions">
                <button
                  type="button"
                  className="admin-btn-qty"
                  onClick={() => onDecrease(item.id)}
                  disabled={count <= 0}
                  aria-label={`${item.name} 재고 줄이기`}
                >
                  −
                </button>
                <button
                  type="button"
                  className="admin-btn-qty"
                  onClick={() => onIncrease(item.id)}
                  aria-label={`${item.name} 재고 늘리기`}
                >
                  +
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
