import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { ShoppingBag, Building2, Package, CheckCircle2, ArrowRight, ShieldCheck, MapPin, DollarSign, X, RefreshCw, AlertCircle } from 'lucide-react';

export const BuyerPurchaseWizard = ({ isOpen, onClose, onOrderPlaced }) => {
  const [step, setStep] = useState(1);
  const [selectedTeaType, setSelectedTeaType] = useState('Chocolate Tea');
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [quantityKg, setQuantityKg] = useState(25);
  const [packagingType, setPackagingType] = useState('Box'); // Box, Tin, Cover
  const [deliveryAddress, setDeliveryAddress] = useState('Flat 4B, Commercial Market Road, Chennai');
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [placedOrder, setPlacedOrder] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const teaTypes = ['Chocolate Tea', 'Masala Tea', 'Green Tea', 'Normal Tea'];

  useEffect(() => {
    if (isOpen) {
      fetchProducts();
    }
  }, [isOpen, selectedTeaType]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const prods = await api.getFactoryProducts({ tea_type: selectedTeaType });
      setProducts(prods || []);
      if (prods && prods.length > 0) {
        setSelectedProduct(prods[0]);
      } else {
        setSelectedProduct(null);
      }
    } catch (err) {
      console.error('Failed to load factory products:', err);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  // Calculate bill items
  const unitPrice = selectedProduct?.price_per_kg || 480;
  const subtotal = quantityKg * unitPrice;

  let packagingRate = 40;
  if (packagingType === 'Tin') packagingRate = 80;
  if (packagingType === 'Cover') packagingRate = 15;

  const packagingCost = Math.ceil(quantityKg / 5) * packagingRate;
  const deliveryFee = 150;
  const totalAmount = subtotal + packagingCost + deliveryFee;

  const handlePlaceOrder = async () => {
    if (!selectedProduct) {
      setErrorMsg('Please select a product from a factory.');
      return;
    }
    setSubmitting(true);
    setErrorMsg('');
    try {
      const res = await api.createBuyerPurchase({
        product_id: selectedProduct.id,
        quantity_kg: quantityKg,
        packaging_type: packagingType,
        delivery_address: deliveryAddress
      });
      setPlacedOrder(res.order);
      setStep(5);
      if (onOrderPlaced) onOrderPlaced();
    } catch (err) {
      setErrorMsg(err.message || 'Failed to place order.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/75 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden my-8">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-amber-950 to-slate-900 p-6 text-white flex justify-between items-center relative">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center backdrop-blur-md">
              <ShoppingBag className="w-6 h-6 text-amber-400" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold tracking-tight">Buy Processed Tea Products</h2>
              <p className="text-xs text-amber-200">Direct factory procurement with packaging options & bill breakdown</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/10 text-slate-300 hover:text-white transition"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Progress Tracker */}
        <div className="bg-slate-100 dark:bg-slate-800/80 px-6 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs font-semibold">
          <div className={`flex items-center gap-1.5 ${step >= 1 ? 'text-amber-600 font-bold' : 'text-slate-400'}`}>
            <span className="w-5 h-5 rounded-full bg-amber-600 text-white flex items-center justify-center text-[10px]">1</span>
            <span>Tea Type</span>
          </div>
          <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
          <div className={`flex items-center gap-1.5 ${step >= 2 ? 'text-amber-600 font-bold' : 'text-slate-400'}`}>
            <span className="w-5 h-5 rounded-full bg-amber-600 text-white flex items-center justify-center text-[10px]">2</span>
            <span>Factory Listing</span>
          </div>
          <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
          <div className={`flex items-center gap-1.5 ${step >= 3 ? 'text-amber-600 font-bold' : 'text-slate-400'}`}>
            <span className="w-5 h-5 rounded-full bg-amber-600 text-white flex items-center justify-center text-[10px]">3</span>
            <span>Packaging</span>
          </div>
          <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
          <div className={`flex items-center gap-1.5 ${step >= 4 ? 'text-amber-600 font-bold' : 'text-slate-400'}`}>
            <span className="w-5 h-5 rounded-full bg-amber-600 text-white flex items-center justify-center text-[10px]">4</span>
            <span>Bill & Pay</span>
          </div>
        </div>

        {errorMsg && (
          <div className="mx-6 mt-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300 text-xs flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Step 1: Select Tea Type */}
        {step === 1 && (
          <div className="p-6 space-y-6">
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
              Select Tea Variety to Purchase:
            </h3>

            <div className="grid grid-cols-2 gap-4">
              {teaTypes.map((type) => (
                <div
                  key={type}
                  onClick={() => setSelectedTeaType(type)}
                  className={`p-5 rounded-2xl border cursor-pointer transition flex flex-col justify-between space-y-3 ${
                    selectedTeaType === type
                      ? 'border-amber-500 bg-amber-50/50 dark:bg-amber-950/30 shadow-md'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-sm text-slate-900 dark:text-white">{type}</span>
                    {selectedTeaType === type && <CheckCircle2 className="w-5 h-5 text-amber-600" />}
                  </div>
                  <p className="text-xs text-slate-500">
                    {type === 'Chocolate Tea' && 'Rich cocoa flavored premium Nilgiri specialty tea.'}
                    {type === 'Masala Tea' && 'Spiced tea blend infused with cardamom & cinnamon.'}
                    {type === 'Green Tea' && 'High-altitude organic green tea whole leaves.'}
                    {type === 'Normal Tea' && 'Classic strong CTC tea for daily brew.'}
                  </p>
                </div>
              ))}
            </div>

            <button
              onClick={() => setStep(2)}
              className="w-full py-3.5 rounded-2xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-sm shadow-xl shadow-amber-600/30 flex items-center justify-center space-x-2 transition"
            >
              <span>Browse Factories Offering {selectedTeaType}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Step 2: Select Factory Product Listing */}
        {step === 2 && (
          <div className="p-6 space-y-6">
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
              Available Factories Offering <span className="text-amber-600">{selectedTeaType}</span>:
            </h3>

            {loading ? (
              <div className="text-center py-8 text-slate-400 text-xs flex items-center justify-center gap-2">
                <RefreshCw className="w-4 h-4 animate-spin text-amber-600" />
                Loading factory products...
              </div>
            ) : products.length === 0 ? (
              <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/40 text-center text-xs text-slate-500">
                No factory catalog entries found for {selectedTeaType}.
              </div>
            ) : (
              <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                {products.map((prod) => (
                  <div
                    key={prod.id}
                    onClick={() => setSelectedProduct(prod)}
                    className={`p-4 rounded-2xl border cursor-pointer transition flex justify-between items-start ${
                      selectedProduct?.id === prod.id
                        ? 'border-amber-500 bg-amber-50/60 dark:bg-amber-950/40 shadow-sm'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <Building2 className="w-4 h-4 text-amber-600" />
                        <h4 className="font-bold text-sm text-slate-900 dark:text-white">{prod.factory_name}</h4>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
                          {prod.town}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300">
                        Quality: <strong>{prod.quality}</strong> • Stock Available: {prod.stock_kg} kg
                      </p>
                      <p className="text-[11px] text-slate-500">{prod.description}</p>
                    </div>

                    <div className="text-right">
                      <span className="text-[10px] text-slate-400 block">Unit Price</span>
                      <span className="font-extrabold text-base text-amber-600 dark:text-amber-400">₹{prod.price_per_kg}/kg</span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="flex space-x-3 pt-2">
              <button
                onClick={() => setStep(1)}
                className="w-1/3 py-3 rounded-2xl bg-slate-100 dark:bg-slate-800 font-bold text-xs"
              >
                Back
              </button>
              <button
                onClick={() => setStep(3)}
                disabled={!selectedProduct}
                className="w-2/3 py-3 rounded-2xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs shadow-md flex items-center justify-center space-x-2 disabled:opacity-50"
              >
                <span>Select Packaging Options</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Quantity & Packaging Selection */}
        {step === 3 && (
          <div className="p-6 space-y-6 text-xs">
            <div>
              <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                Enter Order Quantity (kg):
              </label>
              <input
                type="number"
                value={quantityKg}
                onChange={(e) => setQuantityKg(Math.max(1, parseFloat(e.target.value) || 0))}
                className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold text-sm"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 dark:text-slate-300 block mb-2">
                Select Custom Packaging Option:
              </label>

              <div className="grid grid-cols-3 gap-3">
                {[
                  { name: 'Box', desc: 'Cardboard Box Packaging', price: '₹40 / 5kg' },
                  { name: 'Tin', desc: 'Airtight Metallic Tin Box', price: '₹80 / 5kg' },
                  { name: 'Cover', desc: 'Eco Sealed Pouch Cover', price: '₹15 / 5kg' }
                ].map((pack) => (
                  <div
                    key={pack.name}
                    onClick={() => setPackagingType(pack.name)}
                    className={`p-3.5 rounded-2xl border cursor-pointer text-center space-y-1 transition ${
                      packagingType === pack.name
                        ? 'border-amber-500 bg-amber-50/60 dark:bg-amber-950/40 shadow-sm'
                        : 'border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <Package className="w-5 h-5 mx-auto text-amber-600" />
                    <h5 className="font-bold text-sm text-slate-900 dark:text-white">{pack.name}</h5>
                    <p className="text-[10px] text-slate-500">{pack.desc}</p>
                    <span className="text-[10px] font-bold text-amber-600 block">{pack.price}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                Delivery Address:
              </label>
              <textarea
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                rows={2}
                className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              />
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
                className="w-2/3 py-3 rounded-2xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs shadow-md flex items-center justify-center space-x-2"
              >
                <span>View Itemized Bill & Pay</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Step 4: Itemized Bill Breakdown & Payment */}
        {step === 4 && (
          <div className="p-6 space-y-6 text-xs">
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
              Itemized Order Bill Summary
            </h3>

            <div className="glass-panel p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex justify-between">
                <span className="text-slate-500">Tea Product:</span>
                <span className="font-bold text-slate-900 dark:text-white">{selectedProduct?.tea_type} ({selectedProduct?.quality})</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Supplier Factory:</span>
                <span className="font-bold text-slate-900 dark:text-white">{selectedProduct?.factory_name} ({selectedProduct?.town})</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Subtotal ({quantityKg} kg × ₹{unitPrice}/kg):</span>
                <span className="font-semibold text-slate-900 dark:text-white">₹{subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Custom Packaging ({packagingType}):</span>
                <span className="font-semibold text-slate-900 dark:text-white">₹{packagingCost.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Logistics & Parcel Delivery Fee:</span>
                <span className="font-semibold text-slate-900 dark:text-white">₹{deliveryFee.toLocaleString()}</span>
              </div>

              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-between font-extrabold text-base">
                <span>Grand Total Amount</span>
                <span className="text-amber-600 dark:text-amber-400">₹{totalAmount.toLocaleString()}</span>
              </div>
            </div>

            <button
              onClick={handlePlaceOrder}
              disabled={submitting}
              className="w-full py-4 rounded-2xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-sm shadow-xl shadow-amber-600/30 flex items-center justify-center space-x-2 transition disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  <span>Processing Payment...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-5 h-5" />
                  <span>Make Payment ₹{totalAmount.toLocaleString()} & Confirm Order</span>
                </>
              )}
            </button>
          </div>
        )}

        {/* Step 5: Order Success Confirmation */}
        {step === 5 && placedOrder && (
          <div className="p-6 text-center space-y-6">
            <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto shadow-inner">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div className="space-y-1">
              <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">Order Placed Successfully!</h3>
              <p className="text-xs text-slate-500">Purchase Order #{placedOrder.id} is sent to {placedOrder.factory_name}.</p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-left space-y-2 text-xs">
              <div className="flex justify-between">
                <span>Packaging:</span>
                <strong>{placedOrder.packaging_type}</strong>
              </div>
              <div className="flex justify-between">
                <span>Total Paid:</span>
                <strong className="text-amber-600">₹{placedOrder.total_amount?.toLocaleString()}</strong>
              </div>
              <div className="flex justify-between">
                <span>Status:</span>
                <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold uppercase text-[10px]">
                  Order Placed
                </span>
              </div>
            </div>

            <button
              onClick={onClose}
              className="w-full py-3.5 rounded-2xl bg-amber-600 text-white font-bold text-xs shadow-md"
            >
              Done & View Buyer Portal
            </button>
          </div>
        )}

      </div>
    </div>
  );
};
