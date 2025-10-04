export default function Dashboard() {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  return (
    <div className="container mt-4">
      <h2>Dashboard</h2>
      <p>Welcome <strong>{user.name}</strong> ({user.role})</p>
      <div className="dashboard-grid">
        <div className="dashboard-card">
          <i className="icon">📊</i>
          <h4>Reports</h4>
          <p>View / submit lecture reports</p>
        </div>
        <div className="dashboard-card">
          <i className="icon">⭐</i>
          <h4>Ratings</h4>
          <p>See student feedback</p>
        </div>
        <div className="dashboard-card">
          <i className="icon">📈</i>
          <h4>Analytics</h4>
          <p>Attendance & performance</p>
        </div>
      </div>
    </div>
  );
}