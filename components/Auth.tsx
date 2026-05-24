import React, { useState } from 'react';
import { Leaf, Tractor, ShoppingBag, Truck, Crosshair, ShieldCheck, Settings, RefreshCw, MapPin, Smartphone, ArrowRight, User as UserIcon } from 'lucide-react';
import { Role, User, VehicleType } from '../types';
import { apiService } from '../services/apiService';

interface AuthProps {
  onLogin: (user: User) => void;
  onAdminLogin: () => void;
}

export const Auth: React.FC<AuthProps> = ({ onLogin, onAdminLogin }) => {
  const [isRegistering, setIsRegistering] = useState(false);
  const [activeRole, setActiveRole] = useState<Role>('CONSUMER');
  
  // Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [village, setVillage] = useState('');
  
  // Location State
  const [location, setLocation] = useState<{lat: number, lng: number, address: string} | null>(null);
  const [locLoading, setLocLoading] = useState(false);

  // Delivery Vehicle State
  const [vehicleType, setVehicleType] = useState<VehicleType>('Bike');
  const [vehicleName, setVehicleName] = useState('');
  const [vehicleNumber, setVehicleNumber] = useState('');
  
  // Error State
  const [error, setError] = useState('');

  // Admin State
  const [showAdmin, setShowAdmin] = useState(false);
  const [adminId, setAdminId] = useState('');
  const [adminPass, setAdminPass] = useState('');

  const detectLocation = () => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser");
      return;
    }
    setLocLoading(true);
    setError('');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const mockAddress = position.coords.latitude > 12.9 ? "Tumkur Hub" : "Sira Junction";
        setLocation({ lat: position.coords.latitude, lng: position.coords.longitude, address: mockAddress });
        setVillage(mockAddress);
        setLocLoading(false);
      },
      () => {
        setError("Location access denied. Please type your village manually.");
        setLocLoading(false);
      }
    );
  };

  const handleRegister = async () => {
    setError('');
    if (!name || !email || !phone || !password) {
      setError("Please fill in all required fields.");
      return;
    }

    try {
      const user = await apiService.login(email, activeRole, name);
      onLogin(user);
    } catch (e) {
      setError("Registration failed. Please try again.");
    }
  };

  const handleLogin = async () => {
    setError('');
    if (!email || !password) {
      setError("Please enter email and password.");
      return;
    }
    
    try {
      const user = await apiService.login(email, undefined);
      onLogin(user);
    } catch (e) {
      setError("Login failed. Check your connection.");
    }
  };

  const handleAdminSubmit = () => {
    if (adminId === 'mangalore' && adminPass === 'bangalore') onAdminLogin();
    else setError("Invalid Admin Credentials");
  };

  if (showAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-slate-950 relative overflow-hidden">
        {/* Futuristic Background Gradients */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-[100px] pointer-events-none"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-teal-500/10 rounded-full blur-[100px] pointer-events-none"></div>
        
        <div className="bg-slate-900/80 backdrop-blur-xl border border-white/5 p-8 md:p-12 rounded-[2.5rem] shadow-2xl w-full max-w-md relative z-10 animate-in zoom-in-95 duration-300">
           <div className="flex justify-center mb-6">
             <div className="bg-emerald-500/10 border border-emerald-500/20 p-4 rounded-3xl animate-pulse-ring">
                <ShieldCheck className="w-10 h-10 text-emerald-400" />
             </div>
           </div>
           
           <h2 className="text-2xl font-black text-center mb-2 text-white tracking-tight uppercase">Control Center</h2>
           <p className="text-center text-[10px] text-gray-500 font-bold uppercase tracking-widest mb-8">System Nexus Terminal</p>
           
           <div className="space-y-4">
             <input 
               type="text" 
               placeholder="Admin ID" 
               value={adminId} 
               onChange={e => setAdminId(e.target.value)} 
               className="w-full px-5 py-4 bg-slate-950 border border-white/5 rounded-2xl font-mono text-sm text-white focus:ring-2 focus:ring-emerald-500 outline-none transition-all placeholder:text-gray-600" 
             />
             <input 
               type="password" 
               placeholder="Secure Key" 
               value={adminPass} 
               onChange={e => setAdminPass(e.target.value)} 
               className="w-full px-5 py-4 bg-slate-950 border border-white/5 rounded-2xl font-mono text-sm text-white focus:ring-2 focus:ring-emerald-500 outline-none transition-all placeholder:text-gray-600" 
             />
             
             {error && <p className="text-red-400 text-xs font-bold uppercase text-center mt-2 animate-bounce">{error}</p>}
             
             <button 
               onClick={handleAdminSubmit} 
               className="w-full bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white py-4 rounded-2xl font-extrabold uppercase tracking-widest text-xs transition-all active:scale-[0.98] shadow-lg shadow-emerald-500/20 mt-4"
             >
               Initialize Terminal
             </button>
             
             <button 
               onClick={() => setShowAdmin(false)} 
               className="w-full text-gray-400 text-xs font-bold uppercase tracking-widest py-2 hover:text-gray-200 transition-colors mt-2"
             >
               Return Home
             </button>
           </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 relative">
      
      {/* Dynamic Header */}
      <div className="text-center mb-10 animate-in slide-in-from-top-10 duration-700">
        <div className="inline-flex items-center justify-center bg-white/60 backdrop-blur-md p-5 rounded-[2rem] shadow-xl border border-white mb-5 animate-float hover:scale-105 transition-transform cursor-pointer">
          <Leaf className="w-12 h-12 text-emerald-600 fill-emerald-500/10" />
        </div>
        <h1 className="text-4xl font-extrabold text-emerald-950 tracking-tighter mb-1.5">
          <strong>BACK BONE</strong>
        </h1>
        <p className="text-emerald-700 font-black uppercase tracking-[0.25em] text-[10px] bg-emerald-500/10 px-4 py-1.5 rounded-full inline-block">
          <strong>Integrated Rural Digital Platform</strong>
        </p>
      </div>

      {/* Main Glass Panel */}
      <div className="glass-card rounded-[3rem] w-full max-w-md overflow-hidden relative shadow-2xl border border-white">
        <div className="flex p-2 bg-white/40 m-6 rounded-2xl border border-white/40">
          <button 
            onClick={() => setIsRegistering(false)} 
            className={`flex-1 py-3.5 font-extrabold text-xs uppercase tracking-wider rounded-xl transition-all duration-300 ${!isRegistering ? 'bg-gradient-to-r from-emerald-600 to-emerald-700 text-white shadow-md scale-100' : 'text-emerald-900/60 hover:text-emerald-900 scale-95'}`}
          >
            Login
          </button>
          <button 
            onClick={() => setIsRegistering(true)} 
            className={`flex-1 py-3.5 font-extrabold text-xs uppercase tracking-wider rounded-xl transition-all duration-300 ${isRegistering ? 'bg-gradient-to-r from-emerald-600 to-emerald-700 text-white shadow-md scale-100' : 'text-emerald-900/60 hover:text-emerald-900 scale-95'}`}
          >
            Register
          </button>
        </div>

        <div className="px-8 pb-10 transition-all duration-500">
          {isRegistering && (
            <div className="mb-6 animate-in slide-in-from-left-4 duration-300">
              <div className="flex gap-2.5">
                {[
                  { id: 'CONSUMER', icon: ShoppingBag, label: 'Buyer' },
                  { id: 'FARMER', icon: Tractor, label: 'Farmer' },
                  { id: 'DELIVERY', icon: Truck, label: 'Driver' }
                ].map((role) => (
                  <button 
                    key={role.id} 
                    onClick={() => { setActiveRole(role.id as Role); setVillage(''); }} 
                    className={`flex-1 py-3.5 flex flex-col items-center rounded-2xl border transition-all duration-300 ${activeRole === role.id ? 'bg-emerald-600 text-white border-emerald-600 shadow-md scale-105' : 'border-white/50 bg-white/20 text-emerald-900/60 hover:bg-white/40'}`}
                  >
                    <role.icon size={20} className={`mb-1.5 ${activeRole === role.id ? 'animate-bounce' : ''}`} />
                    <span className="text-[9px] font-extrabold uppercase tracking-widest">{role.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-4">
            {isRegistering ? (
              <>
                <input 
                  type="text" 
                  placeholder="Full Name" 
                  value={name} 
                  onChange={e => setName(e.target.value)} 
                  className="w-full px-5 py-4 bg-white/60 border border-white/60 rounded-2xl text-sm font-semibold focus:ring-2 focus:ring-emerald-500 focus:bg-white outline-none transition-all placeholder:text-emerald-950/30" 
                />
                
                <input 
                  type="email" 
                  placeholder="Email Address" 
                  value={email} 
                  onChange={e => setEmail(e.target.value)} 
                  className="w-full px-5 py-4 bg-white/60 border border-white/60 rounded-2xl text-sm font-semibold focus:ring-2 focus:ring-emerald-500 focus:bg-white outline-none transition-all placeholder:text-emerald-950/30" 
                />
                
                <div className="relative">
                  <Smartphone className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-600/50 w-4.5 h-4.5" />
                  <input 
                    type="tel" 
                    placeholder="Mobile Number" 
                    value={phone} 
                    onChange={e => setPhone(e.target.value)} 
                    className="w-full pl-11 pr-5 py-4 bg-white/60 border border-white/60 rounded-2xl text-sm font-semibold focus:ring-2 focus:ring-emerald-500 focus:bg-white outline-none transition-all placeholder:text-emerald-950/30" 
                  />
                </div>
                
                <input 
                  type="password" 
                  placeholder="Create Password" 
                  value={password} 
                  onChange={e => setPassword(e.target.value)} 
                  className="w-full px-5 py-4 bg-white/60 border border-white/60 rounded-2xl text-sm font-semibold focus:ring-2 focus:ring-emerald-500 focus:bg-white outline-none transition-all placeholder:text-emerald-950/30" 
                />
                
                {(activeRole === 'FARMER' || activeRole === 'CONSUMER') && (
                  <div className="space-y-2">
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-500 w-4.5 h-4.5 animate-pulse" />
                        <input 
                          type="text" 
                          placeholder={activeRole === 'FARMER' ? "Village / Farm Name" : "Delivery Village"} 
                          value={village} 
                          onChange={e => setVillage(e.target.value)} 
                          className="w-full pl-11 pr-5 py-4 bg-white/60 border border-white/60 rounded-2xl text-sm font-semibold focus:ring-2 focus:ring-emerald-500 focus:bg-white outline-none transition-all placeholder:text-emerald-950/30" 
                        />
                      </div>
                      <button 
                        onClick={detectLocation} 
                        className="px-4.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-600 border border-emerald-200/50 rounded-2xl active:scale-95 transition-all shadow-sm flex items-center justify-center shrink-0"
                        title="Detect Geolocation"
                      >
                        {locLoading ? <RefreshCw className="animate-spin w-4 h-4" /> : <Crosshair size={18} />}
                      </button>
                    </div>
                  </div>
                )}

                {activeRole === 'DELIVERY' && (
                  <div className="space-y-3 p-4 bg-white/30 rounded-2xl border border-white/40 animate-in fade-in duration-300">
                    <div className="flex gap-2">
                      {(['Bike', 'Auto', 'Truck'] as VehicleType[]).map(v => (
                        <button 
                          key={v} 
                          onClick={() => setVehicleType(v)} 
                          className={`flex-1 py-2 rounded-xl text-[10px] font-extrabold uppercase tracking-wider border transition-all ${vehicleType === v ? 'bg-emerald-900 border-emerald-900 text-white shadow-sm' : 'bg-white/40 border-white/50 text-emerald-900/60'}`}
                        >
                          {v}
                        </button>
                      ))}
                    </div>
                    <input 
                      type="text" 
                      placeholder="Vehicle Name (e.g. Splendor)" 
                      value={vehicleName} 
                      onChange={e => setVehicleName(e.target.value)} 
                      className="w-full px-4 py-3 bg-white/60 border border-white/60 rounded-xl text-sm font-semibold focus:ring-2 focus:ring-emerald-500 focus:bg-white outline-none" 
                    />
                    <input 
                      type="text" 
                      placeholder="Vehicle Registration No." 
                      value={vehicleNumber} 
                      onChange={e => setVehicleNumber(e.target.value)} 
                      className="w-full px-4 py-3 bg-white/60 border border-white/60 rounded-xl text-sm font-semibold focus:ring-2 focus:ring-emerald-500 focus:bg-white outline-none" 
                    />
                  </div>
                )}

                <button 
                  onClick={handleRegister} 
                  className="w-full bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg shadow-emerald-900/10 mt-6 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                >
                  Create Secure Account <ArrowRight size={14}/>
                </button>
              </>
            ) : (
              <>
                <input 
                  type="email" 
                  placeholder="Email Address" 
                  value={email} 
                  onChange={e => setEmail(e.target.value)} 
                  className="w-full px-5 py-4 bg-white/60 border border-white/60 rounded-2xl text-sm font-semibold focus:ring-2 focus:ring-emerald-500 focus:bg-white outline-none transition-all placeholder:text-emerald-950/30" 
                />
                
                <input 
                  type="password" 
                  placeholder="Password" 
                  value={password} 
                  onChange={e => setPassword(e.target.value)} 
                  className="w-full px-5 py-4 bg-white/60 border border-white/60 rounded-2xl text-sm font-semibold focus:ring-2 focus:ring-emerald-500 focus:bg-white outline-none transition-all placeholder:text-emerald-950/30" 
                />
                
                <button 
                  onClick={handleLogin} 
                  className="w-full bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg shadow-emerald-900/10 mt-6 active:scale-[0.98] transition-all"
                >
                  Unlock Dashboard
                </button>
              </>
            )}

            {error && (
              <p className="bg-red-500/10 border border-red-500/20 text-red-700 p-4 rounded-2xl text-[10px] font-black uppercase text-center mt-4">
                {error}
              </p>
            )}
          </div>
        </div>
      </div>
      
      <button 
        onClick={() => setShowAdmin(true)} 
        className="mt-8 text-emerald-800/40 hover:text-emerald-800 transition-all text-[10px] font-extrabold uppercase tracking-widest flex items-center gap-2"
      >
        <Settings size={12} /> Marketplace Control Panel
      </button>
    </div>
  );
};
