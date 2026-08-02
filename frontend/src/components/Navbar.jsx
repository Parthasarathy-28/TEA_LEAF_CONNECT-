import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Leaf, Sun, Moon, Bell, User, LogOut, Shield, Tractor, Building2, ShoppingBag, TrendingUp, Menu, X } from 'lucide-react';
import { api } from '../services/api';

export const Navbar = ({ activeTab, setActiveTab, openAuthModal, onOpenFarmerSell, onOpenBuyerBuy }) => {
  const { user, logout, switchDemoRole } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    api.getBroadcasts()
      .then(data => setNotifications(data || []))
      .catch(err => console.warn('Broadcast error:', err));
  }, []);

  return (
    <nav className="sticky top-0 z-40 glass-panel shadow-sm transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Brand Logo */}
          <div 
            onClick={() => setActiveTab('landing')}
            className="flex items-center space-x-2.5 cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-tea-700 via-tea-600 to-emerald-500 flex items-center justify-center text-white shadow-md shadow-tea-600/30 group-hover:scale-105 transition-transform duration-200">
              <Leaf className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <span className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-tea-800 via-tea-600 to-emerald-600 dark:from-tea-400 dark:to-emerald-300 bg-clip-text text-transparent">
                TeaLeaf<span className="font-light text-slate-700 dark:text-slate-200">Connect</span>
              </span>
              <span className="block text-[10px] uppercase font-bold tracking-widest text-tea-700 dark:text-tea-400 -mt-1">
                Direct Tea Marketplace
              </span>
            </div>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1">
            <button
              onClick={() => setActiveTab('landing')}
              className={`px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'landing'
                  ? 'bg-tea-100 text-tea-800 dark:bg-tea-900/50 dark:text-tea-300'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              Marketplace
            </button>

            {/* Workflow Action 1: Sell Leaves */}
            <button
              onClick={onOpenFarmerSell}
              className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md shadow-emerald-600/20 flex items-center space-x-1 transition transform active:scale-95"
            >
              <Tractor className="w-3.5 h-3.5" />
              <span>Sell Leaves (₹159/kg)</span>
            </button>

            {/* Workflow Action 2: Buy Tea */}
            <button
              onClick={onOpenBuyerBuy}
              className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-md shadow-amber-600/20 flex items-center space-x-1 transition transform active:scale-95"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Buy Tea</span>
            </button>

            <button
              onClick={() => setActiveTab('factory-portal')}
              className={`px-3 py-2 rounded-lg text-xs font-semibold transition-all flex items-center space-x-1 ${
                activeTab === 'factory-portal'
                  ? 'bg-tea-100 text-tea-800 dark:bg-tea-900/50 dark:text-tea-300'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Building2 className="w-3.5 h-3.5 text-tea-600" />
              <span>Factory Approvals</span>
            </button>

            {user?.role === 'admin' && (
              <button
                onClick={() => setActiveTab('admin-dashboard')}
                className={`px-3 py-2 rounded-lg text-xs font-semibold transition-all flex items-center space-x-1 ${
                  activeTab === 'admin-dashboard'
                    ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/50 dark:text-indigo-300'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Shield className="w-3.5 h-3.5 text-indigo-600" />
                <span>Admin Console</span>
              </button>
            )}
          </div>


          {/* Right Action Icons & Role Switcher */}
          <div className="flex items-center space-x-3">
            
            {/* Instant Demo Role Switcher Dropdown */}
            <div className="hidden lg:flex items-center bg-slate-200/80 dark:bg-slate-800/80 p-1 rounded-xl text-xs">
              <span className="px-2 text-slate-500 dark:text-slate-400 font-medium">Demo:</span>
              <button
                onClick={() => switchDemoRole('farmer')}
                className={`px-2 py-1 rounded-lg font-medium transition ${
                  user?.role === 'farmer' ? 'bg-white dark:bg-slate-700 text-tea-700 dark:text-tea-300 shadow-sm' : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Farmer
              </button>
              <button
                onClick={() => switchDemoRole('buyer')}
                className={`px-2 py-1 rounded-lg font-medium transition ${
                  user?.role === 'buyer' ? 'bg-white dark:bg-slate-700 text-amber-700 dark:text-amber-300 shadow-sm' : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Buyer
              </button>
              <button
                onClick={() => switchDemoRole('admin')}
                className={`px-2 py-1 rounded-lg font-medium transition ${
                  user?.role === 'admin' ? 'bg-white dark:bg-slate-700 text-indigo-700 dark:text-indigo-300 shadow-sm' : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Admin
              </button>
            </div>

            {/* Dark/Light Mode Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition"
              title="Toggle Light / Dark Mode"
            >
              {theme === 'dark' ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-slate-600" />}
            </button>

            {/* Broadcast Notifications Dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition relative"
              >
                <Bell className="w-5 h-5" />
                {notifications.length > 0 && (
                  <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-rose-500 rounded-full ring-2 ring-white dark:ring-slate-900" />
                )}
              </button>

              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 glass-panel rounded-2xl shadow-xl p-4 border border-slate-200 dark:border-slate-700 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-700">
                    <h4 className="font-semibold text-sm text-slate-800 dark:text-slate-200">Broadcast Alerts & News</h4>
                    <span className="text-xs text-tea-600 dark:text-tea-400 font-medium">{notifications.length} alerts</span>
                  </div>
                  <div className="mt-3 space-y-3 max-h-72 overflow-y-auto">
                    {notifications.map((n) => (
                      <div key={n.id} className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700 text-xs">
                        <p className="font-semibold text-slate-900 dark:text-slate-100">{n.title}</p>
                        <p className="text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">{n.content}</p>
                        <span className="text-[10px] text-slate-400 mt-1.5 block">Target: {n.target_role?.toUpperCase()}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* User Account Button or Auth Modal */}
            {user ? (
              <div className="flex items-center space-x-2">
                <div className="hidden sm:flex flex-col items-end">
                  <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">{user.name}</span>
                  <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-tea-100 text-tea-800 dark:bg-tea-950 dark:text-tea-300">
                    {user.role}
                  </span>
                </div>
                <button
                  onClick={logout}
                  className="p-2 rounded-xl text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
                  title="Sign Out"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <button
                onClick={openAuthModal}
                className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-tea-600 hover:bg-tea-700 text-white font-medium text-sm shadow-md shadow-tea-600/30 transition transform active:scale-95"
              >
                <User className="w-4 h-4" />
                <span>Login / Register</span>
              </button>
            )}

            {/* Mobile Hamburger Menu */}
            <div className="md:hidden">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 rounded-xl text-slate-600 dark:text-slate-300"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>

          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden glass-panel border-t border-slate-200 dark:border-slate-800 px-4 pt-3 pb-6 space-y-2">
          <button
            onClick={() => { setActiveTab('landing'); setMobileMenuOpen(false); }}
            className="block w-full text-left px-3 py-2 rounded-lg font-medium text-slate-700 dark:text-slate-200"
          >
            Marketplace Listings
          </button>
          <button
            onClick={() => { setActiveTab('market-trends'); setMobileMenuOpen(false); }}
            className="block w-full text-left px-3 py-2 rounded-lg font-medium text-slate-700 dark:text-slate-200"
          >
            Live Market Prices
          </button>
          {user?.role === 'farmer' && (
            <button
              onClick={() => { setActiveTab('farmer-dashboard'); setMobileMenuOpen(false); }}
              className="block w-full text-left px-3 py-2 rounded-lg font-medium text-tea-700 dark:text-tea-400"
            >
              Farmer Dashboard
            </button>
          )}
          {user?.role === 'buyer' && (
            <button
              onClick={() => { setActiveTab('buyer-dashboard'); setMobileMenuOpen(false); }}
              className="block w-full text-left px-3 py-2 rounded-lg font-medium text-amber-700 dark:text-amber-400"
            >
              Buyer Dashboard
            </button>
          )}
          {user?.role === 'admin' && (
            <button
              onClick={() => { setActiveTab('admin-dashboard'); setMobileMenuOpen(false); }}
              className="block w-full text-left px-3 py-2 rounded-lg font-medium text-indigo-700 dark:text-indigo-400"
            >
              Admin Console
            </button>
          )}
        </div>
      )}
    </nav>
  );
};
