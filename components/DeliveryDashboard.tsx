import React from 'react';
import { Truck, Phone, UserCheck, ArrowRight, Wallet, Star, CheckCircle2, User as UserIcon } from 'lucide-react';
import { Order, User } from '../types';
import { TrackingMap } from './TrackingMap';

interface DeliveryDashboardProps {
  user: User;
  orders: Order[];
  onUpdateStatus: (orderId: string, status: any) => void;
}

export const DeliveryDashboard: React.FC<DeliveryDashboardProps> = ({ user, orders, onUpdateStatus }) => {
  // Only show ACCEPTED orders if they are PAID or CASH (COD)
  const activeOrders = orders.filter(o => {
    const isAvailable = (o.status === 'ACCEPTED') && (o.paymentStatus === 'PAID' || o.paymentMethod === 'CASH');
    const isMine = (o.deliveryBoyId === user.id && o.status !== 'DELIVERED');
    return isAvailable || isMine;
  });

  const completedOrders = orders.filter(o => o.deliveryBoyId === user.id && o.status === 'DELIVERED');
  const totalEarnings = completedOrders.reduce((sum, order) => sum + order.deliveryCost, 0);
  const currentRating = user.rating || 5;

  const getDeliveryNotification = (order: Order) => {
    switch (order.status) {
      case 'ACCEPTED':
        return `📦 New delivery request available – Order ID #${order.id}, Pickup from farmer location and deliver to consumer location. Please accept the order`;
      case 'DRIVER_ASSIGNED':
        return `✅ Order accepted successfully. Proceed to pickup location`;
      case 'PICKED_UP':
        return `🚚 Proceeding to delivery destination.`;
      case 'DELIVERED':
        return `✅ Delivery complete.`;
      default:
        return order.status;
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
      {/* Premium Delivery Partner Identity Card */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 text-white p-8 rounded-[2.5rem] shadow-2xl relative overflow-hidden border border-white/5 glow-emerald">
         <div className="absolute -top-12 -right-12 p-10 opacity-5 rotate-12 pointer-events-none"><Truck size={220} /></div>
         <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
           <div className="flex items-center gap-4.5">
             <div className="bg-gradient-to-tr from-emerald-500 to-teal-400 p-4.5 rounded-2xl shadow-[0_0_30px_rgba(16,185,129,0.3)]">
               <Truck className="text-slate-950 fill-current" size={26} />
             </div>
             <div>
               <h2 className="font-extrabold text-2xl tracking-tight bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent uppercase">BACK BONE Logistics</h2>
               <p className="text-[10px] font-black text-emerald-400/80 uppercase tracking-widest mt-1">Real-Time Transit Terminal</p>
             </div>
           </div>
           
           <div className="flex gap-3 shrink-0">
              <div className="bg-white/5 border border-white/10 px-5 py-2.5 rounded-2xl flex items-center gap-2">
                 <Star size={14} className="text-yellow-400 fill-current animate-pulse" />
                 <span className="text-emerald-400 text-xs font-extrabold tracking-wider">{currentRating} / 5</span>
              </div>
              <div className="bg-white/5 border border-white/10 px-5 py-2.5 rounded-2xl flex items-center gap-2">
                 <Wallet size={14} className="text-emerald-400" />
                 <span className="text-emerald-400 text-xs font-extrabold tracking-wider">₹{totalEarnings}</span>
              </div>
           </div>
         </div>
      </div>

      {/* Active Jobs Board */}
      <div className="space-y-6">
        {activeOrders.map(order => {
          const isMine = order.deliveryBoyId === user.id;
          return (
            <div key={order.id} className="glass-card p-8 md:p-10 rounded-[3rem] border border-white relative overflow-hidden shadow-md animate-in slide-in-from-bottom-6 duration-300">
               <div className="flex justify-between items-start mb-6">
                 <div className="flex-1 space-y-4">
                   <div className="flex flex-wrap items-center gap-3">
                     <h3 className="font-extrabold text-xl tracking-tight text-emerald-950">Delivery Job #{order.id}</h3>
                     {!isMine && (
                        <div className="flex items-center gap-2">
                           <span className="bg-emerald-600/10 border border-emerald-600/30 text-emerald-700 text-[9px] font-black px-3 py-1 rounded-full uppercase animate-pulse">Available</span>
                           {order.paymentMethod !== 'CASH' && <span className="bg-blue-600/10 border border-blue-600/30 text-blue-700 text-[9px] font-black px-3 py-1 rounded-full uppercase">Prepaid</span>}
                        </div>
                     )}
                   </div>
                   
                   <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100/50 inline-block max-w-2xl shadow-inner">
                      <p className="text-[11px] font-bold text-emerald-800 leading-normal uppercase tracking-wide">
                        {getDeliveryNotification(order)}
                      </p>
                   </div>
                   
                   {isMine && (
                     <div className="mt-8 p-6 md:p-8 bg-slate-950 text-white rounded-[2.5rem] border border-white/5 shadow-2xl relative overflow-hidden">
                       <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none"></div>
                       <h4 className="text-[10px] font-black uppercase text-emerald-400 tracking-widest mb-6 text-center underline decoration-emerald-500/20 underline-offset-8">Coordination Control Center</h4>
                       
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10">
                         {/* Origin (Farmer) */}
                         <div className="p-5 bg-white/5 rounded-3xl border border-white/10 hover:bg-white/10 transition-all flex flex-col justify-between">
                           <div>
                             <div className="flex justify-between items-center mb-3">
                               <p className="text-[9px] font-black text-gray-500 uppercase tracking-widest">Origin Point (Farmer)</p>
                               <UserCheck size={16} className="text-emerald-400" />
                             </div>
                             <p className="text-base font-extrabold uppercase tracking-tight text-white mb-0.5">{order.farmerName}</p>
                             <p className="text-xs text-emerald-400/80 font-bold tracking-widest">{order.farmerPhone}</p>
                             <p className="text-[10px] text-gray-400 font-semibold mt-2">Village: {order.farmerVillage}</p>
                           </div>
                           <button 
                             onClick={() => window.location.href=`tel:${order.farmerPhone}`} 
                             className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 py-3.5 rounded-2xl text-[10px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 hover:scale-[1.02] transition-all mt-5 shadow-lg shadow-emerald-500/10"
                           >
                             <Phone size={12} className="fill-current" /> Call Farmer
                           </button>
                         </div>
                         
                         {/* Destination (Consumer) */}
                         <div className="p-5 bg-white/5 rounded-3xl border border-white/10 hover:bg-white/10 transition-all flex flex-col justify-between">
                           <div>
                             <div className="flex justify-between items-center mb-3">
                               <p className="text-[9px] font-black text-gray-500 uppercase tracking-widest">Destination Target (Buyer)</p>
                               <UserIcon size={16} className="text-blue-400" />
                             </div>
                             <p className="text-base font-extrabold uppercase tracking-tight text-white mb-0.5">{order.consumerName}</p>
                             <p className="text-xs text-blue-400/80 font-bold tracking-widest">{order.consumerPhone}</p>
                             <p className="text-[10px] text-gray-400 font-semibold mt-2">Delivery: {order.address}</p>
                           </div>
                           <button 
                             onClick={() => window.location.href=`tel:${order.consumerPhone}`} 
                             className="w-full bg-blue-500 hover:bg-blue-400 text-white py-3.5 rounded-2xl text-[10px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 hover:scale-[1.02] transition-all mt-5 shadow-lg shadow-blue-500/10"
                           >
                             <Phone size={12} className="fill-current" /> Call Buyer
                           </button>
                         </div>
                       </div>
                       <p className="text-[8px] text-gray-600 uppercase font-black text-center mt-5 tracking-[0.3em] pointer-events-none">Encrypted logistics link fully established.</p>
                     </div>
                   )}
                 </div>
               </div>

               {/* Claim / Active controls */}
               {order.status === 'ACCEPTED' && !order.deliveryBoyId && (
                 <button 
                   onClick={() => onUpdateStatus(order.id, 'DRIVER_ASSIGNED')} 
                   className="w-full bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600 text-white py-5 rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg shadow-emerald-900/15 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                 >
                   Claim Delivery Job <ArrowRight size={16}/>
                 </button>
               )}
               
               {isMine && (
                 <div className="mt-8 space-y-6">
                     <TrackingMap status={order.status} pickupLocation={order.farmerVillage} dropLocation={order.address} userRole="DELIVERY" />
                     
                     <div className="flex gap-4">
                       {order.status === 'DRIVER_ASSIGNED' && (
                         <button 
                           onClick={() => onUpdateStatus(order.id, 'PICKED_UP')} 
                           className="flex-1 bg-slate-900 hover:bg-slate-950 text-white py-4 rounded-2xl font-black text-[11px] uppercase tracking-wider shadow-lg active:scale-95 transition-all"
                         >
                           Verify Pickup Successful
                         </button>
                       )}
                       {order.status === 'PICKED_UP' && (
                         <button 
                           onClick={() => onUpdateStatus(order.id, 'DELIVERED')} 
                           className="flex-1 bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white py-4 rounded-2xl font-black text-[11px] uppercase tracking-wider shadow-lg active:scale-95 transition-all"
                         >
                           Verify Successful Handover
                         </button>
                       )}
                     </div>
                 </div>
               )}
            </div>
          );
        })}
      </div>

      {/* Completed Jobs History */}
      <div className="space-y-6">
         <h4 className="text-lg font-black uppercase tracking-wider text-emerald-950 ml-2">Completed Deliveries</h4>
         {completedOrders.map(order => (
            <div key={order.id} className="glass-card p-6 md:p-8 rounded-[2.5rem] border border-white/60 animate-in fade-in">
               <div className="flex items-center gap-4.5 mb-5">
                  <div className="bg-emerald-600 text-white p-3 rounded-2xl shadow-md shadow-emerald-900/10">
                     <CheckCircle2 size={22} />
                  </div>
                  <div>
                     <h5 className="font-extrabold text-base text-emerald-950 uppercase tracking-tight">Completed Delivery #{order.id}</h5>
                     <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none mt-1">{new Date(order.date).toLocaleDateString()}</p>
                  </div>
               </div>
               <div className="bg-emerald-900 text-white p-5 rounded-2xl shadow-inner border border-emerald-800">
                  <p className="text-xs font-bold leading-relaxed">
                     🚚 Delivery Summary: You earned ₹{order.deliveryCost} for this delivery. Your current rating: ⭐ {currentRating}/5 based on customer feedback. Total logistics payout has been logged.
                  </p>
               </div>
            </div>
         ))}
      </div>

      {/* Empty States */}
      {activeOrders.length === 0 && completedOrders.length === 0 && (
         <div className="py-24 text-center opacity-40 bg-white/40 border-2 border-dashed border-emerald-200/40 rounded-[3rem] p-8">
           <Truck size={48} className="mx-auto mb-5 text-emerald-300 animate-float" />
           <p className="text-sm font-black uppercase tracking-widest text-emerald-800">No Jobs Available In Your Perimeter</p>
         </div>
      )}
    </div>
  );
};
