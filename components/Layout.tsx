import React from 'react';
import { Bell, Briefcase, Globe2, Home, Leaf, LogOut, Menu, ShoppingBasket, Truck, User, Languages } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  userRole?: string;
  userName?: string;
  onLogout: () => void;
  title: string;
  currentView?: string;
  onViewChange?: (view: string) => void;
}

const roleNavItems: Record<string, { label: string; view: string; icon: any }[]> = {
  FARMER: [
    { label: 'Home', view: 'HOME', icon: Home },
    { label: 'Sell Crop', view: 'SELL', icon: Leaf },
    { label: 'Logistics', view: 'TRANSPORT', icon: Truck },
    { label: 'Labour', view: 'LABOUR', icon: Briefcase },
    { label: 'Listings', view: 'LISTINGS', icon: ShoppingBasket }
  ],
  CONSUMER: [
    { label: 'Marketplace', view: 'MARKET', icon: ShoppingBasket },
    { label: 'My Orders', view: 'ORDERS', icon: Home }
  ],
  DELIVERY: [
    { label: 'Available Jobs', view: 'AVAILABLE', icon: Truck },
    { label: 'My Jobs', view: 'MY', icon: Home }
  ]
};

export const Layout: React.FC<LayoutProps> = ({ 
  children, 
  userRole, 
  userName, 
  onLogout,
  currentView = 'HOME',
  onViewChange
}) => {
  const activeRole = userRole || 'FARMER';
  const navItems = roleNavItems[activeRole] || [];

  return (
    <div className="min-h-screen bg-[#f8f8f4] text-[#071b12]">
      <header className="sticky top-0 z-50 border-b border-[#dde4dc] bg-[#fbfbf7]/95 backdrop-blur">
        <div className="mx-auto flex h-[88px] max-w-7xl items-center justify-between px-5 md:h-[76px] md:px-8">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#008d3f] to-[#b8aa00] text-white shadow-sm md:h-10 md:w-10">
              <Leaf className="h-7 w-7 md:h-5 md:w-5" />
            </div>
            <div>
              <div className="text-2xl font-extrabold tracking-tight md:text-lg">BACK BONE</div>
              <div className="text-sm font-semibold text-[#6c8177] md:hidden">ರೈತರ ಬೆನ್ನೆಲುಬು</div>
            </div>
          </div>

          {/* Desktop Navigation Tabs */}
          {userRole && (
            <nav className="hidden items-center gap-7 text-sm font-extrabold text-[#6d746f] md:flex">
              {navItems.map(item => (
                <button 
                  key={item.view} 
                  onClick={() => onViewChange?.(item.view)}
                  className={`transition-colors py-2 px-3 rounded-xl hover:bg-[#eef3ed] hover:text-[#006a3d] ${currentView === item.view ? 'text-[#006a3d] bg-[#e3efea]' : ''}`}
                >
                  {item.label}
                </button>
              ))}
            </nav>
          )}

          {/* User Info / Logout */}
          <div className="hidden items-center gap-4 md:flex">
            {userRole ? (
              <>
                <div className="text-right">
                  <div className="text-sm font-extrabold">{userName}</div>
                  <div className="text-[10px] font-bold uppercase tracking-widest text-[#6b8175]">{userRole}</div>
                </div>
                <button 
                  onClick={onLogout} 
                  className="rounded-2xl bg-red-50 hover:bg-red-100 text-red-600 px-5 py-3 text-sm font-extrabold shadow-sm transition-all active:scale-95 flex items-center gap-2"
                >
                  <LogOut size={16} /> Log Out
                </button>
              </>
            ) : (
              <>
                <button onClick={onLogout} className="rounded-xl px-3 py-2 text-sm font-bold hover:bg-[#eef3ed]">Log In</button>
                <button onClick={onLogout} className="rounded-xl bg-[#4d9659] px-5 py-3 text-sm font-extrabold text-white shadow-sm">Get Started</button>
              </>
            )}
          </div>

          {/* Mobile Quick Action Tools */}
          <div className="flex items-center gap-4 md:hidden">
            <Languages className="h-6 w-6 text-[#6a8176]" />
            {userRole && (
              <button 
                onClick={onLogout} 
                title="Logout" 
                className="text-red-500 hover:text-red-700 bg-red-50 p-2.5 rounded-xl border border-red-100 active:scale-95 transition-all"
              >
                <LogOut className="h-5 w-5" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="mx-auto min-h-[calc(100vh-88px)] w-full max-w-7xl px-5 pb-28 pt-8 md:px-8 md:pb-10 md:pt-12">
        <div className="mb-7 hidden justify-end gap-4 md:flex">
          <button className="relative rounded-2xl bg-white p-3 shadow-sm ring-1 ring-black/5">
            <Bell className="h-5 w-5" />
            <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-600 text-[10px] font-bold text-white">3</span>
          </button>
          <button className="rounded-2xl bg-[#eef6ef] p-3 text-[#4d9659] shadow-sm ring-1 ring-black/5">
            <Globe2 className="h-5 w-5" />
          </button>
        </div>
        {children}
      </main>

      {/* Mobile Bottom Navigation Bar (Now fully functional!) */}
      {userRole && (
        <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-[#dde4dc] bg-[#fbfbf7]/95 backdrop-blur-md px-4 py-2 md:hidden shadow-lg animate-in slide-in-from-bottom duration-300">
          <div className={`mx-auto grid max-w-md gap-1`} style={{ gridTemplateColumns: `repeat(${navItems.length}, minmax(0, 1fr))` }}>
            {navItems.map(item => {
              const Icon = item.icon;
              const isActive = currentView === item.view;
              return (
                <button 
                  key={item.view} 
                  onClick={() => onViewChange?.(item.view)}
                  className={`flex flex-col items-center gap-1 rounded-2xl px-2 py-2 text-[10px] font-extrabold uppercase tracking-wider transition-all active:scale-95 ${isActive ? 'bg-[#e3efea] text-[#006a3d]' : 'text-[#6a8176]'}`}
                >
                  <Icon className="h-5 w-5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
};
