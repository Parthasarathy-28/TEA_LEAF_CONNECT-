import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { X, Leaf, Lock, Mail, User, Phone, Building2, Tractor, ShieldCheck, ArrowRight } from 'lucide-react';

export const AuthModal = ({ isOpen, onClose }) => {
  const { login, register } = useAuth();
  const [tab, setTab] = useState('login'); // 'login' | 'register' | 'forgot'
  const [role, setRole] = useState('farmer'); // 'farmer' | 'buyer'
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Form Fields
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    estate_name: '',
    district: 'Dibrugarh',
    total_acres: '20',
    factory_name: '',
    gst_number: ''
  });

  if (!isOpen) return null;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccessMsg('');

    try {
      if (tab === 'login') {
        await login(formData.email, formData.password);
        onClose();
      } else if (tab === 'register') {
        const profile_data = role === 'farmer' 
          ? { estate_name: formData.estate_name, district: formData.district, total_acres: Number(formData.total_acres) }
          : { factory_name: formData.factory_name, gst_number: formData.gst_number };

        await register({
          name: formData.name,
          email: formData.email,
          password: formData.password,
          phone: formData.phone,
          role,
          profile_data
        });
        onClose();
      } else if (tab === 'forgot') {
        setSuccessMsg(`Password reset instructions sent to ${formData.email}`);
      }
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-md shadow-2xl overflow-hidden relative animate-in fade-in zoom-in-95 duration-200">
        
        {/* Top Header */}
        <div className="bg-gradient-to-r from-tea-700 to-emerald-600 p-6 text-white text-center relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md mx-auto flex items-center justify-center mb-3">
            <Leaf className="w-7 h-7 text-white" />
          </div>
          <h2 className="text-2xl font-extrabold tracking-tight">TeaLeaf Connect</h2>
          <p className="text-xs text-tea-100 mt-1">Direct Farmer to Buyer Marketplace</p>
        </div>

        {/* Tab Selector */}
        <div className="flex border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40">
          <button
            onClick={() => { setTab('login'); setError(''); }}
            className={`flex-1 py-3 text-xs font-bold uppercase tracking-wider text-center transition border-b-2 ${
              tab === 'login'
                ? 'border-tea-600 text-tea-700 dark:text-tea-400 bg-white dark:bg-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            Sign In
          </button>
          <button
            onClick={() => { setTab('register'); setError(''); }}
            className={`flex-1 py-3 text-xs font-bold uppercase tracking-wider text-center transition border-b-2 ${
              tab === 'register'
                ? 'border-tea-600 text-tea-700 dark:text-tea-400 bg-white dark:bg-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            Create Account
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs">
              {error}
            </div>
          )}

          {successMsg && (
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-emerald-700 dark:text-emerald-300 text-xs">
              {successMsg}
            </div>
          )}

          {/* Role Selection for Registration */}
          {tab === 'register' && (
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Select Role</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRole('farmer')}
                  className={`p-3 rounded-xl border flex flex-col items-center justify-center text-xs font-semibold transition ${
                    role === 'farmer'
                      ? 'border-tea-600 bg-tea-50 dark:bg-tea-950/40 text-tea-700 dark:text-tea-300 ring-2 ring-tea-500/20'
                      : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50'
                  }`}
                >
                  <Tractor className="w-5 h-5 mb-1 text-tea-600" />
                  <span>Tea Farmer</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRole('buyer')}
                  className={`p-3 rounded-xl border flex flex-col items-center justify-center text-xs font-semibold transition ${
                    role === 'buyer'
                      ? 'border-amber-600 bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 ring-2 ring-amber-500/20'
                      : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50'
                  }`}
                >
                  <Building2 className="w-5 h-5 mb-1 text-amber-600" />
                  <span>Buyer / Factory</span>
                </button>
              </div>
            </div>
          )}

          {/* Common Registration Name Field */}
          {tab === 'register' && (
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Full Name</label>
              <div className="relative mt-1">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. Ramesh Baruah"
                  className="w-full pl-9 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-tea-500"
                />
              </div>
            </div>
          )}

          {/* Email */}
          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Email Address</label>
            <div className="relative mt-1">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="email"
                name="email"
                required
                value={formData.email}
                onChange={handleChange}
                placeholder="you@tealeaf.com"
                className="w-full pl-9 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-tea-500"
              />
            </div>
          </div>

          {/* Password */}
          {tab !== 'forgot' && (
            <div>
              <div className="flex justify-between items-center">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Password</label>
                {tab === 'login' && (
                  <button
                    type="button"
                    onClick={() => setTab('forgot')}
                    className="text-[11px] text-tea-600 dark:text-tea-400 hover:underline"
                  >
                    Forgot Password?
                  </button>
                )}
              </div>
              <div className="relative mt-1">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="password"
                  name="password"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-tea-500"
                />
              </div>
            </div>
          )}

          {/* Extra Profile Fields for Register */}
          {tab === 'register' && role === 'farmer' && (
            <div className="grid grid-cols-2 gap-3 pt-1">
              <div>
                <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">Estate Name</label>
                <input
                  type="text"
                  name="estate_name"
                  value={formData.estate_name}
                  onChange={handleChange}
                  placeholder="Green Valley Estate"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">District</label>
                <select
                  name="district"
                  value={formData.district}
                  onChange={handleChange}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
                >
                  <option value="Dibrugarh">Dibrugarh</option>
                  <option value="Jorhat">Jorhat</option>
                  <option value="Darjeeling">Darjeeling</option>
                  <option value="Nilgiris">Nilgiris</option>
                  <option value="Golaghat">Golaghat</option>
                  <option value="Munnar">Munnar</option>
                </select>
              </div>
            </div>
          )}

          {tab === 'register' && role === 'buyer' && (
            <div className="grid grid-cols-2 gap-3 pt-1">
              <div>
                <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">Factory Name</label>
                <input
                  type="text"
                  name="factory_name"
                  value={formData.factory_name}
                  onChange={handleChange}
                  placeholder="Apex Tea Processing"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">GST Number</label>
                <input
                  type="text"
                  name="gst_number"
                  value={formData.gst_number}
                  onChange={handleChange}
                  placeholder="18AABCU9603R1ZM"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
                />
              </div>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-tea-600 hover:bg-tea-700 text-white font-bold text-xs shadow-lg shadow-tea-600/30 flex items-center justify-center space-x-2 transition transform active:scale-95 disabled:opacity-50"
          >
            <span>{loading ? 'Processing...' : tab === 'login' ? 'Sign In' : tab === 'register' ? 'Create Account' : 'Reset Password'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Demo Quick Logins Footer */}
        <div className="p-4 bg-slate-50 dark:bg-slate-800/60 border-t border-slate-200 dark:border-slate-800 text-center">
          <p className="text-[11px] text-slate-500 font-medium mb-2">Instant Demo Accounts:</p>
          <div className="flex justify-center space-x-2 text-[11px]">
            <button
              onClick={() => {
                setFormData({ email: 'farmer@tealeaf.com', password: 'password123' });
                setTab('login');
              }}
              className="px-2.5 py-1 rounded bg-tea-100 text-tea-800 dark:bg-tea-900 dark:text-tea-300 font-semibold"
            >
              Farmer Login
            </button>
            <button
              onClick={() => {
                setFormData({ email: 'buyer@tealeaf.com', password: 'password123' });
                setTab('login');
              }}
              className="px-2.5 py-1 rounded bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-300 font-semibold"
            >
              Buyer Login
            </button>
            <button
              onClick={() => {
                setFormData({ email: 'admin@tealeaf.com', password: 'password123' });
                setTab('login');
              }}
              className="px-2.5 py-1 rounded bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-300 font-semibold"
            >
              Admin Login
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
