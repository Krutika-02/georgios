import React, { useMemo, useRef, useState } from 'react';
import { Calendar, CheckCircle2, ChevronRight, IndianRupee, Loader2, MapPin, Package, Phone, Plus, Sprout, Truck, User, Users, Wallet, Briefcase, Trash2 } from 'lucide-react';
import { Order, Product, TransportRequest, LabourRequest, User as AppUser } from '../types';
import { identifyCropFromImage, predictCropPrice } from '../services/geminiService';

interface FarmerDashboardProps {
  user: AppUser;
  products: Product[];
  orders: Order[];
  transportRequests: TransportRequest[];
  labourRequests?: LabourRequest[];
  currentView?: string;
  onViewChange?: (view: string) => void;
  onAddProduct: (product: Product) => void;
  onUpdateOrder: (orderId: string, status: any) => void;
  onCreateTransportRequest: (request: TransportRequest) => void;
  onCreateLabourRequest?: (request: LabourRequest) => void;
  onUpdateLabourRequest?: (labourId: string, updates: Partial<LabourRequest>) => void;
  onInedibleDetected?: () => void;
}

type View = 'HOME' | 'SELL' | 'TRANSPORT' | 'LISTINGS' | 'PROFILE' | 'LABOUR';

const vehicles = ['Pickup', 'Mini Truck', 'Truck', 'Tractor'];

export const FarmerDashboard: React.FC<FarmerDashboardProps> = ({
  user,
  products,
  orders,
  transportRequests,
  labourRequests = [],
  currentView = 'HOME',
  onViewChange,
  onAddProduct,
  onUpdateOrder,
  onCreateTransportRequest,
  onCreateLabourRequest,
  onUpdateLabourRequest,
  onInedibleDetected,
}) => {
  const view = (currentView as View) || 'HOME';
  const setView = (v: View) => onViewChange?.(v);

  const [loading, setLoading] = useState(false);
  const [scanMessage, setScanMessage] = useState('');
  const [cropName, setCropName] = useState('');
  const [cropPrice, setCropPrice] = useState('');
  const [cropQty, setCropQty] = useState('');
  const [cropImage, setCropImage] = useState('');
  const [grade, setGrade] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Transport Booking Form State
  const [pickupLocation, setPickupLocation] = useState('');
  const [deliveryLocation, setDeliveryLocation] = useState('');
  const [requestQty, setRequestQty] = useState('');
  const [vehicleType, setVehicleType] = useState('Pickup');
  const [transportDate, setTransportDate] = useState('');
  const [contactNumber, setContactNumber] = useState(user.phone || '');
  const [transportFilter, setTransportFilter] = useState<'ALL' | 'PENDING' | 'ASSIGNED' | 'COMPLETED'>('ALL');

  // Labor Posting Form State
  const [labourTitle, setLabourTitle] = useState('');
  const [labourDesc, setLabourDesc] = useState('');
  const [labourWage, setLabourWage] = useState('');
  const [labourWorkers, setLabourWorkers] = useState('3');
  const [labourLocation, setLabourLocation] = useState(user.village || '');
  const [labourDate, setLabourDate] = useState('');
  const [labourPhone, setLabourPhone] = useState(user.phone || '');

  const myProducts = products.filter(p => p.farmerId === user.id);
  const myOrders = orders.filter(o => o.farmerId === user.id);
  const myTransport = transportRequests.filter(r => r.farmerId === user.id);
  const myLabour = labourRequests.filter(l => l.farmerId === user.id);
  
  const completedOrders = myOrders.filter(o => o.status === 'DELIVERED');
  const walletBalance = user.walletBalance || 12450;
  const totalEarnings = completedOrders.reduce((sum, order) => sum + order.totalAmount, 0);

  const filteredTransport = useMemo(() => (
    transportFilter === 'ALL' ? myTransport : myTransport.filter(r => r.status === transportFilter)
  ), [myTransport, transportFilter]);

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setScanMessage('AI quality scan');
    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64 = reader.result as string;
      setCropImage(base64);
      const result = await identifyCropFromImage(base64);
      if (result) {
        setCropName(result.name);
        setGrade(result.grade);
        if (result.grade.includes('INEDIBLE') || result.grade.includes('REJECT')) {
          onInedibleDetected?.();
          setLoading(false);
          return;
        }
        setScanMessage('Finding mandi price');
        const price = await predictCropPrice(result.name, user.village || 'Tumkur', result.grade, 'current', 'day');
        setCropPrice(price.conclusivePrice.replace(/[^\d.]/g, '') || '24');
      }
      setLoading(false);
      setScanMessage('');
    };
    reader.readAsDataURL(file);
  };

  const publishCrop = () => {
    if (!cropName || !cropPrice || !cropQty || !cropImage || grade.includes('INEDIBLE')) return;
    onAddProduct({
      id: Date.now().toString(),
      farmerId: user.id,
      farmerName: user.name,
      farmerVillage: user.village || 'Tumkur',
      name: cropName,
      image: cropImage,
      pricePerKg: Number(cropPrice),
      quantityAvailable: Number(cropQty),
      category: 'Produce',
      description: `${grade || 'Grade A'} verified produce`,
      dateListed: new Date().toISOString(),
    });
    setCropName('');
    setCropPrice('');
    setCropQty('');
    setCropImage('');
    setGrade('');
    setView('HOME');
  };

  const submitTransportRequest = () => {
    if (!pickupLocation || !deliveryLocation || !requestQty || !transportDate || !contactNumber) return;
    onCreateTransportRequest({
      id: Date.now().toString(),
      farmerId: user.id,
      farmerName: user.name,
      pickupLocation,
      deliveryLocation,
      cropQuantity: requestQty,
      cropName: cropName || 'Produce',
      vehicleType,
      transportDate,
      contactNumber,
      status: 'PENDING',
      estimatedFee: Math.max(1200, Math.round((35 + myTransport.length * 12) * 48)),
      distanceKm: 35 + myTransport.length * 12,
      createdAt: new Date().toISOString(),
    });
    setPickupLocation('');
    setDeliveryLocation('');
    setRequestQty('');
    setTransportDate('');
  };

  const submitLabourRequest = () => {
    if (!labourTitle || !labourDesc || !labourWage || !labourWorkers || !labourDate) return;
    onCreateLabourRequest?.({
      id: Date.now().toString(),
      farmerId: user.id,
      farmerName: user.name,
      title: labourTitle,
      description: labourDesc,
      dailyWage: Number(labourWage),
      workersNeeded: Number(labourWorkers),
      location: labourLocation,
      date: labourDate,
      contactNumber: labourPhone,
      status: 'OPEN',
      createdAt: new Date().toISOString()
    });
    setLabourTitle('');
    setLabourDesc('');
    setLabourWage('');
    setLabourWorkers('3');
    setLabourDate('');
    setView('HOME');
  };

  const StatCard = ({ label, value, sub, icon: Icon, tint }: any) => (
    <div className="min-h-[150px] rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5 md:min-h-[240px]">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-semibold text-[#6f8179]">{label}</p>
          <h3 className="mt-3 text-2xl font-extrabold">{value}</h3>
          <p className="mt-2 text-sm text-[#7a8780]">{sub}</p>
        </div>
        <div className={`rounded-2xl p-3 ${tint}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );

  if (view === 'TRANSPORT') {
    const counts = {
      ALL: myTransport.length,
      PENDING: myTransport.filter(r => r.status === 'PENDING').length,
      ASSIGNED: myTransport.filter(r => r.status === 'ASSIGNED').length,
      COMPLETED: myTransport.filter(r => r.status === 'COMPLETED').length,
    };

    return (
      <div className="space-y-8 animate-in fade-in duration-500">
        <section>
          <h1 className="text-4xl font-extrabold tracking-tight text-emerald-950">Transport Requests</h1>
          <p className="mt-3 text-xl font-medium text-[#687970]">Reliable logistics support to ship your produce to market hubs.</p>
        </section>

        <div className="flex gap-3 overflow-x-auto pb-1">
          {(['ALL', 'PENDING', 'ASSIGNED', 'COMPLETED'] as const).map(filter => (
            <button key={filter} onClick={() => setTransportFilter(filter)} className={`shrink-0 rounded-2xl px-6 py-4 text-sm font-bold shadow-sm ring-1 ring-black/10 transition ${transportFilter === filter ? 'bg-[#008044] text-white' : 'bg-white text-[#071b12] hover:bg-gray-50'}`}>
              {filter === 'ALL' ? 'All' : filter[0] + filter.slice(1).toLowerCase()} ({counts[filter]})
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="rounded-[28px] bg-white p-8 shadow-sm ring-1 ring-black/10 lg:col-span-1 h-fit">
            <h2 className="mb-6 text-2xl font-extrabold text-emerald-950">Book Transport</h2>
            <div className="grid gap-5">
              <label className="space-y-2 text-xs font-black uppercase text-[#687970] tracking-wider">Pickup Location<input value={pickupLocation} onChange={e => setPickupLocation(e.target.value)} className="w-full text-xs rounded-2xl border border-[#dbe2dc] px-5 py-4 font-semibold outline-none focus:border-[#008044] bg-gray-50" placeholder="Village / town" /></label>
              <label className="space-y-2 text-xs font-black uppercase text-[#687970] tracking-wider">Delivery Location<input value={deliveryLocation} onChange={e => setDeliveryLocation(e.target.value)} className="w-full text-xs rounded-2xl border border-[#dbe2dc] px-5 py-4 font-semibold outline-none focus:border-[#008044] bg-gray-50" placeholder="City / market" /></label>
              <label className="space-y-2 text-xs font-black uppercase text-[#687970] tracking-wider">Crop Quantity (kg)<input value={requestQty} onChange={e => setRequestQty(e.target.value)} className="w-full text-xs rounded-2xl border border-[#dbe2dc] px-5 py-4 font-semibold outline-none focus:border-[#008044] bg-gray-50" placeholder="e.g. 1500" /></label>
              <label className="space-y-2 text-xs font-black uppercase text-[#687970] tracking-wider">Vehicle Type<select value={vehicleType} onChange={e => setVehicleType(e.target.value)} className="w-full text-xs rounded-2xl border border-[#dbe2dc] bg-gray-50 px-5 py-4 font-semibold outline-none focus:border-[#008044]">{vehicles.map(v => <option key={v}>{v}</option>)}</select></label>
              <label className="space-y-2 text-xs font-black uppercase text-[#687970] tracking-wider">Transport Date<input type="date" value={transportDate} onChange={e => setTransportDate(e.target.value)} className="w-full text-xs rounded-2xl border border-[#dbe2dc] px-5 py-4 font-semibold outline-none focus:border-[#008044] bg-gray-50 text-slate-800" /></label>
              <label className="space-y-2 text-xs font-black uppercase text-[#687970] tracking-wider">Contact Number<input value={contactNumber} onChange={e => setContactNumber(e.target.value)} className="w-full text-xs rounded-2xl border border-[#dbe2dc] px-5 py-4 font-semibold outline-none focus:border-[#008044] bg-gray-50" placeholder="10-digit mobile" /></label>
            </div>
            <div className="mt-7 flex gap-2.5">
              <button onClick={submitTransportRequest} className="flex-1 rounded-2xl bg-[#008b3e] hover:bg-[#007031] px-5 py-4 text-xs font-black uppercase tracking-wider text-white shadow-sm transition active:scale-95 text-center">Submit Request</button>
              <button onClick={() => setView('HOME')} className="px-5 rounded-2xl bg-gray-100 hover:bg-gray-200 text-gray-500 py-4 text-xs font-black uppercase tracking-wider transition active:scale-95">Cancel</button>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-6">
            {filteredTransport.map(request => (
              <article key={request.id} className="rounded-[28px] bg-white p-6 shadow-sm ring-1 ring-black/10 animate-in fade-in duration-300">
                <div className="mb-5 flex items-start justify-between">
                  <div className="rounded-2xl bg-[#eef5ff] p-3 text-[#5b8ee6] border border-blue-100"><Truck className="h-6 w-6" /></div>
                  <span className={`rounded-xl px-3 py-1.5 text-xs font-black uppercase tracking-wider ${
                    request.status === 'PENDING' ? 'bg-amber-100 text-amber-800' :
                    request.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'
                  }`}>
                    {request.status}
                  </span>
                </div>
                <div className="space-y-4 text-xs font-extrabold text-[#687970] border-b border-gray-50 pb-4">
                  <div className="flex gap-3"><MapPin className="mt-0.5 h-5 w-5 text-emerald-600" /><div><span className="text-emerald-950 text-sm block">{request.pickupLocation}</span> Pickup Origin</div></div>
                  <div className="flex gap-3"><MapPin className="mt-0.5 h-5 w-5 text-rose-600" /><div><span className="text-emerald-950 text-sm block">{request.deliveryLocation}</span> Market Destination</div></div>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3 text-xs font-bold text-slate-500">
                  <span className="flex items-center gap-1.5"><Calendar className="h-4.5 w-4.5 text-emerald-600" /> {request.transportDate}</span>
                  <span className="uppercase tracking-wider">🚛 {request.vehicleType}</span>
                  <span>📦 {request.cropQuantity} kg</span>
                  <span className="flex items-center gap-1.5"><Phone className="h-4.5 w-4.5 text-emerald-600" /> {request.contactNumber}</span>
                </div>
                {request.assignedDriverName && (
                  <div className="mt-4 rounded-xl bg-emerald-50/50 border border-emerald-100 p-4 flex justify-between items-center text-xs font-extrabold text-emerald-900">
                    <div>
                      <span className="text-[9px] uppercase tracking-wider text-emerald-600 block">Assigned Logistics Partner</span>
                      <span className="text-sm font-black text-emerald-950">{request.assignedDriverName}</span>
                    </div>
                    <a href={`tel:${request.assignedDriverPhone}`} className="bg-emerald-600 text-white rounded-xl px-4 py-2 hover:bg-emerald-500 transition active:scale-95">Call Driver</a>
                  </div>
                )}
              </article>
            ))}

            {!filteredTransport.length && (
              <div className="rounded-[28px] bg-white p-12 text-center shadow-sm ring-1 ring-black/10">
                <p className="font-bold text-[#687970]">No transport bookings found for this filter.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (view === 'SELL') {
    return (
      <div className="mx-auto max-w-3xl space-y-7 animate-in fade-in duration-500">
        <h1 className="text-4xl font-extrabold text-emerald-950">Sell Crop</h1>
        <p className="text-[#687970]">Scan your crop image. Our custom BACK BONE Gemini AI will analyze quality, assign a Grade, and pull real-time market Mandi prices automatically.</p>
        
        <div className="rounded-[28px] bg-white p-8 shadow-sm ring-1 ring-black/10">
          <button onClick={() => fileInputRef.current?.click()} className="flex h-56 w-full items-center justify-center rounded-3xl border-2 border-dashed border-[#cdd9d1] bg-[#f6faf7] overflow-hidden transition hover:bg-gray-50 duration-300">
            {cropImage ? (
              <img src={cropImage} className="h-full w-full object-cover animate-in fade-in" />
            ) : (
              <div className="text-center">
                <Sprout className="mx-auto mb-3 h-10 w-10 text-[#008044]" />
                <p className="font-extrabold text-sm uppercase tracking-wider text-[#008044]">Tap to Scan Crop Quality</p>
                <p className="text-[10px] text-gray-400 font-medium mt-1">Upload JPEG/PNG from files or camera</p>
              </div>
            )}
          </button>
          <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
          
          {loading && (
            <div className="mt-4 flex items-center justify-center gap-2 font-extrabold text-[#008044] bg-[#eef8f3] border border-emerald-100 rounded-2xl p-4 animate-pulse">
              <Loader2 className="h-5 w-5 animate-spin" /> {scanMessage}...
            </div>
          )}
          
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <label className="space-y-2 text-xs font-black uppercase text-[#687970] tracking-wider">Crop Name
              <input value={cropName} onChange={e => setCropName(e.target.value)} placeholder="e.g. Tomato" className="w-full text-xs font-bold rounded-2xl border px-5 py-4 outline-none bg-gray-50 focus:bg-white focus:border-emerald-600 transition" />
            </label>
            <label className="space-y-2 text-xs font-black uppercase text-[#687970] tracking-wider">Price / kg (₹)
              <input value={cropPrice} onChange={e => setCropPrice(e.target.value)} placeholder="e.g. 24" className="w-full text-xs font-bold rounded-2xl border px-5 py-4 outline-none bg-gray-50 focus:bg-white focus:border-emerald-600 transition" />
            </label>
            <label className="space-y-2 text-xs font-black uppercase text-[#687970] tracking-wider">Stock Available (kg)
              <input value={cropQty} onChange={e => setCropQty(e.target.value)} placeholder="e.g. 500" className="w-full text-xs font-bold rounded-2xl border px-5 py-4 outline-none bg-gray-50 focus:bg-white focus:border-emerald-600 transition" />
            </label>
          </div>

          {grade && (
            <div className="mt-5 rounded-2xl bg-amber-50/50 border border-amber-200/50 p-4.5 text-xs font-extrabold text-amber-900 flex items-center gap-3">
              <span className="shrink-0 bg-amber-400 text-amber-950 p-2 rounded-xl">★</span>
              <div>
                <span className="text-[10px] uppercase tracking-wider text-amber-600 block">Gemini Quality Score</span>
                <span className="text-sm font-black">{grade} Verified</span>
              </div>
            </div>
          )}
          
          <button 
            onClick={publishCrop} 
            disabled={!cropName || !cropPrice || !cropQty}
            className="mt-6 w-full rounded-2xl bg-[#006a3d] hover:bg-[#01522f] py-4 text-xs font-black uppercase tracking-wider text-white shadow-sm transition active:scale-95 disabled:opacity-50"
          >
            Publish Live Listing
          </button>
        </div>
      </div>
    );
  }

  if (view === 'LABOUR') {
    return (
      <div className="space-y-8 animate-in fade-in duration-500">
        <section>
          <h1 className="text-4xl font-extrabold tracking-tight text-emerald-950">Hire Farm Labour</h1>
          <p className="mt-3 text-xl font-medium text-[#687970]">Connect with nearby agricultural laborers instantly for harvest seasons.</p>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Post Job Form */}
          <div className="rounded-[28px] bg-white p-8 shadow-sm ring-1 ring-black/10 lg:col-span-1 h-fit">
            <h2 className="mb-6 text-2xl font-extrabold text-emerald-950">Post Job Listing</h2>
            <div className="grid gap-5">
              <label className="space-y-2 text-xs font-black uppercase text-[#687970] tracking-wider">Job Title
                <input value={labourTitle} onChange={e => setLabourTitle(e.target.value)} className="w-full text-xs rounded-2xl border border-[#dbe2dc] px-5 py-4 font-semibold outline-none focus:border-[#008044] bg-gray-50" placeholder="e.g. Paddy Harvester" />
              </label>
              <label className="space-y-2 text-xs font-black uppercase text-[#687970] tracking-wider">Description
                <textarea value={labourDesc} onChange={e => setLabourDesc(e.target.value)} className="w-full text-xs rounded-2xl border border-[#dbe2dc] px-5 py-4 font-semibold outline-none focus:border-[#008044] bg-gray-50" rows={3} placeholder="Provide job details (lunch, hours...)" />
              </label>
              <label className="space-y-2 text-xs font-black uppercase text-[#687970] tracking-wider">Daily Wage (₹/day)
                <input value={labourWage} onChange={e => setLabourWage(e.target.value)} className="w-full text-xs rounded-2xl border border-[#dbe2dc] px-5 py-4 font-semibold outline-none focus:border-[#008044] bg-gray-50" placeholder="e.g. 500" />
              </label>
              <label className="space-y-2 text-xs font-black uppercase text-[#687970] tracking-wider">Workers Needed
                <select value={labourWorkers} onChange={e => setLabourWorkers(e.target.value)} className="w-full text-xs rounded-2xl border border-[#dbe2dc] bg-gray-50 px-5 py-4 font-semibold outline-none focus:border-[#008044]">
                  {['1', '2', '3', '4', '5', '10', '15'].map(n => <option key={n} value={n}>{n} Workers</option>)}
                </select>
              </label>
              <label className="space-y-2 text-xs font-black uppercase text-[#687970] tracking-wider">Job Date
                <input type="date" value={labourDate} onChange={e => setLabourDate(e.target.value)} className="w-full text-xs rounded-2xl border border-[#dbe2dc] px-5 py-4 font-semibold outline-none focus:border-[#008044] bg-gray-50 text-slate-800" />
              </label>
            </div>
            <div className="mt-7 flex gap-2.5">
              <button onClick={submitLabourRequest} className="flex-1 rounded-2xl bg-[#008b3e] hover:bg-[#007031] px-5 py-4 text-xs font-black uppercase tracking-wider text-white shadow-sm transition active:scale-95 text-center">Post Listing</button>
              <button onClick={() => setView('HOME')} className="px-5 rounded-2xl bg-gray-100 hover:bg-gray-200 text-gray-500 py-4 text-xs font-black uppercase tracking-wider transition active:scale-95">Cancel</button>
            </div>
          </div>

          {/* Listings List */}
          <div className="lg:col-span-2 space-y-6">
            <h2 className="text-2xl font-extrabold text-emerald-950">Active Job Postings</h2>
            
            {myLabour.map(job => (
              <article key={job.id} className="rounded-[28px] bg-white p-6 shadow-sm ring-1 ring-black/10 animate-in fade-in duration-300">
                <div className="mb-5 flex items-start justify-between">
                  <div className="rounded-2xl bg-[#fff7df] p-3 text-[#c19a00] border border-amber-100"><Briefcase className="h-6 w-6" /></div>
                  <div className="flex gap-2">
                    <span className={`rounded-xl px-3 py-1.5 text-xs font-black uppercase tracking-wider ${
                      job.status === 'OPEN' ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-100 text-gray-800'
                    }`}>
                      {job.status}
                    </span>
                    {job.status === 'OPEN' && (
                      <button 
                        onClick={() => onUpdateLabourRequest?.(job.id, { status: 'CLOSED' })}
                        className="bg-red-50 hover:bg-red-100 text-red-600 rounded-xl p-2 active:scale-95 transition-all border border-red-100"
                        title="Close Job"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                </div>
                <div>
                  <h3 className="text-xl font-extrabold text-emerald-950">{job.title}</h3>
                  <p className="text-xs font-semibold text-[#687970] mt-1">{job.description}</p>
                </div>
                <div className="mt-5 grid grid-cols-2 gap-3 border-t border-gray-50 pt-4 text-xs font-extrabold text-slate-500">
                  <span className="flex items-center gap-1.5"><Calendar className="h-4.5 w-4.5 text-emerald-600" /> {job.date}</span>
                  <span>📍 {job.location}</span>
                  <span className="text-emerald-700">💰 ₹{job.dailyWage}/day</span>
                  <span>👥 Needed: {job.workersNeeded} workers</span>
                </div>
              </article>
            ))}

            {!myLabour.length && (
              <div className="rounded-[28px] bg-white p-12 text-center shadow-sm ring-1 ring-black/10">
                <p className="font-bold text-[#687970]">No labor requirements listed. Post a job card on the left to start recruiting.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (view === 'LISTINGS') {
    return (
      <div className="space-y-8 animate-in fade-in duration-500">
        <section>
          <h1 className="text-4xl font-extrabold tracking-tight text-emerald-950">My Listings</h1>
          <p className="mt-3 text-xl font-medium text-[#687970]">Manage your active marketplace produce listings.</p>
        </section>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {myProducts.map(product => (
            <article key={product.id} className="rounded-[28px] bg-white p-6 shadow-sm ring-1 ring-black/10">
              <div className="flex gap-4 items-center mb-4">
                <div className="rounded-2xl bg-[#e9f4f0] p-3 text-[#006a3d] border border-emerald-100">
                  {product.image ? <img src={product.image} className="h-10 w-10 rounded-xl object-cover" /> : <Sprout className="h-7 w-7" />}
                </div>
                <div>
                  <h3 className="text-lg font-extrabold text-emerald-950">{product.name}</h3>
                  <span className="inline-block bg-emerald-50 text-emerald-700 text-[10px] font-black uppercase px-2 py-0.5 rounded border border-emerald-100/50 mt-1">{product.description || 'Verified Quality'}</span>
                </div>
              </div>
              <div className="flex justify-between items-center border-t border-gray-50 pt-4 text-xs font-bold text-slate-500">
                <span>Stock: {product.quantityAvailable} kg</span>
                <span className="text-sm font-black text-emerald-800">₹{product.pricePerKg}/kg</span>
              </div>
            </article>
          ))}

          {!myProducts.length && (
            <div className="col-span-full rounded-[28px] bg-white p-12 text-center shadow-sm ring-1 ring-black/10">
              <p className="font-bold text-[#687970]">No crops listed. Scan a picture to sell your harvest direct to consumers.</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  const quickActions = [
    { label: 'Sell Crop', icon: Sprout, view: 'SELL', color: 'bg-[#4d9659]' },
    { label: 'Hire Labour', icon: Users, view: 'LABOUR', color: 'bg-[#d8a900]' },
    { label: 'Transport', icon: Truck, view: 'TRANSPORT', color: 'bg-[#5b8ee6]' },
    { label: 'My Listings', icon: Package, view: 'LISTINGS', color: 'bg-[#bc3f86]' },
    { label: 'Profile', icon: User, view: 'PROFILE', color: 'bg-[#46534e]' },
  ] as const;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <section>
        <p className="text-sm font-semibold text-[#7a8780]">Welcome back</p>
        <h1 className="text-4xl font-extrabold tracking-tight text-emerald-950">{user.name || 'Rajesh Kumar'}</h1>
      </section>

      <section className="grid gap-6 lg:grid-cols-[390px_1fr]">
        {/* Wallet */}
        <div className="rounded-[28px] bg-[#55995c] p-6 text-white shadow-lg flex flex-col justify-between">
          <div className="flex items-center gap-4">
            <div className="rounded-2xl bg-white/15 p-4"><Wallet className="h-7 w-7" /></div>
            <div>
              <p className="text-sm font-semibold text-white/80">Wallet Balance</p>
              <h2 className="text-3xl font-extrabold">₹{walletBalance.toLocaleString('en-IN')}</h2>
            </div>
          </div>
          <button className="mt-9 w-full rounded-2xl bg-white py-4 font-extrabold text-[#55995c] hover:bg-gray-50 active:scale-95 transition-all shadow-sm">Withdraw Funds</button>
        </div>

        {/* Quick Actions Panel */}
        <div className="rounded-[28px] bg-white p-7 shadow-sm ring-1 ring-black/5">
          <h2 className="mb-6 text-lg font-extrabold text-emerald-950">Quick Actions</h2>
          <div className="grid grid-cols-3 gap-5 sm:grid-cols-5">
            {quickActions.map(action => {
              const Icon = action.icon;
              return (
                <button key={action.label} onClick={() => setView(action.view as View)} className="flex flex-col items-center gap-3 active:scale-95 transition-all group">
                  <span className={`flex h-14 w-14 items-center justify-center rounded-2xl text-white shadow-sm hover:scale-105 transition-all ${action.color}`}><Icon className="h-7 w-7 group-hover:rotate-6 transition-transform" /></span>
                  <span className="text-xs font-extrabold uppercase text-slate-800 tracking-wider text-center leading-tight">{action.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Stats Cards */}
      <section className="grid gap-5 md:grid-cols-4">
        <StatCard label="Active Crops" value={myProducts.length} sub="Direct retail listings" icon={Sprout} tint="bg-[#e8f4ee] text-[#4d9659]" />
        <StatCard label="Labour Job Cards" value={myLabour.length} sub="Workers contracted" icon={Users} tint="bg-[#fff7df] text-[#c19a00]" />
        <StatCard label="Transport Contracts" value={myTransport.filter(r => r.status !== 'COMPLETED').length} sub="Active transits" icon={Truck} tint="bg-[#eef5ff] text-[#5b8ee6]" />
        <StatCard label="Buyer Requests" value={myOrders.length} sub={`₹${(totalEarnings).toLocaleString('en-IN')} total earnings`} icon={Package} tint="bg-[#fff0f7] text-[#bc3f86]" />
      </section>

      {/* Recent Activity and Pending Orders Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="rounded-[28px] bg-white p-7 shadow-sm ring-1 ring-black/5 lg:col-span-1 h-fit">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="font-extrabold text-emerald-950">Recent Activity</h2>
            <button className="text-sm font-bold text-[#4d9659] hover:underline">View All</button>
          </div>
          {[
            ['Order #1247 confirmed by buyer', '2 min ago', Package],
            ['Transport booked for tomorrow 8 AM', '1 hr ago', Truck],
            ['₹4,500 credited to your wallet', '3 hr ago', IndianRupee],
          ].map(([title, time, Icon]: any) => (
            <div key={title} className="flex items-center gap-4 py-4 border-b border-gray-50/50 last:border-none">
              <span className="rounded-2xl bg-[#f0f7f2] p-3 text-[#4d9659]"><Icon className="h-5 w-5" /></span>
              <div className="flex-1">
                <p className="font-bold text-slate-800 text-xs">{title}</p>
                <p className="text-sm text-[#7a8780]">{time}</p>
              </div>
              <ChevronRight className="h-5 w-5 text-[#7a8780]" />
            </div>
          ))}
        </section>

        {/* Incoming buyer deals */}
        <section className="lg:col-span-2 space-y-6">
          <h2 className="text-2xl font-extrabold text-emerald-950">Pending Buyer Purchases</h2>
          {myOrders.filter(o => o.status === 'PENDING').map(order => (
            <div key={order.id} className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-black/5 animate-in slide-in-from-bottom duration-300">
              <h3 className="text-lg font-black text-emerald-950">Order #{order.id}</h3>
              <p className="mt-2 text-xs font-semibold text-[#687970]">
                New wholesale offer from <span className="font-black text-slate-800">{order.consumerName}</span> for{' '}
                {order.items.map(item => `${item.name} (${item.quantity} kg)`).join(', ')}.
              </p>
              <div className="mt-5 flex gap-2.5">
                <button onClick={() => onUpdateOrder(order.id, 'ACCEPTED')} className="rounded-xl bg-emerald-600 hover:bg-emerald-500 font-extrabold text-white px-5 py-3 text-xs uppercase tracking-wider shadow-sm active:scale-95 transition-all">Accept Offer</button>
                <button onClick={() => onUpdateOrder(order.id, 'REJECTED')} className="rounded-xl bg-red-50 hover:bg-red-100 font-extrabold text-red-600 px-5 py-3 text-xs uppercase tracking-wider active:scale-95 transition-all">Reject</button>
              </div>
            </div>
          ))}
          {!myOrders.filter(o => o.status === 'PENDING').length && (
            <div className="rounded-[28px] bg-white p-12 text-center shadow-sm ring-1 ring-black/10">
              <p className="font-bold text-[#687970]">No pending wholesale buyer requests at the moment.</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
