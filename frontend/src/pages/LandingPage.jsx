import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { EstateMap } from '../components/EstateMap';
import { ChatModal } from '../components/ChatModal';
import { Leaf, Search, Filter, Award, MapPin, Calendar, TrendingUp, ShieldCheck, ArrowRight, DollarSign, CheckCircle2, ChevronRight, RefreshCw, MessageSquare } from 'lucide-react';

export const LandingPage = ({ onOpenAuth, onSelectLotOrder, onOpenFarmerSell, onOpenBuyerBuy }) => {
  const { user } = useAuth();
  const [teaLots, setTeaLots] = useState([]);
  const [marketPrices, setMarketPrices] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filter States
  const [district, setDistrict] = useState('all');
  const [grade, setGrade] = useState('all');
  const [organic, setOrganic] = useState(false);
  const [search, setSearch] = useState('');

  // Selected Lot Details Modal
  const [selectedLot, setSelectedLot] = useState(null);
  const [chatOpen, setChatOpen] = useState(false);

  const fetchLots = async () => {
    setLoading(true);
    try {
      const filters = {};
      if (district !== 'all') filters.district = district;
      if (grade !== 'all') filters.grade = grade;
      if (organic) filters.organic = '1';
      if (search) filters.search = search;

      const lotsData = await api.getTeaLots(filters);
      setTeaLots(lotsData || []);

      const pricesData = await api.getMarketPrices('Dibrugarh');
      setMarketPrices(pricesData || []);
    } catch (err) {
      console.error('Failed to load marketplace data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLots();
  }, [district, grade, organic]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchLots();
  };

  return (
    <div className="space-y-16 pb-16">
      
      {/* Hero Banner Section */}
      <section className="relative overflow-hidden pt-8 pb-12 sm:pt-12 sm:pb-16 bg-gradient-to-b from-tea-50/80 via-white to-slate-50 dark:from-slate-900 dark:via-slate-900 dark:to-slate-950 rounded-3xl border border-tea-100/60 dark:border-slate-800 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Hero Content */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-tea-100 text-tea-800 dark:bg-tea-950/80 dark:text-tea-300 text-xs font-bold uppercase tracking-wider border border-tea-200/80 dark:border-tea-800">
                <Leaf className="w-4 h-4 text-tea-600 animate-bounce" />
                <span>Workflow Tea Marketplace • Dynamic Rates & Factory Approvals</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.15]">
                Direct Trade for <span className="bg-gradient-to-r from-tea-700 via-tea-600 to-emerald-500 bg-clip-text text-transparent">Tea Farmers, Factories & Buyers</span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
                Farmers sell raw green tea leaves to nearest town factories (Coonoor, Ooty, Kotagiri, Kundah, Selas) with automated delivery logistics & factory approval. Buyers procure packaged specialty teas directly from factories.
              </p>

              {/* Action Buttons for Both Workflows */}
              <div className="flex flex-wrap gap-4 pt-2">
                <button
                  onClick={onOpenFarmerSell}
                  className="px-6 py-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-xl shadow-emerald-600/30 flex items-center space-x-2 transition transform active:scale-95"
                >
                  <Leaf className="w-5 h-5 text-emerald-200" />
                  <span>Farmer: Sell Leaves (₹159/kg)</span>
                  <ArrowRight className="w-4 h-4 ml-1" />
                </button>

                <button
                  onClick={onOpenBuyerBuy}
                  className="px-6 py-4 rounded-2xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-sm shadow-xl shadow-amber-600/30 flex items-center space-x-2 transition transform active:scale-95"
                >
                  <ArrowRight className="w-4 h-4 hidden" />
                  <span>Buyer: Buy Tea (Chocolate, Masala, Green)</span>
                </button>
              </div>


              {/* Metrics Highlights */}
              <div className="grid grid-cols-3 gap-4 pt-6 border-t border-slate-200 dark:border-slate-800">
                <div>
                  <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white">1,250+</h3>
                  <p className="text-xs text-slate-500 font-medium">Registered Farmers</p>
                </div>
                <div>
                  <h3 className="text-2xl font-extrabold text-tea-600 dark:text-tea-400">₹4.8 Cr+</h3>
                  <p className="text-xs text-slate-500 font-medium">Direct Trade Volume</p>
                </div>
                <div>
                  <h3 className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">0%</h3>
                  <p className="text-xs text-slate-500 font-medium">Middlemen Commission</p>
                </div>
              </div>

            </div>

            {/* Right Hero Image Card */}
            <div className="lg:col-span-5">
              <div className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-white dark:border-slate-800 group">
                <img
                  src="https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=1000&q=80"
                  alt="Tea Gardens Assam"
                  className="w-full h-96 object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent p-6 flex flex-col justify-end text-white">
                  <span className="text-xs font-bold uppercase tracking-wider text-tea-300">Featured Estate</span>
                  <h3 className="text-xl font-bold">Green Valley Organic Estate</h3>
                  <p className="text-xs text-slate-300">Dibrugarh, Upper Assam • CTC & Orthodox Grade</p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Live Market Price Alert Ticker */}
      <section className="glass-panel p-4 rounded-2xl border border-tea-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="p-2 rounded-xl bg-tea-600 text-white">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">Daily District Tea Auction Ticker</h4>
            <p className="text-xs text-slate-500">Live average prices fetched from official tea auction centers.</p>
          </div>
        </div>

        <div className="flex items-center space-x-6 text-xs overflow-x-auto py-1">
          <div className="text-center border-r border-slate-200 dark:border-slate-800 pr-6">
            <span className="text-slate-400 block text-[10px]">CTC Avg</span>
            <span className="font-bold text-slate-900 dark:text-slate-100">₹320/kg</span>
            <span className="text-emerald-500 ml-1 font-semibold">▲ +4%</span>
          </div>
          <div className="text-center border-r border-slate-200 dark:border-slate-800 pr-6">
            <span className="text-slate-400 block text-[10px]">Orthodox Avg</span>
            <span className="font-bold text-slate-900 dark:text-slate-100">₹740/kg</span>
            <span className="text-emerald-500 ml-1 font-semibold">▲ +6%</span>
          </div>
          <div className="text-center">
            <span className="text-slate-400 block text-[10px]">Darjeeling White</span>
            <span className="font-bold text-tea-600 dark:text-tea-400">₹1,850/kg</span>
            <span className="text-amber-500 ml-1 font-semibold">Stable</span>
          </div>
        </div>
      </section>

      {/* Tea Marketplace Listings Section */}
      <section id="listings" className="space-y-6">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Live Tea Lot Marketplace
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Direct listings published by verified tea growers with lab grades and harvest dates.
            </p>
          </div>

          {/* Search Input */}
          <form onSubmit={handleSearchSubmit} className="flex items-center space-x-2 w-full md:w-auto">
            <div className="relative flex-1 md:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search grade or estate..."
                className="w-full pl-9 pr-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-tea-500"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-tea-600 text-white font-semibold text-xs shadow-sm hover:bg-tea-700 transition"
            >
              Search
            </button>
          </form>
        </div>

        {/* Filter Controls Bar */}
        <div className="glass-panel p-3.5 rounded-2xl flex flex-wrap items-center gap-4 text-xs">
          <div className="flex items-center space-x-2 text-slate-500 font-semibold">
            <Filter className="w-4 h-4 text-tea-600" />
            <span>Filter By:</span>
          </div>

          {/* District Filter */}
          <div className="flex items-center space-x-1.5">
            <span className="text-slate-400">District:</span>
            <select
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1 text-slate-800 dark:text-slate-200 focus:outline-none"
            >
              <option value="all">All Districts</option>
              <option value="Dibrugarh">Dibrugarh</option>
              <option value="Darjeeling">Darjeeling</option>
              <option value="Nilgiris">Nilgiris</option>
              <option value="Jorhat">Jorhat</option>
              <option value="Munnar">Munnar</option>
            </select>
          </div>

          {/* Tea Grade Filter */}
          <div className="flex items-center space-x-1.5">
            <span className="text-slate-400">Tea Type:</span>
            <select
              value={grade}
              onChange={(e) => setGrade(e.target.value)}
              className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1 text-slate-800 dark:text-slate-200 focus:outline-none"
            >
              <option value="all">All Types</option>
              <option value="CTC">CTC</option>
              <option value="Orthodox">Orthodox</option>
              <option value="Green Tea">Green Tea</option>
              <option value="White Tea">White Tea</option>
            </select>
          </div>

          {/* Organic Toggle */}
          <label className="flex items-center space-x-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={organic}
              onChange={(e) => setOrganic(e.target.checked)}
              className="rounded border-slate-300 text-tea-600 focus:ring-tea-500"
            />
            <span className="font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
              <Award className="w-3.5 h-3.5" /> Organic Certified Only
            </span>
          </label>
        </div>

        {/* Tea Lot Cards Grid */}
        {loading ? (
          <div className="text-center py-16 text-slate-400 text-sm">
            <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-tea-600" />
            Loading freshest tea listings...
          </div>
        ) : teaLots.length === 0 ? (
          <div className="glass-panel p-12 text-center rounded-2xl">
            <Leaf className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-700 dark:text-slate-300">No tea lots match your criteria</h3>
            <p className="text-xs text-slate-500 mt-1">Try resetting filters to see all available tea batches.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {teaLots.map((lot) => (
              <div
                key={lot.id}
                className="glass-card rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 flex flex-col justify-between"
              >
                <div>
                  {/* Image Header */}
                  <div className="relative h-44 overflow-hidden">
                    <img
                      src={lot.image_url}
                      alt={lot.grade}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute top-3 left-3 flex items-center space-x-1.5">
                      <span className="px-2.5 py-1 rounded-full bg-slate-900/80 backdrop-blur-md text-white text-[10px] font-bold uppercase tracking-wider">
                        {lot.district}
                      </span>
                      {lot.organic === 1 && (
                        <span className="px-2.5 py-1 rounded-full bg-emerald-600 text-white text-[10px] font-bold flex items-center gap-1">
                          <Award className="w-3 h-3" /> Organic
                        </span>
                      )}
                    </div>
                    <div className="absolute bottom-3 right-3 px-3 py-1 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md rounded-xl text-tea-700 dark:text-tea-400 font-extrabold text-sm shadow-md">
                      ₹{lot.price_per_kg}<span className="text-[10px] text-slate-500 font-normal">/kg</span>
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-tea-700 dark:text-tea-400 uppercase tracking-wider">
                        {lot.tea_type}
                      </span>
                      <span className="text-[11px] text-slate-400 flex items-center gap-1">
                        <Calendar className="w-3 h-3" /> {lot.harvest_date}
                      </span>
                    </div>

                    <h3 className="font-bold text-base text-slate-900 dark:text-white leading-tight">
                      {lot.grade}
                    </h3>

                    <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                      {lot.description || 'Premium single-origin batch ready for direct procurement.'}
                    </p>

                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800/60 flex items-center justify-between text-xs">
                      <div>
                        <span className="text-slate-400 block text-[10px]">Estate</span>
                        <span className="font-semibold text-slate-800 dark:text-slate-200">{lot.estate_name}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-slate-400 block text-[10px]">Available Lot</span>
                        <span className="font-bold text-slate-900 dark:text-slate-100">{lot.quantity_kg} kg</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer Action Buttons */}
                <div className="p-4 bg-slate-50/80 dark:bg-slate-800/40 border-t border-slate-100 dark:border-slate-800 flex items-center space-x-2">
                  <button
                    onClick={() => { setSelectedLot(lot); setChatOpen(true); }}
                    className="flex-1 py-2 px-3 rounded-xl bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 text-slate-800 dark:text-slate-200 font-semibold text-xs transition flex items-center justify-center space-x-1"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Contact Farmer</span>
                  </button>

                  <button
                    onClick={() => {
                      if (!user) {
                        onOpenAuth();
                      } else if (onSelectLotOrder) {
                        onSelectLotOrder(lot);
                      }
                    }}
                    className="flex-1 py-2 px-3 rounded-xl bg-tea-600 hover:bg-tea-700 text-white font-bold text-xs shadow-sm transition flex items-center justify-center space-x-1"
                  >
                    <span>Place Order</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

              </div>
            ))}
          </div>
        )}

      </section>

      {/* Interactive Map Visualizer */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">Interactive Tea Estate Locator</h3>
            <p className="text-xs text-slate-500">Explore tea gardens across Dibrugarh, Darjeeling, and Nilgiris with active lots.</p>
          </div>
        </div>
        <EstateMap teaLots={teaLots} onSelectLot={(lot) => setSelectedLot(lot)} />
      </section>

      {/* Direct Communication Chat Modal */}
      {selectedLot && (
        <ChatModal
          isOpen={chatOpen}
          onClose={() => setChatOpen(false)}
          farmerName={selectedLot.farmer_name || 'Ramesh Baruah'}
          estateName={selectedLot.estate_name}
          teaLot={selectedLot}
        />
      )}

    </div>
  );
};
