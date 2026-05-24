import React, { useState } from 'react';
import { Search, MapPin, ShoppingCart, X, Package, Star, Phone, CheckCircle2, CreditCard, Wallet, Landmark, Banknote, ShieldCheck, Loader2, AlertCircle, User as UserIcon } from 'lucide-react';
import { Product, User, Order } from '../types';
import { TrackingMap } from './TrackingMap';

interface ConsumerDashboardProps {
  user: User;
  products: Product[];
  orders: Order[];
  onPlaceOrder: (items: { product: Product; quantity: number }[], totalProductCost: number, platformFee: number, paymentMethod: 'UPI' | 'CASH', specificAddress: string) => void;
  onRateOrder: (orderId: string, rating: number, feedback: string) => void;
  onPaymentUpdate?: (orderId: string, method: string, success: boolean) => void;
}

interface CartItem {
  product: Product;
  quantity: number;
}

export const ConsumerDashboard: React.FC<ConsumerDashboardProps> = ({ user, products, orders, onPlaceOrder, onRateOrder, onPaymentUpdate }) => {
  const [view, setView] = useState<'SHOP' | 'ORDERS'>('SHOP');
  const [searchTerm, setSearchTerm] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'CASH'>('CASH');
  const [currentLocation, setCurrentLocation] = useState(user.village || 'Tumkur Hub');
  
  const [isPaying, setIsPaying] = useState<string | null>(null);
  const [payStatus, setPayStatus] = useState<'IDLE' | 'PROCESSING' | 'SUCCESS' | 'FAILED'>('IDLE');

  const filteredProducts = products.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()));
  const myOrders = orders.filter(o => o.consumerId === user.id);

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) return prev.map(item => item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      return [...prev, { product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId: string) => setCart(prev => prev.filter(item => item.product.id !== productId));

  const handleProcessPayment = (orderId: string, method: string) => {
    setIsPaying(orderId);
    setPayStatus('PROCESSING');
    
    // Simulate payment gateway delay
    setTimeout(() => {
      const isSuccess = Math.random() > 0.1 || method === 'CASH'; // 90% success rate, 100% for COD
      if (isSuccess) {
        setPayStatus('SUCCESS');
        onPaymentUpdate?.(orderId, method, true);
        setTimeout(() => {
          setIsPaying(null);
          setPayStatus('IDLE');
        }, 2000);
      } else {
        setPayStatus('FAILED');
        onPaymentUpdate?.(orderId, method, false);
        setTimeout(() => setPayStatus('IDLE'), 3000);
      }
    }, 2000);
  };

  const getConsumerNotification = (order: Order) => {
    switch (order.status) {
      case 'PENDING':
        return `Your order has been placed successfully. Waiting for farmer confirmation`;
      case 'ACCEPTED':
        return `Good news! Farmer confirmed product availability. Your order is being prepared for delivery`;
      case 'DRIVER_ASSIGNED':
        return `Your order has been accepted by a delivery partner. Estimated delivery time: 45 minutes`;
      case 'PICKED_UP':
        return `Your order has been picked up and is on the way`;
      case 'DELIVERED':
        return `Order delivered successfully. Please rate your experience`;
      case 'REJECTED':
        return `Sorry! The product is currently unavailable. Please try another farmer or product`;
      default:
        return order.status;
    }
  };

  return (
    <div className="relative animate-in fade-in duration-500">
      
      {/* Top Navigation Mode Pills */}
      <div className="flex justify-center mb-8">
        <div className="bg-white/40 backdrop-blur-md p-1.5 rounded-2xl flex border border-white">
           <button 
             onClick={() => setView('SHOP')} 
             className={`px-8 py-3 rounded-xl font-extrabold text-xs uppercase tracking-wider transition-all duration-300 ${view === 'SHOP' ? 'bg-gradient-to-r from-emerald-600 to-emerald-700 text-white shadow-md' : 'text-emerald-950/60 hover:text-emerald-950'}`}
           >
             Market
           </button>
           <button 
             onClick={() => setView('ORDERS')} 
             className={`px-8 py-3 rounded-xl font-extrabold text-xs uppercase tracking-wider transition-all duration-300 ${view === 'ORDERS' ? 'bg-gradient-to-r from-emerald-600 to-emerald-700 text-white shadow-md' : 'text-emerald-950/60 hover:text-emerald-950'}`}
           >
             My Orders
           </button>
        </div>
      </div>

      {view === 'SHOP' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Products Column */}
          <div className="lg:col-span-2 space-y-6">
            <div className="glass-card p-4 rounded-2xl border border-white flex items-center gap-3.5 shadow-sm">
              <Search className="text-emerald-950/30 w-5 h-5 shrink-0" />
              <input 
                type="text" 
                placeholder="Search fresh produce from local farms..." 
                value={searchTerm} 
                onChange={e => setSearchTerm(e.target.value)}
                className="flex-1 bg-transparent border-none font-bold text-sm outline-none text-emerald-950 placeholder:text-emerald-950/30" 
              />
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {filteredProducts.map((p) => (
                <div key={p.id} className="glass-card rounded-[2.5rem] overflow-hidden hover:scale-[1.01] transition-all border border-white shadow-md flex flex-col justify-between">
                  <div>
                    <div className="h-52 relative overflow-hidden bg-gray-100">
                      <img src={p.image} className="h-full w-full object-cover transition-transform hover:scale-105 duration-700" alt={p.name} />
                      <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-md px-3.5 py-1 rounded-full shadow-sm border border-white/40">
                        <p className="text-[8px] font-black uppercase text-emerald-800 tracking-wider">Direct from Farm</p>
                      </div>
                    </div>
                    <div className="p-6 pb-2">
                      <h3 className="font-extrabold text-xl text-emerald-950 uppercase tracking-tight truncate">{p.name}</h3>
                      <p className="text-[9px] text-gray-400 font-extrabold uppercase mt-1 flex items-center gap-1"><MapPin size={11} className="text-emerald-500"/> {p.farmerVillage}</p>
                    </div>
                  </div>
                  
                  <div className="p-6 pt-0 mt-4 border-t border-gray-100/30 pt-4 flex justify-between items-center">
                    <div>
                      <p className="text-xl font-black text-emerald-600 tracking-tight">₹{p.pricePerKg}</p>
                      <p className="text-[8px] font-extrabold text-gray-400 uppercase tracking-wider leading-none">Per Kilogram</p>
                    </div>
                    <button 
                      onClick={() => addToCart(p)} 
                      className="bg-emerald-950 hover:bg-emerald-800 text-white p-3.5 rounded-2xl shadow-md hover:scale-105 active:scale-95 transition-all"
                      title="Add to basket"
                    >
                      <ShoppingCart size={18}/>
                    </button>
                  </div>
                </div>
              ))}
              
              {filteredProducts.length === 0 && (
                <div className="col-span-full py-24 text-center opacity-40 bg-white/40 border-2 border-dashed border-emerald-200/40 rounded-[2.5rem] p-8">
                   <Package size={48} className="mx-auto mb-4 text-emerald-300" />
                   <p className="font-black uppercase tracking-widest text-xs text-emerald-900">No fresh crops listed in this search</p>
                </div>
              )}
            </div>
          </div>

          {/* Cart Sidebar */}
          <div className="lg:col-span-1">
            <div className="glass-card p-6 md:p-8 rounded-[2.5rem] sticky top-28 border-t-[8px] border-emerald-500 shadow-2xl">
              <h2 className="text-xl font-black mb-6 uppercase tracking-tight text-emerald-950 flex items-center gap-2 border-b border-gray-100/50 pb-4 shrink-0">
                <ShoppingCart className="text-emerald-600" size={22}/> Shopping Basket
              </h2>
              
              <div className="space-y-3.5 max-h-[220px] overflow-y-auto pr-1 mb-6 scrollbar-thin">
                {cart.map(item => (
                  <div key={item.product.id} className="flex justify-between items-center p-3.5 bg-white/60 rounded-2xl border border-white shadow-sm animate-in slide-in-from-right-4">
                    <div>
                      <span className="font-extrabold text-xs uppercase text-emerald-950 block truncate max-w-[120px]">{item.product.name}</span>
                      <p className="text-[9px] font-bold text-gray-400 uppercase mt-0.5">{item.quantity}kg x ₹{item.product.pricePerKg}</p>
                    </div>
                    <button 
                      onClick={() => removeFromCart(item.product.id)} 
                      className="text-red-400 hover:text-red-600 p-2 transition-colors hover:scale-105"
                      title="Remove"
                    >
                      <X size={16}/>
                    </button>
                  </div>
                ))}
                
                {cart.length === 0 && (
                  <p className="text-center py-8 text-[10px] font-extrabold uppercase text-gray-400 tracking-wider">Your basket is empty</p>
                )}
              </div>

              <div className="mb-6 space-y-3.5 pt-4 border-t border-gray-100/50">
                <div className="p-3.5 bg-emerald-50/50 rounded-2xl border border-emerald-100">
                  <p className="text-[8px] font-black uppercase tracking-wider text-emerald-600 mb-0.5">Delivery Destination</p>
                  <p className="text-xs font-extrabold text-emerald-950">{currentLocation}</p>
                </div>
              </div>

              <button 
                onClick={() => onPlaceOrder(cart, 100, 2, paymentMethod, currentLocation)} 
                disabled={cart.length === 0} 
                className="w-full bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg shadow-emerald-900/10 active:scale-[0.98] transition-all disabled:opacity-50 disabled:shadow-none"
              >
                Checkout Now
              </button>
            </div>
          </div>
        </div>
      )}

      {view === 'ORDERS' && (
        <div className="max-w-3xl mx-auto space-y-8 animate-in slide-in-from-bottom-8">
           {myOrders.map(order => (
             <div key={order.id} className="glass-card p-8 md:p-10 rounded-[3rem] border border-white relative overflow-hidden shadow-md">
               <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8 border-b border-gray-100/50 pb-6">
                 <div>
                   <h3 className="font-black text-xl text-emerald-950 tracking-tight uppercase mb-1.5">Order #{order.id}</h3>
                   <div className="inline-block px-4 py-1.5 bg-emerald-50 rounded-2xl border border-emerald-100">
                     <p className="text-[10px] font-bold text-emerald-800 leading-normal uppercase tracking-wide">
                       {getConsumerNotification(order)}
                     </p>
                   </div>
                 </div>
                 
                 <div className="md:text-right shrink-0">
                    <p className="text-[8px] font-black text-gray-400 uppercase tracking-wider mb-0.5">Grand Total</p>
                    <p className="text-2xl font-black text-emerald-600 tracking-tight">₹{order.totalAmount + order.deliveryCost}</p>
                 </div>
               </div>

               {/* Secure Payment Gateway Feature */}
               {order.status === 'ACCEPTED' && order.paymentStatus === 'PENDING' && (
                 <div className="mb-8 p-6 md:p-8 bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 text-white rounded-[2.5rem] shadow-2xl border border-emerald-500/20 relative overflow-hidden animate-in zoom-in-95">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none"></div>
                    <div className="flex items-center gap-3 mb-5 relative z-10">
                       <div className="bg-emerald-500/10 border border-emerald-500/20 p-2.5 rounded-2xl text-emerald-400">
                         <CreditCard size={24} />
                       </div>
                       <div>
                          <h4 className="text-lg font-black uppercase tracking-tight">Payment Required</h4>
                          <p className="text-[8px] font-black text-emerald-400 uppercase tracking-widest leading-none mt-1">Secure BACK BONE Nexus Gateway</p>
                       </div>
                    </div>
                    
                    <p className="text-xs text-gray-400 mb-6 max-w-md relative z-10 leading-relaxed font-medium">Please complete your payment to confirm the order. Our farmer is waiting to release the harvest.</p>

                    {payStatus === 'IDLE' ? (
                       <div className="grid grid-cols-1 gap-2.5 relative z-10">
                          {[
                            { id: 'UPI', label: 'UPI (PhonePe/GPay)', icon: Smartphone },
                            { id: 'CARD', label: 'Debit / Credit Card', icon: CreditCard },
                            { id: 'NET', label: 'Net Banking', icon: Landmark },
                            { id: 'WALLET', label: 'Wallet', icon: Wallet },
                            { id: 'CASH', label: 'Cash on Delivery (COD)', icon: Banknote },
                          ].map((method) => (
                            <button 
                              key={method.id} 
                              onClick={() => handleProcessPayment(order.id, method.id)}
                              className="bg-white/5 border border-white/10 p-4.5 rounded-2xl flex items-center justify-between hover:bg-white/10 transition-all group active:scale-[0.99]"
                            >
                               <div className="flex items-center gap-3.5">
                                  <method.icon size={16} className="text-emerald-400" />
                                  <span className="text-[10px] font-black uppercase tracking-wider">{method.label}</span>
                               </div>
                               <ShieldCheck size={14} className="text-emerald-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                            </button>
                          ))}
                       </div>
                    ) : (
                       <div className="py-10 flex flex-col items-center text-center relative z-10">
                          {payStatus === 'PROCESSING' && (
                             <div className="space-y-4">
                               <Loader2 className="w-10 h-10 text-emerald-400 animate-spin mx-auto" />
                               <div>
                                 <p className="text-sm font-black uppercase tracking-wider animate-pulse">Encrypting Transaction...</p>
                                 <p className="text-[8px] text-gray-500 font-bold uppercase mt-1">Connecting to Banking Node</p>
                               </div>
                             </div>
                          )}
                          {payStatus === 'SUCCESS' && (
                             <div className="animate-in zoom-in space-y-4">
                               <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto animate-bounce" />
                               <div>
                                 <p className="text-base font-black uppercase tracking-wider text-emerald-400">Payment Successful</p>
                                 <p className="text-[9px] text-gray-400 font-bold uppercase mt-1.5 leading-normal max-w-sm">Your order is confirmed and will be assigned to a delivery partner</p>
                               </div>
                             </div>
                          )}
                          {payStatus === 'FAILED' && (
                             <div className="animate-in shake duration-500 space-y-4">
                               <AlertCircle className="w-12 h-12 text-red-500 mx-auto" />
                               <div>
                                 <p className="text-base font-black uppercase tracking-wider text-red-400">Payment Failed</p>
                                 <p className="text-[9px] text-gray-400 font-bold uppercase mt-1.5">Please try again with a different method</p>
                               </div>
                               <button 
                                 onClick={() => setPayStatus('IDLE')} 
                                 className="text-[9px] font-black text-emerald-400 uppercase tracking-widest hover:text-emerald-300 transition-colors pt-2 block mx-auto"
                               >
                                 Try Again
                               </button>
                             </div>
                          )}
                       </div>
                    )}
                 </div>
               )}

               {/* Feedback rating block */}
               {order.status === 'DELIVERED' && !order.rating && (
                 <div className="mb-8 p-6 md:p-8 bg-gradient-to-br from-emerald-600 to-emerald-700 text-white rounded-[2.5rem] shadow-xl text-center border border-emerald-500">
                    <h4 className="text-base font-black uppercase tracking-wide mb-4">Rate Your Experience</h4>
                    <div className="flex justify-center gap-3">
                       {[1, 2, 3, 4, 5].map((star) => (
                         <button 
                           key={star} 
                           onClick={() => onRateOrder(order.id, star, "Great service!")}
                           className="bg-white/10 hover:bg-white border border-white/10 text-white hover:text-emerald-950 p-4.5 rounded-2xl hover:scale-105 transition-all text-sm font-black shadow-sm"
                         >
                           {star} <Star size={12} className="inline fill-current ml-1" />
                         </button>
                       ))}
                    </div>
                 </div>
               )}

               <TrackingMap status={order.status} pickupLocation={order.farmerVillage} dropLocation={order.address} />
             </div>
           ))}
           
           {myOrders.length === 0 && (
              <div className="py-24 text-center opacity-40 bg-white/40 border-2 border-dashed border-emerald-200/40 rounded-[3rem] p-8">
                <Package size={48} className="mx-auto mb-4 text-emerald-300 animate-float" />
                <p className="font-black uppercase tracking-widest text-xs text-emerald-900">No active orders yet</p>
              </div>
           )}
        </div>
      )}
    </div>
  );
};
import { Smartphone } from 'lucide-react';
export default ConsumerDashboard;
