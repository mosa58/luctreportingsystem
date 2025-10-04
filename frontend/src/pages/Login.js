import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [msg, setMsg] = useState('');
  const nav = useNavigate();

  const handle = async e => {
    e.preventDefault();
    try {
      const { data } = await axios.post('http://localhost:5000/api/login', form);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      nav('/dashboard');
    } catch (err) {
      setMsg(err.response?.data?.msg || 'Login failed');
    }
  };

  return (
    <div className="container mt-5" style={{ maxWidth: 400 }}>
      <h2 className="mb-4">Login</h2>
      {msg && <div className="alert alert-danger">{msg}</div>}
      <form onSubmit={handle}>
        <div className="mb-3">
          <label>Email</label>
          <input className="form-control" value={form.email} required
                 onChange={e => setForm({...form, email: e.target.value})} />
        </div>
        <div className="mb-3">
          <label>Password</label>
          <input type="password" className="form-control" value={form.password} required
                 onChange={e => setForm({...form, password: e.target.value})} />
        </div>
        <button className="btn btn-primary w-100">Login</button>
      </form>
      <p className="mt-3 text-muted">Demo: lecturer@luct.com / 123456</p>
    </div>
  );
}