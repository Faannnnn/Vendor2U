import React, { useEffect, useState } from 'react';
import { X, ShieldCheck, UserCheck, Store, Shield } from 'lucide-react';
import { api, setToken } from '../api';

export default function AuthModal({ isOpen, onClose, onSuccess, onToast }) {
  const [tab, setTab] = useState('login'); // 'login' | 'register' | 'reset'
  const [demoAccounts, setDemoAccounts] = useState([]);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState('buyer');
  const [phone, setPhone] = useState('+601');
  const [faculty, setFaculty] = useState('FKI');
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    api.getDemoAccounts().then((r) => setDemoAccounts(r.accounts || [])).catch(() => {});
  }, [isOpen]);

  if (!isOpen) return null;

  const handleDemoLogin = async (userId) => {
    setBusy(true);
    setError('');
    try {
      const res = await api.demoLogin(userId);
      setToken(res.token);
      onSuccess(res.user);
      onToast(`Signed in as ${res.user.name} (${res.user.role})`);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      if (tab === 'login') {
        const res = await api.login(email, password);
        setToken(res.token);
        onSuccess(res.user);
        onToast(`Welcome back, ${res.user.name}!`);
        onClose();
      } else if (tab === 'register') {
        const res = await api.register({ name, email, password, role, phone, faculty });
        setToken(res.token);
        onSuccess(res.user);
        onToast(`Account created! Welcome to Vendor2U, ${res.user.name}.`);
        onClose();
      } else if (tab === 'reset') {
        await api.resetPassword(email, newPassword);
        onToast('Password updated! You can now sign in.');
        setTab('login');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[1100] flex items-center justify-center bg-ink/50 p-4 backdrop-blur-sm">
      <div className="relative max-h-[92vh] w-full max-w-md overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-ink"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-lagoon-600 font-extrabold text-white">
            V2U
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-ink">Vendor2U Account</h2>
            <p className="text-xs text-slate-500">UMS Campus Pilot · No SSM required for student sellers</p>
          </div>
        </div>

        {/* 1-Click Demo Accounts */}
        <div className="mt-4 rounded-2xl border border-lagoon-200 bg-lagoon-50/60 p-3">
          <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-lagoon-900">
            <ShieldCheck className="h-3.5 w-3.5 text-lagoon-600" />
            Quick 1-Click Demo Login
          </div>
          <div className="grid grid-cols-1 gap-1.5">
            {demoAccounts.slice(0, 5).map((acc) => (
              <button
                key={acc.id}
                type="button"
                disabled={busy}
                onClick={() => handleDemoLogin(acc.id)}
                className="flex items-center justify-between rounded-xl border border-white bg-white/90 px-3 py-2 text-left text-xs shadow-sm transition hover:border-lagoon-300 hover:bg-white"
              >
                <div className="flex items-center gap-2">
                  {acc.role === 'seller' ? (
                    <Store className="h-3.5 w-3.5 text-emerald-600" />
                  ) : acc.role === 'admin' ? (
                    <Shield className="h-3.5 w-3.5 text-amber-600" />
                  ) : (
                    <UserCheck className="h-3.5 w-3.5 text-lagoon-600" />
                  )}
                  <span className="font-bold text-ink">{acc.name}</span>
                </div>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-600">
                  {acc.role}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Tabs */}
        <div className="mt-4 flex rounded-xl bg-slate-100 p-1 text-xs font-bold">
          <button
            type="button"
            onClick={() => { setTab('login'); setError(''); }}
            className={`flex-1 rounded-lg py-1.5 transition ${tab === 'login' ? 'bg-white text-ink shadow-sm' : 'text-slate-500'}`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => { setTab('register'); setError(''); }}
            className={`flex-1 rounded-lg py-1.5 transition ${tab === 'register' ? 'bg-white text-ink shadow-sm' : 'text-slate-500'}`}
          >
            Register
          </button>
          <button
            type="button"
            onClick={() => { setTab('reset'); setError(''); }}
            className={`flex-1 rounded-lg py-1.5 transition ${tab === 'reset' ? 'bg-white text-ink shadow-sm' : 'text-slate-500'}`}
          >
            Reset PW
          </button>
        </div>

        {error && (
          <div className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          {tab === 'register' && (
            <>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Full Name / Stall Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Daniel's Waffle Booth"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Role</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                  >
                    <option value="buyer">Student Buyer</option>
                    <option value="seller">Campus Seller (Free)</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Faculty / Kolej</label>
                  <input
                    type="text"
                    value={faculty}
                    onChange={(e) => setFaculty(e.target.value)}
                    placeholder="FKI / KKAB"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">WhatsApp / Phone</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+60138849201"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
            </>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">UMS Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@ums.edu.my"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
          </div>

          {tab !== 'reset' ? (
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
          ) : (
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">New Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Min 6 characters"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-xl bg-lagoon-600 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-lagoon-700"
          >
            {busy
              ? 'Please wait...'
              : tab === 'login'
                ? 'Sign In'
                : tab === 'register'
                  ? 'Create Free Account'
                  : 'Reset Password'}
          </button>
        </form>
      </div>
    </div>
  );
}
