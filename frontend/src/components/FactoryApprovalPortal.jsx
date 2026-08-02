import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Building2, CheckCircle2, XCircle, Clock, ShieldCheck, RefreshCw, MapPin, User, DollarSign, AlertCircle } from 'lucide-react';

export const FactoryApprovalPortal = () => {
  const [leafSales, setLeafSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionMsg, setActionMsg] = useState('');

  useEffect(() => {
    fetchSales();
  }, []);

  const fetchSales = async () => {
    setLoading(true);
    try {
      const sales = await api.getAllLeafSales();
      setLeafSales(sales || []);
    } catch (err) {
      console.error('Failed to load leaf sales:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (saleId) => {
    try {
      const res = await api.approveLeafSale(saleId);
      setActionMsg(res.message);
      fetchSales();
      setTimeout(() => setActionMsg(''), 4000);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleReject = async (saleId) => {
    try {
      const res = await api.rejectLeafSale(saleId);
      setActionMsg(res.message);
      fetchSales();
      setTimeout(() => setActionMsg(''), 4000);
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Building2 className="w-6 h-6 text-tea-600" />
            <span>Factory Approval & Procurement Portal</span>
          </h3>
          <p className="text-xs text-slate-500">
            Review raw green leaf sales from farmers. Approve requests to release stage-2 payments.
          </p>
        </div>

        <button
          onClick={fetchSales}
          className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-xs font-semibold flex items-center space-x-1.5"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Requests</span>
        </button>
      </div>

      {actionMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-semibold flex items-center space-x-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <span>{actionMsg}</span>
        </div>
      )}

      {loading ? (
        <div className="text-center py-12 text-slate-400 text-xs flex items-center justify-center gap-2">
          <RefreshCw className="w-5 h-5 animate-spin text-tea-600" />
          Loading factory requests...
        </div>
      ) : leafSales.length === 0 ? (
        <div className="glass-panel p-12 text-center rounded-2xl">
          <Building2 className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h4 className="font-bold text-slate-700 dark:text-slate-300">No raw leaf sale requests received</h4>
        </div>
      ) : (
        <div className="space-y-4">
          {leafSales.map((sale) => (
            <div
              key={sale.id}
              className="glass-card p-5 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="font-extrabold text-sm text-slate-900 dark:text-white">Sale Request #{sale.id}</span>
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-tea-100 text-tea-800">
                    {sale.town}
                  </span>
                  <span className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full ${
                    sale.status === 'waiting_approval' ? 'bg-amber-100 text-amber-800' :
                    sale.status === 'completed' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                  }`}>
                    {sale.status === 'waiting_approval' ? 'Waiting Factory Approval' : sale.status}
                  </span>
                </div>

                <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1">
                  <p>Farmer: <strong>{sale.farmer_name}</strong> • Factory Assigned: <strong>{sale.factory_name}</strong></p>
                  <p className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-slate-400" /> Pickup Address: {sale.pickup_address}</p>
                  <p>Quantity: <strong>{sale.quantity_kg} kg</strong> @ Market Rate ₹{sale.market_price_per_kg}/kg</p>
                </div>

                {/* Stage 1 & Stage 2 Payment Status */}
                <div className="flex items-center space-x-4 text-[11px] pt-1">
                  <span className="text-emerald-600 font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Stage 1: Delivery Fee Paid (₹{sale.delivery_fee_total?.toLocaleString()})
                  </span>
                  <span className={`font-semibold flex items-center gap-1 ${sale.factory_paid === 1 ? 'text-emerald-600' : 'text-slate-400'}`}>
                    <ShieldCheck className="w-3.5 h-3.5" /> Stage 2: Factory Payment (₹{sale.raw_tea_total?.toLocaleString()})
                  </span>
                </div>
              </div>

              <div className="text-right space-y-3 w-full md:w-auto">
                <div>
                  <span className="text-[10px] text-slate-400 block">Factory Payment Amount</span>
                  <span className="text-xl font-extrabold text-tea-700 dark:text-tea-400">₹{sale.raw_tea_total?.toLocaleString()}</span>
                </div>

                {sale.status === 'waiting_approval' && (
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleApprove(sale.id)}
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition flex items-center space-x-1"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Approve & Release Payment</span>
                    </button>
                    <button
                      onClick={() => handleReject(sale.id)}
                      className="px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs shadow-md transition flex items-center space-x-1"
                    >
                      <XCircle className="w-4 h-4" />
                      <span>Reject</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
