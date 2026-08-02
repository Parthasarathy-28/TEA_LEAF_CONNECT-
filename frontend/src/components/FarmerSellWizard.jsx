import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Leaf, MapPin, Building2, User, Phone, DollarSign, CheckCircle2, ArrowRight, ShieldCheck, Clock, RefreshCw, X, AlertCircle } from 'lucide-react';

export const FarmerSellWizard = ({ isOpen, onClose, onSaleSubmitted }) => {
  const [step, setStep] = useState(1);
  const [marketRate, setMarketRate] = useState({ daily_leaf_price: 159, default_delivery_fee_per_kg: 5 });
  const [selectedTown, setSelectedTown] = useState('Selas');
  const [factories, setFactories] = useState([]);
  const [selectedFactory, setSelectedFactory] = useState(null);
  const [pickupAddress, setPickupAddress] = useState('Estate Gate #2, Nilgiri Heights');
  const [quantityKg, setQuantityKg] = useState(500);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submittedSale, setSubmittedSale] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const towns = ['Coonoor', 'Ooty', 'Kotagiri', 'Kundah', 'Selas'];

  useEffect(() => {
    if (isOpen) {
      fetchRateAndFactories();
    }
  }, [isOpen, selectedTown]);

  const fetchRateAndFactories = async () => {
    setLoading(true);
    try {
      const rateData = await api.getMarketLeafRate();
      setMarketRate(rateData);

      const factoriesData = await api.getFactories(selectedTown);
      setFactories(factoriesData || []);
      if (factoriesData && factoriesData.length > 0) {
        setSelectedFactory(factoriesData[0]);
      } else {
        setSelectedFactory(null);
      }
    } catch (err) {
      console.error('Failed to load sell wizard data:', err);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const deliveryFeeRate = selectedFactory?.delivery_fee_per_kg || marketRate.default_delivery_fee_per_kg || 5;
  const deliveryFeeTotal = quantityKg * deliveryFeeRate;
  const rawTeaTotal = quantityKg * marketRate.daily_leaf_price;

  const handleNextStep = () => {
    if (step === 2 && !selectedFactory) {
      setErrorMsg('Please select a factory before proceeding.');
      return;
    }
    setErrorMsg('');
    setStep(step + 1);
  };

  const handlePayDeliveryAndSubmit = async () => {
    setSubmitting(true);
    setErrorMsg('');
    try {
      const res = await api.submitLeafSale({
        factory_id: selectedFactory.id,
        pickup_address: pickupAddress,
        quantity_kg: quantityKg
      });
      setSubmittedSale(res.leaf_sale);
      setStep(5); // Confirmation & Live Approval Tracker
      if (onSaleSubmitted) onSaleSubmitted();
    } catch (err) {
      setErrorMsg(err.message || 'Failed to submit raw leaf sale request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/75 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden my-8">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-tea-900 via-tea-800 to-emerald-900 p-6 text-white flex justify-between items-center relative">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-md">
              <Leaf className="w-6 h-6 text-emerald-300 animate-pulse" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold tracking-tight">Sell Raw Tea Leaves to Factory</h2>
              <p className="text-xs text-tea-200">Direct procurement workflow with factory approval & delivery fee calculation</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/10 text-tea-200 hover:text-white transition"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Workflow Progress Bar */}
        <div className="bg-slate-100 dark:bg-slate-800/80 px-6 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs font-semibold">
          <div className={`flex items-center gap-1.5 ${step >= 1 ? 'text-tea-700 dark:text-tea-400 font-bold' : 'text-slate-400'}`}>
            <span className="w-5 h-5 rounded-full bg-tea-600 text-white flex items-center justify-center text-[10px]">1</span>
            <span>Market Rate</span>
          </div>
          <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
          <div className={`flex items-center gap-1.5 ${step >= 2 ? 'text-tea-700 dark:text-tea-400 font-bold' : 'text-slate-400'}`}>
            <span className="w-5 h-5 rounded-full bg-tea-600 text-white flex items-center justify-center text-[10px]">2</span>
            <span>Nearest Factory</span>
          </div>
          <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
          <div className={`flex items-center gap-1.5 ${step >= 3 ? 'text-tea-700 dark:text-tea-400 font-bold' : 'text-slate-400'}`}>
            <span className="w-5 h-5 rounded-full bg-tea-600 text-white flex items-center justify-center text-[10px]">3</span>
            <span>Pickup & Fee</span>
          </div>
          <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
          <div className={`flex items-center gap-1.5 ${step >= 4 ? 'text-tea-700 dark:text-tea-400 font-bold' : 'text-slate-400'}`}>
            <span className="w-5 h-5 rounded-full bg-tea-600 text-white flex items-center justify-center text-[10px]">4</span>
            <span>Approval Request</span>
          </div>
        </div>

        {errorMsg && (
          <div className="mx-6 mt-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300 text-xs flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Step 1: Live Market Price Display */}
        {step === 1 && (
          <div className="p-6 space-y-6">
            <div className="text-center space-y-2">
              <span className="px-3.5 py-1 rounded-full bg-tea-100 text-tea-800 dark:bg-tea-950 dark:text-tea-300 text-xs font-bold uppercase tracking-wider">
                Official Tea Board Standard Rate
              </span>
              <h3 className="text-3xl font-extrabold text-slate-900 dark:text-white">
                Today's Market Rate: <span className="text-tea-600 dark:text-tea-400">₹{marketRate.daily_leaf_price}/kg</span>
              </h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Admin-controlled daily tea leaf price per kg for raw green leaf harvests across Nilgiris & Assam districts.
              </p>
            </div>

            <div className="glass-panel p-5 rounded-2xl border border-tea-200 dark:border-slate-800 grid grid-cols-2 gap-4 text-center">
              <div>
                <span className="text-xs text-slate-400 block">Raw Leaf Price</span>
                <span className="text-xl font-bold text-slate-900 dark:text-white">₹{marketRate.daily_leaf_price} <span className="text-xs font-normal">/kg</span></span>
              </div>
              <div>
                <span className="text-xs text-slate-400 block">Base Delivery Fee Rate</span>
                <span className="text-xl font-bold text-emerald-600 dark:text-emerald-400">₹{marketRate.default_delivery_fee_per_kg} <span className="text-xs font-normal">/kg</span></span>
              </div>
            </div>

            <button
              onClick={() => setStep(2)}
              className="w-full py-3.5 rounded-2xl bg-tea-600 hover:bg-tea-700 text-white font-bold text-sm shadow-xl shadow-tea-600/30 flex items-center justify-center space-x-2 transition"
            >
              <span>Proceed to Select Nearest Factory</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Step 2: Select Nearest Town & Factory Details */}
        {step === 2 && (
          <div className="p-6 space-y-6">
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-2">
                1. Select Nearest Town (Nilgiris Tea Hubs):
              </label>
              <div className="flex flex-wrap gap-2">
                {towns.map((town) => (
                  <button
                    key={town}
                    onClick={() => setSelectedTown(town)}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
                      selectedTown === town
                        ? 'bg-tea-600 text-white shadow-md'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
                    }`}
                  >
                    <MapPin className="w-3.5 h-3.5 inline-block mr-1" />
                    {town}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-2">
                2. Select Factory in <span className="text-tea-600">{selectedTown}</span>:
              </label>

              {loading ? (
                <div className="text-center py-8 text-slate-400 text-xs flex items-center justify-center gap-2">
                  <RefreshCw className="w-4 h-4 animate-spin text-tea-600" />
                  Loading town factories...
                </div>
              ) : factories.length === 0 ? (
                <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/40 text-center text-xs text-slate-500">
                  No factories listed in {selectedTown}. Try selecting another town.
                </div>
              ) : (
                <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                  {factories.map((fac) => (
                    <div
                      key={fac.id}
                      onClick={() => setSelectedFactory(fac)}
                      className={`p-4 rounded-2xl border cursor-pointer transition flex justify-between items-start ${
                        selectedFactory?.id === fac.id
                          ? 'border-tea-600 bg-tea-50/60 dark:bg-tea-950/40 shadow-sm'
                          : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <Building2 className="w-4 h-4 text-tea-600" />
                          <h4 className="font-bold text-sm text-slate-900 dark:text-white">{fac.name}</h4>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                            Verified
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300 flex items-center gap-2">
                          <span><User className="w-3 h-3 inline mr-1" /> Owner: <strong>{fac.owner_name}</strong></span>
                          <span>•</span>
                          <span><Phone className="w-3 h-3 inline mr-1" /> {fac.phone}</span>
                        </p>
                        <p className="text-[11px] text-slate-500"><MapPin className="w-3 h-3 inline mr-1" /> {fac.address}, {fac.town}</p>
                      </div>

                      <div className="text-right">
                        <span className="text-[10px] text-slate-400 block">Delivery Fee</span>
                        <span className="font-bold text-xs text-tea-700 dark:text-tea-400">₹{fac.delivery_fee_per_kg}/kg</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex space-x-3 pt-2">
              <button
                onClick={() => setStep(1)}
                className="w-1/3 py-3 rounded-2xl bg-slate-100 dark:bg-slate-800 font-bold text-xs"
              >
                Back
              </button>
              <button
                onClick={handleNextStep}
                disabled={!selectedFactory}
                className="w-2/3 py-3 rounded-2xl bg-tea-600 hover:bg-tea-700 text-white font-bold text-xs shadow-md flex items-center justify-center space-x-2 disabled:opacity-50"
              >
                <span>Choose Pickup & Quantity</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Enter Quantity & Pickup Address (Live Financial Summary) */}
        {step === 3 && (
          <div className="p-6 space-y-5 text-xs">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Enter Green Leaf Quantity (kg):
                </label>
                <input
                  type="number"
                  value={quantityKg}
                  onChange={(e) => setQuantityKg(Math.max(10, parseFloat(e.target.value) || 0))}
                  className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold text-sm"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Selected Factory:
                </label>
                <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800 font-semibold text-slate-900 dark:text-white">
                  {selectedFactory?.name} ({selectedFactory?.town})
                </div>
              </div>
            </div>

            <div>
              <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                Pickup Address at Estate / Farm:
              </label>
              <textarea
                value={pickupAddress}
                onChange={(e) => setPickupAddress(e.target.value)}
                rows={2}
                className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              />
            </div>

            {/* Financial Summary Card */}
            <div className="glass-panel p-4 rounded-2xl border border-tea-200 dark:border-slate-800 space-y-2">
              <h4 className="font-bold text-sm text-slate-900 dark:text-white border-b pb-2 border-slate-200 dark:border-slate-800">
                Workflow Dual Payment Breakdown
              </h4>

              <div className="flex justify-between py-1">
                <span className="text-slate-500">Stage 1: Farmer Paid Delivery Fee ({quantityKg} kg × ₹{deliveryFeeRate}/kg)</span>
                <span className="font-bold text-rose-600 dark:text-rose-400">₹{deliveryFeeTotal.toLocaleString()}</span>
              </div>

              <div className="flex justify-between py-1">
                <span className="text-slate-500">Stage 2: Factory Payment to Farmer ({quantityKg} kg × ₹{marketRate.daily_leaf_price}/kg)</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">₹{rawTeaTotal.toLocaleString()}</span>
              </div>

              <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex justify-between font-extrabold text-sm">
                <span>Net Farmer Return</span>
                <span className="text-tea-700 dark:text-tea-400">₹{(rawTeaTotal - deliveryFeeTotal).toLocaleString()}</span>
              </div>
            </div>

            <div className="flex space-x-3 pt-2">
              <button
                onClick={() => setStep(2)}
                className="w-1/3 py-3 rounded-2xl bg-slate-100 dark:bg-slate-800 font-bold text-xs"
              >
                Back
              </button>
              <button
                onClick={() => setStep(4)}
                className="w-2/3 py-3 rounded-2xl bg-tea-600 hover:bg-tea-700 text-white font-bold text-xs shadow-md flex items-center justify-center space-x-2"
              >
                <span>Proceed to Pay Delivery Fee</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Step 4: Pay Delivery Fee & Submit for Factory Approval */}
        {step === 4 && (
          <div className="p-6 space-y-6 text-xs">
            <div className="text-center space-y-1">
              <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold uppercase">
                Stage 1 Payment
              </span>
              <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">Pay Delivery Logistics Fee</h3>
              <p className="text-slate-500">Delivery logistics fee is paid by farmer prior to sending approval request to factory.</p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2 text-slate-700 dark:text-slate-300">
              <div className="flex justify-between">
                <span>Factory:</span>
                <strong>{selectedFactory?.name}</strong>
              </div>
              <div className="flex justify-between">
                <span>Quantity:</span>
                <strong>{quantityKg} kg</strong>
              </div>
              <div className="flex justify-between">
                <span>Pickup Address:</span>
                <strong>{pickupAddress}</strong>
              </div>
              <div className="flex justify-between border-t pt-2 font-bold text-sm text-slate-900 dark:text-white">
                <span>Delivery Fee Amount:</span>
                <span className="text-rose-600">₹{deliveryFeeTotal.toLocaleString()}</span>
              </div>
            </div>

            <button
              onClick={handlePayDeliveryAndSubmit}
              disabled={submitting}
              className="w-full py-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-xl shadow-emerald-600/30 flex items-center justify-center space-x-2 transition disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  <span>Processing Payment & Request...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-5 h-5" />
                  <span>Pay ₹{deliveryFeeTotal.toLocaleString()} Delivery Fee & Send Request</span>
                </>
              )}
            </button>
          </div>
        )}

        {/* Step 5: Order Placed & Live Approval Tracker */}
        {step === 5 && submittedSale && (
          <div className="p-6 text-center space-y-6">
            <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto shadow-inner">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div className="space-y-1">
              <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">Raw Leaf Sale Request Submitted!</h3>
              <p className="text-xs text-slate-500">Request #{submittedSale.id} is registered in the workflow database.</p>
            </div>

            {/* Approval Workflow Live Status Banner */}
            <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-left space-y-2">
              <div className="flex items-center space-x-2 text-amber-800 dark:text-amber-300 font-bold text-sm">
                <Clock className="w-4 h-4 animate-spin text-amber-600" />
                <span>Current Status: Waiting for Factory Approval</span>
              </div>
              <p className="text-xs text-amber-700 dark:text-amber-400">
                <strong>{submittedSale.factory_name}</strong> in {submittedSale.town} has been notified. Upon approval, the factory will release <strong>₹{submittedSale.raw_tea_total?.toLocaleString()}</strong> to your bank account.
              </p>
            </div>

            <button
              onClick={onClose}
              className="w-full py-3.5 rounded-2xl bg-tea-600 text-white font-bold text-xs shadow-md"
            >
              Done & Return to Dashboard
            </button>
          </div>
        )}

      </div>
    </div>
  );
};
