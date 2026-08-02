import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { Tractor, Plus, Leaf, CloudSun, Calendar, BellRing, Package, CheckCircle2, Clock, XCircle, Award, DollarSign, MapPin, Trash2, Edit, AlertCircle } from 'lucide-react';

export const FarmerDashboard = () => {
  const { user } = useAuth();
  
  // Data States
  const [myLots, setMyLots] = useState([]);
  const [orders, setOrders] = useState([]);
  const [buyerRequests, setBuyerRequests] = useState([]);
  const [reminders, setReminders] = useState([]);
  const [harvests, setHarvests] = useState([]);
  const [weather, setWeather] = useState(null);
  const [marketHistory, setMarketHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  // Active Sub-tab
  const [activeTab, setActiveTab] = useState('lots'); // 'lots' | 'orders' | 'agronomy' | 'market'

  // New Lot Modal State
  const [showLotModal, setShowLotModal] = useState(false);
  const [newLot, setNewLot] = useState({
    tea_type: 'CTC',
    grade: 'BOP (Broken Orange Pekoe)',
    quantity_kg: '500',
    price_per_kg: '350',
    harvest_date: new Date().toISOString().split('T')[0],
    organic: true,
    image_url: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=800&q=80',
    description: 'Freshly harvested tea lot from upper slope.'
  });

  // Fertilizer Form State
  const [newReminder, setNewReminder] = useState({
    title: 'Monsoon Potassium Dose',
    fertilizer_type: 'MOP (Muriate of Potash)',
    estate_section: 'Section B',
    due_date: new Date().toISOString().split('T')[0],
    recommended_dose: '45 kg / acre'
  });

  const loadFarmerData = async () => {
    setLoading(true);
    try {
      const [lotsData, ordersData, reqsData, remsData, harvData, weatherData, pricesData] = await Promise.all([
        api.getFarmerLots(),
        api.getOrders(),
        api.getBuyerRequests(),
        api.getFertilizerReminders(),
        api.getHarvestSchedules(),
        api.getWeather(user?.profile?.district || 'Dibrugarh'),
        api.getMarketPrices(user?.profile?.district || 'Dibrugarh')
      ]);

      setMyLots(lotsData || []);
      setOrders(ordersData || []);
      setBuyerRequests(reqsData || []);
      setReminders(remsData || []);
      setHarvests(harvData || []);
      setWeather(weatherData || null);

      // Format price data for Recharts
      const chartData = (pricesData || []).map(p => ({
        date: p.date,
        ctc: p.ctc_avg_price,
        orthodox: p.orthodox_avg_price,
        green: p.green_avg_price
      })).reverse();
      setMarketHistory(chartData);

    } catch (err) {
      console.error('Error loading farmer dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFarmerData();
  }, []);

  // Handle Publish Lot
  const handlePublishLot = async (e) => {
    e.preventDefault();
    try {
      await api.createTeaLot(newLot);
      setShowLotModal(false);
      setMsg('Tea lot published to direct marketplace!');
      loadFarmerData();
      setTimeout(() => setMsg(''), 4000);
    } catch (err) {
      alert(err.message);
    }
  };

  // Delete Lot
  const handleDeleteLot = async (id) => {
    if (!confirm('Are you sure you want to delete this listing?')) return;
    try {
      await api.deleteTeaLot(id);
      loadFarmerData();
    } catch (err) {
      alert(err.message);
    }
  };

  // Order Status Update
  const handleOrderStatus = async (orderId, newStatus) => {
    try {
      await api.updateOrderStatus(orderId, newStatus);
      setMsg(`Order status updated to ${newStatus}`);
      loadFarmerData();
      setTimeout(() => setMsg(''), 3000);
    } catch (err) {
      alert(err.message);
    }
  };

  // Add Fertilizer Reminder
  const handleAddReminder = async (e) => {
    e.preventDefault();
    try {
      await api.addFertilizerReminder(newReminder);
      setMsg('Fertilizer reminder saved!');
      loadFarmerData();
      setTimeout(() => setMsg(''), 3000);
    } catch (err) {
      alert(err.message);
    }
  };

  const profile = user?.profile || {};

  return (
    <div className="space-y-8 pb-16">
      
      {/* Top Banner Header */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-tea-200 dark:border-slate-800 bg-gradient-to-r from-tea-900/90 via-tea-800/90 to-emerald-900 text-white shadow-xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
          
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white border border-white/20 shadow-inner">
              <Tractor className="w-9 h-9" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                  {profile.estate_name || `${user?.name}'s Tea Estate`}
                </h1>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-400/20 text-emerald-300 text-[10px] font-bold uppercase tracking-wider border border-emerald-400/40">
                  Verified Producer
                </span>
              </div>
              <p className="text-xs text-tea-200 mt-1 flex items-center space-x-3">
                <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {profile.district || 'Dibrugarh'}, {profile.state || 'Assam'}</span>
                <span>•</span>
                <span>{profile.total_acres || 25} Acres</span>
                <span>•</span>
                <span>Contact: {user?.phone || profile.contact_person}</span>
              </p>
            </div>
          </div>

          <button
            onClick={() => setShowLotModal(true)}
            className="px-5 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs shadow-lg shadow-emerald-500/30 flex items-center space-x-2 transition transform active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Publish New Tea Lot</span>
          </button>

        </div>
      </div>

      {msg && (
        <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-semibold flex items-center space-x-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          <span>{msg}</span>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
          <span className="text-xs text-slate-400 font-medium">Active Lots Listed</span>
          <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">{myLots.length}</h3>
          <span className="text-[10px] text-tea-600 dark:text-tea-400 font-semibold mt-1 block">Live on Marketplace</span>
        </div>

        <div className="glass-card p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
          <span className="text-xs text-slate-400 font-medium">Pending Orders</span>
          <h3 className="text-2xl font-extrabold text-amber-600 dark:text-amber-400 mt-1">
            {orders.filter(o => o.status === 'pending').length}
          </h3>
          <span className="text-[10px] text-slate-400 font-semibold mt-1 block">Buyer inquiries</span>
        </div>

        <div className="glass-card p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
          <span className="text-xs text-slate-400 font-medium">Total Revenue (GMV)</span>
          <h3 className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
            ₹{orders.filter(o => o.status === 'completed').reduce((sum, o) => sum + (o.total_amount || 0), 0).toLocaleString()}
          </h3>
          <span className="text-[10px] text-slate-400 font-semibold mt-1 block">0% Middlemen Cut</span>
        </div>

        <div className="glass-card p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
          <span className="text-xs text-slate-400 font-medium">District CTC Rate</span>
          <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">₹340/kg</h3>
          <span className="text-[10px] text-emerald-500 font-semibold mt-1 block">▲ +3.2% Today</span>
        </div>
      </div>

      {/* Tabs Switcher */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 space-x-6 text-sm font-semibold">
        <button
          onClick={() => setActiveTab('lots')}
          className={`pb-3 transition border-b-2 flex items-center space-x-2 ${
            activeTab === 'lots'
              ? 'border-tea-600 text-tea-700 dark:text-tea-400'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
          }`}
        >
          <Package className="w-4 h-4" />
          <span>My Tea Batches ({myLots.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('orders')}
          className={`pb-3 transition border-b-2 flex items-center space-x-2 ${
            activeTab === 'orders'
              ? 'border-tea-600 text-tea-700 dark:text-tea-400'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>Buyer Orders ({orders.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('agronomy')}
          className={`pb-3 transition border-b-2 flex items-center space-x-2 ${
            activeTab === 'agronomy'
              ? 'border-tea-600 text-tea-700 dark:text-tea-400'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
          }`}
        >
          <CloudSun className="w-4 h-4" />
          <span>Agronomy & Weather Toolkit</span>
        </button>

        <button
          onClick={() => setActiveTab('market')}
          className={`pb-3 transition border-b-2 flex items-center space-x-2 ${
            activeTab === 'market'
              ? 'border-tea-600 text-tea-700 dark:text-tea-400'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
          }`}
        >
          <DollarSign className="w-4 h-4" />
          <span>Market Trends & Prices</span>
        </button>
      </div>

      {/* Tab 1: My Tea Batches */}
      {activeTab === 'lots' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">Active Tea Lots</h3>
          </div>

          {myLots.length === 0 ? (
            <div className="glass-panel p-12 text-center rounded-2xl">
              <Leaf className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h4 className="font-bold text-slate-700 dark:text-slate-300">No tea lots published yet</h4>
              <p className="text-xs text-slate-500 mt-1">Publish your first harvested lot to receive factory buying offers.</p>
              <button
                onClick={() => setShowLotModal(true)}
                className="mt-4 px-4 py-2 rounded-xl bg-tea-600 text-white font-bold text-xs shadow-md"
              >
                Publish Tea Lot
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {myLots.map((lot) => (
                <div key={lot.id} className="glass-card rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-tea-100 text-tea-800">
                      {lot.tea_type}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      lot.status === 'available' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-800'
                    }`}>
                      {lot.status?.toUpperCase()}
                    </span>
                  </div>

                  <h4 className="font-bold text-base text-slate-900 dark:text-white">{lot.grade}</h4>
                  
                  <div className="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl text-xs space-y-1.5">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Quantity:</span>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">{lot.quantity_kg} kg</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Target Price:</span>
                      <span className="font-bold text-tea-600 dark:text-tea-400">₹{lot.price_per_kg}/kg</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Harvest Date:</span>
                      <span className="text-slate-700 dark:text-slate-300">{lot.harvest_date}</span>
                    </div>
                  </div>

                  <div className="pt-2 flex items-center justify-end space-x-2 text-xs">
                    <button
                      onClick={() => handleDeleteLot(lot.id)}
                      className="p-2 rounded-xl text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
                      title="Delete listing"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Orders Management */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">Factory Direct Orders</h3>
          
          {orders.length === 0 ? (
            <div className="glass-panel p-12 text-center rounded-2xl">
              <Clock className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h4 className="font-bold text-slate-700 dark:text-slate-300">No active orders yet</h4>
            </div>
          ) : (
            <div className="space-y-3">
              {orders.map((ord) => (
                <div key={ord.id} className="glass-card p-5 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-sm text-slate-900 dark:text-white">Order #{ord.id}</span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        ord.status === 'pending' ? 'bg-amber-100 text-amber-800' :
                        ord.status === 'accepted' ? 'bg-emerald-100 text-emerald-800' :
                        ord.status === 'completed' ? 'bg-indigo-100 text-indigo-800' : 'bg-rose-100 text-rose-800'
                      }`}>
                        {ord.status?.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      Buyer: <strong>{ord.buyer_name}</strong> • Phone: {ord.buyer_phone}
                    </p>
                    <p className="text-xs text-slate-500">
                      Batch: {ord.grade} ({ord.tea_type}) • Quantity: <strong>{ord.quantity_kg} kg</strong>
                    </p>
                  </div>

                  <div className="text-right space-y-2 w-full md:w-auto">
                    <div className="text-lg font-extrabold text-tea-700 dark:text-tea-400">
                      ₹{ord.total_amount?.toLocaleString()}
                    </div>

                    {ord.status === 'pending' && (
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleOrderStatus(ord.id, 'accepted')}
                          className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-semibold text-xs shadow-sm"
                        >
                          Accept Order
                        </button>
                        <button
                          onClick={() => handleOrderStatus(ord.id, 'cancelled')}
                          className="px-3 py-1.5 rounded-xl bg-rose-600 text-white font-semibold text-xs shadow-sm"
                        >
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Agronomy & Weather */}
      {activeTab === 'agronomy' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Weather Widget Card */}
          <div className="lg:col-span-6 glass-card p-6 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <CloudSun className="w-5 h-5 text-amber-500" />
                <span>Weather Forecast ({profile.district || 'Dibrugarh'})</span>
              </h3>
            </div>

            {weather && (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-gradient-to-tr from-tea-900 to-emerald-800 text-white flex justify-between items-center shadow-lg">
                  <div>
                    <span className="text-xs text-tea-200 block">{weather.current?.condition}</span>
                    <span className="text-4xl font-extrabold">{weather.current?.temp}°C</span>
                  </div>
                  <div className="text-right text-xs text-tea-100 space-y-1">
                    <p>Humidity: <strong>{weather.current?.humidity}%</strong></p>
                    <p>Rain Chance: <strong>{weather.current?.rain_chance}%</strong></p>
                    <p>Wind: <strong>{weather.current?.wind_speed} km/h</strong></p>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 text-amber-900 dark:text-amber-300 text-xs leading-relaxed">
                  <strong>Agronomist Advisory:</strong> {weather.agri_advice}
                </div>
              </div>
            )}
          </div>

          {/* Fertilizer Reminder Form & List */}
          <div className="lg:col-span-6 glass-card p-6 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-4">
            <h3 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2">
              <BellRing className="w-5 h-5 text-tea-600" />
              <span>Fertilizer Schedule Reminders</span>
            </h3>

            <form onSubmit={handleAddReminder} className="grid grid-cols-2 gap-3 text-xs">
              <input
                type="text"
                value={newReminder.title}
                onChange={(e) => setNewReminder({ ...newReminder, title: e.target.value })}
                placeholder="Reminder title..."
                className="col-span-2 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              />
              <input
                type="text"
                value={newReminder.fertilizer_type}
                onChange={(e) => setNewReminder({ ...newReminder, fertilizer_type: e.target.value })}
                placeholder="Fertilizer Type (NPK/Urea)..."
                className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              />
              <input
                type="date"
                value={newReminder.due_date}
                onChange={(e) => setNewReminder({ ...newReminder, due_date: e.target.value })}
                className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              />
              <button
                type="submit"
                className="col-span-2 py-2.5 bg-tea-600 text-white rounded-xl font-bold shadow-sm"
              >
                Add Schedule Reminder
              </button>
            </form>

            <div className="space-y-2 max-h-48 overflow-y-auto pt-2">
              {reminders.map((r) => (
                <div key={r.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 flex justify-between items-center text-xs">
                  <div>
                    <span className="font-bold text-slate-900 dark:text-white">{r.title}</span>
                    <span className="text-slate-500 block">{r.fertilizer_type} • Due {r.due_date}</span>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">Scheduled</span>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* Tab 4: Market Price Trends (Recharts) */}
      {activeTab === 'market' && (
        <div className="glass-card p-6 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">Historical Market Price Discovery</h3>
              <p className="text-xs text-slate-500">Official district auction price movements for CTC and Orthodox tea grades.</p>
            </div>
          </div>

          <div className="w-full h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={marketHistory}>
                <defs>
                  <linearGradient id="colorCtc" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#16a34a" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#16a34a" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorOrtho" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="date" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" unit=" ₹" />
                <Tooltip />
                <Area type="monotone" dataKey="ctc" stroke="#16a34a" fillOpacity={1} fill="url(#colorCtc)" name="CTC Avg Price" />
                <Area type="monotone" dataKey="orthodox" stroke="#f59e0b" fillOpacity={1} fill="url(#colorOrtho)" name="Orthodox Grade" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Publish Lot Modal */}
      {showLotModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-lg shadow-2xl p-6 space-y-4">
            <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">Publish New Tea Lot</h3>
            <form onSubmit={handlePublishLot} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300">Tea Type</label>
                  <select
                    value={newLot.tea_type}
                    onChange={(e) => setNewLot({ ...newLot, tea_type: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                  >
                    <option value="CTC">CTC</option>
                    <option value="Orthodox">Orthodox</option>
                    <option value="Green Tea">Green Tea</option>
                    <option value="White Tea">White Tea</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300">Tea Grade</label>
                  <input
                    type="text"
                    value={newLot.grade}
                    onChange={(e) => setNewLot({ ...newLot, grade: e.target.value })}
                    placeholder="BOP / FTGFOP1 / Dust..."
                    className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300">Quantity (kg)</label>
                  <input
                    type="number"
                    value={newLot.quantity_kg}
                    onChange={(e) => setNewLot({ ...newLot, quantity_kg: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300">Price (₹/kg)</label>
                  <input
                    type="number"
                    value={newLot.price_per_kg}
                    onChange={(e) => setNewLot({ ...newLot, price_per_kg: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300">Harvest Date</label>
                <input
                  type="date"
                  value={newLot.harvest_date}
                  onChange={(e) => setNewLot({ ...newLot, harvest_date: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                />
              </div>

              <label className="flex items-center space-x-2 pt-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newLot.organic}
                  onChange={(e) => setNewLot({ ...newLot, organic: e.target.checked })}
                  className="rounded text-tea-600"
                />
                <span className="font-semibold text-emerald-600">Organic Certified Batch</span>
              </label>

              <div className="pt-4 flex space-x-3">
                <button
                  type="button"
                  onClick={() => setShowLotModal(false)}
                  className="flex-1 py-3 rounded-xl bg-slate-200 dark:bg-slate-800 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 rounded-xl bg-tea-600 text-white font-bold shadow-lg"
                >
                  Publish Lot
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
