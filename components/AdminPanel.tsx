import React, { useState } from 'react';
import { Database, TrendingUp, ShoppingBag, Truck, IndianRupee, MapPin, Navigation, Compass, ShieldCheck, Activity, Globe, Monitor, Zap, Mail, User as UserIcon, ClipboardList } from 'lucide-react';
import { Order, Product, User } from '../types';

interface AdminPanelProps {
  orders: Order[];
  users: User[];
  products: Product[];
  onLogout: () => void;
  logs?: string[];
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ orders, users, products, onLogout, logs = [] }) => {
  const [activeTab, setActiveTab] = useState<'FINANCE' | 'SYSTEM' | 'MAP' | 'USERS'>('FINANCE');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(orders[0]?.id || null);

  const selectedOrder = orders.find(o => o.id === selectedOrderId);
  const completedOrders = orders.filter(o => o.status === 'DELIVERED');
  const totalRevenue = completedOrders.length * 2; 
  const totalPayout = completedOrders.reduce((s, o) => s + o.deliveryCost, 0);

  const getAdminNotification = (order: Order) => {
    switch (order.status) {
      case 'PENDING':
        return `🔔 New order placed by consumer. Waiting for farmer verification.`;
      case 'ACCEPTED':
        return `✅ Farmer verified availability for the order and awaiting delivery acceptance.`;
      case 'DRIVER_ASSIGNED':
        return `🚚 Delivery partner assigned successfully.`;
      case 'PICKED_UP':
        return `📊 In Transit`;
      case 'DELIVERED':
        return `✔ Order completed successfully`;
      case 'REJECTED':
        return `❌ Order cancelled due to product unavailability.`;
      default:
        return order.status;
    }
  };

  return (
    <div className="bg-[#020617] text-slate-100 min-h-screen font-mono selection:bg-emerald-500/30 pb-16">
      
      {/* Top Admin Telemetry Header */}
      <header className="p-6 flex flex-col md:flex-row justify-between items-center border-b border-white/5 backdrop-blur-xl sticky top-0 z-50 bg-[#020617]/80">
        <div className="flex items-center gap-3.5 mb-4 md:mb-0">
          <div className="bg-emerald-500 p-2.5 rounded-2xl shadow-[0_0_30px_rgba(16,185,129,0.4)] animate-pulse-ring">
            <Zap className="w-5 h-5 text-[#020617] fill-current" />
          </div>
          <div>
            <h1 className="text-lg font-black tracking-tight text-white uppercase">BACK BONE <span className="text-emerald-400">CORE AI</span></h1>
            <p className="text-[8px] font-black uppercase text-emerald-500/60 tracking-[0.4em] leading-none mt-1">Real-Time Nexus Protocol</p>
          </div>
        </div>
        
        <nav className="flex gap-1.5 bg-white/5 p-1.5 rounded-2xl border border-white/5 mb-4 md:mb-0">
          {['FINANCE', 'SYSTEM', 'MAP', 'USERS'].map(t => (
            <button 
              key={t} 
              onClick={() => setActiveTab(t as any)}
              className={`px-5 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-wider transition-all duration-300 ${activeTab === t ? 'bg-emerald-600 text-white shadow-[0_0_20px_rgba(16,185,129,0.25)]' : 'text-slate-500 hover:text-white'}`}
            >
              {t}
            </button>
          ))}
        </nav>
        
        <button 
          onClick={onLogout} 
          className="text-[9px] font-black uppercase text-red-400 hover:text-white px-5 border border-red-950 hover:border-red-500/50 hover:bg-red-500/10 rounded-full py-2.5 transition-all shrink-0"
        >
          TERMINATE SESSION
        </button>
      </header>

      <div className="p-8 max-w-7xl mx-auto space-y-8">
        
        {activeTab === 'FINANCE' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in slide-in-from-bottom-10 duration-500">
             <div className="bg-white/5 border border-white/5 p-8 rounded-[2.5rem] relative overflow-hidden group hover:border-emerald-500/20 transition-all">
               <div className="absolute -right-6 -top-6 opacity-[0.02] group-hover:opacity-[0.04] transition-opacity rotate-12 pointer-events-none"><TrendingUp size={160} /></div>
               <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-4">Platform Gross Profit (₹2/order)</p>
               <h3 className="text-5xl font-black text-emerald-400 tracking-tight">₹{totalRevenue}</h3>
             </div>
             
             <div className="bg-white/5 border border-white/5 p-8 rounded-[2.5rem] relative overflow-hidden group hover:border-blue-500/20 transition-all">
               <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-4">Logistics Circulation</p>
               <h3 className="text-5xl font-black text-white tracking-tight">₹{totalPayout}</h3>
             </div>
             
             <div className="bg-gradient-to-br from-emerald-600 to-emerald-800 p-8 rounded-[2.5rem] shadow-xl border border-emerald-500/20 relative overflow-hidden">
               <p className="text-[9px] font-black text-white/60 uppercase tracking-widest mb-4">Total Ecosystem GMV</p>
               <h3 className="text-5xl font-black text-white tracking-tight">₹{totalRevenue + totalPayout}</h3>
             </div>
          </div>
        )}

        {activeTab === 'USERS' && (
          <div className="bg-white/5 border border-white/5 rounded-[2.5rem] p-8 animate-in fade-in duration-500">
            <h3 className="text-base font-black uppercase tracking-wider mb-6 text-emerald-400">Node Directory</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {users.map((u, i) => (
                <div key={i} className="bg-white/5 border border-white/5 rounded-3xl p-6 flex flex-col gap-4 group hover:bg-white/10 hover:border-emerald-500/20 transition-all">
                   <div className="flex items-center gap-3.5">
                     <div className="bg-emerald-500/10 border border-emerald-500/20 p-3 rounded-2xl text-emerald-400 group-hover:bg-emerald-500 group-hover:text-slate-950 transition-all">
                        <UserIcon size={18} />
                     </div>
                     <div>
                        <h4 className="font-extrabold text-sm uppercase tracking-tight text-white truncate max-w-[140px]">{u.name}</h4>
                        <span className="text-[8px] font-black uppercase text-emerald-400/60 tracking-widest mt-0.5 block">{u.role}</span>
                     </div>
                   </div>
                   
                   <div className="space-y-2 border-t border-white/5 pt-4">
                     <div className="flex items-center gap-2 text-[10px] text-slate-400">
                       <Mail size={12} className="text-emerald-500" /> <span className="truncate">{u.email}</span>
                     </div>
                     <div className="flex items-center gap-2 text-[10px] text-slate-400">
                       <MapPin size={12} className="text-emerald-500" /> <span className="truncate">{u.village || 'Location Unavailable'}</span>
                     </div>
                   </div>
                   
                   <div className="flex gap-2 mt-2">
                      <button 
                        onClick={() => window.location.href = `mailto:${u.email}`}
                        className="flex-1 bg-white/5 hover:bg-emerald-600 border border-white/10 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-wider transition-all"
                      >
                        Email
                      </button>
                      <button 
                        className="flex-1 bg-white/5 hover:bg-emerald-600/20 border border-white/10 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-wider transition-all"
                      >
                        Profile
                      </button>
                   </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'MAP' && (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 h-[650px] animate-in fade-in duration-500">
            {/* Live Job Matrix */}
            <div className="lg:col-span-1 bg-white/5 border border-white/5 rounded-[2.5rem] overflow-hidden flex flex-col">
              <div className="p-5 border-b border-white/5 flex items-center gap-2 bg-white/5">
                <Activity size={14} className="text-emerald-400 animate-pulse"/> 
                <h4 className="text-[9px] font-black uppercase tracking-widest">Live Job Matrix</h4>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-thin">
                {orders.map(o => (
                  <button 
                    key={o.id} 
                    onClick={() => setSelectedOrderId(o.id)}
                    className={`w-full text-left p-4.5 rounded-2xl border transition-all ${selectedOrderId === o.id ? 'bg-emerald-600/10 border-emerald-500 text-white shadow-inner' : 'bg-white/5 border-white/5 text-slate-400 hover:bg-white/10'}`}
                  >
                    <div className="flex justify-between items-center mb-2.5">
                       <p className="font-black text-[10px] uppercase tracking-wider">LINK #{o.id.slice(-4)}</p>
                       <span className={`w-1.5 h-1.5 rounded-full ${o.status === 'DELIVERED' ? 'bg-slate-700' : 'bg-emerald-500 animate-pulse'}`}></span>
                    </div>
                    <p className="text-[8px] font-bold text-emerald-400/80 uppercase tracking-wider leading-none mb-1.5 truncate">{getAdminNotification(o)}</p>
                    <p className="text-[8px] font-medium opacity-60 leading-normal truncate">{o.farmerVillage} <span className="text-emerald-400">&rarr;</span> {o.address}</p>
                  </button>
                ))}
                {orders.length === 0 && (
                  <p className="text-center py-20 text-[9px] font-black text-slate-600 uppercase tracking-widest">No active links</p>
                )}
              </div>
            </div>
            
            {/* SVG Telemetry Map */}
            <div className="lg:col-span-3 bg-slate-950 border border-white/5 rounded-[2.5rem] relative overflow-hidden flex items-center justify-center shadow-2xl">
               {selectedOrder ? (
                 <>
                   <div className="absolute inset-0 overflow-hidden pointer-events-none">
                     <div className="absolute inset-0" style={{ 
                       backgroundImage: 'linear-gradient(to right, rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.02) 1px, transparent 1px)', 
                       backgroundSize: '32px 32px' 
                     }}></div>
                     
                     <svg className="absolute inset-0 w-full h-full" viewBox="0 0 800 500">
                        <defs>
                          <linearGradient id="lineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="#10b981" stopOpacity="0.2" />
                            <stop offset="50%" stopColor="#10b981" stopOpacity="1" />
                            <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.2" />
                          </linearGradient>
                          <filter id="glow">
                            <feGaussianBlur stdDeviation="3.5" result="coloredBlur"/>
                            <feMerge>
                              <feMergeNode in="coloredBlur"/>
                              <feMergeNode in="SourceGraphic"/>
                            </feMerge>
                          </filter>
                        </defs>
                        
                        <path 
                          d="M 200 250 Q 400 150 600 250" 
                          fill="none" 
                          stroke="url(#lineGrad)" 
                          strokeWidth="3" 
                          strokeDasharray="10,10"
                          filter="url(#glow)"
                        >
                          <animate attributeName="stroke-dashoffset" from="200" to="0" dur="5s" repeatCount="indefinite" />
                        </path>

                        <circle cx="200" cy="250" r="6" fill="#10b981" filter="url(#glow)" />
                        <circle cx="200" cy="250" r="12" fill="none" stroke="#10b981" strokeWidth="1" opacity="0.4">
                           <animate attributeName="r" from="12" to="24" dur="2.5s" repeatCount="indefinite" />
                           <animate attributeName="opacity" from="0.4" to="0" dur="2.5s" repeatCount="indefinite" />
                        </circle>

                        <circle cx="600" cy="250" r="6" fill="#3b82f6" filter="url(#glow)" />
                        <circle cx="600" cy="250" r="12" fill="none" stroke="#3b82f6" strokeWidth="1" opacity="0.4">
                           <animate attributeName="r" from="12" to="24" dur="2.5s" repeatCount="indefinite" />
                           <animate attributeName="opacity" from="0.4" to="0" dur="2.5s" repeatCount="indefinite" />
                        </circle>
                     </svg>
                   </div>
                   
                   <div className="absolute top-8 left-8 p-5 bg-slate-900/90 border border-white/5 rounded-[2rem] bg-black/40 backdrop-blur-xl animate-in fade-in duration-700">
                      <div className="space-y-3.5">
                         <div>
                            <p className="text-[8px] font-black text-emerald-400 uppercase tracking-widest leading-none mb-1">Source Node</p>
                            <h5 className="font-extrabold text-sm uppercase text-white tracking-tight">{selectedOrder.farmerVillage}</h5>
                            <p className="text-[7px] text-slate-500 font-bold uppercase tracking-wider mt-0.5">Farmer: {selectedOrder.farmerName}</p>
                         </div>
                         <div className="h-6 w-px bg-white/5 ml-1.5"></div>
                         <div>
                            <p className="text-[8px] font-black text-blue-400 uppercase tracking-widest leading-none mb-1">Target Node</p>
                            <h5 className="font-extrabold text-sm uppercase text-white tracking-tight">{selectedOrder.address}</h5>
                            <p className="text-[7px] text-slate-500 font-bold uppercase tracking-wider mt-0.5">Consumer: {selectedOrder.consumerName}</p>
                         </div>
                      </div>
                   </div>

                   <div className="absolute top-8 right-8 p-5 bg-slate-900/90 border border-white/5 rounded-[2rem] bg-black/40 backdrop-blur-xl animate-in fade-in duration-700">
                      <div className="text-right">
                         <p className="text-[8px] font-black text-yellow-400 uppercase tracking-widest leading-none mb-2">Cargo Details</p>
                         <div className="space-y-1">
                           {selectedOrder.items.map((it, idx) => (
                             <p key={idx} className="text-[9px] font-bold text-slate-300 uppercase">{it.name} x {it.quantity}kg</p>
                           ))}
                         </div>
                         <div className="mt-4 pt-3.5 border-t border-white/5">
                            <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest leading-none mb-1">Logistics Partner</p>
                            <p className="text-[10px] font-extrabold uppercase text-emerald-400">{selectedOrder.deliveryBoyName || 'Awaiting claim'}</p>
                         </div>
                      </div>
                   </div>
                   
                   <div className="absolute bottom-8 left-8 right-8 bg-slate-900/95 backdrop-blur-xl p-6 rounded-[2rem] border border-white/5 flex items-center justify-between shadow-2xl animate-in slide-in-from-bottom-6 duration-500">
                      <div className="flex items-center gap-4.5">
                         <div className="bg-emerald-500/10 border border-emerald-500/20 p-3 rounded-2xl"><Truck className="text-emerald-400 w-6 h-6 fill-emerald-400/10" /></div>
                         <div>
                            <p className="text-[8px] font-black uppercase text-emerald-400 tracking-widest leading-none mb-1">Transit Telemetry Active</p>
                            <h4 className="font-black text-xl uppercase tracking-tight text-white">{selectedOrder.distanceKm} <span className="text-slate-500 text-xs font-bold">KM TOTAL</span></h4>
                         </div>
                      </div>
                      <div className="flex gap-2.5">
                         <button className="bg-white/5 hover:bg-emerald-500/10 border border-white/10 px-5 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-wider transition-all">Export Logs</button>
                         <button className="bg-emerald-600 text-slate-950 px-6 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-wider shadow-lg shadow-emerald-500/10 transition-all hover:scale-105 active:scale-95">Verify Link</button>
                      </div>
                   </div>
                 </>
               ) : (
                 <div className="text-center p-20 border border-dashed border-white/10 rounded-[3rem]">
                    <Compass className="w-16 h-16 text-emerald-500/25 mx-auto mb-4 animate-pulse" />
                    <p className="text-[9px] font-black uppercase tracking-widest text-slate-500">Awaiting Signal Acquisition</p>
                 </div>
               )}
            </div>
          </div>
        )}

        {activeTab === 'SYSTEM' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in zoom-in-95 duration-500">
             {/* Health Hub */}
             <div className="bg-white/5 border border-white/5 rounded-[2.5rem] p-8 md:p-10">
               <div className="flex justify-between items-center mb-8 border-b border-white/5 pb-4">
                  <h3 className="text-base font-black uppercase tracking-wider text-emerald-400">Health Hub</h3>
                  <div className="flex items-center gap-2 bg-emerald-500/5 px-4.5 py-2 rounded-xl border border-emerald-500/10 shrink-0">
                     <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse"></div> 
                     <span className="text-[8px] font-black uppercase tracking-widest text-emerald-400 leading-none">Safe</span>
                  </div>
               </div>
               
               <div className="grid grid-cols-2 gap-4">
                 {[
                   { label: 'Latency Pulse', value: '1.8ms', icon: Activity },
                   { label: 'Ecosystem Nodes', value: users.length, icon: Globe },
                   { label: 'Active Pipeline', value: orders.filter(o => o.status !== 'DELIVERED').length, icon: Navigation },
                   { label: 'Uptime Integrity', value: '100%', icon: Monitor }
                 ].map((stat, idx) => (
                   <div key={idx} className="p-5 bg-white/5 rounded-2xl border border-white/5 flex flex-col items-center">
                     <stat.icon className="text-emerald-400 mb-2.5" size={20} />
                     <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest leading-none mb-1">{stat.label}</p>
                     <p className="text-sm font-black text-white">{stat.value}</p>
                   </div>
                 ))}
               </div>
             </div>

             {/* Protocol Logs */}
             <div className="bg-white/5 border border-white/5 rounded-[2.5rem] p-8 md:p-10 flex flex-col">
                <div className="flex items-center gap-2.5 mb-8 border-b border-white/5 pb-4 shrink-0">
                   <ClipboardList className="text-emerald-400 w-5 h-5" />
                   <h3 className="text-base font-black uppercase tracking-wider text-white">Protocol Logs</h3>
                </div>
                <div className="flex-1 overflow-y-auto space-y-3 max-h-[300px] scrollbar-thin pr-2">
                   {logs.map((log, idx) => (
                     <div key={idx} className={`p-4 rounded-xl border ${log.includes('⚠') ? 'bg-red-500/10 border-red-500/20 text-red-400' : 'bg-white/5 border-white/5 text-slate-300'} text-[9px] font-bold leading-normal`}>
                        {log}
                     </div>
                   ))}
                   {logs.length === 0 && (
                     <div className="h-full flex flex-col items-center justify-center opacity-10 py-16">
                        <ShieldCheck size={36} className="mb-2" />
                        <p className="text-[8px] font-black uppercase tracking-widest">No Protocol Alerts</p>
                     </div>
                   )}
                </div>
             </div>
          </div>
        )}
      </div>
    </div>
  );
};
