import React, { useState } from 'react';
import { 
  FileText, 
  Smartphone, 
  Layers, 
  Coins, 
  Tv, 
  User, 
  Settings, 
  RefreshCw, 
  HelpCircle, 
  TrendingUp, 
  DollarSign, 
  ShoppingBag, 
  BookOpen, 
  Lock, 
  MessageSquare,
  ShieldCheck,
  PlusCircle,
  Clock,
  Printer,
  Trash,
  ShoppingBasket
} from 'lucide-react';
import { MenuItem, Category, Expense, CashFlow, RestaurantDetails, RestaurantRecord } from '../types';
import ItemMaster from './ItemMaster';

interface OperationsViewProps {
  categories: Category[];
  menuItems: MenuItem[];
  expenses: Expense[];
  cashflows: CashFlow[];
  onToggleMenuItem: (id: string) => void;
  onAddExpense: (expense: { category: string; amount: number; description: string }) => void;
  onAddCashflow: (cashflow: { type: 'in' | 'out'; amount: number; description: string; source: string }) => void;
  onNavigate: (view: 'live' | 'tables' | 'billing' | 'operations' | 'reports', subTool?: 'grid' | 'item_off' | 'expense' | 'cash_flow' | 'restaurant' | 'item_master') => void;
  restaurantDetails?: RestaurantDetails;
  onUpdateRestaurantDetails: (updated: RestaurantDetails) => void;
  initialSubTool?: 'grid' | 'item_off' | 'expense' | 'cash_flow' | 'restaurant' | 'item_master';
  restaurantHistory?: RestaurantRecord[];
  onActivateRestaurantDetails?: (id: string) => void;
  onDeleteRestaurantDetails?: (id: string) => void;
  restaurantId: string;
  onRefresh?: () => void;
}

export default function OperationsView({
  categories,
  menuItems,
  expenses,
  cashflows,
  onToggleMenuItem,
  onAddExpense,
  onAddCashflow,
  onNavigate,
  restaurantDetails,
  onUpdateRestaurantDetails,
  initialSubTool,
  restaurantHistory = [],
  onActivateRestaurantDetails,
  onDeleteRestaurantDetails,
  restaurantId,
  onRefresh
}: OperationsViewProps) {
  const [activeSubTool, setActiveSubTool] = useState<'grid' | 'item_off' | 'expense' | 'cash_flow' | 'restaurant' | 'item_master'>(initialSubTool || 'grid');
  const [showMasterConfig, setShowMasterConfig] = useState(false);

  React.useEffect(() => {
    if (initialSubTool) {
      setActiveSubTool(initialSubTool);
    }
  }, [initialSubTool]);

  React.useEffect(() => {
    const keysPressed = new Set<string>();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (!e) return;
      const keyChar = (e.key || '').toLowerCase();
      const codeChar = (e.code || '').toLowerCase().replace('key', '');
      if (keyChar) keysPressed.add(keyChar);
      if (codeChar) keysPressed.add(codeChar);

      if (e.altKey && keysPressed.has('s') && keysPressed.has('m')) {
        setShowMasterConfig(prev => !prev);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (!e) return;
      const keyChar = (e.key || '').toLowerCase();
      const codeChar = (e.code || '').toLowerCase().replace('key', '');
      if (keyChar) keysPressed.delete(keyChar);
      if (codeChar) keysPressed.delete(codeChar);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  // New Expense state
  const [expCategory, setExpCategory] = useState('Vegetables');
  const [expAmount, setExpAmount] = useState('');
  const [expDesc, setExpDesc] = useState('');

  // New Cashflow state
  const [cfType, setCfType] = useState<'in' | 'out'>('in');
  const [cfAmount, setCfAmount] = useState('');
  const [cfDesc, setCfDesc] = useState('');
  const [cfSource, setCfSource] = useState('top_up');

  // Restaurant Details form state
  const [restName, setRestName] = useState(restaurantDetails?.name || '');
  const [restKotName, setRestKotName] = useState(restaurantDetails?.kotName || '');
  const [restTagline, setRestTagline] = useState(restaurantDetails?.tagline || '');
  const [restGstin, setRestGstin] = useState(restaurantDetails?.gstin || '');
  const [restAddress, setRestAddress] = useState(restaurantDetails?.address || '');
  const [restPhone, setRestPhone] = useState(restaurantDetails?.phone || '');
  const [restEmail, setRestEmail] = useState(restaurantDetails?.email || '');
  const [restPrinterName, setRestPrinterName] = useState(restaurantDetails?.printerName || 'XP-80 Thermal POS');
  const [restKotPrinterName, setRestKotPrinterName] = useState(restaurantDetails?.kotPrinterName || 'KOT-80 Kitchen Printer');

  React.useEffect(() => {
    if (restaurantDetails) {
      setRestName(restaurantDetails.name || '');
      setRestKotName(restaurantDetails.kotName || '');
      setRestTagline(restaurantDetails.tagline || '');
      setRestGstin(restaurantDetails.gstin || '');
      setRestAddress(restaurantDetails.address || '');
      setRestPhone(restaurantDetails.phone || '');
      setRestEmail(restaurantDetails.email || '');
      setRestPrinterName(restaurantDetails.printerName || 'XP-80 Thermal POS');
      setRestKotPrinterName(restaurantDetails.kotPrinterName || 'KOT-80 Kitchen Printer');
    }
  }, [restaurantDetails]);

  const handleRestaurantSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateRestaurantDetails({
      name: restName,
      kotName: restKotName,
      tagline: restTagline,
      gstin: restGstin,
      address: restAddress,
      phone: restPhone,
      email: restEmail,
      printerName: restPrinterName,
      kotPrinterName: restKotPrinterName
    });
    alert("New restaurant configuration saved and activated successfully!");
  };

  const handleExpenseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!expAmount || isNaN(Number(expAmount))) return;
    onAddExpense({
      category: expCategory,
      amount: Number(expAmount),
      description: expDesc || `Logged ${expCategory} expense`
    });
    alert(`Expense of ₹${expAmount} logged successfully!`);
    setExpAmount('');
    setExpDesc('');
    setActiveSubTool('grid');
  };

  const handleCashflowSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cfAmount || isNaN(Number(cfAmount))) return;
    onAddCashflow({
      type: cfType,
      amount: Number(cfAmount),
      description: cfDesc || `Cash drawer update`,
      source: cfSource
    });
    alert(`Cash drawer updated by ₹${cfAmount} (${cfType.toUpperCase()})`);
    setCfAmount('');
    setCfDesc('');
    setActiveSubTool('grid');
  };

  return (
    <div className="flex-1 bg-[#eaeaea] p-4 font-sans select-none overflow-y-auto min-w-0 w-full relative">
      
      {/* Sub header navigation */}
      <div className="bg-white p-3 rounded-lg shadow-sm mb-4 border border-gray-200 flex items-center justify-between">
        <div>
          <h2 className="font-extrabold text-gray-800 text-sm">Terminal Operations</h2>
          <p className="text-[10px] text-gray-500 font-medium">Terminal ID: Ref SKYBIRD-POS | Version 124.0.5</p>
        </div>
        
        {activeSubTool !== 'grid' && (
          <button 
            onClick={() => setActiveSubTool('grid')}
            className="text-xs bg-[#013a63] text-white font-bold px-3 py-1.5 rounded-lg"
          >
            &larr; Back to Grid
          </button>
        )}
      </div>

      {/* RENDER TOOL 1: OPERATIONS SELECTION GRID (Matches screenshots 4/5) */}
      {activeSubTool === 'grid' && (
        <div className="space-y-6">
          {/* Section: Orders & Billing */}
          <div>
            <h3 className="text-xs font-black uppercase text-gray-500 tracking-wider mb-2">Orders & Billing</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5">
              <button 
                onClick={() => onNavigate('live')}
                className="bg-white border border-gray-200 hover:border-[#013a63] rounded-lg p-4 text-left shadow-sm hover:shadow transition-all group"
              >
                <div className="bg-[#013a63]/10 p-2 rounded-lg w-10 h-10 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                  <FileText className="w-5 h-5 text-[#013a63]" />
                </div>
                <h4 className="font-bold text-xs text-gray-800">Orders View</h4>
                <p className="text-[10px] text-gray-400 mt-1">Live order monitor screen</p>
              </button>

              <button 
                onClick={() => alert("Connecting API to aggregator (Swiggy/Zomato/UberEats)... Integration active.")}
                className="bg-white border border-gray-200 hover:border-[#013a63] rounded-lg p-4 text-left shadow-sm hover:shadow transition-all group"
              >
                <div className="bg-[#013a63]/10 p-2 rounded-lg w-10 h-10 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                  <Smartphone className="w-5 h-5 text-[#013a63]" />
                </div>
                <h4 className="font-bold text-xs text-gray-800">Online Orders</h4>
                <p className="text-[10px] text-gray-400 mt-1">Swiggy & Zomato Synced</p>
              </button>

              <button 
                onClick={() => onNavigate('live')}
                className="bg-white border border-gray-200 hover:border-[#013a63] rounded-lg p-4 text-left shadow-sm hover:shadow transition-all group"
              >
                <div className="bg-[#013a63]/10 p-2 rounded-lg w-10 h-10 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                  <Layers className="w-5 h-5 text-[#013a63]" />
                </div>
                <h4 className="font-bold text-xs text-gray-800">KOTs</h4>
                <p className="text-[10px] text-gray-400 mt-1">Kitchen Order Tickets</p>
              </button>

              <button 
                onClick={() => alert("Due Payments: \nBill #4: ₹1040 (Pooja Hegde)\nBill #8: ₹320 (Table G6)")}
                className="bg-white border border-gray-200 hover:border-[#013a63] rounded-lg p-4 text-left shadow-sm hover:shadow transition-all group"
              >
                <div className="bg-[#013a63]/10 p-2 rounded-lg w-10 h-10 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                  <Coins className="w-5 h-5 text-[#013a63]" />
                </div>
                <h4 className="font-bold text-xs text-gray-800">Due Payment</h4>
                <p className="text-[10px] text-gray-400 mt-1">Unsettled credit list</p>
              </button>

              <button 
                onClick={() => onNavigate('billing')}
                className="bg-white border border-gray-200 hover:border-[#013a63] rounded-lg p-4 text-left shadow-sm hover:shadow transition-all group"
              >
                <div className="bg-[#013a63]/10 p-2 rounded-lg w-10 h-10 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                  <Tv className="w-5 h-5 text-[#013a63]" />
                </div>
                <h4 className="font-bold text-xs text-gray-800">Billing Screen</h4>
                <p className="text-[10px] text-gray-400 mt-1">Primary Checkout terminal</p>
              </button>
            </div>
          </div>

          {/* Section: Payments & Finance */}
          <div>
            <h3 className="text-xs font-black uppercase text-gray-500 tracking-wider mb-2">Payments & Finance</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5">
              <button 
                onClick={() => setActiveSubTool('cash_flow')}
                className="bg-white border border-gray-200 hover:border-[#013a63] rounded-lg p-4 text-left shadow-sm hover:shadow transition-all group"
              >
                <div className="bg-[#013a63]/10 p-2 rounded-lg w-10 h-10 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                  <TrendingUp className="w-5 h-5 text-[#013a63]" />
                </div>
                <h4 className="font-bold text-xs text-gray-800">Cash Flow</h4>
                <p className="text-[10px] text-gray-400 mt-1">Logs & drawer balances</p>
              </button>

              <button 
                onClick={() => setActiveSubTool('expense')}
                className="bg-white border border-gray-200 hover:border-[#013a63] rounded-lg p-4 text-left shadow-sm hover:shadow transition-all group"
              >
                <div className="bg-[#013a63]/10 p-2 rounded-lg w-10 h-10 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                  <DollarSign className="w-5 h-5 text-[#013a63]" />
                </div>
                <h4 className="font-bold text-xs text-gray-800">Expense</h4>
                <p className="text-[10px] text-gray-400 mt-1">Register raw material costs</p>
              </button>

              <button 
                onClick={() => { setCfType('out'); setCfSource('withdrawal'); setActiveSubTool('cash_flow'); }}
                className="bg-white border border-gray-200 hover:border-[#013a63] rounded-lg p-4 text-left shadow-sm hover:shadow transition-all group"
              >
                <div className="bg-[#013a63]/10 p-2 rounded-lg w-10 h-10 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                  <ShoppingBag className="w-5 h-5 text-[#013a63]" />
                </div>
                <h4 className="font-bold text-xs text-gray-800">Withdrawal</h4>
                <p className="text-[10px] text-gray-400 mt-1">Remove cash from register</p>
              </button>

              <button 
                onClick={() => { setCfType('in'); setCfSource('top_up'); setActiveSubTool('cash_flow'); }}
                className="bg-white border border-gray-200 hover:border-[#013a63] rounded-lg p-4 text-left shadow-sm hover:shadow transition-all group"
              >
                <div className="bg-[#013a63]/10 p-2 rounded-lg w-10 h-10 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                  <Coins className="w-5 h-5 text-[#013a63]" />
                </div>
                <h4 className="font-bold text-xs text-gray-800">Cash Top-Up</h4>
                <p className="text-[10px] text-gray-400 mt-1">Add floats to drawer</p>
              </button>

              <button 
                onClick={() => alert("Currency exchange rates: \nUSD to INR: 83.45\nAED to INR: 22.71")}
                className="bg-white border border-gray-200 hover:border-[#013a63] rounded-lg p-4 text-left shadow-sm hover:shadow transition-all group"
              >
                <div className="bg-[#013a63]/10 p-2 rounded-lg w-10 h-10 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                  <RefreshCw className="w-5 h-5 text-[#013a63]" />
                </div>
                <h4 className="font-bold text-xs text-gray-800">Currency Conversion</h4>
                <p className="text-[10px] text-gray-400 mt-1">Exchange calculator rules</p>
              </button>
            </div>
          </div>

          {/* Section: Menu & Inventory */}
          <div>
            <h3 className="text-xs font-black uppercase text-gray-500 tracking-wider mb-2">Menu & Inventory</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5">
              <button 
                onClick={() => setActiveSubTool('item_off')}
                className="bg-white border border-gray-200 hover:border-[#013a63] rounded-lg p-4 text-left shadow-sm hover:shadow transition-all group"
              >
                <div className="bg-[#013a63]/10 p-2 rounded-lg w-10 h-10 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                  <BookOpen className="w-5 h-5 text-[#013a63]" />
                </div>
                <h4 className="font-bold text-xs text-gray-800">Menu Lockout</h4>
                <p className="text-[10px] text-gray-400 mt-1">Toggle dishes on/off</p>
              </button>

              <button 
                onClick={() => alert("Current tax rate: 5% Central GST + 5% State GST.")}
                className="bg-white border border-gray-200 hover:border-[#013a63] rounded-lg p-4 text-left shadow-sm hover:shadow transition-all group"
              >
                <div className="bg-[#013a63]/10 p-2 rounded-lg w-10 h-10 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                  <Lock className="w-5 h-5 text-[#013a63]" />
                </div>
                <h4 className="font-bold text-xs text-gray-800">Tax</h4>
                <p className="text-[10px] text-gray-400 mt-1">GST & service rules</p>
              </button>

              <button 
                onClick={() => alert("Discount configurations: \n- HAPPYHOUR: 10% Off beverages\n- CORP20: 20% Off food bills")}
                className="bg-white border border-gray-200 hover:border-[#013a63] rounded-lg p-4 text-left shadow-sm hover:shadow transition-all group"
              >
                <div className="bg-[#013a63]/10 p-2 rounded-lg w-10 h-10 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                  <TrendingUp className="w-5 h-5 text-[#013a63]" />
                </div>
                <h4 className="font-bold text-xs text-gray-800">Discount</h4>
                <p className="text-[10px] text-gray-400 mt-1">Campaign promo lists</p>
              </button>

              <button 
                onClick={() => alert("LED Board display is streaming live menu prices to main hall. State: Online.")}
                className="bg-white border border-gray-200 hover:border-[#013a63] rounded-lg p-4 text-left shadow-sm hover:shadow transition-all group"
              >
                <div className="bg-[#013a63]/10 p-2 rounded-lg w-10 h-10 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                  <Tv className="w-5 h-5 text-[#013a63]" />
                </div>
                <h4 className="font-bold text-xs text-gray-800">LED Display</h4>
                <p className="text-[10px] text-gray-400 mt-1">TV & display configurations</p>
              </button>

              <button 
                onClick={() => setActiveSubTool('item_master')}
                className="bg-white border border-gray-200 hover:border-[#013a63] rounded-lg p-4 text-left shadow-sm hover:shadow transition-all group"
              >
                <div className="bg-[#013a63]/10 p-2 rounded-lg w-10 h-10 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                  <ShoppingBasket className="w-5 h-5 text-[#013a63]" />
                </div>
                <h4 className="font-bold text-xs text-gray-800">Item Master</h4>
                <p className="text-[10px] text-gray-400 mt-1">Manage products</p>
              </button>
            </div>
          </div>

          {/* Section: Master Configuration */}
          {showMasterConfig && (
            <div>
              <h3 className="text-xs font-black uppercase text-gray-500 tracking-wider mb-2">Master Configuration</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5">
                <button 
                  onClick={() => setActiveSubTool('restaurant')}
                  className="bg-white border border-gray-200 hover:border-[#013a63] rounded-lg p-4 text-left shadow-sm hover:shadow transition-all group"
                  id="btn-restaurant-master"
                >
                  <div className="bg-[#013a63]/10 p-2 rounded-lg w-10 h-10 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                    <Settings className="w-5 h-5 text-[#013a63]" />
                  </div>
                  <h4 className="font-bold text-xs text-gray-800">Restaurant Master</h4>
                  <p className="text-[10px] text-gray-400 mt-1">Configure name, tagline & GSTIN</p>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TOOL 2: MENU LOCKOUT / ITEM ON OFF */}
      {activeSubTool === 'item_off' && (
        <div className="bg-white p-5 rounded-lg border border-gray-200 shadow-sm">
          <div className="mb-4">
            <h3 className="font-extrabold text-gray-800 text-sm">Dishes Availability Lockout</h3>
            <p className="text-xs text-gray-500">Toggle dishes on or off. Locked dishes will show as disabled and greyed out inside the checkout billing grid.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5">
            {menuItems.map((item) => (
              <div 
                key={item.id} 
                onClick={() => onToggleMenuItem(item.id)}
                className={`p-3.5 rounded-lg border flex items-center justify-between cursor-pointer transition-all active:scale-[0.98] select-none
                  ${item.available 
                    ? 'bg-emerald-50 border-emerald-300 hover:bg-emerald-100/50' 
                    : 'bg-red-50 border-red-300 hover:bg-red-100/50'
                  }`}
              >
                <div>
                  <h4 className="text-xs font-black text-gray-800 leading-tight">{item.name}</h4>
                  <p className="text-[10px] font-bold text-gray-400 mt-1">₹{item.price} &bull; Code: {item.shortCode}</p>
                </div>

                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold
                  ${item.available ? 'bg-emerald-500' : 'bg-red-500'}`}>
                  {item.available ? 'ON' : 'OFF'}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TOOL 3: EXPENSE LOGGER */}
      {activeSubTool === 'expense' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Form */}
          <div className="bg-white p-5 rounded-lg border border-gray-200 shadow-sm md:col-span-1">
            <h3 className="font-extrabold text-gray-800 text-sm mb-3">Add Terminal Expense</h3>
            <form onSubmit={handleExpenseSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Expense Category</label>
                <select
                  value={expCategory}
                  onChange={(e) => setExpCategory(e.target.value)}
                  className="w-full bg-white border border-gray-300 px-3 py-2 rounded-lg text-xs font-semibold focus:outline-none focus:border-[#013a63]"
                >
                  <option value="Vegetables">Vegetables / Raw Food</option>
                  <option value="Dairy Products">Dairy Products (Paneer/Butter)</option>
                  <option value="Gas / Fuel">Gas Cylinder / Fuel</option>
                  <option value="Staff Wages">Daily Wages & Staff Tips</option>
                  <option value="Stationery / Bills">Receipt Papers & Bill Printing</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Amount (₹)</label>
                <input
                  type="number"
                  required
                  placeholder="e.g. 500"
                  value={expAmount}
                  onChange={(e) => setExpAmount(e.target.value)}
                  className="w-full bg-white border border-gray-300 px-3 py-2 rounded-lg text-xs font-semibold focus:outline-none focus:border-[#013a63]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Description</label>
                <textarea
                  placeholder="Purchase details..."
                  rows={3}
                  value={expDesc}
                  onChange={(e) => setExpDesc(e.target.value)}
                  className="w-full bg-white border border-gray-300 px-3 py-2 rounded-lg text-xs font-semibold focus:outline-none focus:border-[#013a63]"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-[#013a63] text-white py-2.5 rounded-lg font-black tracking-widest text-xs uppercase"
              >
                Log Expense
              </button>
            </form>
          </div>

          {/* List of recent expenses */}
          <div className="bg-white p-5 rounded-lg border border-gray-200 shadow-sm md:col-span-2 flex flex-col h-[400px]">
            <h3 className="font-extrabold text-gray-800 text-sm mb-3">Recent Expense Transactions</h3>
            <div className="flex-1 overflow-y-auto space-y-2">
              {expenses.map((exp) => (
                <div key={exp.id} className="bg-gray-50 p-3 rounded-lg border border-gray-150 flex justify-between items-center text-xs">
                  <div>
                    <span className="bg-red-50 text-red-700 px-2 py-0.5 rounded font-bold uppercase text-[9px] tracking-wider">
                      {exp.category}
                    </span>
                    <p className="text-gray-800 font-extrabold mt-1">{exp.description}</p>
                    <p className="text-gray-400 text-[10px] mt-0.5">{exp.date}</p>
                  </div>
                  <div className="text-right">
                    <span className="font-black text-[#013a63] text-sm">- ₹{exp.amount}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TOOL 4: CASH FLOW & DRAWER BALANCES */}
      {activeSubTool === 'cash_flow' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Drawer Update Form */}
          <div className="bg-white p-5 rounded-lg border border-gray-200 shadow-sm md:col-span-1">
            <h3 className="font-extrabold text-gray-800 text-sm mb-3">Drawer Adjustment</h3>
            <form onSubmit={handleCashflowSubmit} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setCfType('in')}
                  className={`py-2 rounded-lg text-xs font-bold ${
                    cfType === 'in' ? 'bg-emerald-600 text-white' : 'bg-gray-100 text-gray-700'
                  }`}
                >
                  Cash In
                </button>
                <button
                  type="button"
                  onClick={() => setCfType('out')}
                  className={`py-2 rounded-lg text-xs font-bold ${
                    cfType === 'out' ? 'bg-red-600 text-white' : 'bg-gray-100 text-gray-700'
                  }`}
                >
                  Cash Out
                </button>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Adjustment Source</label>
                <select
                  value={cfSource}
                  onChange={(e) => setCfSource(e.target.value)}
                  className="w-full bg-white border border-gray-300 px-3 py-2 rounded-lg text-xs font-semibold focus:outline-none focus:border-[#013a63]"
                >
                  <option value="top_up">Float Top-up (Add cash)</option>
                  <option value="withdrawal">Withdrawal / Cash Drop</option>
                  <option value="petty_cash">Petty Cash Advance</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Amount (₹)</label>
                <input
                  type="number"
                  required
                  placeholder="e.g. 1000"
                  value={cfAmount}
                  onChange={(e) => setCfAmount(e.target.value)}
                  className="w-full bg-white border border-gray-300 px-3 py-2 rounded-lg text-xs font-semibold focus:outline-none focus:border-[#013a63]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Reason / Notes</label>
                <input
                  type="text"
                  placeholder="Notes..."
                  value={cfDesc}
                  onChange={(e) => setCfDesc(e.target.value)}
                  className="w-full bg-white border border-gray-300 px-3 py-2 rounded-lg text-xs font-semibold focus:outline-none focus:border-[#013a63]"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-slate-800 text-white py-2.5 rounded-lg font-black tracking-widest text-xs uppercase"
              >
                Apply Cash Drawer Adjustment
              </button>
            </form>
          </div>

          {/* Log List */}
          <div className="bg-white p-5 rounded-lg border border-gray-200 shadow-sm md:col-span-2 flex flex-col h-[400px]">
            <div className="flex items-center justify-between mb-3 border-b border-gray-100 pb-2">
              <h3 className="font-extrabold text-gray-800 text-sm">Register Cashflow Ledger</h3>
              <div className="text-right">
                <span className="text-[10px] text-gray-400 block font-bold">Estimated Cash on Hand</span>
                <span className="text-sm font-black text-emerald-600">
                  ₹{cashflows.reduce((sum, cf) => cf.type === 'in' ? sum + cf.amount : sum - cf.amount, 0)}
                </span>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2">
              {cashflows.map((cf) => (
                <div key={cf.id} className="bg-gray-50 p-3 rounded-lg border border-gray-150 flex justify-between items-center text-xs">
                  <div>
                    <span className={`px-2 py-0.5 rounded font-bold uppercase text-[9px] tracking-wider
                      ${cf.type === 'in' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                      {cf.source.replace('_', ' ')}
                    </span>
                    <p className="text-gray-800 font-extrabold mt-1">{cf.description}</p>
                    <p className="text-gray-400 text-[10px] mt-0.5">{cf.date}</p>
                  </div>
                  <div className="text-right">
                    <span className={`font-black text-sm ${cf.type === 'in' ? 'text-emerald-600' : 'text-[#013a63]'}`}>
                      {cf.type === 'in' ? '+' : '-'} ₹{cf.amount}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TOOL 5: ITEM MASTER */}
      {activeSubTool === 'item_master' && (
        <ItemMaster restaurantId={restaurantId} onRefresh={onRefresh} />
      )}

      {/* TOOL 6: RESTAURANT DETAILS MASTER FORM */}
      {activeSubTool === 'restaurant' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5" id="restaurant-master-form-container">
          {/* Form Panel */}
          <div className="bg-white p-5 rounded-lg border border-gray-200 shadow-sm lg:col-span-2">
            <div className="border-b border-gray-100 pb-3 mb-4">
              <h3 className="font-extrabold text-gray-800 text-sm">Restaurant Master Details Form</h3>
              <p className="text-xs text-gray-500">Edit business name, tax code, headers, and contact information which are rendered across the POS bills, receipt templates, and kitchen order tickets (KOT).</p>
            </div>

            <form onSubmit={handleRestaurantSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Restaurant Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. SHRI DEVI RESTRO"
                    value={restName}
                    onChange={(e) => setRestName(e.target.value)}
                    className="w-full bg-white border border-gray-300 px-3 py-2 rounded-lg text-xs font-semibold focus:outline-none focus:border-[#013a63]"
                    id="input-rest-name"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">KOT Header Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. RESTRO MASTER"
                    value={restKotName}
                    onChange={(e) => setRestKotName(e.target.value)}
                    className="w-full bg-white border border-gray-300 px-3 py-2 rounded-lg text-xs font-semibold focus:outline-none focus:border-[#013a63]"
                    id="input-rest-kot-name"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Tagline / Subtitle</label>
                <input
                  type="text"
                  placeholder="e.g. SHRI DEVI SYSTEMS"
                  value={restTagline}
                  onChange={(e) => setRestTagline(e.target.value)}
                  className="w-full bg-white border border-gray-300 px-3 py-2 rounded-lg text-xs font-semibold focus:outline-none focus:border-[#013a63]"
                  id="input-rest-tagline"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">GSTIN Number</label>
                <input
                  type="text"
                  placeholder="e.g. 27SKYBIRD9481R1Z2"
                  value={restGstin}
                  onChange={(e) => setRestGstin(e.target.value)}
                  className="w-full bg-white border border-gray-300 px-3 py-2 rounded-lg text-xs font-semibold focus:outline-none focus:border-[#013a63]"
                  id="input-rest-gstin"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Contact Phone</label>
                  <input
                    type="text"
                    placeholder="e.g. +91 9876543210"
                    value={restPhone}
                    onChange={(e) => setRestPhone(e.target.value)}
                    className="w-full bg-white border border-gray-300 px-3 py-2 rounded-lg text-xs font-semibold focus:outline-none focus:border-[#013a63]"
                    id="input-rest-phone"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Contact Email</label>
                  <input
                    type="email"
                    placeholder="e.g. contact@restaurant.com"
                    value={restEmail}
                    onChange={(e) => setRestEmail(e.target.value)}
                    className="w-full bg-white border border-gray-300 px-3 py-2 rounded-lg text-xs font-semibold focus:outline-none focus:border-[#013a63]"
                    id="input-rest-email"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Restaurant Address</label>
                <textarea
                  placeholder="e.g. 123 Gourmet Boulevard, Foodie City"
                  value={restAddress}
                  onChange={(e) => setRestAddress(e.target.value)}
                  className="w-full bg-white border border-gray-300 px-3 py-2 rounded-lg text-xs font-semibold focus:outline-none focus:border-[#013a63] h-16 resize-none"
                  id="input-rest-address"
                />
              </div>

              {/* Connected Printer Configurations */}
              <div className="bg-amber-500/5 border border-amber-500/20 rounded-lg p-3.5 space-y-3.5">
                <span className="text-xs font-extrabold text-amber-900 block flex items-center gap-1.5">
                  <Printer className="w-4 h-4 text-amber-700" />
                  <span>CONNECTED POS THERMAL PRINTERS</span>
                </span>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1">Billing Receipt Printer Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. XP-80 Thermal POS, RP80 Printer"
                      value={restPrinterName}
                      onChange={(e) => setRestPrinterName(e.target.value)}
                      className="w-full bg-white border border-gray-300 px-3 py-2 rounded-lg text-xs font-semibold focus:outline-none focus:border-amber-500"
                      id="input-rest-printer-name"
                    />
                    <span className="text-[10px] text-gray-400 block mt-1">Exact name as configured in your Windows/macOS/Linux printer settings.</span>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1">Kitchen KOT Printer Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. KOT-80 Kitchen Printer, Star TSP100"
                      value={restKotPrinterName}
                      onChange={(e) => setRestKotPrinterName(e.target.value)}
                      className="w-full bg-[#fafafa] border border-gray-300 px-3 py-2 rounded-lg text-xs font-semibold focus:outline-none focus:border-amber-500"
                      id="input-rest-kot-printer-name"
                    />
                    <span className="text-[10px] text-gray-400 block mt-1">Exact name used for Kitchen Order Tickets (KOT).</span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-gray-150 flex items-center justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setActiveSubTool('grid')}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg font-bold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-[#013a63] text-white px-5 py-2 rounded-lg font-black tracking-wider text-xs uppercase shadow hover:bg-[#012a4a] active:scale-[0.98]"
                  id="btn-save-restaurant-details"
                >
                  Save Restro Details
                </button>
              </div>
            </form>
          </div>

          {/* Interactive Live Receipt Preview Panel */}
          <div className="bg-white p-5 rounded-lg border border-gray-200 shadow-sm lg:col-span-1">
            <h3 className="font-extrabold text-gray-800 text-sm mb-2">Live Receipt Preview</h3>
            <p className="text-[10px] text-gray-400 mb-4 font-semibold uppercase tracking-wider">&bull; Real-time Thermal simulation &bull;</p>
            
            <div className="bg-[#fcfbf9] text-gray-900 font-mono p-4 rounded-lg shadow-inner text-[11px] border border-gray-200 relative">
              <div className="text-center space-y-1 pb-3 border-b border-dashed border-gray-300">
                <h4 className="font-black text-xs tracking-tight text-red-900">{restName || "RESTAURANT NAME"}</h4>
                <p className="text-[9px] text-gray-500 font-bold leading-none">{restTagline || "RESTAURANT TAGLINE"}</p>
                <p className="text-[8px] text-gray-400 leading-tight mt-1">GSTIN: {restGstin || "NOT SET"}</p>
              </div>

              <div className="py-2 border-b border-dashed border-gray-300 space-y-0.5 text-[8px] text-gray-500">
                <div className="flex justify-between">
                  <span>DATE: 17-Jul-2026</span>
                  <span>TIME: 11:24 AM</span>
                </div>
                <div className="flex justify-between">
                  <span>BILL NO: 12</span>
                  <span>TABLE: G2</span>
                </div>
              </div>

              <div className="py-2 border-b border-dashed border-gray-300 text-[8px] space-y-1">
                <div className="flex justify-between text-gray-700 font-bold">
                  <span>ITEM</span>
                  <div className="flex space-x-4">
                    <span>QTY</span>
                    <span>PRICE</span>
                  </div>
                </div>
                <div className="flex justify-between">
                  <span>1. Paneer Tikka</span>
                  <div className="flex space-x-5">
                    <span>2x</span>
                    <span>₹560</span>
                  </div>
                </div>
                <div className="flex justify-between">
                  <span>2. Butter Naan</span>
                  <div className="flex space-x-5">
                    <span>3x</span>
                    <span>₹120</span>
                  </div>
                </div>
              </div>

              <div className="pt-2 text-center text-[9px] space-y-0.5 text-gray-500">
                <p className="font-extrabold text-gray-700">PAID VIA: CASH</p>
                <p className="italic">SYSTEM BY {restName || "RESTAURANT"}</p>
                <p className="font-black tracking-widest text-[8px] mt-1">=== VISIT US AGAIN ===</p>
              </div>
            </div>

            <div className="mt-4 bg-gray-50 p-3 rounded-lg border border-gray-150 text-[10px] text-gray-500 space-y-2">
              <div className="flex items-center space-x-2 text-red-900 font-bold">
                <Printer className="w-3.5 h-3.5" />
                <span>KOT Ticket Header Preview:</span>
              </div>
              <div className="bg-[#fcfbf9] text-center py-2.5 rounded border border-gray-200 font-mono text-[10px]">
                <span className="font-black text-red-900 block">{restKotName || "KOT HEADER"}</span>
                <span className="text-gray-500 text-[8px] font-bold">KITCHEN ORDER TICKET (KOT)</span>
              </div>
            </div>
          </div>

          {/* Saved Configurations List/Grid */}
          <div className="mt-8 bg-white p-5 rounded-lg border border-gray-200 shadow-sm col-span-1 lg:col-span-3">
            <div className="border-b border-gray-100 pb-3 mb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <h3 className="font-extrabold text-gray-800 text-sm">Saved Restaurant Configurations</h3>
                <p className="text-xs text-gray-500">Every time you save, a new restaurant master configuration is created. Select any configuration to activate it across the entire terminal system.</p>
              </div>
              <span className="bg-gray-100 text-gray-700 px-2.5 py-1 rounded text-[10px] font-bold uppercase self-start">
                Total Saved: {restaurantHistory.length}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-gray-200 text-gray-400 font-bold uppercase text-[9px] tracking-wider">
                    <th className="py-2.5">Status</th>
                    <th className="py-2.5">Restaurant Name</th>
                    <th className="py-2.5">KOT Header</th>
                    <th className="py-2.5">Tax details / Tagline</th>
                    <th className="py-2.5">Connected Printers</th>
                    <th className="py-2.5">Contacts</th>
                    <th className="py-2.5">Saved At</th>
                    <th className="py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {restaurantHistory.map((record) => (
                    <tr 
                      key={record.id} 
                      className={`hover:bg-gray-50/50 transition-colors ${record.isActive ? 'bg-[#013a63]/5' : ''}`}
                    >
                      <td className="py-3">
                        {record.isActive ? (
                          <span className="inline-flex items-center space-x-1.5 px-2 py-0.5 rounded-full text-[9px] font-extrabold tracking-wider bg-green-100 text-green-800 uppercase">
                            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                            <span>Active</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-bold tracking-wider bg-gray-100 text-gray-500 uppercase">
                            Inactive
                          </span>
                        )}
                      </td>
                      <td className="py-3 font-bold text-gray-850">
                        {record.name}
                      </td>
                      <td className="py-3 font-semibold text-[#013a63]">
                        {record.kotName}
                      </td>
                      <td className="py-3 text-gray-500">
                        <div className="font-semibold text-gray-700">{record.tagline || 'No tagline'}</div>
                        <div className="text-[10px] font-mono text-gray-400">GSTIN: {record.gstin || 'N/A'}</div>
                      </td>
                      <td className="py-3 text-gray-500 text-[10px] space-y-1">
                        <div className="font-semibold text-amber-800">🖨️ Bill: {record.printerName || 'XP-80 Thermal POS'}</div>
                        <div className="font-semibold text-emerald-800">🍳 Kitchen: {record.kotPrinterName || 'KOT-80 Kitchen Printer'}</div>
                      </td>
                      <td className="py-3 text-gray-500 text-[10px] space-y-0.5">
                        <div>📞 {record.phone || 'N/A'}</div>
                        <div>✉️ {record.email || 'N/A'}</div>
                      </td>
                      <td className="py-3 text-gray-400 font-mono text-[10px]">
                        {record.savedAt}
                      </td>
                      <td className="py-3 text-right space-x-2">
                        {!record.isActive && (
                          <button
                            onClick={() => onActivateRestaurantDetails?.(record.id)}
                            className="bg-gray-100 hover:bg-[#013a63] hover:text-white text-gray-700 px-2.5 py-1.5 rounded text-[10px] font-black uppercase transition-colors"
                          >
                            Activate
                          </button>
                        )}
                        <button
                          onClick={() => {
                            if (confirm("Are you sure you want to delete this restaurant master configuration?")) {
                              onDeleteRestaurantDetails?.(record.id);
                            }
                          }}
                          className="text-gray-400 hover:text-red-700 p-1.5 rounded transition-colors inline-flex items-center"
                          title="Delete Configuration"
                        >
                          <Trash className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
