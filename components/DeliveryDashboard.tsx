import React, { useMemo } from 'react';
import { MapPin, Truck, Phone, Calendar } from 'lucide-react';
import { Order, TransportRequest, User } from '../types';
import { TrackingMap } from './TrackingMap';

interface DeliveryDashboardProps {
  user: User;
  orders: Order[];
  transportRequests: TransportRequest[];
  onUpdateStatus: (orderId: string, status: any) => void;
  onUpdateTransportRequest: (requestId: string, updates: Partial<TransportRequest>) => void;
  currentView?: string;
  onViewChange?: (view: string) => void;
}

const demoJobs: TransportRequest[] = [
  {
    id: 'demo-job-ragi',
    farmerId: 'demo',
    farmerName: 'Ramesh K.',
    pickupLocation: 'Tumkur APMC',
    deliveryLocation: 'Bangalore Yeshwanthpur',
    cropQuantity: '5 Tonnes',
    cropName: 'Ragi',
    vehicleType: 'Truck',
    transportDate: 'Today',
    contactNumber: '9876543210',
    status: 'PENDING',
    estimatedFee: 3500,
    distanceKm: 72,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'demo-job-coconut',
    farmerId: 'demo',
    farmerName: 'Lakshmi S.',
    pickupLocation: 'Tiptur',
    deliveryLocation: 'Hassan',
    cropQuantity: '2,000 pcs',
    cropName: 'Coconut',
    vehicleType: 'Pickup',
    transportDate: 'Tomorrow',
    contactNumber: '9123456780',
    status: 'PENDING',
    estimatedFee: 2200,
    distanceKm: 45,
    createdAt: new Date().toISOString(),
  },
];

export const DeliveryDashboard: React.FC<DeliveryDashboardProps> = ({ 
  user, 
  orders, 
  transportRequests, 
  onUpdateStatus, 
  onUpdateTransportRequest,
  currentView = 'AVAILABLE',
  onViewChange
}) => {
  const tab = (currentView as 'AVAILABLE' | 'MY') || 'AVAILABLE';
  const setTab = (t: 'AVAILABLE' | 'MY') => onViewChange?.(t);

  const requests = useMemo(() => {
    const pending = transportRequests.filter(r => r.status === 'PENDING');
    return pending.length ? pending : demoJobs;
  }, [transportRequests]);

  const myRequests = transportRequests.filter(r => r.assignedDriverId === user.id);
  
  const orderJobs = orders.filter(o => {
    const isAvailable = o.status === 'ACCEPTED' && (o.paymentStatus === 'PAID' || o.paymentMethod === 'CASH') && !o.deliveryBoyId;
    const isMine = o.deliveryBoyId === user.id && o.status !== 'DELIVERED';
    return isAvailable || isMine;
  });

  const acceptTransport = (request: TransportRequest) => {
    if (request.id.startsWith('demo-job')) return;
    onUpdateTransportRequest(request.id, {
      status: 'ASSIGNED',
      assignedDriverId: user.id,
      assignedDriverName: user.name,
      assignedDriverPhone: user.phone,
    });
    setTab('MY');
  };

  const completeTransport = (request: TransportRequest) => {
    onUpdateTransportRequest(request.id, { status: 'COMPLETED' });
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8 animate-in fade-in duration-500">
      <section>
        <h1 className="text-4xl font-extrabold tracking-tight text-emerald-950">Logistics Hub</h1>
        <p className="mt-2 text-xl font-medium text-[#687970]">F2C logistics and retail transport orders in the Tumkur region.</p>
      </section>

      <div className="grid grid-cols-2 rounded-2xl bg-[#eeebe5] p-1 shadow-inner">
        <button onClick={() => setTab('AVAILABLE')} className={`rounded-xl py-4 text-sm font-extrabold transition-all active:scale-95 ${tab === 'AVAILABLE' ? 'bg-white shadow-sm text-emerald-950' : 'text-[#577166]'}`}>Available Transits</button>
        <button onClick={() => setTab('MY')} className={`rounded-xl py-4 text-sm font-extrabold transition-all active:scale-95 ${tab === 'MY' ? 'bg-white shadow-sm text-emerald-950' : 'text-[#577166]'}`}>My Jobs</button>
      </div>

      {tab === 'AVAILABLE' && (
        <div className="space-y-6">
          {requests.map(request => (
            <article key={request.id} className="rounded-[22px] bg-white p-6 shadow-md border border-white hover:shadow-lg transition-all duration-300">
              <div className="flex items-start justify-between gap-5">
                <div className="flex min-w-0 gap-4">
                  <span className="rounded-2xl bg-[#eef5ff] p-3.5 text-[#5b8ee6] border border-blue-100"><Truck className="h-6 w-6" /></span>
                  <div>
                    <h2 className="text-xl font-extrabold tracking-tight text-emerald-950">{request.cropName || 'Produce'} • {request.cropQuantity}</h2>
                    <p className="mt-1 text-xs font-semibold text-[#687970]">{request.distanceKm} km • {request.transportDate}</p>
                  </div>
                </div>
                <p className="shrink-0 text-xl font-black text-[#006a3d]">₹{request.estimatedFee.toLocaleString('en-IN')}</p>
              </div>
              <p className="mt-6 flex items-center gap-2.5 text-xs font-semibold text-[#687970] bg-gray-50 p-3 rounded-xl border border-gray-100">
                <MapPin className="h-4.5 w-4.5 text-emerald-600" /> {request.pickupLocation} <span className="text-slate-400">→</span> {request.deliveryLocation}
              </p>
              <button 
                onClick={() => acceptTransport(request)} 
                className="mt-6 w-full rounded-2xl bg-[#006a3d] hover:bg-[#025a33] py-4 text-xs font-black uppercase tracking-wider text-white shadow-sm transition active:scale-95"
              >
                {request.id.startsWith('demo-job') ? 'Sample Job Listing' : 'Accept Transit Contract'}
              </button>
            </article>
          ))}

          {orderJobs.filter(o => !o.deliveryBoyId).map(order => (
            <article key={order.id} className="rounded-[22px] bg-white p-6 shadow-md border border-white hover:shadow-lg transition-all duration-300">
              <div className="flex items-start justify-between gap-5">
                <div className="flex gap-4">
                  <span className="rounded-2xl bg-[#fff0f7] p-3.5 text-[#bc3f86] border border-pink-100"><Truck className="h-6 w-6" /></span>
                  <div>
                    <h2 className="text-xl font-extrabold tracking-tight text-emerald-950">{order.items[0]?.name || 'Order'} • {order.items[0]?.quantity || 1} kg</h2>
                    <p className="mt-1 text-xs font-semibold text-[#687970]">{order.distanceKm} km • Today</p>
                  </div>
                </div>
                <p className="text-xl font-black text-[#006a3d]">₹{order.deliveryCost.toLocaleString('en-IN')}</p>
              </div>
              <p className="mt-6 flex items-center gap-2.5 text-xs font-semibold text-[#687970] bg-gray-50 p-3 rounded-xl border border-gray-100">
                <MapPin className="h-4.5 w-4.5 text-emerald-600" /> {order.farmerVillage} <span className="text-slate-400">→</span> {order.address}
              </p>
              <button 
                onClick={() => onUpdateStatus(order.id, 'DRIVER_ASSIGNED')} 
                className="mt-6 w-full rounded-2xl bg-[#006a3d] hover:bg-[#025a33] py-4 text-xs font-black uppercase tracking-wider text-white shadow-sm transition active:scale-95"
              >
                Accept Order Delivery
              </button>
            </article>
          ))}
        </div>
      )}

      {tab === 'MY' && (
        <div className="space-y-6">
          {myRequests.map(request => (
            <article key={request.id} className="rounded-[22px] bg-white p-6 shadow-sm ring-1 ring-black/10">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h2 className="text-xl font-extrabold text-emerald-950">{request.cropName || 'Produce'} • {request.cropQuantity}</h2>
                  <p className="text-xs font-semibold text-[#687970] mt-1">{request.pickupLocation} → {request.deliveryLocation}</p>
                </div>
                <span className="rounded-xl bg-[#e3efea] px-3 py-1.5 text-xs font-black uppercase tracking-wider text-[#006a3d]">{request.status}</span>
              </div>
              <TrackingMap status={request.status === 'COMPLETED' ? 'DELIVERED' : 'DRIVER_ASSIGNED'} pickupLocation={request.pickupLocation} dropLocation={request.deliveryLocation} userRole="DELIVERY" />
              {request.status !== 'COMPLETED' && (
                <button 
                  onClick={() => completeTransport(request)} 
                  className="w-full rounded-2xl bg-[#006a3d] hover:bg-[#025a33] py-4 text-xs font-black uppercase tracking-wider text-white shadow-sm transition active:scale-95 mt-5"
                >
                  Confirm Successful Handover
                </button>
              )}
            </article>
          ))}

          {orderJobs.filter(o => o.deliveryBoyId === user.id).map(order => (
            <article key={order.id} className="rounded-[22px] bg-white p-6 shadow-sm ring-1 ring-black/10">
              <h2 className="text-xl font-extrabold text-emerald-950 mb-3">Retail Order Delivery #{order.id}</h2>
              <TrackingMap status={order.status} pickupLocation={order.farmerVillage} dropLocation={order.address} userRole="DELIVERY" />
              <div className="mt-5 space-y-3">
                {order.status === 'DRIVER_ASSIGNED' && (
                  <button 
                    onClick={() => onUpdateStatus(order.id, 'PICKED_UP')} 
                    className="w-full rounded-2xl bg-[#10241b] hover:bg-[#1f3d2f] py-4 text-xs font-black uppercase tracking-wider text-white shadow-sm transition active:scale-95"
                  >
                    Confirm Order Pickup from Farmer
                  </button>
                )}
                {order.status === 'PICKED_UP' && (
                  <button 
                    onClick={() => onUpdateStatus(order.id, 'DELIVERED')} 
                    className="w-full rounded-2xl bg-[#006a3d] hover:bg-[#025a33] py-4 text-xs font-black uppercase tracking-wider text-white shadow-sm transition active:scale-95"
                  >
                    Verify Final Delivery Handover
                  </button>
                )}
              </div>
            </article>
          ))}

          {!myRequests.length && !orderJobs.filter(o => o.deliveryBoyId === user.id).length && (
            <div className="rounded-[28px] bg-white p-12 text-center shadow-sm ring-1 ring-black/10">
              <p className="font-bold text-[#687970]">No active transits assigned to your driver ID.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default DeliveryDashboard;
