import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell } from 'recharts';
import { Shield, Users, Package, ShoppingCart, DollarSign, Bell, AlertTriangle, CheckCircle2, Trash2, Edit, Send, Plus, RefreshCw } from 'lucide-react';

export const AdminDashboard = () => {
  const [overview, setOverview] = useState(null);
  const [usersList, setUsersList] = useState([]);
  const [teaLots, setTeaLots] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [broadcasts, setBroadcasts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  // Active Admin Sub-tab
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'rate' | 'factories' | 'users' | 'broadcasts'

  // Dynamic Leaf Price & Logistics Fee Form
  const [rateForm, setRateForm] = useState({
    daily_leaf_price: 159,
    default_delivery_fee_per_kg: 5
  });

  // Factory Creation Form
  const [factoriesList, setFactoriesList] = useState([]);
  const [factoryForm, setFactoryForm] = useState({
    name: 'Hilltop Processing Tea Unit',
    owner_name: 'P. Vignesh',
    town: 'Selas',
    address: 'Selas Main Junction, Nilgiris',
    phone: '+91 98421 99887',
    email: 'hilltop.selas@tealeaf.com',
    delivery_fee_per_kg: 5
  });

  // Broadcast Form
  const [broadcastForm, setBroadcastForm] = useState({
    title: 'Tea Board Subsidy 2026',
    content: 'Application for solar processing equipment subsidies now open.',
    target_role: 'all'
  });

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const [overRes, usersRes, lotsRes, compRes, broadRes, rateRes, facsRes] = await Promise.all([
        api.getAdminOverview(),
        api.getAdminUsers(),
        api.getTeaLots({ status: 'all' }),
        api.getAdminComplaints(),
        api.getBroadcasts(),
        api.getMarketLeafRate(),
        api.getFactories('all')
      ]);

      setOverview(overRes);
      setUsersList(usersRes || []);
      setTeaLots(lotsRes || []);
      setComplaints(compRes || []);
      setBroadcasts(broadRes || []);
      if (rateRes) {
        setRateForm({
          daily_leaf_price: rateRes.daily_leaf_price || 159,
          default_delivery_fee_per_kg: rateRes.default_delivery_fee_per_kg || 5
        });
      }
      setFactoriesList(facsRes || []);
    } catch (err) {
      console.error('Error loading admin data:', err);
    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    loadAdminData();
  }, []);

  // Update User Status
  const handleUserStatus = async (userId, newStatus) => {
    try {
      await api.updateUserStatus(userId, newStatus);
      setMsg(`User status changed to ${newStatus}`);
      loadAdminData();
      setTimeout(() => setMsg(''), 3000);
    } catch (err) {
      alert(err.message);
    }
  };

  // Delete User
  const handleDeleteUser = async (userId) => {
    if (!confirm('Are you sure you want to delete this user?')) return;
    try {
      await api.deleteUser(userId);
      loadAdminData();
    } catch (err) {
      alert(err.message);
    }
  };

  // Delete Tea Lot
  const handleDeleteLot = async (lotId) => {
    if (!confirm('Flag and remove this listing from marketplace?')) return;
    try {
      await api.deleteTeaLot(lotId);
      loadAdminData();
    } catch (err) {
      alert(err.message);
    }
  };

  // Submit Dynamic Leaf Rate Update
  const handleRateSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.updateMarketLeafRate(rateForm);
      setMsg(`Daily tea leaf rate updated to ₹${rateForm.daily_leaf_price}/kg!`);
      loadAdminData();
      setTimeout(() => setMsg(''), 3000);
    } catch (err) {
      alert(err.message);
    }
  };

  // Submit New Factory Entry
  const handleFactorySubmit = async (e) => {
    e.preventDefault();
    try {
      await api.createFactory(factoryForm);
      setMsg(`New factory ${factoryForm.name} created in ${factoryForm.town}!`);
      loadAdminData();
      setTimeout(() => setMsg(''), 3000);
    } catch (err) {
      alert(err.message);
    }
  };

  // Submit Broadcast
  const handleBroadcastSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.createBroadcast(broadcastForm);
      setMsg('Broadcast notification sent!');
      loadAdminData();
      setTimeout(() => setMsg(''), 3000);
    } catch (err) {
      alert(err.message);
    }
  };


  // Complaint Status
  const handleComplaintStatus = async (id, status) => {
    try {
      await api.updateComplaintStatus(id, status);
      loadAdminData();
    } catch (err) {
      alert(err.message);
    }
  };

  const COLORS = ['#16a34a', '#d97706', '#4f46e5', '#e11d48'];

  const districtData = [
    { name: 'Dibrugarh', volume: 4500 },
    { name: 'Darjeeling', volume: 1800 },
    { name: 'Nilgiris', volume: 2900 },
    { name: 'Jorhat', volume: 3200 },
    { name: 'Munnar', volume: 2100 }
  ];

  return (
    <div className="space-y-8 pb-16">
      
      {/* Top Header */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-indigo-200 dark:border-slate-800 bg-gradient-to-r from-indigo-950 via-slate-900 to-slate-950 text-white shadow-xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 rounded-2xl bg-indigo-500/20 backdrop-blur-md flex items-center justify-center text-indigo-400 border border-indigo-400/30">
              <Shield className="w-9 h-9" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Tea Board Admin Console</h1>
              <p className="text-xs text-indigo-200 mt-1">
                System Governance, Market Oversight & Producer Verification Platform
              </p>
            </div>
          </div>
        </div>
      </div>

      {msg && (
        <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-semibold flex items-center space-x-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          <span>{msg}</span>
        </div>
      )}

      {/* Metrics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card p-5 rounded-2xl border border-slate-200 dark:border-slate-800">
          <div className="flex justify-between text-slate-400">
            <span className="text-xs font-medium">Total Platform Users</span>
            <Users className="w-4 h-4 text-indigo-500" />
          </div>
          <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
            {overview?.users?.total_users || 0}
          </h3>
          <span className="text-[10px] text-indigo-600 dark:text-indigo-400 font-semibold block mt-1">
            {overview?.users?.total_farmers || 0} Farmers • {overview?.users?.total_buyers || 0} Buyers
          </span>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-slate-200 dark:border-slate-800">
          <div className="flex justify-between text-slate-400">
            <span className="text-xs font-medium">Active Tea Lots</span>
            <Package className="w-4 h-4 text-tea-500" />
          </div>
          <h3 className="text-2xl font-extrabold text-tea-600 dark:text-tea-400 mt-1">
            {overview?.listings?.active_listings || 0}
          </h3>
          <span className="text-[10px] text-slate-400 font-semibold block mt-1">
            Total {(overview?.listings?.total_quantity_kg || 0).toLocaleString()} kg listed
          </span>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-slate-200 dark:border-slate-800">
          <div className="flex justify-between text-slate-400">
            <span className="text-xs font-medium">Trade Volume (GMV)</span>
            <DollarSign className="w-4 h-4 text-emerald-500" />
          </div>
          <h3 className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
            ₹{(overview?.orders?.total_gmv || 0).toLocaleString()}
          </h3>
          <span className="text-[10px] text-slate-400 font-semibold block mt-1">
            {overview?.orders?.total_orders || 0} completed orders
          </span>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-slate-200 dark:border-slate-800">
          <div className="flex justify-between text-slate-400">
            <span className="text-xs font-medium">Open Complaints</span>
            <AlertTriangle className="w-4 h-4 text-rose-500" />
          </div>
          <h3 className="text-2xl font-extrabold text-rose-600 dark:text-rose-400 mt-1">
            {overview?.complaints?.open_complaints || 0}
          </h3>
          <span className="text-[10px] text-slate-400 font-semibold block mt-1">Dispute resolution active</span>
        </div>
      </div>

      {/* Admin Sub-tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 space-x-6 text-sm font-semibold overflow-x-auto">
        <button
          onClick={() => setActiveTab('overview')}
          className={`pb-3 transition border-b-2 flex items-center space-x-2 whitespace-nowrap ${
            activeTab === 'overview'
              ? 'border-indigo-600 text-indigo-700 dark:text-indigo-400'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <span>Analytics Overview</span>
        </button>

        <button
          onClick={() => setActiveTab('rate')}
          className={`pb-3 transition border-b-2 flex items-center space-x-2 whitespace-nowrap ${
            activeTab === 'rate'
              ? 'border-indigo-600 text-indigo-700 dark:text-indigo-400'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <span>Daily Leaf Price & Logistics (₹159/kg)</span>
        </button>

        <button
          onClick={() => setActiveTab('factories')}
          className={`pb-3 transition border-b-2 flex items-center space-x-2 whitespace-nowrap ${
            activeTab === 'factories'
              ? 'border-indigo-600 text-indigo-700 dark:text-indigo-400'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <span>Town Factories DB</span>
        </button>

        <button
          onClick={() => setActiveTab('users')}
          className={`pb-3 transition border-b-2 flex items-center space-x-2 whitespace-nowrap ${
            activeTab === 'users'
              ? 'border-indigo-600 text-indigo-700 dark:text-indigo-400'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <span>User Accounts ({usersList.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('broadcasts')}
          className={`pb-3 transition border-b-2 flex items-center space-x-2 whitespace-nowrap ${
            activeTab === 'broadcasts'
              ? 'border-indigo-600 text-indigo-700 dark:text-indigo-400'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <span>Broadcast News</span>
        </button>
      </div>


      {/* Tab 1: Overview Charts */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          <div className="lg:col-span-8 glass-card p-6 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-4">
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Regional Tea Volume by District (kg)</h3>
            <div className="w-full h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={districtData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                  <XAxis dataKey="name" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip />
                  <Bar dataKey="volume" fill="#4f46e5" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lg:col-span-4 glass-card p-6 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-4">
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Listing Quality Moderation</h3>
            <div className="space-y-3 max-h-72 overflow-y-auto text-xs">
              {teaLots.slice(0, 5).map((lot) => (
                <div key={lot.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 flex justify-between items-center">
                  <div>
                    <span className="font-bold text-slate-900 dark:text-white block">{lot.grade}</span>
                    <span className="text-slate-400">{lot.estate_name} • ₹{lot.price_per_kg}/kg</span>
                  </div>
                  <button
                    onClick={() => handleDeleteLot(lot.id)}
                    className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-100"
                    title="Remove fake listing"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* Tab 2: User Accounts Table */}
      {activeTab === 'users' && (
        <div className="glass-card rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
          <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
            <h3 className="font-extrabold text-base text-slate-900 dark:text-white">Registered Users & Verifications</h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 dark:bg-slate-800/80 text-slate-500 uppercase font-bold text-[10px]">
                <tr>
                  <th className="p-4">Name & Email</th>
                  <th className="p-4">Role</th>
                  <th className="p-4">Estate / Factory</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {usersList.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                    <td className="p-4">
                      <span className="font-bold text-slate-900 dark:text-white block">{u.name}</span>
                      <span className="text-slate-400">{u.email}</span>
                    </td>
                    <td className="p-4">
                      <span className="uppercase font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[10px]">
                        {u.role}
                      </span>
                    </td>
                    <td className="p-4 text-slate-600 dark:text-slate-300">
                      {u.estate_name || u.factory_name || 'N/A'}
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                        u.status === 'verified' ? 'bg-emerald-100 text-emerald-800' :
                        u.status === 'suspended' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {u.status?.toUpperCase()}
                      </span>
                    </td>
                    <td className="p-4 text-right space-x-2">
                      {u.status !== 'verified' && (
                        <button
                          onClick={() => handleUserStatus(u.id, 'verified')}
                          className="px-2.5 py-1 rounded bg-emerald-600 text-white font-bold text-[10px]"
                        >
                          Verify
                        </button>
                      )}
                      {u.status !== 'suspended' && (
                        <button
                          onClick={() => handleUserStatus(u.id, 'suspended')}
                          className="px-2.5 py-1 rounded bg-amber-600 text-white font-bold text-[10px]"
                        >
                          Suspend
                        </button>
                      )}
                      <button
                        onClick={() => handleDeleteUser(u.id)}
                        className="p-1 rounded text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab: Dynamic Leaf Price & Logistics Fee Control */}
      {activeTab === 'rate' && (
        <div className="glass-card p-6 rounded-3xl border border-slate-200 dark:border-slate-800 max-w-xl mx-auto space-y-4">
          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">Dynamic Market Tea Leaf Rate Settings</h3>
          <p className="text-xs text-slate-500">
            Set official green tea leaf price per kg for farmer selling workflow and default delivery logistics fee.
          </p>

          <form onSubmit={handleRateSubmit} className="space-y-4 text-xs">
            <div>
              <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                Daily Tea Leaf Market Rate (₹/kg):
              </label>
              <input
                type="number"
                value={rateForm.daily_leaf_price}
                onChange={(e) => setRateForm({ ...rateForm, daily_leaf_price: parseFloat(e.target.value) || 0 })}
                className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold text-sm"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                Default Logistics Delivery Fee Rate (₹/kg):
              </label>
              <input
                type="number"
                value={rateForm.default_delivery_fee_per_kg}
                onChange={(e) => setRateForm({ ...rateForm, default_delivery_fee_per_kg: parseFloat(e.target.value) || 0 })}
                className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold text-sm"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-lg"
            >
              Update Market Leaf Rate
            </button>
          </form>
        </div>
      )}

      {/* Tab: Town-Based Factory Database */}
      {activeTab === 'factories' && (
        <div className="space-y-6">
          <div className="glass-card p-6 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-4">
            <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">Register New Town Factory</h3>
            
            <form onSubmit={handleFactorySubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="font-semibold">Factory Name</label>
                <input
                  type="text"
                  value={factoryForm.name}
                  onChange={(e) => setFactoryForm({ ...factoryForm, name: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 mt-1"
                />
              </div>

              <div>
                <label className="font-semibold">Owner Name</label>
                <input
                  type="text"
                  value={factoryForm.owner_name}
                  onChange={(e) => setFactoryForm({ ...factoryForm, owner_name: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 mt-1"
                />
              </div>

              <div>
                <label className="font-semibold">Nearest Town</label>
                <select
                  value={factoryForm.town}
                  onChange={(e) => setFactoryForm({ ...factoryForm, town: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 mt-1 font-semibold"
                >
                  <option value="Coonoor">Coonoor</option>
                  <option value="Ooty">Ooty</option>
                  <option value="Kotagiri">Kotagiri</option>
                  <option value="Kundah">Kundah</option>
                  <option value="Selas">Selas</option>
                </select>
              </div>

              <div>
                <label className="font-semibold">Phone Number</label>
                <input
                  type="text"
                  value={factoryForm.phone}
                  onChange={(e) => setFactoryForm({ ...factoryForm, phone: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 mt-1"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="font-semibold">Address</label>
                <input
                  type="text"
                  value={factoryForm.address}
                  onChange={(e) => setFactoryForm({ ...factoryForm, address: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 mt-1"
                />
              </div>

              <button
                type="submit"
                className="sm:col-span-2 py-3 rounded-xl bg-indigo-600 text-white font-bold shadow-md"
              >
                Add Factory to Database
              </button>
            </form>
          </div>

          {/* List of Registered Factories */}
          <div className="glass-card p-6 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-3">
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Registered Town Factories</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              {factoriesList.map((fac) => (
                <div key={fac.id} className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
                  <div className="flex justify-between font-bold text-sm text-slate-900 dark:text-white">
                    <span>{fac.name}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-tea-100 text-tea-800">{fac.town}</span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-300">Owner: {fac.owner_name} • Contact: {fac.phone}</p>
                  <p className="text-[11px] text-slate-400">Address: {fac.address}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}


      {/* Tab 4: Broadcasts */}
      {activeTab === 'broadcasts' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 glass-card p-6 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-4">
            <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">Publish Broadcast Notification</h3>
            
            <form onSubmit={handleBroadcastSubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold">Title</label>
                <input
                  type="text"
                  value={broadcastForm.title}
                  onChange={(e) => setBroadcastForm({ ...broadcastForm, title: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 mt-1"
                />
              </div>

              <div>
                <label className="font-semibold">Content</label>
                <textarea
                  rows="3"
                  value={broadcastForm.content}
                  onChange={(e) => setBroadcastForm({ ...broadcastForm, content: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 mt-1"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-indigo-600 text-white font-bold shadow-lg"
              >
                Send Broadcast Alert
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 glass-card p-6 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-4">
            <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">Active Broadcast Announcements</h3>
            <div className="space-y-3 max-h-80 overflow-y-auto text-xs">
              {broadcasts.map((b) => (
                <div key={b.id} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                  <h4 className="font-bold text-slate-900 dark:text-white">{b.title}</h4>
                  <p className="text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">{b.content}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
