import { useState, useCallback } from 'react';
import Header from './components/Header';
import ProductCard from './components/ProductCard';
import Cart from './components/Cart';
import { MENU_ITEMS } from './data/menu';
import './App.css';

function App() {
  const [view, setView] = useState('order');
  const [cartItems, setCartItems] = useState([]);

  const addToCart = useCallback((item) => {
    setCartItems((prev) => {
      const same = prev.find(
        (p) =>
          p.productId === item.productId &&
          p.addShot === item.addShot &&
          p.addSyrup === item.addSyrup
      );
      if (same) {
        return prev.map((p) =>
          p === same ? { ...p, quantity: p.quantity + 1 } : p
        );
      }
      return [...prev, { ...item }];
    });
  }, []);

  const changeQuantity = useCallback((index, delta) => {
    setCartItems((prev) => {
      const next = [...prev];
      const item = next[index];
      const newQty = item.quantity + delta;
      if (newQty <= 0) {
        next.splice(index, 1);
        return next;
      }
      next[index] = { ...item, quantity: newQty };
      return next;
    });
  }, []);

  const removeItem = useCallback((index) => {
    setCartItems((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const handleOrder = useCallback(() => {
    if (cartItems.length === 0) return;
    // PRD: 결제 제외, 주문 확정 처리만 (API 연동 시 서버 전송)
    alert('주문이 접수되었습니다. (데모)');
    setCartItems([]);
  }, [cartItems.length]);

  return (
    <div className="app">
      <Header currentView={view} onNavigate={setView} />
      <main className="main">
        {view === 'order' && (
          <>
            <section className="menu-section" aria-label="메뉴">
              <div className="menu-grid">
                {MENU_ITEMS.map((item) => (
                  <ProductCard
                    key={item.id}
                    item={item}
                    onAddToCart={addToCart}
                  />
                ))}
              </div>
            </section>
            <div className="cart-wrap">
              <Cart
                items={cartItems}
                onQuantityChange={changeQuantity}
                onRemove={removeItem}
                onOrder={handleOrder}
              />
            </div>
          </>
        )}
        {view === 'admin' && (
          <section className="placeholder-page">
            <p>관리자 화면 (준비 중)</p>
          </section>
        )}
      </main>
    </div>
  );
}

export default App;
