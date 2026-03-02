import { useState, useEffect, useCallback, useMemo } from 'react';
import Header from './components/Header';
import ProductCard from './components/ProductCard';
import Cart from './components/Cart';
import Toast from './components/Toast';
import AdminDashboard from './components/admin/AdminDashboard';
import AdminInventory from './components/admin/AdminInventory';
import AdminOrderList from './components/admin/AdminOrderList';
import {
  fetchMenus,
  updateMenuStock,
  fetchOrders,
  createOrder,
  updateOrderStatus,
} from './api';
import './App.css';

function App() {
  const [view, setView] = useState('order');

  // 서버에서 불러온 메뉴 목록 (stock 포함)
  const [menuItems, setMenuItems] = useState([]);
  const [menuLoading, setMenuLoading] = useState(true);

  // 서버에서 불러온 주문 목록
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  const [cartItems, setCartItems] = useState([]);
  const [toastMessage, setToastMessage] = useState('');

  const showToast = useCallback((msg) => setToastMessage(msg), []);

  // 앱 시작 시 메뉴 로드
  useEffect(() => {
    setMenuLoading(true);
    fetchMenus()
      .then((data) => {
        // image_url → image 로 정규화
        setMenuItems(data.map((m) => ({ ...m, image: m.image_url })));
      })
      .catch((err) => showToast(err.message))
      .finally(() => setMenuLoading(false));
  }, [showToast]);

  // 관리자 탭으로 전환하거나 뷰가 'admin'일 때 주문·메뉴(재고) 새로고침
  useEffect(() => {
    if (view !== 'admin') return;

    setOrdersLoading(true);
    Promise.all([fetchOrders(), fetchMenus()])
      .then(([orderData, menuData]) => {
        setOrders(orderData);
        setMenuItems(menuData.map((m) => ({ ...m, image: m.image_url })));
      })
      .catch((err) => showToast(err.message))
      .finally(() => setOrdersLoading(false));
  }, [view, showToast]);

  /* ── 장바구니 ── */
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

  /* ── 주문 ── */
  const handleOrder = useCallback(async () => {
    if (cartItems.length === 0) return;

    const items = cartItems.map((i) => ({
      menu_id: i.productId,           // 서버 DB의 numeric id
      quantity: i.quantity,
      add_shot: i.addShot,
      add_syrup: i.addSyrup,
      item_price: (i.basePrice + (i.addShot ? 500 : 0)) * i.quantity,
    }));
    const total_price = items.reduce((sum, i) => sum + i.item_price, 0);

    try {
      const newOrder = await createOrder({ items, total_price });
      setOrders((prev) => [newOrder, ...prev]);
      setCartItems([]);
      showToast('주문이 접수되었습니다.');

      // 주문 후 메뉴 재고 갱신
      fetchMenus()
        .then((data) => setMenuItems(data.map((m) => ({ ...m, image: m.image_url }))))
        .catch(() => {});
    } catch (err) {
      showToast(err.message);
    }
  }, [cartItems, showToast]);

  /* ── 관리자: 주문 상태 변경 ── */
  const changeOrderStatus = useCallback(async (orderId, newStatus) => {
    try {
      const updated = await updateOrderStatus(orderId, newStatus);
      setOrders((prev) =>
        prev.map((o) => (o.id === updated.id ? { ...o, status: updated.status } : o))
      );
    } catch (err) {
      showToast(err.message);
    }
  }, [showToast]);

  /* ── 관리자: 재고 조정 ── */
  const handleStockChange = useCallback(async (menuId, delta) => {
    try {
      const updated = await updateMenuStock(menuId, delta);
      setMenuItems((prev) =>
        prev.map((m) => (m.id === updated.id ? { ...m, stock: updated.stock } : m))
      );
    } catch (err) {
      showToast(err.message);
    }
  }, [showToast]);

  /* ── 대시보드 카운트 ── */
  const dashboardCounts = useMemo(() => ({
    total: orders.length,
    received: orders.filter((o) => o.status === '주문 접수').length,
    making: orders.filter((o) => o.status === '제조 중').length,
    done: orders.filter((o) => o.status === '제조 완료').length,
  }), [orders]);

  return (
    <div className="app">
      <Header currentView={view} onNavigate={setView} />
      <Toast message={toastMessage} onClose={() => setToastMessage('')} />
      <main className="main">
        {view === 'order' && (
          <>
            <section className="menu-section" aria-label="메뉴">
              {menuLoading ? (
                <p className="loading-text">메뉴를 불러오는 중...</p>
              ) : (
                <div className="menu-grid">
                  {menuItems.map((item) => (
                    <ProductCard
                      key={item.id}
                      item={item}
                      onAddToCart={addToCart}
                    />
                  ))}
                </div>
              )}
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
              menuItems={menuItems}
              onIncrease={(id) => handleStockChange(id, 1)}
              onDecrease={(id) => handleStockChange(id, -1)}
            />
            {ordersLoading ? (
              <p className="loading-text">주문 목록을 불러오는 중...</p>
            ) : (
              <AdminOrderList orders={orders} onStatusChange={changeOrderStatus} />
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
