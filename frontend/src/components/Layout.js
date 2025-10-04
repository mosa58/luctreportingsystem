import { Outlet } from 'react-router-dom';

export default function Layout() {
  return (
    <div style={{ padding: 40 }}>
      <nav className="mb-4">
        <a href="/dashboard" className="btn btn-outline-primary me-2">Dashboard</a>
        <button className="btn btn-outline-secondary"
                onClick={() => { localStorage.clear(); window.location.href = '/'; }}>
          Logout
        </button>
      </nav>
      <Outlet />
    </div>
  );
}