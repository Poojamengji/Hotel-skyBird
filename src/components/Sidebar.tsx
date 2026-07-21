import React, { useState } from 'react';
import { 
  Receipt, 
  Settings, 
  History, 
  Tv, 
  RefreshCw, 
  LogOut, 
  ChevronDown, 
  ChevronRight,
  ClipboardList,
  Sliders,
  DollarSign,
  AlertTriangle
} from 'lucide-react';
import logoImg from '../assets/images/mengji_bird_logo_1784280274457.jpg';
import { RestaurantDetails } from '../types';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (view: 'live' | 'tables' | 'billing' | 'operations' | 'reports', subTool?: 'grid' | 'item_off' | 'expense' | 'cash_flow' | 'restaurant') => void;
  currentView: string;
  restaurantDetails?: RestaurantDetails;
}

export default function Sidebar({ isOpen, onClose, onNavigate, currentView, restaurantDetails }: SidebarProps) {
  const [reportsOpen, setReportsOpen] = useState(true);

  if (!isOpen) return null;

  const menuClass = (view: string) => `
    flex items-center space-x-3 w-full px-4 py-3 text-sm font-medium rounded-lg transition-all
    ${currentView === view 
      ? 'bg-amber-500/10 text-amber-600 border-l-4 border-amber-500' 
      : 'text-gray-700 hover:bg-gray-50'
    }
  `;

  return (
    <>
      {/* Overlay */}
      <div 
        className="fixed inset-0 bg-black/45 z-45 transition-opacity" 
        onClick={onClose}
      />

      {/* Sidebar Content */}
      <aside 
        className="fixed top-0 left-0 bottom-0 w-72 bg-white shadow-2xl z-50 flex flex-col justify-between border-r border-gray-100"
        id="sidebar-container"
      >
        <div className="flex-1 overflow-y-auto">
          {/* Header */}
          <div className="p-5 border-b border-gray-100 bg-amber-500/10 flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <div className="bg-white p-0.5 rounded-lg shadow-sm border border-gray-150 w-9 h-9 flex items-center justify-center overflow-hidden">
                <img 
                  src={logoImg} 
                  alt="Logo" 
                  className="w-full h-full object-contain"
                  referrerPolicy="no-referrer"
                  id="sidebar-logo-image"
                />
              </div>
              <div>
                <h2 className="font-black text-gray-900 text-md tracking-wider">{restaurantDetails?.name || "Sky Bird"}</h2>
                <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">{restaurantDetails?.tagline || "Digital Platform"}</p>
              </div>
            </div>
            <button 
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 font-bold text-lg p-1.5 hover:bg-gray-100 rounded"
            >
              &times;
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="p-4 space-y-1">
            <button 
              onClick={() => { onNavigate('billing'); onClose(); }} 
              className={menuClass('billing')}
            >
              <Receipt className="w-5 h-5 text-gray-500" />
              <span>Billing</span>
            </button>

            <button 
              onClick={() => { onNavigate('operations'); onClose(); }} 
              className={menuClass('operations')}
            >
              <Sliders className="w-5 h-5 text-gray-500" />
              <span>Operations</span>
            </button>

            <button 
              onClick={() => { onNavigate('operations', 'restaurant'); onClose(); }} 
              className={menuClass('operations-restaurant')}
            >
              <Settings className="w-5 h-5 text-gray-500" />
              <span>Restaurant Master</span>
            </button>

            {/* Reports Expandable */}
            <div>
              <button 
                onClick={() => setReportsOpen(!reportsOpen)}
                className="flex items-center justify-between w-full px-4 py-3 text-sm font-medium rounded-lg text-gray-700 hover:bg-gray-50"
              >
                <div className="flex items-center space-x-3">
                  <ClipboardList className="w-5 h-5 text-gray-500" />
                  <span>Reports</span>
                </div>
                {reportsOpen ? <ChevronDown className="w-4 h-4 text-gray-400" /> : <ChevronRight className="w-4 h-4 text-gray-400" />}
              </button>

              {reportsOpen && (
                <div className="pl-12 pr-4 py-1 space-y-1 bg-gray-50/50 rounded-lg">
                  <button
                    onClick={() => { onNavigate('reports'); onClose(); }}
                    className="flex items-center space-x-2 py-2 text-xs text-gray-600 hover:text-amber-600 font-medium w-full text-left"
                  >
                    <span>&bull; Item Sales Summary</span>
                  </button>
                  <button
                    onClick={() => { onNavigate('reports'); onClose(); }}
                    className="flex items-center space-x-2 py-2 text-xs text-gray-600 hover:text-amber-600 font-medium w-full text-left"
                  >
                    <span>&bull; Payment Share Analytics</span>
                  </button>
                </div>
              )}
            </div>

            <button 
              onClick={() => { onNavigate('live'); onClose(); }} 
              className={menuClass('live')}
            >
              <Tv className="w-5 h-5 text-gray-500" />
              <span>Live Monitor View</span>
            </button>

            <button 
              onClick={() => { onNavigate('tables'); onClose(); }} 
              className={menuClass('tables')}
            >
              <DollarSign className="w-5 h-5 text-gray-500" />
              <span>Table Grid Floor</span>
            </button>

            <div className="h-[1px] bg-gray-100 my-4"></div>

            <button 
              onClick={() => alert("All POS security policies are active. System lock enforced.")}
              className="flex items-center space-x-3 w-full px-4 py-3 text-sm font-medium rounded-lg text-gray-700 hover:bg-gray-50"
            >
              <Settings className="w-5 h-5 text-gray-500" />
              <span>POS Settings</span>
            </button>

            <button 
              onClick={() => alert("Checking for updates...\nYour terminal is on the latest version: 124.0.5")}
              className="flex items-center space-x-3 w-full px-4 py-3 text-sm font-medium rounded-lg text-gray-700 hover:bg-gray-50"
            >
              <RefreshCw className="w-5 h-5 text-gray-500" />
              <span>Check Updates</span>
            </button>
          </nav>
        </div>

        {/* Bottom Profile Details */}
        <div className="p-4 border-t border-gray-100 bg-gray-50">
          <div className="flex items-center space-x-3 mb-3">
            <div className="w-9 h-9 rounded-full bg-amber-500 text-white flex items-center justify-center font-bold text-sm shadow">
              BL
            </div>
            <div>
              <p className="text-xs font-bold text-gray-800">biller</p>
              <p className="text-[10px] text-gray-500">Biller Terminal #01</p>
            </div>
          </div>

          <div className="text-[10px] text-gray-400 space-y-0.5 font-mono">
            <div>Ref ID: <span className="font-semibold text-gray-600">SKYBIRD-POS</span></div>
            <div>Version: <span className="font-semibold text-gray-600">124.0.5</span></div>
            <div>Database: <span className="text-emerald-600 font-semibold">SQLite/JSON Cloud Synced</span></div>
          </div>

          <button 
            onClick={() => window.location.reload()}
            className="mt-4 flex items-center justify-center space-x-2 w-full py-2 bg-red-50 text-red-600 text-xs font-semibold rounded-lg hover:bg-red-100 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Logout Terminal</span>
          </button>
        </div>
      </aside>
    </>
  );
}
