import React from 'react';
import { Search, CreditCard, User, Gavel, ShieldCheck, Settings, Calculator, LogIn, Home } from 'lucide-react';

interface NavbarProps {
  onNavigate: (page: string) => void;
  currentPage: string;
  isLoggedIn?: boolean;
}

const Navbar: React.FC<NavbarProps> = ({ onNavigate, currentPage, isLoggedIn = true }) => {
  // Navigation items removed as per user request to simplify the interface
  const navItems: any[] = [];

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm backdrop-blur-md bg-white/90">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo - Returns to Hub */}
          <div className="flex items-center cursor-pointer group" onClick={() => onNavigate('landing')}>
            <div className="bg-blue-600 p-2.5 rounded-xl mr-4 group-hover:rotate-12 transition-transform shadow-xl shadow-blue-600/30">
              <Gavel className="h-6 w-6 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="text-2xl font-black tracking-tight text-slate-900 leading-none">LawSearch<span className="text-blue-600">Pro</span></span>
              <span className="text-[9px] uppercase font-black text-slate-400 tracking-[0.2em] mt-1.5">Elite Intelligence Platform</span>
            </div>
          </div>
          
          {/* Desktop Links - Empty container */}
          <div className="hidden lg:flex items-center space-x-2">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`flex items-center text-sm font-black uppercase tracking-widest transition-all px-5 py-2.5 rounded-2xl ${
                  currentPage === item.id 
                  ? 'text-blue-600 bg-blue-50' 
                  : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <item.icon className="h-4 w-4 mr-2" />
                {item.label}
              </button>
            ))}
          </div>

          {/* Right Actions */}
          <div className="flex items-center space-x-4">
            {isLoggedIn ? (
              <button 
                onClick={() => onNavigate('profile')}
                className={`flex items-center px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-widest transition-all border-2 shadow-sm ${
                  currentPage === 'profile' 
                  ? 'bg-blue-600 text-white border-blue-600' 
                  : 'bg-white text-slate-700 border-slate-100 hover:border-blue-600 hover:text-blue-600'
                }`}
              >
                <User className="h-4 w-4 mr-2.5" />
                Account Management
              </button>
            ) : (
              <button 
                onClick={() => onNavigate('auth')}
                className="bg-slate-900 text-white px-8 py-3 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-slate-800 transition-all shadow-xl shadow-slate-900/20 flex items-center"
              >
                <LogIn className="h-4 w-4 mr-2.5" />
                Auth
              </button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;