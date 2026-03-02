import { useState, useCallback, useMemo } from 'react';
import Header from './components/Header';
import ProductCard from './components/ProductCard';
import Cart from './components/Cart';
import Toast from './components/Toast';
import AdminDashboard from './components/admin/AdminDashboard';
import AdminInventory from './components/admin/AdminInventory';
import AdminOrderList from './components/admin/AdminOrderList';
import { MENU_ITEMS } from './data/menu';
import './App.css';

const INITIAL_INVENTORY = Object.fromEntries(MENU_ITEMS.map((m) => [m.id, 10]));

function App() {
  const [view, setView] = useState('order');
  const [cartItems, setCartItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [inventory, setInventory] = useState(INITIAL_INVENTORY);
  const [toastMessage, setToastMessage] = useState('');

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
    let total = 0;
    const items = cartItems.map((i) => {
      const optionPrice = (i.addShot ? 500 : 0) + (i.addSyrup ? 0 : 0);
      const linePrice = (i.basePrice + optionPrice) * i.quantity;
      total += linePrice;
      return {
        name: i.name,
        addShot: i.addShot,
        addSyrup: i.addSyrup,
        quantity: i.quantity,
        basePrice: i.basePrice,
      };
    });
    const order = {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      items,
      total,
      status: '주문 접수',
    };
    setOrders((prev) => [order, ...prev]);
    setCartItems([]);
    setToastMessage('주문이 접수되었습니다.');
  }, [cartItems]);

  const dashboardCounts = useMemo(() => {
    const received = orders.filter((o) => o.status === '주문 접수').length;
    const making = orders.filter((o) => o.status === '제조 중').length;
    const done = orders.filter((o) => o.status === '제조 완료').length;
    return {
      total: orders.length,
      received,
      making,
      done,
    };
  }, [orders]);

  const increaseInventory = useCallback((menuId) => {
    setInventory((prev) => ({ ...prev, [menuId]: (prev[menuId] ?? 0) + 1 }));
  }, []);

  const decreaseInventory = useCallback((menuId) => {
    setInventory((prev) => {
      const next = (prev[menuId] ?? 0) - 1;
      return { ...prev, [menuId]: next < 0 ? 0 : next };
    });
  }, []);

  const changeOrderStatus = useCallback((orderId, newStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
    );
  }, []);

  return (
    <div className="app">
      <Header currentView={view} onNavigate={setView} />
      <Toast message={toastMessage} onClose={() => setToastMessage('')} />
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
          <div className="admin-page">
            <AdminDashboard counts={dashboardCounts} />
            <AdminInventory
              menuItems={MENU_ITEMS}
              inventory={inventory}
              onIncrease={increaseInventory}
              onDecrease={decreaseInventory}
            />
            <AdminOrderList orders={orders} onStatusChange={changeOrderStatus} />
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
