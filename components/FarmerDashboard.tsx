import React, { useState, useRef } from 'react';
import { Camera, Package, TrendingUp, Plus, Star, XCircle, Loader2, Phone, CheckCircle2, ShieldCheck, Wallet, User as UserIcon } from 'lucide-react';
import { Product, Order, User } from '../types';
import { identifyCropFromImage, predictCropPrice } from '../services/geminiService';
import { TrackingMap } from './TrackingMap';

interface FarmerDashboardProps {
  user: User;
  products: Product[];
  orders: Order[];
  onAddProduct: (product: Product) => void;
  onUpdateOrder: (orderId: string, status: any) => void;
  onInedibleDetected?: () => void;
}

export const FarmerDashboard: React.FC<FarmerDashboardProps> = ({ user, products, orders, onAddProduct, onUpdateOrder, onInedibleDetected }) => {
  const [view, setView] = useState<'HOME' | 'ADD_CROP' | 'ORDERS'>('HOME');
  const [loading, setLoading] = useState(false);
  const [searchStep, setSearchStep] = useState('');
  
  const [newCropName, setNewCropName] = useState('');
  const [newCropPrice, setNewCropPrice] = useState(''); // Will be set by AI
  const [newCropQty, setNewCropQty] = useState('');
  const [newCropImage, setNewCropImage] = useState<string | null>(null);
  
  const [detectedGrade, setDetectedGrade] = useState('');
  const [conclusivePrice, setConclusivePrice] = useState('');
  const [priceAdvice, setPriceAdvice] = useState('');
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const myProducts = products.filter(p => p.farmerId === user.id);
  const myOrders = orders.filter(o => o.farmerId === user.id);

  const completedOrders = myOrders.filter(o => o.status === 'DELIVERED');
  const totalEarnings = completedOrders.reduce((sum, order) => sum + (order.totalAmount - 2), 0);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setLoading(true);
      setSearchStep('AI Quality Scan...');
      setDetectedGrade('');
      setConclusivePrice('');
      setNewCropPrice('');
      
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        setNewCropImage(base64);
        
        const result = await identifyCropFromImage(base64);
        
        if (result && result.name !== 'Unknown') {
          setNewCropName(result.name);
          setDetectedGrade(result.grade);

          if (result.grade.includes('INEDIBLE') || result.grade.includes('REJECT')) {
             setLoading(false);
             onInedibleDetected?.();
             return;
          }

          setSearchStep(`Searching APMC Rates for ${result.name}...`);
          const priceResult = await predictCropPrice(
            result.name, 
            user.village || 'Sira', 
            result.grade, 
            'current', 
            'day'
          );
          
          setConclusivePrice(priceResult.conclusivePrice);
          setPriceAdvice(priceResult.advice);
          
          const numericPrice = priceResult.conclusivePrice.replace(/[^\d.]/g, '');
          if (numericPrice) setNewCropPrice(numericPrice);
        }
        setLoading(false);
        setSearchStep('');
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePublish = () => {
    if (!newCropName || !newCropPrice || !newCropQty || !newCropImage || detectedGrade.includes('INEDIBLE')) return;
    
    onAddProduct({
      id: Date.now().toString(),
      farmerId: user.id,
      farmerName: user.name,
      farmerVillage: user.village || 'Sira Junction',
      name: newCropName,
      image: newCropImage,
      pricePerKg: parseFloat(newCropPrice),
      quantityAvailable: parseFloat(newCropQty),
      category: 'Produce',
      description: `${detectedGrade || 'Standard'} grade. AI-Verified Price.`,
      dateListed: new Date().toISOString()
    });
    
    setView('HOME');
    setNewCropName(''); setNewCropPrice(''); setNewCropQty(''); setNewCropImage(null);
  };

  const getFarmerNotification = (order: Order) => {
    const items = order.items.map(i => `${i.name} ${i.quantity} kg`).join(", ");
    switch (order.status) {
      case 'PENDING':
        return `New Order Received – Order ID #${order.id}, Product: ${items}, Consumer: ${order.consumerName}. Please verify availability and confirm within 30 minutes`;
      case 'ACCEPTED':
        return `Harvest confirmed. Awaiting delivery partner acceptance.`;
      case 'DRIVER_ASSIGNED':
        return `Delivery partner assigned for your order. Please keep the product ready`;
      case 'PICKED_UP':
        return `Delivery partner collected the product`;
      case 'DELIVERED':
        return `Order delivered to customer`;
      case 'REJECTED':
        return `Order cancelled due to unavailability.`;
      default:
        return order.status;
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      
      {/* Top Glass Navigation Bar */}
      <div className="flex bg-white/40 backdrop-blur-md p-2 rounded-2xl shadow-md border border-white">
        {[
          { id: 'HOME', icon: Package, label: 'Inventory' },
          { id: 'ADD_CROP', icon: Plus, label: 'Sell Produce' },
          { id: 'ORDERS', icon: TrendingUp, label: 'Active Orders' },
        ].map((tab) => (
          <button 
            key={tab.id} 
            onClick={() => setView(tab.id as any)}
            className={`flex-1 flex flex-col items-center justify-center p-3.5 rounded-xl transition-all duration-300 ${view === tab.id ? 'bg-gradient-to-r from-emerald-600 to-emerald-700 text-white shadow-md' : 'text-emerald-950/60 hover:text-emerald-950 hover:bg-white/30'}`}
          >
            <tab.icon className="w-5 h-5 mb-1" />
            <span className="text-[9px] font-extrabold uppercase tracking-widest leading-none">{tab.label}</span>
          </button>
        ))}
      </div>

      {view === 'HOME' && (
        <div className="space-y-6">
           {/* Summary Cards */}
           <div className="grid grid-cols-2 gap-4">
             <div className="glass-card p-6 rounded-[2rem] border-l-4 border-emerald-500 shadow-md">
               <div className="flex items-center gap-1.5 mb-1.5">
                 <Wallet size={14} className="text-emerald-600" />
                 <p className="text-[9px] font-black text-emerald-900/40 uppercase tracking-wider">Total Earnings</p>
               </div>
               <h2 className="text-2xl font-black text-emerald-950">₹{totalEarnings}</h2>
             </div>
             
             <div className="glass-card p-6 rounded-[2rem] border-l-4 border-yellow-400 shadow-md">
               <div className="flex items-center gap-1.5 mb-1.5">
                 <Star size={14} className="text-yellow-500 fill-current" />
                 <p className="text-[9px] font-black text-yellow-900/40 uppercase tracking-wider">Reputation</p>
               </div>
               <h2 className="text-2xl font-black text-emerald-950 flex items-center gap-1">4.8 <span className="text-xs font-bold text-gray-400">/ 5</span></h2>
             </div>
           </div>

           {/* Crop Listings */}
           <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {myProducts.map((p) => (
                <div key={p.id} className="glass-card p-4 rounded-3xl flex gap-4 hover:scale-[1.01] transition-all border border-white">
                  <img src={p.image} className="w-24 h-24 object-cover rounded-2xl bg-gray-100/50 border border-white shadow-sm shrink-0" alt={p.name} />
                  <div className="flex flex-col justify-center min-w-0">
                    <h4 className="font-extrabold text-lg text-emerald-950 uppercase tracking-tight truncate">{p.name}</h4>
                    <p className="text-emerald-600 font-extrabold text-sm mt-0.5">₹{p.pricePerKg} <span className="text-[10px] text-gray-400 font-normal">/ kg</span></p>
                    <div className="mt-2.5 flex items-center gap-2">
                       <span className="bg-emerald-50 text-emerald-700 text-[8px] font-black px-2.5 py-1 rounded-md uppercase tracking-wider border border-emerald-100">Stock: {p.quantityAvailable}kg</span>
                    </div>
                  </div>
                </div>
              ))}
              
              {myProducts.length === 0 && (
                <div className="col-span-full py-24 text-center opacity-40 bg-white/40 rounded-[2.5rem] border-2 border-dashed border-emerald-200/40 p-8">
                   <Package size={48} className="mx-auto mb-4 text-emerald-300 animate-float" />
                   <p className="font-black uppercase tracking-widest text-xs text-emerald-900">No products published yet</p>
                   <button onClick={() => setView('ADD_CROP')} className="mt-3.5 text-emerald-600 font-black text-[10px] uppercase underline tracking-wider hover:text-emerald-700">Start Selling Now</button>
                </div>
              )}
           </div>
        </div>
      )}

      {view === 'ADD_CROP' && (
        <div className="glass-card p-8 md:p-10 rounded-[2.5rem] max-w-lg mx-auto border border-white shadow-2xl">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-black text-emerald-950 tracking-tight uppercase">List Your Harvest</h2>
            <p className="text-[10px] font-extrabold text-emerald-900/40 uppercase tracking-wider mt-1">AI-Powered Quality & Price Engine</p>
          </div>

          <div 
            onClick={() => fileInputRef.current?.click()}
            className={`w-full h-56 border-4 border-dashed rounded-[2rem] flex flex-col items-center justify-center cursor-pointer transition relative overflow-hidden ${detectedGrade.includes('INEDIBLE') ? 'border-red-300 bg-red-50/50' : 'border-emerald-200 bg-white/40 hover:bg-emerald-50/40'}`}
          >
            {newCropImage ? (
              <>
                <img src={newCropImage} className="w-full h-full object-cover" alt="Scanned harvest" />
                {loading && <div className="scan-line"></div>}
              </>
            ) : (
              <div className="flex flex-col items-center">
                <div className="bg-emerald-100/50 p-4 rounded-2xl border border-emerald-200/20 mb-3"><Camera className="w-8 h-8 text-emerald-600" /></div>
                <p className="text-[10px] text-emerald-600 font-black uppercase tracking-wider">Tap to Scan Produce</p>
              </div>
            )}
            
            {loading && (
              <div className="absolute inset-0 bg-white/90 backdrop-blur-sm flex flex-col items-center justify-center z-10 animate-in fade-in duration-300">
                <Loader2 className="w-8 h-8 text-emerald-600 animate-spin mb-3" />
                <p className="text-[10px] font-black uppercase text-emerald-950 tracking-wider animate-pulse">{searchStep}</p>
              </div>
            )}
          </div>
          <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageUpload} />

          {newCropName && (
             <div className="mt-6 p-4.5 bg-emerald-50/50 border border-emerald-100 rounded-2xl animate-in zoom-in-95">
                <div className="flex justify-between items-center">
                   <div>
                      <span className="text-[8px] font-black text-emerald-500 uppercase tracking-wider block">AI Scan Result</span>
                      <h4 className="font-extrabold text-xl text-emerald-950 uppercase tracking-tight mt-0.5">{newCropName}</h4>
                   </div>
                   <div className={`px-4 py-1.5 rounded-full font-black text-[9px] uppercase tracking-wider ${detectedGrade.includes('INEDIBLE') || detectedGrade.includes('REJECT') ? 'bg-red-500 text-white shadow-sm' : 'bg-emerald-600 text-white shadow-sm'}`}>
                      {detectedGrade}
                   </div>
                </div>
             </div>
          )}

          {detectedGrade.includes('INEDIBLE') || detectedGrade.includes('REJECT') ? (
            <div className="mt-6 p-6 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-700 text-center animate-in shake duration-500">
               <XCircle className="mx-auto mb-3 w-12 h-12 text-red-600" /> 
               <p className="text-sm font-extrabold uppercase tracking-tight">Listing Blocked</p>
               <p className="mt-1 text-[9px] font-black uppercase tracking-widest opacity-80 leading-normal">AI scan detected unacceptable crop safety limits.</p>
            </div>
          ) : (
            newCropName && (
              <div className="mt-6 space-y-6">
                {conclusivePrice ? (
                  <div className="bg-gradient-to-br from-emerald-900 via-emerald-950 to-emerald-900 text-white p-6 rounded-[2rem] shadow-xl border border-emerald-800 animate-in fade-in">
                    <div className="flex justify-between items-start mb-2.5">
                       <span className="text-[8px] font-black uppercase tracking-wider text-emerald-400/80">AI Verified APMC suggested Mandi Rate</span>
                       <ShieldCheck size={16} className="text-emerald-400" />
                    </div>
                    <div className="text-3xl font-extrabold tracking-tight mb-2">{conclusivePrice} <span className="text-xs opacity-60 font-normal">/ kg</span></div>
                    <p className="text-[10px] leading-relaxed font-bold opacity-80 border-t border-white/5 pt-2.5 mt-2.5">{priceAdvice}</p>
                    <div className="mt-4 pt-3 border-t border-white/5 flex items-center gap-1.5">
                      <CheckCircle2 size={12} className="text-emerald-400" />
                      <span className="text-[8px] font-black uppercase tracking-widest text-emerald-400/80">Price Locked by AI Protocol</span>
                    </div>
                  </div>
                ) : (
                   <div className="p-6 bg-emerald-50/20 border border-emerald-100 rounded-2xl text-center">
                      <Loader2 className="animate-spin mx-auto mb-2 text-emerald-600 w-5 h-5" />
                      <p className="text-[9px] font-black uppercase text-emerald-900/40 tracking-wider">Calculating Market Value...</p>
                   </div>
                )}
                
                <div className="flex flex-col">
                  <label className="text-[9px] font-black text-gray-400 uppercase ml-2 mb-1.5">Total Weight to Sell (kg)</label>
                  <input 
                    type="number" 
                    value={newCropQty} 
                    onChange={e => setNewCropQty(e.target.value)} 
                    placeholder="Enter harvest weight" 
                    className="p-4.5 bg-white/60 border border-white/60 rounded-2xl font-bold text-base focus:ring-2 focus:ring-emerald-500 focus:bg-white outline-none transition-all placeholder:text-gray-300" 
                  />
                </div>

                <button 
                  onClick={handlePublish} 
                  disabled={!conclusivePrice || !newCropQty}
                  className="w-full bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg active:scale-[0.98] transition-all disabled:opacity-50"
                >
                  Publish with Verified Price
                </button>
              </div>
            )
          )}
        </div>
      )}

      {view === 'ORDERS' && (
        <div className="space-y-6">
           {myOrders.map(order => (
             <div key={order.id} className="glass-card p-8 md:p-10 rounded-[2.5rem] border border-white relative overflow-hidden shadow-sm">
               { (order.status === 'PICKED_UP' || order.status === 'DELIVERED') && (
                 <div className="absolute top-0 right-0 bg-red-600 text-white px-8 py-2 rounded-bl-2xl text-[10px] font-black uppercase tracking-widest shadow-md">SOLD</div>
               )}
               
               <div className="mb-6 space-y-4">
                  <div>
                    <h3 className="font-extrabold text-xl text-emerald-950 uppercase tracking-tight">Order #{order.id}</h3>
                    <div className="mt-3 p-4 bg-emerald-50 rounded-2xl border border-emerald-100/50 shadow-inner">
                      <p className="text-[11px] font-bold text-emerald-800 leading-normal uppercase tracking-wide">
                        {getFarmerNotification(order)}
                      </p>
                    </div>
                    
                    {order.status === 'DELIVERED' && (
                      <div className="mt-4.5 p-4 bg-emerald-600 text-white rounded-2xl shadow-md border border-emerald-500/20">
                        <p className="text-xs font-black uppercase tracking-tight leading-normal">
                          💰 Earnings Update: You earned ₹{order.totalAmount - 2} from this order. Total earnings so far: ₹{totalEarnings}
                        </p>
                      </div>
                    )}
                  </div>
               </div>
               
               {order.deliveryBoyId && (
                 <div className="mb-6 p-4 md:p-5 bg-slate-900 text-white rounded-[2rem] flex items-center justify-between gap-4 animate-in slide-in-from-right-4">
                   <div className="flex items-center gap-3.5">
                     <div className="bg-emerald-500/10 border border-emerald-500/20 p-3 rounded-2xl">
                       <UserIcon size={20} className="text-emerald-400" />
                     </div>
                     <div>
                       <p className="text-[8px] font-black text-emerald-400 uppercase tracking-widest leading-none mb-1.5">Delivery Partner Assigned</p>
                       <p className="text-base font-extrabold uppercase tracking-tight">{order.deliveryBoyName}</p>
                       <p className="text-[10px] text-gray-400 font-bold tracking-wider">{order.deliveryBoyPhone}</p>
                     </div>
                   </div>
                   <button 
                     onClick={() => window.location.href=`tel:${order.deliveryBoyPhone}`} 
                     className="bg-emerald-500 text-slate-950 p-3.5 rounded-2xl hover:scale-105 transition-all shadow-md"
                     title="Call Driver"
                   >
                     <Phone size={16} className="fill-current" />
                   </button>
                 </div>
               )}

               <div className="bg-white/40 p-4 rounded-2xl mb-6 space-y-2.5 border border-white">
                  <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1 border-b border-gray-100 pb-2">Order Items</p>
                  {order.items.map((item, i) => (
                    <div key={i} className="flex justify-between text-xs font-bold uppercase text-emerald-950">
                      <span>{item.name}</span>
                      <span>{item.quantity} kg</span>
                    </div>
                  ))}
               </div>

               {order.status === 'PENDING' && (
                 <div className="flex gap-4">
                   <button 
                     onClick={() => onUpdateOrder(order.id, 'ACCEPTED')} 
                     className="flex-1 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600 text-white py-3.5 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-md hover:scale-[1.01] active:scale-95 transition-all"
                   >
                     Confirm Availability
                   </button>
                   <button 
                     onClick={() => onUpdateOrder(order.id, 'REJECTED')} 
                     className="flex-1 bg-red-50 hover:bg-red-100 text-red-600 border border-red-100 py-3.5 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all"
                   >
                     Unavailable
                   </button>
                 </div>
               )}

               {(order.status === 'DRIVER_ASSIGNED' || order.status === 'PICKED_UP') && (
                  <TrackingMap status={order.status} pickupLocation={order.farmerVillage} dropLocation={order.address} userRole="FARMER" />
               )}
             </div>
           ))}
           
           {myOrders.length === 0 && (
             <div className="py-24 text-center opacity-40 bg-white/40 rounded-[3rem] border-2 border-dashed border-emerald-200/40 p-8">
               <TrendingUp size={48} className="mx-auto mb-4 text-emerald-300 animate-float" />
               <p className="font-black uppercase tracking-widest text-xs text-emerald-900">No active orders yet</p>
             </div>
           )}
        </div>
      )}
    </div>
  );
};
