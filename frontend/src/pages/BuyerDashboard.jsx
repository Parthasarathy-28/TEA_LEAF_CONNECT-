import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { ChatModal } from '../components/ChatModal';
import { Building2, Search, Filter, ShoppingBag, ShieldCheck, Award, Calendar, CheckCircle2, Clock, Star, MessageSquare, ArrowRight, Truck, MapPin } from 'lucide-react';

export const BuyerDashboard = ({ selectedLotForOrder }) => {
  const { user } = useAuth();
  const [teaLots, setTeaLots] = useState([]);
  const [myOrders, setMyOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  // Filters
  const [district, setDistrict] = useState('all');
  const [grade, setGrade] = useState('all');
  const [organic, setOrganic] = useState(false);
  const [search, setSearch] = useState('');

  // Modals State
  const [activeLotOrder, setActiveLotOrder] = useState(selectedLotForOrder || null);
  const [chatLot, setChatLot] = useState(null);
  const [orderQuantity, setOrderQuantity] = useState('500');
  const [paymentMethod, setPaymentMethod] = useState('Bank Transfer');
  const [pickupDate, setPickupDate] = useState(new Date().toISOString().split('T')[0]);

  // Review Modal State
  const [reviewOrder, setReviewOrder] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('Excellent tea leaf quality and prompt dispatch!');

  const loadBuyerData = async () => {
    setLoading(true);
    try {
      const filters = {};
      if (district !== 'all') filters.district = district;
      if (grade !== 'all') filters.grade = grade;
      if (organic) filters.organic = '1';
      if (search) filters.search = search;

      const [lotsData, ordersData] = await Promise.all([
        api.getTeaLots(filters),
        api.getOrders()
      ]);

      setTeaLots(lotsData || []);
      setMyOrders(ordersData || []);
    } catch (err) {
      console.error('Error loading buyer data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBuyerData();
  }, [district, grade, organic]);

  useEffect(() => {
    if (selectedLotForOrder) {
      setActiveLotOrder(selectedLotForOrder);
    }
  }, [selectedLotForOrder]);

  // Handle Order Placement
  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!activeLotOrder) return;

    try {
      await api.createOrder({
        tea_lot_id: activeLotOrder.id,
        quantity_kg: Number(orderQuantity),
        payment_method: paymentMethod,
        pickup_date: pickupDate
      });

      setMsg('Order placed successfully! The farmer has been notified.');
      setActiveLotOrder(null);
      loadBuyerData();
      setTimeout(() => setMsg(''), 4000);
    } catch (err) {
      alert(err.message);
    }
  };

  // Submit Review
  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!reviewOrder) return;

    try {
      await api.createReview({
        order_id: reviewOrder.id,
        reviewee_id: reviewOrder.farmer_id,
        rating,
        comment,
        role_type: 'buyer_to_farmer'
      });

      setMsg('Thank you! Rating & review submitted.');
      setReviewOrder(null);
      setTimeout(() => setMsg(''), 4000);
    } catch (err) {
      alert(err.message);
    }
  };

  const profile = user?.profile || {};

  return (
    <div className="space-y-8 pb-16">
      
      {/* Factory Profile Header */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-amber-200 dark:border-slate-800 bg-gradient-to-r from-slate-900 via-slate-800 to-amber-950 text-white shadow-xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 rounded-2xl bg-amber-500/20 backdrop-blur-md flex items-center justify-center text-amber-400 border border-amber-400/30">
              <Building2 className="w-9 h-9" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                  {profile.factory_name || `${user?.name} Tea Processing`}
                </h1>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 text-[10px] font-bold uppercase tracking-wider border border-amber-400/40">
                  Verified Buyer
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-1 flex items-center space-x-3">
                <span>GST: {profile.gst_number || '18AAACT1234F1Z9'}</span>
                <span>•</span>
                <span>Procurement Capacity: {(profile.buying_capacity_kg || 25000).toLocaleString()} kg/month</span>
                <span>•</span>
                <span>Contact: {user?.phone || 'Contact Factory'}</span>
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

      {/* Procurement Order Pipeline Summary */}
      <div className="glass-card p-6 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-4">
        <h3 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
          <Truck className="w-5 h-5 text-amber-600" />
          <span>Factory Procurement Pipeline ({myOrders.length} Orders)</span>
        </h3>

        {myOrders.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400">
            No procurement orders placed yet. Browse the marketplace below to purchase tea lots directly from farmers.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {myOrders.map((ord) => (
              <div key={ord.id} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-slate-900 dark:text-white">Order #{ord.id}</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    ord.status === 'completed' ? 'bg-emerald-100 text-emerald-800' :
                    ord.status === 'pending' ? 'bg-amber-100 text-amber-800' : 'bg-slate-200 text-slate-800'
                  }`}>
                    {ord.status?.toUpperCase()}
                  </span>
                </div>

                <p className="text-slate-600 dark:text-slate-300">
                  Estate: <strong>{ord.estate_name}</strong> ({ord.district})
                </p>
                
                <div className="flex justify-between text-slate-500 pt-1 border-t border-slate-200 dark:border-slate-700">
                  <span>{ord.quantity_kg} kg @ ₹{ord.unit_price}/kg</span>
                  <span className="font-bold text-tea-600 dark:text-tea-400">₹{ord.total_amount?.toLocaleString()}</span>
                </div>

                {ord.status === 'completed' && (
                  <button
                    onClick={() => setReviewOrder(ord)}
                    className="w-full mt-2 py-1.5 rounded-lg bg-amber-500 text-white font-bold text-[11px] shadow-sm flex items-center justify-center space-x-1"
                  >
                    <Star className="w-3.5 h-3.5 fill-current" />
                    <span>Rate & Review Farmer</span>
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Buyer Search & Multi-filter Marketplace */}
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">Direct Marketplace Listings</h3>
            <p className="text-xs text-slate-500">Filter by tea grade, organic certification, and estate location.</p>
          </div>

          <div className="flex items-center space-x-3 w-full md:w-auto">
            <select
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-semibold"
            >
              <option value="all">All Districts</option>
              <option value="Dibrugarh">Dibrugarh</option>
              <option value="Darjeeling">Darjeeling</option>
              <option value="Nilgiris">Nilgiris</option>
              <option value="Jorhat">Jorhat</option>
            </select>

            <select
              value={grade}
              onChange={(e) => setGrade(e.target.value)}
              className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-semibold"
            >
              <option value="all">All Grades</option>
              <option value="CTC">CTC</option>
              <option value="Orthodox">Orthodox</option>
              <option value="Green Tea">Green Tea</option>
            </select>

            <label className="flex items-center space-x-1 text-xs font-semibold text-emerald-600">
              <input
                type="checkbox"
                checked={organic}
                onChange={(e) => setOrganic(e.target.checked)}
                className="rounded text-tea-600"
              />
              <span>Organic</span>
            </label>
          </div>
        </div>

        {/* Listings Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {teaLots.map((lot) => (
            <div key={lot.id} className="glass-card rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 p-5 space-y-3">
              <div className="relative h-40 rounded-xl overflow-hidden mb-2">
                <img src={lot.image_url} alt={lot.grade} className="w-full h-full object-cover" />
                <div className="absolute top-2 left-2 px-2 py-0.5 rounded bg-slate-900/80 text-white text-[10px] font-bold">
                  {lot.district}
                </div>
              </div>

              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[10px] font-bold text-tea-600 uppercase">{lot.tea_type}</span>
                  <h4 className="font-bold text-base text-slate-900 dark:text-white leading-tight">{lot.grade}</h4>
                </div>
                <span className="text-sm font-extrabold text-tea-600 dark:text-tea-400">₹{lot.price_per_kg}/kg</span>
              </div>

              <div className="text-xs text-slate-500 space-y-1">
                <p>Estate: <strong>{lot.estate_name}</strong> (Farmer: {lot.farmer_name})</p>
                <p>Available Lot: <strong>{lot.quantity_kg} kg</strong></p>
              </div>

              <div className="pt-2 flex space-x-2">
                <button
                  onClick={() => setChatLot(lot)}
                  className="flex-1 py-2 rounded-xl bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-slate-100 font-semibold text-xs flex items-center justify-center space-x-1"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Chat</span>
                </button>

                <button
                  onClick={() => setActiveLotOrder(lot)}
                  className="flex-1 py-2 rounded-xl bg-tea-600 hover:bg-tea-700 text-white font-bold text-xs shadow-sm"
                >
                  Place Order
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Place Order Modal */}
      {activeLotOrder && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-md shadow-2xl p-6 space-y-4">
            <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">Procurement Order Form</h3>
            
            <div className="p-3 rounded-xl bg-tea-50 dark:bg-tea-950/40 text-xs space-y-1">
              <p className="font-bold text-tea-900 dark:text-tea-200">{activeLotOrder.grade} ({activeLotOrder.tea_type})</p>
              <p className="text-slate-600 dark:text-slate-300">Estate: {activeLotOrder.estate_name} • ₹{activeLotOrder.price_per_kg}/kg</p>
            </div>

            <form onSubmit={handlePlaceOrder} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300">Order Quantity (kg)</label>
                <input
                  type="number"
                  max={activeLotOrder.quantity_kg}
                  value={orderQuantity}
                  onChange={(e) => setOrderQuantity(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 mt-1"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300">Pickup Date</label>
                <input
                  type="date"
                  value={pickupDate}
                  onChange={(e) => setPickupDate(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 mt-1"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300">Payment Method</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 mt-1"
                >
                  <option value="Bank Transfer">Direct Bank Transfer (NEFT/RTGS)</option>
                  <option value="Escrow Account">Tea Board Escrow Protection</option>
                  <option value="Pay on Delivery">Factory Gate COD</option>
                </select>
              </div>

              <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800 flex justify-between font-bold text-sm">
                <span>Total Amount:</span>
                <span className="text-tea-700 dark:text-tea-400">₹{(Number(orderQuantity) * activeLotOrder.price_per_kg).toLocaleString()}</span>
              </div>

              <div className="pt-2 flex space-x-3">
                <button
                  type="button"
                  onClick={() => setActiveLotOrder(null)}
                  className="flex-1 py-3 rounded-xl bg-slate-200 dark:bg-slate-800 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 rounded-xl bg-tea-600 text-white font-bold shadow-lg"
                >
                  Confirm Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Review Modal */}
      {reviewOrder && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-md shadow-2xl p-6 space-y-4">
            <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">Rate & Review Farmer</h3>
            
            <form onSubmit={handleSubmitReview} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300">Rating (1 to 5 Stars)</label>
                <div className="flex space-x-2 mt-1">
                  {[1, 2, 3, 4, 5].map((num) => (
                    <button
                      type="button"
                      key={num}
                      onClick={() => setRating(num)}
                      className={`p-2 rounded-xl transition ${rating >= num ? 'bg-amber-400 text-white' : 'bg-slate-100 text-slate-400'}`}
                    >
                      <Star className="w-5 h-5 fill-current" />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300">Review Comments</label>
                <textarea
                  rows="3"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 mt-1"
                />
              </div>

              <div className="pt-2 flex space-x-3">
                <button
                  type="button"
                  onClick={() => setReviewOrder(null)}
                  className="flex-1 py-3 rounded-xl bg-slate-200 dark:bg-slate-800 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 rounded-xl bg-amber-500 text-white font-bold shadow-lg"
                >
                  Submit Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Direct Chat Modal */}
      {chatLot && (
        <ChatModal
          isOpen={!!chatLot}
          onClose={() => setChatLot(null)}
          farmerName={chatLot.farmer_name || 'Ramesh Baruah'}
          estateName={chatLot.estate_name}
          teaLot={chatLot}
        />
      )}

    </div>
  );
};
