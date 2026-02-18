import './AdminDashboard.css';

const ITEMS = [
  { key: 'total', label: '총 주문' },
  { key: 'received', label: '주문 접수' },
  { key: 'making', label: '제조 중' },
  { key: 'done', label: '제조 완료' },
];

export default function AdminDashboard({ counts }) {
  const c = counts || {};
  return (
    <section className="admin-dashboard" aria-label="관리자 대시보드">
      <h2 className="admin-section-title">관리자 대시보드</h2>
      <div className="admin-dashboard-grid">
        {ITEMS.map(({ key, label }) => (
          <div key={key} className="admin-dashboard-card">
            <span className="admin-dashboard-card-label">{label}</span>
            <span className="admin-dashboard-card-count">{c[key] ?? 0}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
