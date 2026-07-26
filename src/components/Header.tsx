import React, { useState, useEffect } from 'react';
import { 
  Store, 
  Tv, 
  Receipt, 
  History, 
  PauseCircle, 
  Bell, 
  LogOut, 
  PlusCircle, 
  Search, 
  HelpCircle,
  Menu,
  ToggleLeft
} from 'lucide-react';
import logoImg from '../assets/images/mengji_bird_logo_1784280274457.jpg';

import { RestaurantDetails } from '../types';

interface HeaderProps {
  onNewOrder: () => void;
  onNavigate: (view: 'live' | 'tables' | 'billing' | 'operations' | 'reports', subTool?: 'grid' | 'item_off' | 'expense' | 'cash_flow' | 'restaurant') => void;
  onLogout: () => void;
  currentView: string;
  totalOrders: number;
  preparingCount?: number;
  readyCount?: number;
  onSearchBill: (billNo: string) => void;
  onSearchKot: (kotNo: string) => void;
  onToggleSidebar: () => void;
  restaurantDetails?: RestaurantDetails;
}

export default function Header({
  onNewOrder,
  onNavigate,
  onLogout,
  currentView,
  totalOrders,
  preparingCount = 0,
  readyCount = 0,
  onSearchBill,
  onSearchKot,
  onToggleSidebar,
  restaurantDetails
}: HeaderProps) {
  const [billQuery, setBillQuery] = useState('');
  const [kotQuery, setKotQuery] = useState('');
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleBillSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchBill(billQuery);
  };

  const handleKotSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchKot(kotQuery);
  };

  return (
    <header className="bg-[#013a63] text-white h-14 px-4 flex items-center justify-between shadow-md select-none sticky top-0 z-40">
      {/* Left section: Drawer and Platform Logo */}
      <div className="flex items-center space-x-3">
        <button 
          onClick={onToggleSidebar}
          className="p-1.5 hover:bg-white/10 rounded-md transition-colors"
          id="sidebar-toggle"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center space-x-2">
          <div className="bg-white p-0.5 rounded-md flex items-center justify-center shadow-md overflow-hidden w-8 h-8">
            <img 
              src={logoImg} 
              alt="Sky Bird Logo" 
              className="w-full h-full object-contain rounded-sm"
              referrerPolicy="no-referrer"
              id="header-logo-image"
            />
          </div>
          <span className="text-sm font-black tracking-widest text-white animate-pulse">
            {restaurantDetails?.name || "RESTAURANT"}
          </span>
        </div>

        {/* Quick Order Buttons */}
        <button
          onClick={onNewOrder}
          className="bg-white text-[#013a63] px-3 py-1 rounded-md text-xs font-bold hover:bg-gray-100 flex items-center space-x-1 shadow transition-transform active:scale-95"
          id="btn-new-order"
        >
          <PlusCircle className="w-4 h-4 text-[#013a63]" />
          <span>New Order</span>
        </button>

        {/* Search Inputs */}
        <div className="hidden md:flex items-center space-x-2 text-xs">
          <form onSubmit={handleBillSearch} className="relative">
            <input
              type="text"
              placeholder="Q Bill No"
              value={billQuery}
              onChange={(e) => setBillQuery(e.target.value)}
              className="bg-white/10 hover:bg-white/15 focus:bg-white focus:text-gray-900 px-3 py-1.5 pl-7 rounded-md w-28 transition-all text-white placeholder-white/60 focus:outline-none"
            />
            <Search className="w-3.5 h-3.5 absolute left-2 top-2 text-white/70 pointer-events-none" />
          </form>

          <form onSubmit={handleKotSearch} className="relative">
            <input
              type="text"
              placeholder="Q KOT No"
              value={kotQuery}
              onChange={(e) => setKotQuery(e.target.value)}
              className="bg-white/10 hover:bg-white/15 focus:bg-white focus:text-gray-900 px-3 py-1.5 pl-7 rounded-md w-28 transition-all text-white placeholder-white/60 focus:outline-none"
            />
            <Search className="w-3.5 h-3.5 absolute left-2 top-2 text-white/70 pointer-events-none" />
          </form>
        </div>
      </div>

      {/* Right navigation menu */}
      <div className="flex items-center space-x-1">
        <div className="hidden md:flex items-center space-x-1">
          <button
            onClick={() => onNavigate('operations')}
            className={`flex flex-col items-center justify-center px-2 lg:px-3 py-1 rounded-md transition-all ${
              currentView === 'operations' ? 'bg-white/15 text-[#f5ba31]' : 'hover:bg-white/10 text-white/90'
            }`}
            id="nav-item-on-off"
          >
            <ToggleLeft className="w-4 h-4 mb-0.5" />
            <span className="text-[10px] font-medium hidden lg:block">Item On/Off</span>
          </button>

          <button
            onClick={() => onNavigate('tables')}
            className={`flex flex-col items-center justify-center px-2 lg:px-3 py-1 rounded-md transition-all ${
              currentView === 'tables' ? 'bg-white/15 text-[#f5ba31]' : 'hover:bg-white/10 text-white/90'
            }`}
            id="nav-store"
          >
            <Store className="w-4 h-4 mb-0.5" />
            <span className="text-[10px] font-medium hidden lg:block">Store Floor</span>
          </button>

          <button
            onClick={() => onNavigate('live')}
            className={`flex flex-col items-center justify-center px-2 lg:px-3 py-1 rounded-md transition-all ${
              currentView === 'live' ? 'bg-white/15 text-[#f5ba31]' : 'hover:bg-white/10 text-white/90'
            }`}
            id="nav-live-view"
          >
            <div className="relative">
              <Tv className="w-4 h-4 mb-0.5" />
              {totalOrders > 0 && (
                <span className="absolute -top-1.5 -right-2 bg-red-600 text-white text-[8px] font-black w-4 h-4 rounded-full flex items-center justify-center border border-[#013a63]">
                  {totalOrders}
                </span>
              )}
            </div>
            <div className="flex flex-col items-center leading-none">
              <span className="text-[10px] font-medium hidden lg:block">Live View</span>
              {(preparingCount > 0 || readyCount > 0) && (
                <div className="flex items-center space-x-1.5 mt-0.5 text-[8px] font-bold leading-none select-none">
                  <span className="text-amber-400">P:{preparingCount}</span>
                  <span className="text-green-400">R:{readyCount}</span>
                </div>
              )}
            </div>
          </button>

          <button
            onClick={() => onNavigate('billing')}
            className={`flex flex-col items-center justify-center px-2 lg:px-3 py-1 rounded-md transition-all ${
              currentView === 'billing' ? 'bg-white/15 text-[#f5ba31]' : 'hover:bg-white/10 text-white/90'
            }`}
            id="nav-orders"
          >
            <Receipt className="w-4 h-4 mb-0.5" />
            <span className="text-[10px] font-medium hidden lg:block">Billing</span>
          </button>

          <button
            onClick={() => onNavigate('reports')}
            className={`flex flex-col items-center justify-center px-2 lg:px-3 py-1 rounded-md transition-all ${
              currentView === 'reports' ? 'bg-white/15 text-[#f5ba31]' : 'hover:bg-white/10 text-white/90'
            }`}
            id="nav-recent"
          >
            <History className="w-4 h-4 mb-0.5" />
            <span className="text-[10px] font-medium hidden lg:block">Reports</span>
          </button>

          <div className="h-6 w-[1px] bg-white/20 mx-1 hidden lg:block"></div>
        </div>

        {/* User / Time Block */}
        <div className="hidden lg:flex flex-col items-end px-2 text-right">
          <span className="text-[11px] font-bold text-[#f5ba31] uppercase">
            {restaurantDetails?.name || "SHRI DEVI RESTRO"}
          </span>
          <span className="text-[10px] opacity-80 font-mono tracking-wider">
            {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </span>
        </div>

        <button
          onClick={onLogout}
          className="hidden md:flex p-1.5 hover:bg-white/10 rounded-md transition-colors text-white"
          title="Logout"
        >
          <LogOut className="w-5 h-5 opacity-90" />
        </button>
      </div>
    </header>
  );
}
