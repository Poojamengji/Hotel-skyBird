import React, { useState } from 'react';
import { 
  ShoppingBag, 
  Utensils, 
  Clock, 
  Search, 
  Maximize2, 
  CheckCircle, 
  DollarSign, 
  RefreshCw,
  SlidersHorizontal,
  ChevronDown,
  Printer,
  Check,
  X,
  Share2
} from 'lucide-react';
import { Order, RestaurantDetails } from '../types';

interface LiveViewProps {
  orders: Order[];
  onUpdateOrderStatus: (id: string, status: 'ready' | 'settled', paymentMethod?: 'cash' | 'card') => void;
  onRefresh: () => void;
  restaurantDetails?: RestaurantDetails;
}

export default function LiveView({ orders, onUpdateOrderStatus, onRefresh, restaurantDetails }: LiveViewProps) {
  const [activeSubTab, setActiveSubTab] = useState<'order_view' | 'kot_view'>('order_view');
  const [searchNo, setSearchNo] = useState('');
  const [showSettled, setShowSettled] = useState(false);
  const [preparedItems, setPreparedItems] = useState<Record<string, boolean>>({});
  const [kotModalOrder, setKotModalOrder] = useState<Order | null>(null);
  const [isKotPrinting, setIsKotPrinting] = useState(false);
  const [copiedKotText, setCopiedKotText] = useState(false);

  const getKotReceiptText = (order: Order, details: any) => {
    const line = "--------------------------------\n";
    const dLine = "================================\n";
    let txt = "";
    txt += dLine;
    txt += `${(details?.kotName || "KITCHEN ORDER TICKET").toUpperCase()}\n`;
    txt += `KOT ONLY\n`;
    txt += dLine;
    txt += `DATE: ${new Date(order.createdAt).toLocaleDateString('en-IN')}\n`;
    txt += `KOT NO: ${order.kotNumber}\n`;
    txt += `TIME: ${order.timeStr}\n`;
    txt += `TABLE: ${order.tableId || "N/A"}\n`;
    txt += line;
    txt += `ITEMS:\n`;
    const items = order.items as any[];
    if (Array.isArray(items)) {
      items.forEach((item: any) => {
        txt += `- ${item.name} x ${item.quantity}\n`;
      });
    }
    txt += dLine;
    return txt;
  };

  const handleCopyKot = () => {
    if (!kotModalOrder) return;
    const txt = getKotReceiptText(kotModalOrder, restaurantDetails);
    navigator.clipboard.writeText(txt).then(() => {
      setCopiedKotText(true);
      setTimeout(() => setCopiedKotText(false), 2000);
    }).catch(err => {
      console.error("Failed to copy KOT text:", err);
    });
  };

  const handleSafeKotPrint = () => {
    setIsKotPrinting(true);
    try {
      window.print();
    } catch (err) {
      console.error("KOT Print failed:", err);
      alert("Printing is restricted inside the AI Studio sandboxed preview frame. Please click 'Open POS in New Tab' to print directly to your thermal kitchen printer!");
    }
    setTimeout(() => {
      setIsKotPrinting(false);
    }, 1500);
  };

  // Filter orders
  const filteredOrders = orders.filter(order => {
    // Search filter
    if (searchNo && !order.billNumber.includes(searchNo) && !order.kotNumber.includes(searchNo)) {
      return false;
    }
    // Tab filter
    if (showSettled) {
      return order.status === 'settled';
    } else {
      return order.status !== 'settled';
    }
  });

  // Calculate stats
  const pendingCount = orders.filter(o => o.status === 'pending').length;
  const readyCount = orders.filter(o => o.status === 'ready').length;
  const totalDisplayCount = filteredOrders.length;

  const handleSettleAction = (order: Order) => {
    // Settle directly or prompt
    const method = window.confirm("Settle this bill?\nClick OK for Cash, Cancel for Card Payment") ? 'cash' : 'card';
    onUpdateOrderStatus(order.id, 'settled', method);
  };

  return (
    <div className="flex-1 bg-[#eaeaea] p-4 font-sans select-none overflow-y-auto min-w-0 w-full relative">
      {/* Sub-Header: Tabs & Control Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
        {/* Left Side Tabs */}
        <div className="flex items-center space-x-1 bg-white p-1 rounded-lg shadow-sm border border-gray-200">
          <button
            onClick={() => { setActiveSubTab('order_view'); setShowSettled(false); }}
            className={`px-4 py-2 text-xs font-bold rounded-md transition-colors ${
              activeSubTab === 'order_view' && !showSettled
                ? 'bg-[#1e619b] text-white'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            Order View
          </button>
          <button
            onClick={() => { setActiveSubTab('kot_view'); setShowSettled(false); }}
            className={`px-4 py-2 text-xs font-bold rounded-md transition-colors ${
              activeSubTab === 'kot_view'
                ? 'bg-[#1e619b] text-white'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            Kot View
          </button>
          <button
            onClick={() => setShowSettled(true)}
            className={`px-4 py-2 text-xs font-bold rounded-md transition-colors ${
              showSettled
                ? 'bg-[#1e619b] text-white'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            Settled History
          </button>
        </div>

        {/* Right Side Search & Actions */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="flex items-center space-x-1 bg-white p-1 rounded-lg border border-gray-200">
            <button className="px-3 py-1.5 font-bold text-gray-700 bg-gray-100 rounded">New View</button>
            <button className="px-3 py-1.5 font-semibold text-gray-600 hover:bg-gray-50 rounded">Old View</button>
          </div>

          <div className="relative">
            <input
              type="text"
              placeholder="Please enter order no."
              value={searchNo}
              onChange={(e) => setSearchNo(e.target.value)}
              className="bg-white border border-gray-300 rounded-lg px-3 py-1.5 pr-8 focus:outline-none focus:border-blue-500 w-44 font-medium"
            />
            <Search className="w-3.5 h-3.5 text-gray-400 absolute right-2.5 top-2" />
          </div>

          <button className="bg-white border border-gray-300 p-2 rounded-lg text-gray-700 hover:bg-gray-50" title="MFR">
            <span className="font-bold text-[10px]">MFR</span>
          </button>

          <button 
            onClick={onRefresh}
            className="bg-white border border-gray-300 p-2 rounded-lg text-gray-700 hover:bg-gray-50 transition-transform active:rotate-180"
            title="Refresh Orders"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Stats Line */}
      <div className="mb-4 flex items-center justify-between text-xs text-gray-600 px-1">
        <div className="font-bold">
          Total Orders | <span className="text-gray-900 bg-white px-2 py-0.5 rounded-full shadow-sm">{totalDisplayCount}</span>
        </div>
        <div className="flex space-x-3 font-semibold">
          <span className="text-amber-600">● {pendingCount} Preparing</span>
          <span className="text-green-600">● {readyCount} Ready</span>
        </div>
      </div>

      {/* Grid of Order Cards or KOT View */}
      {filteredOrders.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <p className="text-gray-500 font-medium">No orders match the current filter.</p>
          <button 
            onClick={() => { setSearchNo(''); setShowSettled(false); }} 
            className="mt-3 text-sm text-blue-600 font-bold hover:underline"
          >
            Reset Filters
          </button>
        </div>
      ) : activeSubTab === 'kot_view' ? (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] content-start gap-4">
          {filteredOrders.map((order) => {
            const isDineIn = order.type === 'dine_in';
            const isReady = order.status === 'ready';

            // Check if all items in this specific card are ticked as prepared
            const allItemsTicked = order.items.every((item, idx) => preparedItems[`${order.id}-${idx}`]);

            return (
              <div 
                key={order.id} 
                className={`rounded-lg shadow-md border-2 overflow-hidden flex flex-col justify-between transition-all duration-300 ${
                  allItemsTicked 
                    ? 'bg-emerald-50 border-emerald-400 ring-2 ring-emerald-300/40' 
                    : isReady
                      ? 'bg-gray-50 border-gray-300 opacity-90'
                      : 'bg-white border-[#2a2d34]'
                }`}
              >
                {/* Ticket Header (Kitchen copy thermal look) */}
                <div className="bg-[#2a2d34] text-white p-3 flex items-center justify-between">
                  <div>
                    <div className="flex items-center space-x-1.5">
                      <span className="font-extrabold text-sm tracking-wider">KOT: #{order.kotNumber}</span>
                      {isReady && <span className="bg-emerald-500 text-white text-[8px] font-bold px-1 py-0.2 rounded uppercase">READY</span>}
                    </div>
                    <p className="text-[10px] text-gray-300 font-bold tracking-wider leading-none mt-0.5">
                      {isDineIn ? `TABLE: ${order.tableId || 'N/A'}` : `TAKEAWAY`}
                    </p>
                  </div>
                  
                  {/* Reprint Icon button */}
                  <button
                    onClick={() => setKotModalOrder(order)}
                    className="bg-white/10 p-1.5 rounded hover:bg-white/20 text-amber-400 hover:text-amber-300 transition-colors"
                    title="Print KOT Preview"
                  >
                    <Printer className="w-4 h-4" />
                  </button>
                </div>

                {/* Time Elapsed Bar */}
                <div className="bg-gray-100 border-b border-gray-200 px-3 py-1.5 flex justify-between items-center text-[10px] font-mono text-gray-500">
                  <span className="flex items-center space-x-1">
                    <Clock className="w-3 h-3 text-gray-400" />
                    <span>Elapsed: {order.elapsedMinutes !== undefined ? `${order.elapsedMinutes}m ago` : 'Just now'}</span>
                  </span>
                  <span>{order.timeStr}</span>
                </div>

                {/* Kitchen Items Checklist */}
                <div className="p-3 flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[9px] font-black tracking-widest text-gray-400 uppercase">
                      ITEMS TO PREPARE ({order.items.reduce((sum, i) => sum + i.quantity, 0)})
                    </span>
                    <button
                      onClick={() => {
                        const anyUnticked = order.items.some((_, idx) => !preparedItems[`${order.id}-${idx}`]);
                        const updated = { ...preparedItems };
                        order.items.forEach((_, idx) => {
                          updated[`${order.id}-${idx}`] = anyUnticked;
                        });
                        setPreparedItems(updated);
                      }}
                      className="text-[9px] font-extrabold text-[#1e619b] hover:underline"
                    >
                      {order.items.every((_, idx) => preparedItems[`${order.id}-${idx}`]) ? 'Uncheck All' : 'Check All'}
                    </button>
                  </div>

                  <div className="space-y-2">
                    {order.items.map((item, idx) => {
                      const checkedKey = `${order.id}-${idx}`;
                      const isChecked = !!preparedItems[checkedKey];
                      return (
                        <button
                          key={idx}
                          onClick={() => setPreparedItems(prev => ({ ...prev, [checkedKey]: !isChecked }))}
                          className="w-full text-left flex items-start space-x-2 p-1.5 rounded hover:bg-gray-50/80 transition-colors group cursor-pointer"
                        >
                          <div className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-all ${
                            isChecked 
                              ? 'bg-emerald-500 border-emerald-600 text-white shadow-sm' 
                              : 'border-gray-300 bg-white group-hover:border-gray-400'
                          }`}>
                            {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className={`text-xs font-bold ${isChecked ? 'line-through text-gray-400' : 'text-gray-900'}`}>
                              {item.quantity} x {item.name}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Footer actions for KOT Card */}
                <div className="p-3 border-t border-gray-100 bg-gray-50 flex items-center justify-between">
                  <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider font-mono">
                    Ref #{order.billNumber}
                  </span>
                  
                  {isReady ? (
                    <div className="text-emerald-600 font-extrabold text-xs flex items-center space-x-1 py-1">
                      <CheckCircle className="w-4 h-4" />
                      <span>Prepared & Ready</span>
                    </div>
                  ) : (
                    <button
                      onClick={() => {
                        // Automatically mark all checked
                        const updated = { ...preparedItems };
                        order.items.forEach((_, idx) => {
                          updated[`${order.id}-${idx}`] = true;
                        });
                        setPreparedItems(updated);
                        onUpdateOrderStatus(order.id, 'ready');
                      }}
                      className="bg-[#ea5a36] text-white hover:bg-[#d64e2d] text-xs font-black px-3.5 py-1.5 rounded shadow-sm transition-transform active:scale-95 flex items-center space-x-1"
                    >
                      <span>MARK COMPLETED</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] content-start gap-4">
          {filteredOrders.map((order) => {
            const isDineIn = order.type === 'dine_in';
            const isReady = order.status === 'ready';
            const isSettled = order.status === 'settled';

            // Dine in = Green header, Pick up / Delivery = Blue header
            const headerBg = isDineIn ? 'bg-[#56aa6a]' : 'bg-[#1b72cc]';

            return (
              <div 
                key={order.id} 
                className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden flex flex-col justify-between hover:shadow-lg transition-shadow"
                id={`order-card-${order.billNumber}`}
              >
                {/* Card Header */}
                <div className={`${headerBg} text-white p-3 flex items-center justify-between`}>
                  <div>
                    <div className="flex items-center space-x-1.5">
                      <span className="font-extrabold text-sm tracking-wide">BILL: {order.billNumber}</span>
                      <span className="text-[10px] bg-white/20 px-1.5 py-0.5 rounded-full font-bold">KOT: {order.kotNumber}</span>
                    </div>
                    <span className="text-[10px] text-white/95 font-semibold">Sky Bird</span>
                  </div>

                  {/* Icon and Dining Type Label */}
                  <div className="flex items-center space-x-1 text-right">
                    <div className="bg-white/20 p-1.5 rounded-full">
                      {isDineIn ? <Utensils className="w-4 h-4" /> : <ShoppingBag className="w-4 h-4" />}
                    </div>
                    <div className="hidden sm:block text-left">
                      <p className="text-[9px] uppercase font-black tracking-wider leading-none">
                        {isDineIn ? `TABLE: ${order.tableId || 'N/A'}` : 'PICK UP'}
                      </p>
                      <p className="text-[8px] opacity-85 leading-none">
                        {isDineIn ? 'Dine In' : 'Takeaway'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Customer / Table detail lines */}
                <div className="bg-gray-50 border-b border-gray-100 px-3 py-1.5 flex justify-between items-center text-xs text-gray-500 font-medium">
                  <div className="flex items-center space-x-1">
                    <span>&bull;</span>
                    <span>
                      {isDineIn 
                        ? (order.customer?.name ? `Table G7 — ${order.customer.name}` : 'Not Assigned')
                        : 'Customer will pick up the order'
                      }
                    </span>
                  </div>
                  {order.elapsedMinutes !== undefined && (
                    <div className="flex items-center space-x-1 font-mono text-[10px] text-gray-400">
                      <Clock className="w-3 h-3 text-gray-300" />
                      <span>{order.elapsedMinutes}m ago</span>
                    </div>
                  )}
                </div>

                {/* Items & Prices */}
                <div className="p-3 flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-black tracking-wider text-gray-400 uppercase">
                      Order Details ({order.items.reduce((sum, i) => sum + i.quantity, 0)} items | ₹{order.total})
                    </span>
                    <span className="bg-amber-100 text-amber-800 text-[9px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wide">
                      {order.complimentary ? 'Complimentary' : 'COD'}
                    </span>
                  </div>

                  <div className="space-y-1.5 max-h-48 overflow-y-auto">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between text-xs text-gray-800 font-medium">
                        <span>
                          {item.quantity} x <span className="font-semibold">{item.name}</span>
                        </span>
                        <span className="text-gray-400">₹{item.price * item.quantity}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Footer Controls */}
                <div className="p-3 border-t border-gray-100 bg-gray-50 flex items-center justify-between">
                  {/* Timestamp & Fullscreen view */}
                  <div className="flex items-center space-x-2">
                    <span className="text-[10px] font-mono font-bold text-gray-500 bg-gray-200/60 px-2 py-0.5 rounded">
                      {order.timeStr}
                    </span>
                    <button 
                      onClick={() => alert(`Order details:\nBill No: ${order.billNumber}\nKOT No: ${order.kotNumber}\nType: ${order.type}\nItems:\n${order.items.map(i => `${i.quantity}x ${i.name}`).join('\n')}\nTotal: ₹${order.total}`)}
                      className="p-1 hover:bg-gray-200 rounded text-gray-400 hover:text-gray-600 transition-colors"
                      title="Expand View"
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Actions depending on state */}
                  {isSettled ? (
                    <div className="text-xs text-emerald-600 font-bold flex items-center space-x-1">
                      <CheckCircle className="w-4 h-4" />
                      <span>Settle Paid (₹{order.total})</span>
                    </div>
                  ) : isReady ? (
                    <button
                      onClick={() => handleSettleAction(order)}
                      className="bg-[#2a2d34] text-white hover:bg-gray-800 text-xs font-extrabold px-3 py-1.5 rounded-md flex items-center space-x-1 shadow-sm transition-transform active:scale-95"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Settle & Save</span>
                    </button>
                  ) : (
                    <div className="flex items-center space-x-1">
                      <button
                        onClick={() => onUpdateOrderStatus(order.id, 'ready')}
                        className="bg-[#ea5a36] text-white hover:bg-[#d64e2d] text-xs font-extrabold px-3 py-1.5 rounded-md shadow-sm transition-transform active:scale-95"
                      >
                        Food Is Ready
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* PERSISTENT KOT PRINT PREVIEW MODAL */}
      {kotModalOrder && (
        <div className="fixed inset-0 bg-black/65 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#1e2022] rounded-2xl shadow-2xl max-w-md w-full p-6 text-white border border-gray-700/80">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 border-b border-gray-700/60 mb-4">
              <div className="flex items-center space-x-2">
                <Printer className="w-5 h-5 text-amber-400" />
                <h3 className="font-extrabold text-sm tracking-wide uppercase">
                  Kitchen Order Ticket Print Review
                </h3>
              </div>
              <button 
                onClick={() => setKotModalOrder(null)}
                className="text-gray-400 hover:text-white bg-white/5 hover:bg-white/10 p-1 rounded-md transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Simulated Thermal Ticket Container */}
            <div className="printable-receipt bg-[#fcfbf9] text-gray-900 font-mono p-5 rounded-lg shadow-inner max-h-[360px] overflow-y-auto text-xs relative border-t-8 border-b-8 border-amber-350 border-dashed">
              
              {/* Paper Top Wavy Simulation */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-b from-gray-300 to-transparent"></div>

              {/* KOT Body */}
              <div className="text-center space-y-1 pb-3 border-b border-dashed border-gray-300">
                <h4 className="font-black text-sm tracking-tight text-red-900">{restaurantDetails?.kotName || "RESTRO MASTER"}</h4>
                <p className="font-black text-[10px] tracking-wider text-gray-500 uppercase leading-none">KITCHEN ORDER TICKET (KOT)</p>
              </div>

              {/* KOT Metadata */}
              <div className="py-2.5 border-b border-dashed border-gray-300 text-[10px] leading-relaxed text-gray-700 space-y-0.5">
                <div className="flex justify-between items-center font-bold text-gray-900 border-y border-dashed border-gray-200 py-1.5 my-1">
                  <span className="font-medium text-gray-600">DATE: {kotModalOrder.timeStr ? new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : 'N/A'}</span>
                  <span className="text-red-900 text-[11px] font-black">KOT: {kotModalOrder.kotNumber}</span>
                  <span className="font-medium text-gray-600">TIME: {kotModalOrder.timeStr || 'N/A'}</span>
                </div>
                {kotModalOrder.tableId && (
                  <div className="flex justify-between font-bold text-gray-800 text-[10px]">
                    <span>TABLE:</span>
                    <span className="bg-amber-200 px-1.5 rounded text-[10px]">{kotModalOrder.tableId}</span>
                  </div>
                )}
              </div>

              {/* Items to Cook (Zero prices shown - perfect kitchen hygiene) */}
              <div className="py-3 border-b border-dashed border-gray-300">
                <div className="grid grid-cols-12 gap-1 font-black text-gray-900 text-[10px] tracking-wider pb-1 mb-2 border-b border-dashed border-gray-300">
                  <span className="col-span-10 text-left">ITEM NAME</span>
                  <span className="col-span-2 text-right">QTY</span>
                </div>

                <div className="space-y-1.5">
                  {kotModalOrder.items.map((item, idx) => (
                    <div key={idx} className="grid grid-cols-12 gap-1 text-xs text-gray-800 font-extrabold">
                      <span className="col-span-10 text-left uppercase">{item.name}</span>
                      <span className="col-span-2 text-right">{item.quantity}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Ticket Footer */}
              <div className="pt-3 text-center space-y-1 text-gray-500">
              </div>

              {/* Paper Bottom simulation */}
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-t from-gray-300 to-transparent"></div>
            </div>

             {/* Action Buttons */}
            <div className="mt-5 space-y-3.5 font-bold">
              {/* PRINT TROUBLESHOOTING BANNER */}
              <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-3 text-[11px] text-amber-200 font-normal space-y-1.5 no-print">
                <p className="font-extrabold flex items-center gap-1.5">
                  <Printer className="w-3.5 h-3.5 text-amber-400" />
                  <span className="text-amber-400">ASSIGNED KITCHEN PRINTER: "{restaurantDetails?.kotPrinterName || "KOT-80 Kitchen Printer"}"</span>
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
                  Tip: In the print dialog, select <strong className="text-white">"{restaurantDetails?.kotPrinterName || "KOT-80 Kitchen Printer"}"</strong> and set <strong className="text-white">Margins to "None"</strong>.
                </p>
              </div>

              {isKotPrinting ? (
                <div className="bg-amber-500/10 text-amber-400 p-3 rounded-lg border border-amber-500/20 text-center text-xs font-bold animate-pulse">
                  Sending KOT escape codes to kitchen printer...
                </div>
              ) : (
                <div className="flex flex-col space-y-2 no-print">
                  <div className="flex space-x-2 text-xs">
                    <button 
                      onClick={handleSafeKotPrint}
                      className="flex-1 py-3 bg-amber-500 text-gray-900 rounded-lg hover:bg-amber-400 transition-colors flex items-center justify-center space-x-2 font-black"
                    >
                      <Printer className="w-4 h-4 text-gray-900" />
                      <span>Thermal Kitchen Print</span>
                    </button>

                    <button 
                      onClick={handleSafeKotPrint}
                      className="py-3 px-4 bg-gray-800 hover:bg-gray-700 text-white rounded-lg transition-colors font-black"
                      title="Real Paper Print"
                    >
                      <span>Browser Print</span>
                    </button>
                  </div>

                  <button 
                    onClick={handleCopyKot}
                    className="w-full py-2.5 bg-gray-850 hover:bg-gray-800 border border-gray-700 text-gray-200 rounded-lg transition-colors flex items-center justify-center space-x-2 text-xs font-bold"
                  >
                    {copiedKotText ? (
                      <>
                        <Check className="w-4 h-4 text-green-400" />
                        <span className="text-green-400">KOT Copied to Clipboard!</span>
                      </>
                    ) : (
                      <>
                        <Share2 className="w-4 h-4 text-amber-400" />
                        <span>Copy KOT Text for Kitchen / WhatsApp</span>
                      </>
                    )}
                  </button>
                </div>
              )}

              <button
                onClick={() => setKotModalOrder(null)}
                className="w-full text-center py-2 text-gray-400 hover:text-white text-xs font-semibold tracking-wider bg-white/5 rounded-lg hover:bg-white/10 transition-colors"
              >
                CLOSE PREVIEW
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
