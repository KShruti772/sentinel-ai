import { useState } from 'react';

import { authAPI } from '../services/api';

const getCurrentLocation = () =>
  new Promise((resolve) => {
    if (!navigator.geolocation) {
      resolve({ lat: 0, long: 0 });
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) =>
        resolve({
          lat: position.coords.latitude,
          long: position.coords.longitude,
        }),
      () => resolve({ lat: 0, long: 0 }),
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 5000 },
    );
  });

function AuthGate({ onAuthenticated }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'staff',
    phone: '',
    assigned_zone: 'Camera-1',
  });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateField = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      const location = await getCurrentLocation();
      const response =
        mode === 'register'
          ? await authAPI.register({ ...form, ...location })
          : await authAPI.login({ email: form.email, password: form.password });

      onAuthenticated(response.data);
    } catch (err) {
      setError(err.response?.data?.detail || 'Authentication failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#06111a] px-4 text-slate-100">
      <form onSubmit={submit} className="w-full max-w-md rounded-[28px] border border-white/10 bg-slate-950/80 p-6 shadow-2xl">
        <div className="text-xs uppercase tracking-[0.3em] text-cyan-200/70">SentinelAI</div>
        <h1 className="mt-3 text-3xl font-semibold text-white">
          {mode === 'register' ? 'Create Operator Account' : 'Secure Login'}
        </h1>

        <div className="mt-6 flex rounded-2xl bg-white/5 p-1">
          {['login', 'register'].map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setMode(item)}
              className={`flex-1 rounded-xl px-4 py-2 text-sm font-semibold capitalize ${
                mode === item ? 'bg-cyan-400 text-slate-950' : 'text-slate-300'
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="mt-6 space-y-3">
          {mode === 'register' && (
            <input
              value={form.name}
              onChange={(event) => updateField('name', event.target.value)}
              placeholder="Name"
              required
              className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm outline-none focus:border-cyan-400/50"
            />
          )}
          <input
            value={form.email}
            onChange={(event) => updateField('email', event.target.value)}
            placeholder="Email"
            type="email"
            required
            className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm outline-none focus:border-cyan-400/50"
          />
          <input
            value={form.password}
            onChange={(event) => updateField('password', event.target.value)}
            placeholder="Password"
            type="password"
            required
            className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm outline-none focus:border-cyan-400/50"
          />
          {mode === 'register' && (
            <>
              <select
                value={form.role}
                onChange={(event) => updateField('role', event.target.value)}
                className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm outline-none focus:border-cyan-400/50"
              >
                <option value="staff">Staff</option>
                <option value="admin">Admin</option>
              </select>
              <input
                value={form.phone}
                onChange={(event) => updateField('phone', event.target.value)}
                placeholder="Phone"
                required
                className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm outline-none focus:border-cyan-400/50"
              />
              <input
                value={form.assigned_zone}
                onChange={(event) => updateField('assigned_zone', event.target.value)}
                placeholder="Assigned zone"
                className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm outline-none focus:border-cyan-400/50"
              />
            </>
          )}
        </div>

        {error && <div className="mt-4 rounded-2xl bg-rose-500/10 px-4 py-3 text-sm text-rose-100">{error}</div>}

        <button
          disabled={isSubmitting}
          className="mt-6 w-full rounded-2xl bg-cyan-400 px-4 py-3 text-sm font-semibold text-slate-950 disabled:opacity-60"
        >
          {isSubmitting ? 'Checking location...' : mode === 'register' ? 'Register' : 'Login'}
        </button>
      </form>
    </div>
  );
}

export default AuthGate;
