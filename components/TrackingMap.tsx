import React from 'react';
import { MapPin, Truck, Home, Store, Navigation, CheckCircle, Package, Timer, UserCheck } from 'lucide-react';
import { Role } from '../types';

interface TrackingMapProps {
  status: string;
  pickupLocation?: string;
  dropLocation?: string;
  userRole?: Role;
  distanceKm?: number;
}

export const TrackingMap = ({ status, pickupLocation, dropLocation, userRole, distanceKm }: TrackingMapProps) => {
  // Milestone logic (Detailed Flow)
  const milestones = [
    { id: 'PENDING', label: 'Order Placed', icon: Package },
    { id: 'ACCEPTED', label: 'Farmer Ready', icon: Store },
    { id: 'DRIVER_ASSIGNED', label: 'Driver Claimed', icon: UserCheck },
    { id: 'PICKED_UP', label: 'In Transit', icon: Truck },
    { id: 'DELIVERED', label: 'Delivered', icon: CheckCircle },
  ];

  const getStatusIndex = () => {
    if (status === 'PENDING') return 0;
    if (status === 'ACCEPTED') return 1;
    if (status === 'DRIVER_ASSIGNED') return 2;
    if (status === 'PICKED_UP') return 3;
    if (status === 'DELIVERED') return 4;
    return 0;
  };

  const currentIndex = getStatusIndex();

  const openGoogleMaps = () => {
    const baseUrl = "https://www.google.com/maps/dir/?api=1";
    let destination = status === 'PICKED_UP' || status === 'DRIVER_ASSIGNED' ? (dropLocation || "Home") : (pickupLocation || "Farm");
    const query = encodeURIComponent(destination);
    
    if (userRole === 'DELIVERY' && status !== 'DELIVERED') {
       window.open(`${baseUrl}&destination=${query}&travelmode=driving`, '_blank');
    } else {
       window.open(`https://www.google.com/maps/search/?api=1&query=${query}`, '_blank');
    }
  };

  return (
    <div className="bg-white/80 backdrop-blur-md rounded-[2.5rem] border border-white shadow-xl overflow-hidden my-6 animate-in fade-in duration-500">
      {/* Visual Header */}
      <div className="bg-emerald-950 p-6 flex justify-between items-center text-white border-b border-emerald-900/10">
        <div className="flex items-center gap-3">
          <div className="bg-emerald-500 p-2.5 rounded-xl animate-pulse-ring">
            <Truck size={18} className="text-emerald-950 fill-current" />
          </div>
          <div>
            <span className="font-extrabold text-xs uppercase tracking-wider block">Logistics Command</span>
            <p className="text-[9px] text-emerald-400 font-black uppercase tracking-widest leading-none mt-1">Active Signal Processing</p>
          </div>
        </div>
        <button 
          onClick={openGoogleMaps}
          className="bg-white/5 hover:bg-emerald-600 hover:text-white border border-white/10 px-4.5 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-wider transition-all flex items-center gap-2"
        >
          <Navigation size={12} /> External GPS
        </button>
      </div>

      {/* Progress Bar (Detailed Style) */}
      <div className="p-8 bg-emerald-50/20 border-b border-white">
        <div className="relative flex justify-between items-start">
          {/* Background Line */}
          <div className="absolute top-6 left-0 right-0 h-1 bg-gray-200 rounded-full -z-0"></div>
          {/* Active Line */}
          <div 
            className="absolute top-6 left-0 h-1 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full transition-all duration-1000 ease-in-out -z-0"
            style={{ width: `${(currentIndex / (milestones.length - 1)) * 100}%` }}
          ></div>

          {milestones.map((ms, idx) => {
            const Icon = ms.icon;
            const isCompleted = idx <= currentIndex;
            const isCurrent = idx === currentIndex;

            return (
              <div key={ms.id} className="flex flex-col items-center relative z-10 w-1/5">
                <div 
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center border-4 transition-all duration-700 ease-out ${
                    isCompleted 
                    ? 'bg-gradient-to-tr from-emerald-600 to-emerald-700 text-white border-white shadow-md' 
                    : 'bg-white text-gray-300 border-white shadow-sm'
                  } ${isCurrent ? 'scale-115 ring-8 ring-emerald-500/10' : 'scale-100'}`}
                >
                  <Icon size={16} className={isCurrent ? 'animate-pulse' : ''} />
                </div>
                <span className={`mt-3 text-[9px] font-extrabold uppercase tracking-wider text-center leading-tight ${isCompleted ? 'text-emerald-950' : 'text-gray-400'}`}>
                  {ms.label}
                </span>
                {isCurrent && status !== 'DELIVERED' && status !== 'REJECTED' && (
                  <div className="mt-2.5 flex items-center gap-1 text-[8px] text-emerald-600 animate-bounce font-black uppercase tracking-widest bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                    <span className="w-1 h-1 bg-emerald-600 rounded-full"></span> Live
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Simplified Live Map Simulation (Clean Grid) */}
      <div className="h-36 bg-gradient-to-b from-gray-50 to-gray-100 relative overflow-hidden flex items-center justify-center border-b border-white">
        {/* CSS Pattern to replace image watermark */}
        <div className="absolute inset-0 opacity-15" style={{ 
          backgroundImage: 'radial-gradient(#10b981 1.5px, transparent 1.5px), radial-gradient(#10b981 1.5px, #f8fafc 1.5px)',
          backgroundSize: '32px 32px',
          backgroundPosition: '0 0, 16px 16px'
        }}></div>
        
        <div className="relative flex items-center w-full px-16 justify-between">
           <div className="flex flex-col items-center animate-in fade-in duration-500 relative z-10">
             <div className="bg-white p-3 rounded-2xl shadow-md border border-white hover:scale-105 transition-transform">
               <Store size={22} className="text-emerald-700" />
             </div>
             <span className="text-[9px] font-black uppercase tracking-widest text-emerald-800/60 mt-2">{pickupLocation || 'Farm Origin'}</span>
           </div>
           
           <div className="flex-1 flex justify-center relative mx-4">
              <div 
                className="transition-all duration-1000 ease-in-out absolute -top-14"
                style={{ left: `calc(${(currentIndex / 4) * 100}% - 22px)` }}
              >
                <div className="bg-emerald-950 text-white p-3 rounded-2xl shadow-xl border-4 border-white ring-8 ring-emerald-500/5 animate-bounce">
                  <Truck size={22} className="text-emerald-400" />
                </div>
              </div>
              <div className="w-full h-1.5 bg-gray-200 rounded-full border border-white"></div>
           </div>

           <div className="flex flex-col items-center animate-in fade-in duration-500 relative z-10">
             <div className="bg-white p-3 rounded-2xl shadow-md border border-white hover:scale-105 transition-transform">
               <Home size={22} className="text-teal-700" />
             </div>
             <span className="text-[9px] font-black uppercase tracking-widest text-teal-800/60 mt-2">{dropLocation || 'Destination'}</span>
           </div>
        </div>
      </div>

      <div className="bg-white/60 p-6 text-center">
         <div className="text-xs font-extrabold text-emerald-950 uppercase tracking-wide">
            {status === 'PENDING' && 'Synchronizing farmer availability...'}
            {status === 'ACCEPTED' && 'Harvest confirmed. Awaiting driver.'}
            {status === 'DRIVER_ASSIGNED' && 'Transit Partner assigned. Proceeding to Pickup.'}
            {status === 'PICKED_UP' && 'Transporting fresh cargo to you.'}
            {status === 'DELIVERED' && 'Transaction complete. Handover verified.'}
            {status === 'REJECTED' && 'Order cancelled.'}
         </div>
         {status !== 'DELIVERED' && status !== 'REJECTED' && (
           <div className="text-[9px] text-gray-400 mt-2 flex items-center justify-center gap-1.5 font-bold uppercase tracking-widest">
             <Timer size={13} className="text-emerald-600" /> Operational ETA: ~35 Minutes
           </div>
         )}
      </div>
    </div>
  );
};
