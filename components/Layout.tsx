import React from 'react';
import { Leaf, LogOut, HeartHandshake } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  userRole?: string;
  userName?: string;
  onLogout: () => void;
  title: string;
}

export const Layout: React.FC<LayoutProps> = ({ children, userRole, userName, onLogout, title }) => {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-emerald-950/85 backdrop-blur-xl text-white border-b border-emerald-500/10 sticky top-0 z-50 shadow-md">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-3 group cursor-pointer">
            <div className="bg-gradient-to-tr from-emerald-500 to-teal-400 p-2 rounded-2xl shadow-[0_0_20px_rgba(16,185,129,0.35)] group-hover:rotate-12 transition-all duration-300">
               <Leaf className="text-emerald-950 h-5 w-5 fill-current" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-emerald-400 to-teal-200 bg-clip-text text-transparent">BACK BONE</h1>
              <p className="text-[10px] text-emerald-400/85 font-black uppercase tracking-wider leading-none mt-0.5">{title}</p>
            </div>
          </div>
          
          {userRole && (
            <div className="flex items-center gap-4 animate-in fade-in duration-500">
              <div className="hidden md:block text-right">
                <p className="text-sm font-bold text-gray-100">{userName}</p>
                <p className="text-[10px] text-emerald-400 font-extrabold tracking-widest uppercase">{userRole}</p>
              </div>
              <button 
                onClick={onLogout}
                className="p-2.5 bg-white/5 hover:bg-red-500/15 border border-white/10 hover:border-red-500/30 rounded-xl transition-all duration-300 group"
                title="Logout"
              >
                <LogOut size={16} className="text-emerald-300 group-hover:text-red-400 transition-colors" />
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow p-4 md:p-8 max-w-7xl mx-auto w-full animate-in fade-in duration-700">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-emerald-950/90 backdrop-blur-md text-emerald-200 border-t border-emerald-500/10 py-8 mt-auto">
        <div className="max-w-7xl mx-auto px-6 text-center space-y-3">
          <div className="flex justify-center items-center gap-2 text-emerald-400">
            <HeartHandshake size={16} />
            <span className="text-xs font-black uppercase tracking-wider">Zero Data Leakage Protocol &middot; Farm to Table Nexus</span>
          </div>
          <p className="text-xs text-emerald-300/60 font-medium">&copy; {new Date().getFullYear()} BACK BONE. Empowering farmers and nourishing communities.</p>
        </div>
      </footer>
    </div>
  );
};