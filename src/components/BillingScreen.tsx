import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Trash2, 
  Plus, 
  Minus, 
  Users, 
  User, 
  MapPin, 
  Smartphone, 
  Tag, 
  DollarSign, 
  ChevronDown, 
  Printer, 
  Share2, 
  CornerDownRight, 
  Check, 
  X,
  Keyboard,
  ArrowRight,
  ArrowLeft
} from 'lucide-react';
import { motion } from 'motion/react';
import logoImg from '../assets/images/mengji_bird_logo_1784280274457.jpg';
import { MenuItem, Category, OrderItem, Customer, OrderType, PaymentMethod, RestaurantDetails, Order, Table } from '../types';

interface BillingScreenProps {
  categories: Category[];
  menuItems: MenuItem[];
  initialTableId?: string;
  orders?: Order[];
  onSaveOrder: (order: {
    type: OrderType;
    tableId?: string;
    customer?: Customer;
    items: OrderItem[];
    total: number;
    complimentary?: boolean;
    paymentMethod: PaymentMethod;
    isKotOnly?: boolean;
  }) => void | Promise<any>;
  onCancel: () => void;
  restaurantDetails?: RestaurantDetails;
  tables?: Table[];
}

export default function BillingScreen({
  categories,
  menuItems,
  initialTableId,
  orders,
  onSaveOrder,
  onCancel,
  restaurantDetails,
  tables
}: BillingScreenProps) {
  // Tabs and general configs
  const [orderType, setOrderType] = useState<OrderType>('dine_in');
  const [selectedTableId, setSelectedTableId] = useState<string>(initialTableId || 'G8');
  const [activeCategory, setActiveCategory] = useState<string>(categories[0]?.id || 'drinks');

  // Sync activeCategory when categories prop loads or updates
  useEffect(() => {
    if (categories && categories.length > 0) {
      const isValid = categories.some(c => c.id === activeCategory);
      if (!isValid) {
        setActiveCategory(categories[0].id);
      }
    }
  }, [categories, activeCategory]);

  // Search filters
  const [itemSearch, setItemSearch] = useState('');
  const [shortCodeSearch, setShortCodeSearch] = useState('');

  // Customer state
  const [mobile, setMobile] = useState('');
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [locality, setLocality] = useState('');

  // Interactive Virtual Keyboard for Mobile number input (shown in screenshot 9)
  const [showKeyboard, setShowKeyboard] = useState(false);

  // Mobile view state toggle
  const [mobileActiveTab, setMobileActiveTab] = useState<'items' | 'cart'>('items');

  // Order Items / Cart
  const [cart, setCart] = useState<OrderItem[]>([]);
  const [flyingArrows, setFlyingArrows] = useState<{ id: number; x: number; y: number }[]>([]);
  const [complimentary, setComplimentary] = useState(false);
  const [splitBill, setSplitBill] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');

  // Print modal states
  const [printModalOpen, setPrintModalOpen] = useState(false);
  const [isPrintingEffect, setIsPrintingEffect] = useState(false);
  const [copiedText, setCopiedText] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const getReceiptText = (order: any, details: any) => {
    const line = "--------------------------------\n";
    const dLine = "================================\n";
    let txt = "";
    const tableObj = tables?.find(t => t.id === order.tableId);
    const tableStr = tableObj ? `${tableObj.name} (${tableObj.type})` : (order.tableId || "N/A");

    if (order.isKotOnly) {
      txt += dLine;
      txt += `${(details?.kotName || "KITCHEN ORDER TICKET").toUpperCase()}\n`;
      txt += `KOT ONLY\n`;
      txt += dLine;
      txt += `DATE: ${order.dateStr || new Date().toLocaleDateString('en-IN')}\n`;
      txt += `KOT NO: ${order.kotNumber}\n`;
      txt += `TIME: ${order.timeStr}\n`;
      txt += `TABLE: ${tableStr}\n`;
      txt += line;
      txt += `ITEMS:\n`;
      order.items.forEach((item: any) => {
        txt += `- ${item.name} x ${item.quantity}\n`;
      });
      txt += dLine;
    } else {
      txt += dLine;
      txt += `${(details?.name || "RESTAURANT").toUpperCase()}\n`;
      if (details?.gstin) txt += `GSTIN: ${details.gstin}\n`;
      txt += dLine;
      txt += `BILL NO: ${order.billNumber}\n`;
      txt += `DATE: ${order.dateStr || new Date().toLocaleDateString('en-IN')}\n`;
      txt += `TABLE: ${tableStr}\n`;
      txt += `TIME: ${order.timeStr}\n`;
      txt += `CUSTOMER: ${order.customer?.name || "Guest"}\n`;
      if (order.customer?.mobile) {
        txt += `MOBILE: ${order.customer.mobile}\n`;
      }
      txt += line;
      txt += `Item Name          Qty   Price   Total\n`;
      txt += line;
      order.items.forEach((item: any) => {
        const name = item.name.padEnd(18).substring(0, 18);
        const qty = String(item.quantity).padStart(3);
        const price = String(item.price).padStart(5);
        const tot = String(item.quantity * item.price).padStart(6);
        txt += `${name} ${qty}  ${price}  ${tot}\n`;
      });
      txt += line;
      txt += `SUBTOTAL: ₹${order.subtotal || order.total}\n`;
      if (order.complimentary) {
        txt += `DISCOUNT: ₹${order.total} (Complimentary)\n`;
        txt += `GRAND TOTAL: ₹0\n`;
      } else {
        txt += `GRAND TOTAL: ₹${order.total}\n`;
      }
      txt += `PAYMENT: ${order.paymentMethod?.toUpperCase() || "CASH"}\n`;
      txt += dLine;
    }
    return txt;
  };

  const handleCopyReceipt = () => {
    if (!printedOrder) return;
    const txt = getReceiptText(printedOrder, restaurantDetails);
    navigator.clipboard.writeText(txt).then(() => {
      setCopiedText(true);
      setTimeout(() => setCopiedText(false), 2000);
    }).catch(err => {
      console.error("Failed to copy receipt text:", err);
    });
  };

  const handleSafePrint = () => {
    setIsPrintingEffect(true);
    try {
      window.print();
    } catch (err) {
      console.error("Print command failed:", err);
      alert("Printing is restricted inside the AI Studio sandboxed preview frame. Please click 'Open POS in New Tab' to print directly to your thermal printer!");
    }
    setTimeout(() => {
      setIsPrintingEffect(false);
    }, 1500);
  };

  const [printedOrder, setPrintedOrder] = useState<{
    billNumber: string;
    kotNumber: string;
    type: OrderType;
    tableId?: string;
    tableType?: string;
    customer?: Customer;
    items: OrderItem[];
    subtotal: number;
    total: number;
    complimentary?: boolean;
    paymentMethod: PaymentMethod;
    isKotOnly: boolean;
    dateStr: string;
    timeStr: string;
    autoPrint?: boolean;
  } | null>(null);

  // Trigger keyboard open when focusing mobile
  const handleMobileFocus = () => {
    setShowKeyboard(true);
  };

  // Keyboard button click handler
  const handleKeyPress = (char: string) => {
    if (char === 'C') {
      setMobile('');
    } else if (char === '←') {
      setMobile(prev => prev.slice(0, -1));
    } else if (char === 'Done') {
      setShowKeyboard(false);
    } else {
      setMobile(prev => prev + char);
    }
  };

  // Sync selectedTableId with initialTableId when it changes
  useEffect(() => {
    if (initialTableId) {
      setSelectedTableId(initialTableId);
    }
  }, [initialTableId]);

  // Automatically trigger window.print() if checkout has autoPrint enabled
  useEffect(() => {
    if (printModalOpen && printedOrder?.autoPrint) {
      const timer = setTimeout(() => {
        window.print();
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [printModalOpen, printedOrder]);

  // Load active table order items or preset quick items
  useEffect(() => {
    if (!selectedTableId) return;

    // Check if there is an active order on the server/state for this table
    const activeOrder = orders?.find(o => o.tableId === selectedTableId && o.status !== 'settled');
    if (activeOrder && activeOrder.items && activeOrder.items.length > 0) {
      setCart(activeOrder.items);
      if (activeOrder.customer) {
        setMobile(activeOrder.customer.mobile === '9999999999' ? '' : (activeOrder.customer.mobile || ''));
        setName(activeOrder.customer.name === 'Guest Client' ? '' : (activeOrder.customer.name || ''));
        setAddress(activeOrder.customer.address || '');
        setLocality(activeOrder.customer.locality || '');
      } else {
        setMobile('');
        setName('');
        setAddress('');
        setLocality('');
      }
    } else {
      // Fallback presets if cart is empty or the selected table matches initial
      if (selectedTableId === 'G7') {
        // Preset Kaju Masala & Water bottle
        setCart([
          { menuItemId: 'k3', name: 'Kaju Masala', quantity: 1, price: 190 },
          { menuItemId: 'r2', name: 'Butter Naan', quantity: 4, price: 40 },
          { menuItemId: 'd4', name: 'Water Bottle 1Ltr', quantity: 1, price: 20 },
        ]);
        setMobile('');
        setName('');
        setAddress('');
        setLocality('');
      } else if (selectedTableId === 'G8') {
        // Matches screenshot 10 order: Water Bottle, Gobi Manchurian, Paneer Butter, Tandoori Roti, Jeera Rice
        setCart([
          { menuItemId: 'd4', name: 'Water Bottle 1Ltr', quantity: 1, price: 20 },
          { menuItemId: 's1', name: 'Gobi Manchurian', quantity: 1, price: 130 },
          { menuItemId: 'p1', name: 'Paneer Butter Masala', quantity: 1, price: 150 },
          { menuItemId: 'r1', name: 'Tandoori Roti', quantity: 4, price: 15 },
          { menuItemId: 'rc1', name: 'Jeera Rice', quantity: 1, price: 140 },
        ]);
        setMobile('');
        setName('');
        setAddress('');
        setLocality('');
      } else {
        setCart([]);
        setMobile('');
        setName('');
        setAddress('');
        setLocality('');
      }
    }
  }, [selectedTableId, orders]);

  // Handle adding items to cart
  const addToCart = (item: MenuItem, e?: React.MouseEvent<HTMLButtonElement>) => {
    if (!item.available) return;

    setCart(prev => {
      const existing = prev.find(i => i.menuItemId === item.id);
      if (existing) {
        return prev.map(i => i.menuItemId === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      } else {
        return [...prev, { menuItemId: item.id, name: item.name, price: item.price, quantity: 1 }];
      }
    });

    // Flying arrows animation removed to keep the interface simple and quiet
  };

  const updateQuantity = (menuItemId: string, change: number) => {
    setCart(prev => prev.map(item => {
      if (item.menuItemId === menuItemId) {
        const nextQty = item.quantity + change;
        return nextQty > 0 ? { ...item, quantity: nextQty } : item;
      }
      return item;
    }).filter(item => item.quantity > 0));
  };

  const removeFromCart = (menuItemId: string) => {
    setCart(prev => prev.filter(item => item.menuItemId !== menuItemId));
  };

  // Filter items matching search & active category
  const filteredItems = menuItems.filter(item => {
    // category filter
    if (item.category !== activeCategory) return false;
    // item search
    if (itemSearch && !(item.name || '').toLowerCase().includes(itemSearch.toLowerCase())) return false;
    // shortcode lookup
    if (shortCodeSearch && !(item.shortCode || '').toLowerCase().includes(shortCodeSearch.toLowerCase())) return false;
    return true;
  });

  // Calculate cart total
  const cartSubtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const cartTotal = complimentary ? 0 : cartSubtotal;

  const handleCheckout = async (isPrint = false, isKotOnly = false) => {
    if (isSaving) return;
    if (cart.length === 0) {
      alert("Billing cart is empty! Please select items first.");
      return;
    }

    setIsSaving(true);

    const customerDetails: Customer = {
      mobile: mobile || '',
      name: name || '',
      address: address || undefined,
      locality: locality || undefined
    };

    try {
      await onSaveOrder({
        type: orderType,
        tableId: orderType === 'dine_in' ? selectedTableId : undefined,
        customer: customerDetails,
        items: cart,
        total: cartTotal,
        complimentary,
        paymentMethod,
        isKotOnly
      });
    } catch (err) {
      console.error("Error saving order:", err);
    }

    // Capture the state for the gorgeous Receipt Print Modal
    const randBill = String(Math.floor(Math.random() * 880) + 120);
    const randKot = String(Math.floor(Math.random() * 88) + 12);
    const now = new Date();
    const dateStr = now.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

    const tableObj = tables?.find(t => t.id === (orderType === 'dine_in' ? selectedTableId : undefined));
    const tableType = tableObj?.type;

    setPrintedOrder({
      billNumber: randBill,
      kotNumber: randKot,
      type: orderType,
      tableId: orderType === 'dine_in' ? selectedTableId : undefined,
      tableType: tableType,
      customer: customerDetails,
      items: [...cart],
      subtotal: cartSubtotal,
      total: cartTotal,
      complimentary,
      paymentMethod,
      isKotOnly,
      dateStr,
      timeStr,
      autoPrint: isPrint
    });

    setPrintModalOpen(true);

    // Clear state after checking out
    setCart([]);
    setMobile('');
    setName('');
    setAddress('');
    setLocality('');
    setMobileActiveTab('items');
    setIsSaving(false);
  };

  return (
    <div className="flex-1 bg-white flex flex-col md:flex-row select-none overflow-hidden h-[calc(100vh-3.5rem)] relative font-sans min-w-0 w-full">
      
      {/* MOBILE ONLY TAB NAVIGATION */}
      <div className="md:hidden shrink-0 bg-white border-b border-gray-200 flex p-1 z-30">
        <button
          onClick={() => setMobileActiveTab('items')}
          className={`flex-1 py-2 text-xs font-black rounded-lg transition-all flex items-center justify-center space-x-1.5 ${
            mobileActiveTab === 'items' 
              ? 'bg-[#013a63] text-white shadow-md' 
              : 'text-gray-600 hover:bg-gray-50'
          }`}
        >
          <span>Select Items</span>
          <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-black ${
            mobileActiveTab === 'items' ? 'bg-amber-400 text-gray-900' : 'bg-gray-100 text-gray-500'
          }`}>
            {categories.length}
          </span>
        </button>
        <button
          onClick={() => setMobileActiveTab('cart')}
          className={`flex-1 py-2 text-xs font-black rounded-lg transition-all flex items-center justify-center space-x-1.5 relative ${
            mobileActiveTab === 'cart' 
              ? 'bg-[#013a63] text-white shadow-md' 
              : 'text-gray-600 hover:bg-gray-50'
          }`}
        >
          <span>Review Order</span>
          {cart.length > 0 ? (
            <span className="bg-emerald-500 text-white rounded-full px-1.5 py-0.5 text-[10px] font-black animate-pulse">
              {cart.reduce((sum, item) => sum + item.quantity, 0)}
            </span>
          ) : (
            <span className="bg-gray-100 text-gray-400 rounded-full px-1.5 py-0.5 text-[10px]">0</span>
          )}
        </button>
      </div>

      {/* LEFT COLUMN: Categories Sidebar (Matches left vertical column in screenshots) */}
      <div className={`w-full md:w-48 bg-gray-50 border-r border-gray-200 flex flex-row md:flex-col overflow-x-auto md:overflow-y-auto shrink-0 scrollbar-none ${mobileActiveTab === 'items' ? 'flex' : 'hidden md:flex'}`}>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`px-4 py-3.5 text-xs font-black tracking-wide text-left border-b border-gray-150 transition-colors whitespace-nowrap md:whitespace-normal
              ${activeCategory === cat.id 
                ? 'bg-[#013a63] text-white border-l-4 border-l-amber-400' 
                : 'text-gray-700 hover:bg-gray-100'
              }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* CENTER COLUMN: Search & Grid Items */}
      <div className={`flex-1 bg-gray-100 p-4 flex flex-col overflow-hidden relative ${mobileActiveTab === 'items' ? 'flex' : 'hidden md:flex'}`}>
        {/* Double Input Headers: Search items and short code */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4 shrink-0">
          <div className="relative">
            <input
              type="text"
              placeholder="Q Search item"
              value={itemSearch}
              onChange={(e) => setItemSearch(e.target.value)}
              className="bg-white border border-gray-300 rounded-lg px-3 py-2 pl-9 w-full text-xs font-semibold focus:outline-none focus:border-[#013a63]"
            />
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
          </div>

          <div className="relative">
            <input
              type="text"
              placeholder="Short Code (e.g. TR, PBM)"
              value={shortCodeSearch}
              onChange={(e) => setShortCodeSearch(e.target.value)}
              className="bg-white border border-gray-300 rounded-lg px-3 py-2 pl-9 w-full text-xs font-semibold focus:outline-none focus:border-[#013a63]"
            />
            <Tag className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
          </div>
        </div>

        {/* Item Selection Grid */}
        <div className="flex-1 overflow-y-auto grid grid-cols-[repeat(auto-fill,minmax(110px,1fr))] content-start gap-3.5 pb-20 md:pb-4">
          {filteredItems.map((item) => {
            return (
              <button
                key={item.id}
                onClick={(e) => addToCart(item, e)}
                disabled={!item.available}
                className={`h-24 p-3 rounded-lg border flex flex-col justify-between text-left transition-all active:scale-[0.98] relative shadow-sm
                  ${!item.available
                    ? 'bg-gray-200 border-gray-300 text-gray-400 cursor-not-allowed opacity-60'
                    : 'bg-white border-gray-200 hover:border-gray-300 text-gray-800 hover:shadow-md'
                  }`}
              >
                <div className="flex-1 overflow-hidden">
                  <h4 className="text-xs font-bold leading-tight mt-1 line-clamp-3 text-ellipsis">{item.name}</h4>
                </div>
                <div className="flex items-center justify-between w-full border-t border-gray-100 pt-1.5 mt-1">
                  <span className="text-xs font-extrabold text-[#013a63]">₹{item.price}</span>
                  {!item.available && <span className="text-[9px] text-red-500 font-bold uppercase">Disabled</span>}
                </div>
              </button>
            );
          })}
        </div>

        {/* MOBILE FLOATING CART BAR */}
        {cart.length > 0 && (
          <div className="md:hidden fixed bottom-4 left-4 right-4 bg-amber-400 text-gray-900 rounded-xl shadow-lg border border-amber-300 p-3.5 flex items-center justify-between z-40 animate-bounce">
            <div className="flex items-center space-x-2">
              <div className="bg-[#013a63] text-white rounded-full w-6 h-6 flex items-center justify-center font-black text-xs shadow-inner">
                {cart.reduce((total, item) => total + item.quantity, 0)}
              </div>
              <span className="font-extrabold text-xs tracking-tight text-gray-950">Items Selected</span>
            </div>
            <button 
              onClick={() => setMobileActiveTab('cart')}
              className="bg-[#013a63] text-white font-black text-xs px-4 py-2.5 rounded-lg flex items-center space-x-1 shadow hover:bg-[#012a4a] transition-colors"
            >
              <span>View Cart (₹{cartTotal})</span>
              <ArrowRight className="w-4 h-4 stroke-[3]" />
            </button>
          </div>
        )}
      </div>

      {/* RIGHT COLUMN: Active Order, Cart & Checkout (Split into details & checkout form) */}
      <div className={`w-full md:w-96 border-l border-gray-200 flex flex-col justify-between overflow-hidden bg-white shrink-0 ${mobileActiveTab === 'cart' ? 'flex h-full' : 'hidden md:flex'}`}>
        
        {/* MOBILE BACK TO ITEMS HEADER */}
        <div className="md:hidden shrink-0 bg-[#013a63] text-white p-3 flex items-center justify-between border-b border-[#012a4a]">
          <button 
            onClick={() => setMobileActiveTab('items')}
            className="flex items-center space-x-1.5 text-xs font-black text-amber-400 hover:text-amber-300"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>ADD MORE ITEMS</span>
          </button>
          <span className="text-[10px] font-mono tracking-widest text-amber-300 uppercase">Cart & Checkout</span>
        </div>

        {/* RIGHT TOP: Order Mode Tabs (Dine In, Delivery, Pick Up) */}
        <div className="shrink-0 bg-gray-50 border-b border-gray-200 flex p-1">
          <button
            onClick={() => setOrderType('dine_in')}
            className={`flex-1 py-2 text-xs font-bold rounded-md transition-colors ${
              orderType === 'dine_in' ? 'bg-[#013a63] text-white shadow-sm' : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            Dine In
          </button>
          <button
            onClick={() => setOrderType('delivery')}
            className={`flex-1 py-2 text-xs font-bold rounded-md transition-colors ${
              orderType === 'delivery' ? 'bg-[#013a63] text-white shadow-sm' : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            Delivery
          </button>
          <button
            onClick={() => setOrderType('pick_up')}
            className={`flex-1 py-2 text-xs font-bold rounded-md transition-colors ${
              orderType === 'pick_up' ? 'bg-[#013a63] text-white shadow-sm' : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            Pick Up
          </button>
        </div>

        {/* CUSTOMER INFO & TOUCH KEYBOARD SECTION */}
        <div className="p-3 border-b border-gray-200 shrink-0 bg-gray-50/50 relative">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-black tracking-widest text-gray-400 uppercase">
              Customer Information
            </span>
            {orderType === 'dine_in' && (
              <div className="flex items-center space-x-1.5 bg-amber-100 text-amber-900 px-2 py-0.5 rounded text-[10px] font-bold">
                <Users className="w-3.5 h-3.5" />
                <span>Table:</span>
                <select
                  value={selectedTableId}
                  onChange={(e) => setSelectedTableId(e.target.value)}
                  className="bg-transparent font-black border-none focus:outline-none cursor-pointer"
                >
                  <option value="G1">G1 (Gen)</option>
                  <option value="G2">G2 (Gen)</option>
                  <option value="G3">G3 (Gen)</option>
                  <option value="G4">G4 (Gen)</option>
                  <option value="G5">G5 (Gen)</option>
                  <option value="G6">G6 (Gen)</option>
                  <option value="G7">G7 (Gen)</option>
                  <option value="G8">G8 (Gen)</option>
                  <option value="G9">G9 (Gen)</option>
                  <option value="F1">F1 (Fam)</option>
                  <option value="F2">F2 (Fam)</option>
                  <option value="F3">F3 (Fam)</option>
                  <option value="F4">F4 (Fam)</option>
                </select>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs mb-1">
            {/* Mobile No (Triggers custom virtual touch keyboard) */}
            <div className="col-span-2 relative">
              <span className="absolute left-2.5 top-2.5 text-gray-400">
                <Smartphone className="w-3.5 h-3.5" />
              </span>
              <input
                type="text"
                placeholder="Mobile No."
                value={mobile}
                onFocus={handleMobileFocus}
                readOnly // Make readOnly so clicking it utilizes our touch pad
                className="w-full bg-white border border-gray-300 rounded px-2 py-2 pl-8 focus:outline-none focus:border-amber-500 font-bold tracking-wider placeholder-gray-400 cursor-pointer"
              />
              <button 
                onClick={() => setShowKeyboard(!showKeyboard)}
                className="absolute right-2 top-2 text-gray-400 hover:text-amber-500"
                title="Toggle Virtual Pad"
              >
                <Keyboard className="w-4 h-4" />
              </button>
            </div>

            {/* Name */}
            <div className="relative">
              <span className="absolute left-2.5 top-2.5 text-gray-400">
                <User className="w-3.5 h-3.5" />
              </span>
              <input
                type="text"
                placeholder="Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-white border border-gray-300 rounded px-2 py-2 pl-8 focus:outline-none focus:border-amber-500 font-medium placeholder-gray-400"
              />
            </div>

            {/* Locality */}
            <div className="relative">
              <span className="absolute left-2.5 top-2.5 text-gray-400">
                <MapPin className="w-3.5 h-3.5" />
              </span>
              <input
                type="text"
                placeholder="Locality"
                value={locality}
                onChange={(e) => setLocality(e.target.value)}
                className="w-full bg-white border border-gray-300 rounded px-2 py-2 pl-8 focus:outline-none focus:border-amber-500 font-medium placeholder-gray-400"
              />
            </div>
          </div>

          {/* VIRTUAL TOUCH PAD SCREENSHOT 9: Green/Black numeric touch keyboard overlay */}
          {showKeyboard && (
            <div className="absolute top-[135px] left-2 right-2 bg-[#2d3130] text-white p-3 rounded-lg shadow-xl border border-gray-700 z-50">
              <div className="flex items-center justify-between mb-1.5 pb-1 border-b border-gray-700">
                <span className="text-[10px] font-mono tracking-widest text-amber-400 uppercase">Touch Billing Keyboard</span>
                <button onClick={() => setShowKeyboard(false)} className="text-gray-400 hover:text-white">
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* LIVE DISPLAY IN KEYPAD: Keeps the typed number completely visible in all viewport heights */}
              <div className="bg-black/40 px-3 py-1.5 rounded mb-2 border border-gray-800 flex items-center justify-between">
                <span className="text-[9px] font-mono text-gray-400 tracking-wider">NUMBER:</span>
                <span className="text-xs font-mono font-black text-emerald-400 tracking-widest animate-pulse">
                  {mobile || '(ENTER BELOW)'}
                </span>
              </div>

              {/* Pad Buttons */}
              <div className="grid grid-cols-4 gap-1.5">
                {['1', '2', '3', '←'].map(char => (
                  <button
                    key={char}
                    type="button"
                    onClick={() => handleKeyPress(char)}
                    className="py-2.5 bg-gray-800 hover:bg-gray-700 active:bg-gray-600 rounded-md text-sm font-extrabold flex items-center justify-center transition-colors"
                  >
                    {char}
                  </button>
                ))}
                {['4', '5', '6', 'C'].map(char => (
                  <button
                    key={char}
                    type="button"
                    onClick={() => handleKeyPress(char)}
                    className="py-2.5 bg-gray-800 hover:bg-gray-700 active:bg-gray-600 rounded-md text-sm font-extrabold flex items-center justify-center transition-colors text-red-400"
                  >
                    {char}
                  </button>
                ))}
                {['7', '8', '9', '0'].map(char => (
                  <button
                    key={char}
                    type="button"
                    onClick={() => handleKeyPress(char)}
                    className="py-2.5 bg-gray-800 hover:bg-gray-700 active:bg-gray-600 rounded-md text-sm font-extrabold flex items-center justify-center transition-colors"
                  >
                    {char}
                  </button>
                ))}
                
                <button
                  type="button"
                  onClick={() => handleKeyPress('Done')}
                  className="col-span-4 py-2.5 bg-green-600 hover:bg-green-700 active:bg-green-800 rounded-md text-xs font-black flex items-center justify-center transition-colors tracking-widest"
                >
                  DONE ENTERING
                </button>
              </div>
            </div>
          )}
        </div>

        {/* CART LIST SECTION (Lists current items in order, matches screenshot 10) */}
        <div className="flex-1 overflow-y-auto px-3 py-2 bg-white">
          <div className="text-[10px] font-black tracking-widest text-gray-400 uppercase mb-2">
            Selected Items
          </div>

          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-gray-400 py-12">
              <CornerDownRight className="w-8 h-8 mb-2 animate-bounce" />
              <p className="text-xs font-semibold">Tap products on the left grid</p>
            </div>
          ) : (
            <div className="space-y-2">
              {cart.map((item) => (
                <div 
                  key={item.menuItemId} 
                  className="flex items-center justify-between bg-gray-50 p-2 rounded border border-gray-150 text-xs font-medium"
                >
                  {/* Delete Item */}
                  <button 
                    onClick={() => removeFromCart(item.menuItemId)}
                    className="text-gray-400 hover:text-red-500 p-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>

                  {/* Name */}
                  <div className="flex-1 px-2">
                    <p className="font-extrabold text-gray-800">{item.name}</p>
                    <p className="text-[10px] text-gray-400">Unit Price: ₹{item.price}</p>
                  </div>

                  {/* Qty Manager */}
                  <div className="flex items-center space-x-1.5 bg-white border border-gray-250 rounded px-1 py-0.5">
                    <button 
                      onClick={() => updateQuantity(item.menuItemId, -1)}
                      className="p-0.5 hover:bg-gray-100 rounded text-gray-600"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="font-bold text-gray-900 min-w-[12px] text-center">{item.quantity}</span>
                    <button 
                      onClick={() => updateQuantity(item.menuItemId, 1)}
                      className="p-0.5 hover:bg-gray-100 rounded text-gray-600"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>

                  {/* Price */}
                  <div className="text-right pl-3 font-extrabold text-[#013a63] min-w-[50px]">
                    ₹{item.price * item.quantity}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* CHECKOUT FOOTER (Matches checkout pane at the bottom of screenshot 10/11) */}
        <div className="bg-gray-100 border-t border-gray-200 p-3.5 space-y-3 shrink-0">
          
          {/* Quick options: Split / Complimentary */}
          <div className="flex items-center justify-between text-xs text-gray-700 font-bold">
            <label className="flex items-center space-x-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={splitBill}
                onChange={(e) => setSplitBill(e.target.checked)}
                className="w-4 h-4 text-amber-500 focus:ring-amber-400 border-gray-300 rounded"
              />
              <span>Split Bill</span>
            </label>

            <label className="flex items-center space-x-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={complimentary}
                onChange={(e) => setComplimentary(e.target.checked)}
                className="w-4 h-4 text-amber-500 focus:ring-amber-400 border-gray-300 rounded"
              />
              <span>Complimentary</span>
            </label>
          </div>

          {/* Payment Type Tabs */}
          <div className="grid grid-cols-4 gap-1.5 bg-white p-1 rounded-lg border border-gray-250 shadow-inner">
            <button
              onClick={() => setPaymentMethod('cash')}
              className={`py-1.5 text-[11px] font-extrabold rounded flex items-center justify-center space-x-1 transition-colors
                ${paymentMethod === 'cash' 
                  ? 'bg-emerald-600 text-white shadow-sm' 
                  : 'text-gray-600 hover:bg-gray-100'
                }`}
            >
              {paymentMethod === 'cash' && <Check className="w-3 h-3 mr-0.5" />}
              <span>Cash</span>
            </button>

            <button
              onClick={() => setPaymentMethod('card')}
              className={`py-1.5 text-[11px] font-extrabold rounded flex items-center justify-center space-x-1 transition-colors
                ${paymentMethod === 'card' 
                  ? 'bg-blue-600 text-white shadow-sm' 
                  : 'text-gray-600 hover:bg-gray-100'
                }`}
            >
              {paymentMethod === 'card' && <Check className="w-3 h-3 mr-0.5" />}
              <span>Card</span>
            </button>

            <button
              onClick={() => setPaymentMethod('due')}
              className={`py-1.5 text-[11px] font-extrabold rounded flex items-center justify-center space-x-1 transition-colors
                ${paymentMethod === 'due' 
                  ? 'bg-amber-500 text-white shadow-sm' 
                  : 'text-gray-600 hover:bg-gray-100'
                }`}
            >
              {paymentMethod === 'due' && <Check className="w-3 h-3 mr-0.5" />}
              <span>Due</span>
            </button>

            <button
              onClick={() => alert('Other options: UPI Pay, GPay, PhonePe QR Synced.')}
              className="py-1.5 text-[11px] font-extrabold text-gray-600 hover:bg-gray-100 rounded flex items-center justify-center"
            >
              <span>More</span>
              <ChevronDown className="w-3 h-3 ml-0.5 text-gray-400" />
            </button>
          </div>

          {/* Subtotal Display */}
          <div className="bg-white p-3 rounded-lg border border-gray-250 flex items-center justify-between">
            <span className="text-xs font-black tracking-widest text-gray-500 uppercase">Grand Total</span>
            <span className="text-xl font-black text-gray-900 tracking-tight">₹ {cartTotal}</span>
          </div>

          {/* RED/GREY/BLUE Action Buttons at bottom (Matches red Save / grey KOT layout in screenshot 10) */}
          <div className="grid grid-cols-2 gap-2 text-xs font-black">
            {/* Save Buttons */}
            <button
              onClick={() => handleCheckout(false, false)}
              disabled={isSaving}
              className="bg-emerald-600 text-white hover:bg-emerald-700 py-2.5 rounded-lg text-center transition-all active:scale-95 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSaving ? "Saving..." : "Save Order"}
            </button>

            <button
              onClick={() => handleCheckout(true, false)}
              disabled={isSaving}
              className="bg-[#013a63] text-white hover:bg-[#012a4a] py-2.5 rounded-lg text-center transition-all active:scale-95 shadow-sm flex items-center justify-center space-x-1 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{isSaving ? "Saving..." : "Save & Print"}</span>
            </button>

            {/* KOT Buttons */}
            <button
              onClick={() => handleCheckout(false, true)}
              disabled={isSaving}
              className="bg-gray-800 text-white hover:bg-gray-900 py-2.5 rounded-lg text-center transition-all active:scale-95 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSaving ? "Saving..." : "KOT Only"}
            </button>

            <button
              onClick={() => handleCheckout(true, true)}
              disabled={isSaving}
              className="bg-blue-600 text-white hover:bg-blue-700 py-2.5 rounded-lg text-center transition-all active:scale-95 shadow-sm flex items-center justify-center space-x-1 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{isSaving ? "Saving..." : "KOT & Print"}</span>
            </button>
          </div>

          <button
            onClick={onCancel}
            className="w-full text-center py-2 text-gray-500 hover:text-gray-700 text-[11px] font-bold tracking-wider"
          >
            CANCEL / BACK TO TERM
          </button>
        </div>
      </div>

      {/* FLYING ARROWS ANIMATION (TAPPING PRODUCT ON LEFT GRID ARROW SHOWING RIGHT SIDE) */}
      {flyingArrows.map(arrow => (
        <motion.div
          key={arrow.id}
          initial={{ x: arrow.x - 16, y: arrow.y - 16, opacity: 1, scale: 0.8 }}
          animate={{ 
            x: window.innerWidth > 768 ? window.innerWidth - 192 : window.innerWidth - 60,
            y: window.innerWidth > 768 ? arrow.y - 40 : window.innerHeight - 80,
            opacity: [1, 1, 0],
            scale: [0.8, 1.4, 0.6],
            rotate: [0, 15, 30]
          }}
          transition={{ duration: 0.65, ease: "easeOut" }}
          className="fixed pointer-events-none z-[100] text-amber-500 drop-shadow-[0_4px_12px_rgba(245,186,49,0.9)]"
        >
          <div className="bg-amber-400 text-[#013a63] p-2 rounded-full flex items-center justify-center border-2 border-white shadow-xl">
            <ArrowRight className="w-5 h-5 stroke-[4]" />
          </div>
        </motion.div>
      ))}

      {/* THERMAL PRINT RECEIPT DIALOG MODAL */}
      {printModalOpen && printedOrder && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#1e2022] rounded-2xl shadow-2xl max-w-md w-full p-6 text-white border border-gray-700/80 animate-fade-in">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 border-b border-gray-700/60 mb-4">
              <div className="flex items-center space-x-2">
                <Printer className="w-5 h-5 text-amber-400" />
                <h3 className="font-extrabold text-sm tracking-wide">
                  {printedOrder.isKotOnly ? 'KITCHEN ORDER TICKET' : 'TAX INVOICE'}
                </h3>
              </div>
              <button 
                onClick={() => { setPrintModalOpen(false); setPrintedOrder(null); onCancel(); }}
                className="text-gray-400 hover:text-white bg-white/5 hover:bg-white/10 p-1 rounded-md transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Simulated Receipt Container */}
            <div className="printable-receipt bg-[#fcfbf9] text-slate-900 font-mono p-5 rounded shadow-inner max-h-[380px] overflow-y-auto text-xs relative border border-gray-300">
              
              {/* Paper Top Wavy Cut Line Simulation */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-b from-gray-300 to-transparent"></div>

              {/* Receipt Body */}
              {printedOrder.isKotOnly ? (
                <div className="text-center space-y-1 pb-3 border-b border-dashed border-gray-350">
                  <h4 className="font-bold text-base tracking-tight text-gray-950 uppercase">{restaurantDetails?.kotName || "KITCHEN ORDER TICKET"}</h4>
                  <p className="font-bold text-[12px] text-gray-500 uppercase leading-none">KOT - ONLY</p>
                </div>
              ) : (
                <div className="text-center space-y-1.5 pb-2 font-mono">
                  <h2 className="text-base font-bold text-gray-950 tracking-wide uppercase">{restaurantDetails?.name || "RESTAURANT"}</h2>
                  
                  {restaurantDetails?.gstin && (
                    <div className="text-[12px] text-gray-700">
                      <span>GSTIN : {restaurantDetails.gstin}</span>
                    </div>
                  )}
                  
                  <div className="font-bold text-[13px] tracking-widest text-gray-900 pt-0.5 uppercase">
                    {printedOrder.paymentMethod ? `${printedOrder.paymentMethod.toUpperCase()} - BILL` : "CASH - BILL"}
                  </div>
                </div>
              )}

              {/* Receipt Metadata */}
              <div className="py-2.5 border-t border-gray-400 space-y-1 text-[12px]">
                {printedOrder.isKotOnly ? (
                  <div className="flex justify-between items-center font-bold text-gray-900 border-y border-dashed border-gray-200 py-1.5 my-1">
                    <span className="font-medium text-gray-600">DATE: {printedOrder.dateStr || new Date(printedOrder.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                    <span className="text-red-900 text-[13px] font-black">KOT: {printedOrder.kotNumber}</span>
                    <span className="font-medium text-gray-600">TIME: {printedOrder.timeStr}</span>
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-2 text-gray-900 leading-relaxed font-medium">
                      <div className="flex justify-start">Bill No : {printedOrder.billNumber}</div>
                      <div className="text-right">DATE :{printedOrder.dateStr || new Date(printedOrder.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</div>
                      <div className="flex justify-start">Table : {printedOrder.tableId ? `${printedOrder.tableId} ${printedOrder.tableType ? `(${printedOrder.tableType})` : ''}` : "N/A"}</div>
                      <div className="text-right">Time : {printedOrder.timeStr}</div>
                    </div>
                  </>
                )}
                
                {/* Dotted separator above customer details as requested */}
                <div className="border-t border-dashed border-gray-400 my-1.5"></div>
                
                <div className="text-gray-900 space-y-1">
                  <div className="text-[13px] font-bold">CUSTOMER: {printedOrder.customer?.name || 'Guest Client'}</div>
                  {printedOrder.customer?.mobile && (
                    <div className="text-[11px] text-gray-700 font-mono">Mob: {printedOrder.customer.mobile}</div>
                  )}
                  {printedOrder.tableId && (
                    <div className="text-[11px] font-bold text-slate-800 bg-amber-50 border border-amber-200/60 px-2 py-0.5 rounded inline-block mt-0.5">
                      <span>Table No: {printedOrder.tableId}</span>
                      {printedOrder.tableType && <span className="ml-2 text-slate-500 font-normal">({printedOrder.tableType})</span>}
                    </div>
                  )}
                </div>
              </div>

              {/* Items Table Header - matches reference photo columns */}
              <div className="py-1.5 font-bold text-[12px] text-gray-950 flex border-t border-b border-gray-800 uppercase tracking-wide">
                {printedOrder.isKotOnly ? (
                  <>
                    <span className="flex-1 text-left">Product</span>
                    <span className="w-12 text-right">Qty</span>
                  </>
                ) : (
                  <>
                    <span className="w-[45%] text-left">Product</span>
                    <span className="w-[15%] text-right">Qty</span>
                    <span className="w-[20%] text-right">Rate</span>
                    <span className="w-[20%] text-right font-bold">Amt</span>
                  </>
                )}
              </div>

              {/* Items List */}
              <div className="py-2.5 space-y-2 border-b border-gray-800 font-mono">
                {printedOrder.items.map((item, idx) => (
                  <div key={idx} className="flex text-[12px] leading-tight items-start text-gray-950 font-medium">
                    {printedOrder.isKotOnly ? (
                      <>
                        <span className="flex-1 text-left uppercase">{item.name}</span>
                        <span className="w-12 text-right font-bold">{item.quantity}</span>
                      </>
                    ) : (
                      <>
                        <span className="w-[45%] text-left pr-1 break-words">{item.name}</span>
                        <span className="w-[15%] text-right">{item.quantity}</span>
                        <span className="w-[20%] text-right">{item.price}</span>
                        <span className="w-[20%] text-right font-medium">{item.price * item.quantity}</span>
                      </>
                    )}
                  </div>
                ))}
              </div>

              {/* Financial calculations if not KOT only */}
              {!printedOrder.isKotOnly ? (
                (() => {
                  const isComplimentary = printedOrder.complimentary;
                  const rawTotal = printedOrder.total;
                  // Calculate inclusive tax (5% total GST, divided into 2.5% CGST and 2.5% SGST)
                  const taxableSubtotal = isComplimentary ? 0 : (rawTotal / 1.05);
                  const cgstAmount = isComplimentary ? 0 : (taxableSubtotal * 0.025);
                  const sgstAmount = isComplimentary ? 0 : (taxableSubtotal * 0.025);
                  
                  return (
                    <div className="py-2.5 space-y-1.5 text-[12px] font-mono">
                      {/* Subtle tax invoice GST details breakdown under table */}
                      <div className="flex justify-between text-gray-600 text-[11px]">
                        <span>Taxable Value (Subtotal)</span>
                        <span>{taxableSubtotal.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-gray-600 text-[11px]">
                        <span>CGST (2.5%)</span>
                        <span>{cgstAmount.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-gray-600 text-[11px]">
                        <span>SGST (2.5%)</span>
                        <span>{sgstAmount.toFixed(2)}</span>
                      </div>
                      {isComplimentary && (
                        <div className="flex justify-between font-bold text-green-700 bg-green-50 px-1.5 py-0.5 rounded text-[11px]">
                          <span>Complimentary Discount</span>
                          <span>-₹{printedOrder.subtotal}</span>
                        </div>
                      )}
                      
                      {/* Total Rs main label - matches reference photo */}
                      <div className="flex justify-between text-[14px] font-bold text-gray-950 pt-2 border-t border-gray-800 items-center">
                        <span className="tracking-wide uppercase">Total Rs</span>
                        <span className="text-base font-bold">{rawTotal.toFixed(2)}</span>
                      </div>
                    </div>
                  );
                })()
              ) : null}

              {/* Payment Method / Footer info */}
              <div className="pt-1 text-center space-y-1 text-[11px] border-t border-dashed border-gray-450">
              </div>

              {/* Paper Bottom simulation */}
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-t from-gray-300 to-transparent"></div>
            </div>

             {/* Simulated hardware state or real browser printing buttons */}
            <div className="mt-5 space-y-3.5">
              {/* PRINT TROUBLESHOOTING BANNER */}
              <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-3 text-[11px] text-amber-200 space-y-1.5 no-print">
                <p className="font-extrabold flex items-center gap-1.5">
                  <Printer className="w-3.5 h-3.5 text-amber-400" />
                  <span className="text-amber-400">ASSIGNED POS PRINTER: "{restaurantDetails?.printerName || "XP-80 Thermal POS"}"</span>
                </p>
                <p className="leading-relaxed">
                  If the print dialog does not open, click the button below to open the application in a new browser tab. Browsers block print actions inside preview iframes.
                </p>
                <div className="pt-1">
                  <a 
                    href={window.location.href} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-1 px-2.5 py-1 bg-amber-500 hover:bg-amber-400 text-gray-900 rounded font-bold transition-all text-[10px]"
                  >
                    <span>Open POS in New Tab to Print</span>
                  </a>
                </div>
                <p className="text-[10px] text-gray-300">
                  Tip: In the print dialog, select <strong className="text-white">"{restaurantDetails?.printerName || "XP-80 Thermal POS"}"</strong> and set <strong className="text-white">Margins to "None"</strong>.
                </p>
              </div>

              {isPrintingEffect ? (
                <div className="bg-amber-500/10 text-amber-400 p-3 rounded-lg border border-amber-500/20 text-center text-xs font-bold animate-pulse">
                  Sending escape bytes to thermal printer... Please wait
                </div>
              ) : (
                <div className="flex flex-col space-y-2 no-print">
                  <div className="flex space-x-2 text-xs font-bold">
                    <button 
                      onClick={handleSafePrint}
                      className="flex-1 py-3 bg-amber-500 text-gray-900 rounded-lg hover:bg-amber-400 transition-colors flex items-center justify-center space-x-2 font-black"
                    >
                      <Printer className="w-4 h-4 text-gray-900" />
                      <span>Print Bill / Receipt</span>
                    </button>

                    <button 
                      onClick={handleSafePrint}
                      className="py-3 px-4 bg-gray-800 hover:bg-gray-700 text-white rounded-lg transition-colors font-black"
                      title="Real Paper Print"
                    >
                      <span>Browser Print</span>
                    </button>
                  </div>

                  <button 
                    onClick={handleCopyReceipt}
                    className="w-full py-2.5 bg-gray-850 hover:bg-gray-800 border border-gray-700 text-gray-200 rounded-lg transition-colors flex items-center justify-center space-x-2 text-xs font-bold"
                  >
                    {copiedText ? (
                      <>
                        <Check className="w-4 h-4 text-green-400" />
                        <span className="text-green-400">Copied to Clipboard!</span>
                      </>
                    ) : (
                      <>
                        <Share2 className="w-4 h-4 text-amber-400" />
                        <span>Copy Text Receipt for WhatsApp</span>
                      </>
                    )}
                  </button>
                </div>
              )}

              <button
                onClick={() => { setPrintModalOpen(false); setPrintedOrder(null); onCancel(); }}
                className="w-full text-center py-2 text-gray-400 hover:text-white text-xs font-semibold tracking-wider bg-white/5 rounded-lg hover:bg-white/10 transition-colors"
              >
                COMPLETE & RETURN TO POS
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
