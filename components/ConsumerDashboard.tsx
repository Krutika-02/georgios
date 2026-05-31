import React, { useMemo, useState } from 'react';
import { Filter, MapPin, Search, Sprout, X, ShoppingBag, CreditCard, Plus, Minus, Check, Star } from 'lucide-react';
import { Order, Product, User } from '../types';
import { TrackingMap } from './TrackingMap';

interface ConsumerDashboardProps {
  user: User;
  products: Product[];
  orders: Order[];
  currentView?: string;
  onViewChange?: (view: string) => void;
  onPlaceOrder: (items: { product: Product; quantity: number }[], totalProductCost: number, platformFee: number, paymentMethod: 'UPI' | 'CASH', specificAddress: string) => void;
  onRateOrder: (orderId: string, rating: number, feedback: string) => void;
  onPaymentUpdate?: (orderId: string, method: string, success: boolean) => void;
}

const fallbackProduce = [
  { id: 'demo-ragi', name: 'Ragi (Finger Millet)', farmerName: 'Ramesh K.', farmerVillage: 'Tumkur', quantityAvailable: 5, pricePerKg: 24, description: 'Grade A verified produce' },
  { id: 'demo-coconut', name: 'Coconut', farmerName: 'Lakshmi S.', farmerVillage: 'Tiptur', quantityAvailable: 2000, pricePerKg: 18, description: 'Grade A verified produce' },
  { id: 'demo-groundnut', name: 'Groundnut', farmerName: 'Manjunath R.', farmerVillage: 'Sira', quantityAvailable: 300, pricePerKg: 85, description: 'Grade B verified produce' },
  { id: 'demo-maize', name: 'Maize', farmerName: 'Shankar P.', farmerVillage: 'Madhugiri', quantityAvailable: 500, pricePerKg: 21, description: 'Grade A verified produce' },
];

export const ConsumerDashboard: React.FC<ConsumerDashboardProps> = ({ 
  user, 
  products, 
  orders, 
  currentView = 'MARKET',
  onViewChange,
  onPlaceOrder, 
  onRateOrder, 
  onPaymentUpdate 
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  
  // Checkout Modal State
  const [orderQty, setOrderQty] = useState<number>(1);
  const [address, setAddress] = useState<string>(user.village || '');
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'CASH'>('CASH');

  // Rating Feedback State
  const [ratingOrder, setRatingOrder] = useState<string | null>(null);
  const [ratingScore, setRatingScore] = useState<number>(5);
  const [feedbackText, setFeedbackText] = useState<string>('');

  const produce = useMemo<Product[]>(() => {
    if (products.length) return products;
    return fallbackProduce.map(p => ({
      ...p,
      farmerId: 'demo',
      image: '',
      category: 'Produce',
      dateListed: new Date().toISOString(),
    }));
  }, [products]);

  const filteredProducts = produce.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.farmerName.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  const myOrders = orders.filter(o => o.consumerId === user.id);

  const openCheckout = (product: Product) => {
    setSelectedProduct(product);
    setOrderQty(1);
    setAddress(user.village || '');
    setPaymentMethod('CASH');
  };

  const handleCheckoutSubmit = () => {
    if (!selectedProduct) return;
    const totalProductCost = selectedProduct.pricePerKg * orderQty;
    const platformFee = 2; // Fixed platform fee
    onPlaceOrder([{ product: selectedProduct, quantity: orderQty }], totalProductCost, platformFee, paymentMethod, address);
    setSelectedProduct(null);
    onViewChange?.('ORDERS');
  };

  const startRating = (orderId: string) => {
    setRatingOrder(orderId);
    setRatingScore(5);
    setFeedbackText('');
  };

  const submitRating = (orderId: string) => {
    onRateOrder(orderId, ratingScore, feedbackText || 'Excellent produce & fast logistics!');
    setRatingOrder(null);
  };

  if (currentView === 'ORDERS') {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex items-end justify-between">
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight text-emerald-950">My Orders</h1>
            <p className="mt-2 text-xl font-medium text-[#687970]">Track purchase requests, invoices, and live delivery.</p>
          </div>
          <button 
            onClick={() => onViewChange?.('MARKET')} 
            className="rounded-2xl bg-white px-5 py-3 font-bold shadow-sm ring-1 ring-black/10 transition hover:bg-[#eef3ed]"
          >
            Browse Marketplace
          </button>
        </div>

        <div className="space-y-6">
          {myOrders.map(order => (
            <article key={order.id} className="rounded-[28px] bg-white p-6 shadow-sm ring-1 ring-black/10 animate-in fade-in duration-300">
              <div className="mb-5 flex items-start justify-between">
                <div>
                  <h2 className="text-xl font-extrabold text-emerald-950">Order #{order.id}</h2>
                  <p className="text-sm font-semibold text-[#687970]">
                    {order.items.map(item => `${item.name} (${item.quantity} kg)`).join(', ')}
                  </p>
                  <p className="text-[10px] text-gray-400 mt-1 uppercase font-bold tracking-wider">Placed on: {new Date(order.date).toLocaleDateString()}</p>
                </div>
                <span className={`rounded-2xl px-4 py-2 text-xs font-black uppercase tracking-wider ${
                  order.status === 'DELIVERED' ? 'bg-emerald-100 text-emerald-800' :
                  order.status === 'REJECTED' ? 'bg-red-100 text-red-800' : 'bg-orange-100 text-orange-800'
                }`}>
                  {order.status}
                </span>
              </div>

              {/* Payment Details */}
              <div className="mb-5 rounded-2xl bg-gray-50/80 p-4 border border-gray-100 flex items-center justify-between text-xs font-extrabold uppercase tracking-wide">
                <div>
                  <span className="text-gray-400 block text-[9px] mb-0.5">Billing Total</span>
                  <span className="text-emerald-950 text-sm">₹{order.totalAmount.toLocaleString('en-IN')}</span>
                </div>
                <div>
                  <span className="text-gray-400 block text-[9px] mb-0.5">Payment Method</span>
                  <span className="text-[#687970]">{order.paymentMethod}</span>
                </div>
                <div className="text-right">
                  <span className="text-gray-400 block text-[9px] mb-0.5">Status</span>
                  <span className={order.paymentStatus === 'PAID' ? 'text-emerald-600' : 'text-red-500'}>
                    {order.paymentStatus}
                  </span>
                </div>
              </div>

              {/* Pay Now Button */}
              {order.status === 'ACCEPTED' && order.paymentStatus === 'PENDING' && (
                <button 
                  onClick={() => onPaymentUpdate?.(order.id, 'UPI', true)} 
                  className="mb-5 w-full rounded-2xl bg-emerald-600 hover:bg-emerald-500 transition-all font-extrabold text-white py-4 shadow-sm text-sm uppercase tracking-wider"
                >
                  Pay Invoice (UPI Secure)
                </button>
              )}

              {/* Feedback and Rating Flow */}
              {order.status === 'DELIVERED' && !order.rating && (
                <div className="mb-5 border-t border-gray-100 pt-4">
                  {ratingOrder === order.id ? (
                    <div className="space-y-4">
                      <p className="text-xs font-extrabold text-emerald-950 uppercase tracking-wider flex items-center gap-1.5"><Star size={14} className="text-amber-500 fill-current" /> Share Your Product Review</p>
                      
                      <div className="flex gap-2">
                        {[1, 2, 3, 4, 5].map(star => (
                          <button 
                            key={star} 
                            type="button"
                            onClick={() => setRatingScore(star)} 
                            className={`rounded-xl p-3 font-extrabold flex items-center justify-center transition-all ${ratingScore >= star ? 'bg-amber-400 text-amber-950 scale-105' : 'bg-gray-100 text-gray-400 hover:bg-gray-200'}`}
                          >
                            <Star size={16} className="fill-current" />
                          </button>
                        ))}
                      </div>

                      <div className="relative">
                        <textarea
                          value={feedbackText}
                          onChange={e => setFeedbackText(e.target.value)}
                          placeholder="Tell us about the freshness, size, or quality..."
                          className="w-full text-xs font-semibold p-3.5 border border-gray-200 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500/20 bg-gray-50 focus:bg-white transition-all text-slate-800"
                          rows={2}
                        />
                      </div>
                      <div className="flex gap-2">
                        <button 
                          onClick={() => submitRating(order.id)} 
                          className="flex-1 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold py-3 text-xs uppercase tracking-wider transition-all"
                        >
                          Submit Review
                        </button>
                        <button 
                          onClick={() => setRatingOrder(null)} 
                          className="px-4 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-500 font-extrabold py-3 text-xs uppercase tracking-wider transition-all"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button 
                      onClick={() => startRating(order.id)} 
                      className="w-full rounded-2xl bg-amber-400 hover:bg-amber-500 transition-all font-extrabold text-amber-950 py-4 shadow-sm text-sm uppercase tracking-wider flex items-center justify-center gap-2"
                    >
                      <Star size={16} className="fill-current" /> Rate Produce Quality
                    </button>
                  )}
                </div>
              )}

              {/* Already Rated Feedback Display */}
              {order.rating && (
                <div className="mb-5 rounded-2xl bg-amber-50/50 border border-amber-100/50 p-4 flex gap-3.5 items-start">
                  <div className="bg-amber-400 p-2 rounded-xl text-amber-950">
                    <Star size={16} className="fill-current" />
                  </div>
                  <div>
                    <span className="text-[10px] font-black uppercase text-amber-800 tracking-wider">Your Review ({order.rating}/5)</span>
                    <p className="text-xs font-medium text-slate-700 mt-1 italic">"{order.feedback}"</p>
                  </div>
                </div>
              )}

              {/* Interactive Tracking Milestones */}
              <TrackingMap status={order.status} pickupLocation={order.farmerVillage} dropLocation={order.address} />
            </article>
          ))}
        </div>

        {!myOrders.length && (
          <div className="rounded-[28px] bg-white p-12 text-center shadow-sm ring-1 ring-black/10">
            <p className="font-bold text-[#687970]">No orders found. Express interest in fresh produce on the marketplace!</p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8 animate-in fade-in duration-500">
      {/* Page Header */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight text-emerald-950">Browse Produce</h1>
          <p className="mt-2 text-xl font-medium text-[#687970]">Secure direct-from-farm deals. Verified pricing & logistics support.</p>
        </div>
        <button 
          onClick={() => onViewChange?.('ORDERS')} 
          className="self-start md:self-auto rounded-2xl bg-emerald-950 hover:bg-emerald-900 text-white font-extrabold px-5 py-3 shadow-md tracking-wider uppercase text-xs transition active:scale-95"
        >
          My Orders ({myOrders.length})
        </button>
      </section>

      {/* Search Filter bar */}
      <div className="flex gap-3">
        <label className="flex flex-1 items-center gap-4 rounded-2xl border border-[#dce3dd] bg-white px-5 py-4 shadow-sm focus-within:ring-2 focus-within:ring-emerald-500/20 transition-all">
          <Search className="h-6 w-6 text-[#6a8176]" />
          <input 
            value={searchTerm} 
            onChange={e => setSearchTerm(e.target.value)} 
            className="w-full bg-transparent text-lg font-semibold outline-none placeholder:text-[#7f8f87]" 
            placeholder="Search crop name, farmers, villages..." 
          />
        </label>
        <button className="rounded-2xl border border-[#dce3dd] bg-white p-4 shadow-sm hover:bg-gray-50 active:scale-95 transition-all">
          <Filter className="h-6 w-6 text-[#6a8176]" />
        </button>
      </div>

      {/* Grid of Products */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredProducts.map((product, index) => {
          const grade = product.description?.match(/Grade [ABC]/)?.[0] || (index === 2 ? 'Grade B' : 'Grade A');
          const quantityText = `${product.quantityAvailable.toLocaleString('en-IN')} kg available`;

          return (
            <article key={product.id} className="rounded-[2.2rem] bg-white p-6 shadow-md border border-white hover:shadow-lg transition-all duration-300 flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start gap-3">
                  <div className="flex items-center gap-3.5">
                    <div className="rounded-2xl bg-[#e9f4f0] p-3 text-[#006a3d] border border-emerald-100">
                      {product.image ? (
                        <img src={product.image} className="h-10 w-10 rounded-xl object-cover" />
                      ) : (
                        <Sprout className="h-7 w-7" />
                      )}
                    </div>
                    <div>
                      <h2 className="text-xl font-extrabold tracking-tight text-emerald-950">{product.name}</h2>
                      <p className="text-xs font-semibold text-[#687970]">{product.farmerName}</p>
                    </div>
                  </div>
                  <span className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-black uppercase tracking-wider ${
                    grade === 'Grade A' ? 'bg-emerald-100 text-emerald-800' :
                    grade === 'Grade B' ? 'bg-amber-100 text-amber-800' : 'bg-gray-100 text-gray-800'
                  }`}>
                    {grade}
                  </span>
                </div>

                <div className="mt-5 space-y-2 border-t border-gray-50 pt-4 text-xs font-extrabold text-[#687970]">
                  <p className="flex items-center gap-2"><MapPin size={15} className="text-emerald-600" /> {product.farmerVillage}</p>
                  <p className="flex items-center gap-2 text-slate-800"><ShoppingBag size={15} className="text-teal-600" /> {quantityText}</p>
                </div>
              </div>

              <div className="mt-6">
                <div className="flex justify-between items-end mb-4 border-b border-gray-100 pb-3">
                  <span className="text-[10px] font-black uppercase text-gray-400 tracking-wider">Wholesale Price</span>
                  <span className="text-2xl font-black text-[#006a3d]">₹{product.pricePerKg.toLocaleString('en-IN')}<span className="text-xs font-bold text-gray-400">/kg</span></span>
                </div>
                <button 
                  onClick={() => openCheckout(product)} 
                  className="w-full rounded-2xl bg-[#006a3d] hover:bg-[#025632] py-4 text-sm font-black uppercase tracking-wider text-white shadow-sm transition active:scale-95 flex items-center justify-center gap-2"
                >
                  <ShoppingBag size={16} /> Buy Farm Produce
                </button>
              </div>
            </article>
          );
        })}

        {!filteredProducts.length && (
          <div className="col-span-full rounded-[28px] bg-white p-12 text-center shadow-sm ring-1 ring-black/10">
            <p className="font-bold text-[#687970]">No matching crop listings found.</p>
          </div>
        )}
      </div>

      {/* Checkout Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center bg-emerald-950/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-[420px] max-w-[95%] rounded-[2.5rem] bg-white shadow-2xl overflow-hidden border border-white flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-300">
            {/* Modal Header */}
            <div className="bg-emerald-950 p-6 flex justify-between items-center text-white">
              <div className="flex items-center gap-3">
                <div className="bg-emerald-500 p-2.5 rounded-xl">
                  <ShoppingBag size={18} className="text-emerald-950" />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm uppercase tracking-wider block">Confirm Buy Deal</h3>
                  <p className="text-[9px] text-emerald-400 font-black uppercase tracking-widest leading-none mt-1">Escrow Secured Clearing</p>
                </div>
              </div>
              <button 
                onClick={() => setSelectedProduct(null)}
                className="p-2 bg-white/5 hover:bg-white/10 rounded-xl transition border border-white/10"
              >
                <X size={16} />
              </button>
            </div>

            {/* Modal Scroll Content */}
            <div className="p-6 overflow-y-auto space-y-6 flex-1 text-slate-800">
              {/* Product Info */}
              <div className="flex gap-4 items-center bg-gray-50 p-4 rounded-2xl border border-gray-100">
                <div className="bg-emerald-100 text-emerald-800 p-3.5 rounded-2xl font-black">
                  <Sprout size={24} />
                </div>
                <div>
                  <h4 className="font-black text-emerald-950">{selectedProduct.name}</h4>
                  <p className="text-xs font-semibold text-gray-500">Listed by {selectedProduct.farmerName}</p>
                  <p className="text-[10px] font-extrabold text-emerald-700 mt-1 uppercase bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100/50 inline-block">Direct Market</p>
                </div>
              </div>

              {/* Quantity Selector */}
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-gray-400 tracking-wider">Purchase Quantity (kg)</label>
                <div className="flex items-center justify-between bg-gray-50/80 rounded-2xl border border-gray-100 p-2">
                  <button 
                    type="button"
                    onClick={() => setOrderQty(prev => Math.max(1, prev - 1))}
                    className="p-3 bg-white hover:bg-gray-100 rounded-xl border border-gray-200 active:scale-95 transition-all text-emerald-950"
                  >
                    <Minus size={16} />
                  </button>
                  <span className="text-lg font-black text-emerald-950 px-4">{orderQty} kg</span>
                  <button 
                    type="button"
                    onClick={() => setOrderQty(prev => Math.min(selectedProduct.quantityAvailable, prev + 1))}
                    className="p-3 bg-white hover:bg-gray-100 rounded-xl border border-gray-200 active:scale-95 transition-all text-emerald-950"
                  >
                    <Plus size={16} />
                  </button>
                </div>
                <p className="text-[9px] font-semibold text-gray-400 text-right">Max available: {selectedProduct.quantityAvailable} kg</p>
              </div>

              {/* Delivery Address */}
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-gray-400 tracking-wider">Delivery Address</label>
                <textarea
                  value={address}
                  onChange={e => setAddress(e.target.value)}
                  placeholder="Enter exact drop village, hub, or store address..."
                  className="w-full text-xs font-semibold p-4 border border-gray-200 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500/20 bg-gray-50 focus:bg-white transition-all text-slate-800"
                  rows={2}
                />
              </div>

              {/* Payment Method */}
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-gray-400 tracking-wider">Settlement Option</label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('UPI')}
                    className={`flex-1 py-3.5 rounded-2xl font-extrabold text-xs uppercase tracking-wider transition-all border ${paymentMethod === 'UPI' ? 'bg-emerald-950 text-white border-emerald-950' : 'bg-gray-50 border-gray-200 text-[#687970]'}`}
                  >
                    UPI Instant
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('CASH')}
                    className={`flex-1 py-3.5 rounded-2xl font-extrabold text-xs uppercase tracking-wider transition-all border ${paymentMethod === 'CASH' ? 'bg-emerald-950 text-white border-emerald-950' : 'bg-gray-50 border-gray-200 text-[#687970]'}`}
                  >
                    Cash On Delivery
                  </button>
                </div>
              </div>

              {/* Price Invoice Summary */}
              <div className="rounded-2xl border border-gray-100 bg-gray-50 p-4 space-y-2 text-xs font-extrabold">
                <div className="flex justify-between text-[#687970]">
                  <span>Produce Cost ({orderQty} kg x ₹{selectedProduct.pricePerKg})</span>
                  <span>₹{(selectedProduct.pricePerKg * orderQty).toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-[#687970]">
                  <span>F2C Logistics Handling</span>
                  <span>₹165</span>
                </div>
                <div className="flex justify-between text-[#687970]">
                  <span>Platform Secure Fee</span>
                  <span>₹2</span>
                </div>
                <div className="flex justify-between text-emerald-950 border-t border-gray-200 pt-2.5 text-sm font-black">
                  <span>Grand Total</span>
                  <span>₹{(selectedProduct.pricePerKg * orderQty + 165 + 2).toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="p-6 bg-gray-50 shrink-0 border-t border-gray-100 flex gap-2">
              <button 
                onClick={handleCheckoutSubmit}
                className="flex-1 rounded-2xl bg-emerald-600 hover:bg-emerald-500 font-extrabold text-white py-4 text-xs uppercase tracking-wider transition active:scale-95 shadow-sm animate-pulse-ring"
              >
                Place Secure Request
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ConsumerDashboard;
