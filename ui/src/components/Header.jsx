import './Header.css';

export default function Header({ currentView, onNavigate }) {
  return (
    <header className="header">
      <div className="header-inner">
        <h1 className="brand">COZY</h1>
        <nav className="nav-tabs" aria-label="메인 메뉴">
          <button
            type="button"
            className={`nav-tab ${currentView === 'order' ? 'active' : ''}`}
            onClick={() => onNavigate('order')}
            aria-current={currentView === 'order' ? 'page' : undefined}
          >
            주문하기
          </button>
          <button
            type="button"
            className={`nav-tab ${currentView === 'admin' ? 'active' : ''}`}
            onClick={() => onNavigate('admin')}
            aria-current={currentView === 'admin' ? 'page' : undefined}
          >
            관리자
          </button>
        </nav>
      </div>
    </header>
  );
}
