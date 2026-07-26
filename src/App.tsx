import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import LiveView from './components/LiveView';
import TableView from './components/TableView';
import BillingScreen from './components/BillingScreen';
import OperationsView from './components/OperationsView';
import ReportsView from './components/ReportsView';
import LoginPortal from './components/LoginPortal';
import RegisterPortal from './components/RegisterPortal';
import { apiFetch, safeFetchJson } from './lib/api';

import { Order, Table, MenuItem, Category, Expense, CashFlow, OrderType, PaymentMethod, OrderItem, Customer, RestaurantDetails, RestaurantRecord } from './types';

export default function App() {
  const [currentView, setCurrentView] = useState<'live' | 'tables' | 'billing' | 'operations' | 'reports'>('live');
  const [operationsSubTool, setOperationsSubTool] = useState<'grid' | 'item_off' | 'expense' | 'cash_flow' | 'restaurant'>('grid');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleNavigate = (view: 'live' | 'tables' | 'billing' | 'operations' | 'reports', subTool?: 'grid' | 'item_off' | 'expense' | 'cash_flow' | 'restaurant') => {
    setCurrentView(view);
    if (view === 'operations') {
      setOperationsSubTool(subTool || 'grid');
    }
  };

  // Synchronized States
  const [orders, setOrders] = useState<Order[]>([]);
  const [tables, setTables] = useState<Table[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [cashflows, setCashflows] = useState<CashFlow[]>([]);
  const [restaurantDetails, setRestaurantDetails] = useState<RestaurantDetails>({
    name: "SHRI DEVI RESTRO",
    kotName: "SHRI DEVI KOT",
    tagline: "SHRI DEVI SYSTEMS",
    gstin: "27SHRIDEVI9481R1Z2"
  });
  const [restaurantHistory, setRestaurantHistory] = useState<RestaurantRecord[]>([]);
  const [restaurantId, setRestaurantId] = useState<string | null>(() => {
    return localStorage.getItem('restaurantId');
  });
  
  const [selectedTableId, setSelectedTableId] = useState<string | undefined>(undefined);
 
  // Load all initial terminal state on start
  const fetchState = async (resId?: string) => {
    const activeResId = resId || restaurantId || localStorage.getItem('restaurantId');
    if (!activeResId) {
      return;
    }

    try {
      // 1. Fetch dashboard stats, orders & tables
      const dashData = await safeFetchJson('/api/dashboard');
      if (dashData) {
        setOrders(dashData.orders || []);
        setTables(dashData.tables || []);
      }
 
      // 2. Fetch menu items & categories
      if (activeResId) {
        const items = await safeFetchJson(`/api/items/${activeResId}`);
        const categories = await safeFetchJson(`/api/categories/${activeResId}`);
        if (items && categories) {
          const mappedItems: MenuItem[] = items.map((i: any) => ({
            id: i.id?.toString() || '',
            name: i.name,
            price: i.price,
            category: i.categoryId?.toString() || '',
            shortCode: '??',
            available: true
          }));
          setMenuItems(mappedItems);
          setCategories(categories.map((c: any) => ({ ...c, id: c.id?.toString() || '' })));
        }
      } else {
        const menuData = await safeFetchJson('/api/menu');
        if (menuData) {
          setMenuItems(menuData.items || []);
          setCategories(menuData.categories || []);
        }
      }
 
      // 3. Fetch expenses
      const expData = await safeFetchJson('/api/expenses');
      if (expData) {
        setExpenses(expData);
      }
 
      // 4. Fetch cashflows
      const cfData = await safeFetchJson('/api/cashflows');
      if (cfData) {
        setCashflows(cfData);
      }
 
      // 5. Fetch restaurant details
      const restData = await safeFetchJson('/api/restaurant');
      if (restData) {
        setRestaurantDetails(restData);
      }
 
      // 6. Fetch restaurant config history
      const historyData = await safeFetchJson('/api/restaurant/history');
      if (historyData) {
        setRestaurantHistory(historyData);
      }
    } catch (err) {
      console.warn("Error synchronizing POS local terminal state:", err);
    }
  };
 
  const handleUpdateRestaurantDetails = async (updated: RestaurantDetails) => {
    try {
      const response = await apiFetch('/api/restaurant', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated)
      });
      if (response.ok && response.headers.get("content-type")?.includes("application/json")) {
        const data = await response.json();
        setRestaurantDetails(data);
        
        // Also refresh history
        const hRes = await apiFetch('/api/restaurant/history');
        if (hRes.ok && hRes.headers.get("content-type")?.includes("application/json")) {
          const hData = await hRes.json();
          setRestaurantHistory(hData);
        }
      }
    } catch (err) {
      console.error("Failed to update restaurant details:", err);
    }
  };

  const handleActivateRestaurantDetails = async (id: string) => {
    try {
      const response = await apiFetch('/api/restaurant/activate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
      if (response.ok && response.headers.get("content-type")?.includes("application/json")) {
        const data = await response.json();
        setRestaurantDetails(data.active);
        setRestaurantHistory(data.list);
      }
    } catch (err) {
      console.error("Failed to activate restaurant details record:", err);
    }
  };

  const handleDeleteRestaurantDetails = async (id: string) => {
    try {
      const response = await apiFetch(`/api/restaurant/history/${id}`, {
        method: 'DELETE'
      });
      const contentType = response.headers.get("content-type") || "";
      if (response.ok && contentType.includes("application/json")) {
        const data = await response.json();
        setRestaurantDetails(data.active);
        setRestaurantHistory(data.list);
      } else if (contentType.includes("application/json")) {
        const errData = await response.json();
        alert(errData.error || "Failed to delete record");
      }
    } catch (err) {
      console.error("Failed to delete restaurant details record:", err);
    }
  };

  useEffect(() => {
    fetchState(restaurantId || undefined);
    const interval = setInterval(() => {
      fetchState(restaurantId || undefined);
    }, 10000); // Poll every 10 seconds to keep table times/statuses in perfect real-time sync
    return () => clearInterval(interval);
  }, [restaurantId]);

  // Handlers for POS actions
  const handleNewOrder = () => {
    setSelectedTableId(undefined);
    setCurrentView('billing');
  };

  const handleSelectTable = (tableId: string) => {
    if (tableId === 'delivery_dummy') {
      setSelectedTableId(undefined);
    } else if (tableId === 'pickup_dummy') {
      setSelectedTableId(undefined);
    } else {
      setSelectedTableId(tableId);
    }
    setCurrentView('billing');
  };

  const handleSaveOrder = async (newOrder: {
    type: OrderType;
    tableId?: string;
    customer?: Customer;
    items: OrderItem[];
    total: number;
    complimentary?: boolean;
    paymentMethod: PaymentMethod;
    isKotOnly?: boolean;
  }) => {
    try {
      const response = await apiFetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newOrder)
      });
      if (response.ok) {
        await fetchState(restaurantId || undefined);
      }
    } catch (err) {
      console.error("Failed to save order to POS terminal backend:", err);
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, status: 'ready' | 'settled', paymentMethod?: PaymentMethod) => {
    try {
      const response = await apiFetch(`/api/orders/${orderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, paymentMethod })
      });
      if (response.ok) {
        await fetchState(restaurantId || undefined);
      }
    } catch (err) {
      console.error("Failed to update status for order:", orderId, err);
    }
  };

  const handleToggleMenuItem = async (id: string) => {
    try {
      const response = await apiFetch('/api/menu/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
      if (response.ok) {
        await fetchState(restaurantId || undefined);
      }
    } catch (err) {
      console.error("Failed to toggle menu item status:", id, err);
    }
  };

  const handleAddExpense = async (newExp: { category: string; amount: number; description: string }) => {
    try {
      const response = await apiFetch('/api/expenses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newExp)
      });
      if (response.ok) {
        await fetchState(restaurantId || undefined);
      }
    } catch (err) {
      console.error("Failed to log expense on backend:", err);
    }
  };

  const handleAddCashflow = async (newCf: { type: 'in' | 'out'; amount: number; description: string; source: string }) => {
    try {
      const response = await apiFetch('/api/cashflows', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newCf)
      });
      if (response.ok) {
        await fetchState(restaurantId || undefined);
      }
    } catch (err) {
      console.error("Failed to post cash adjustment:", err);
    }
  };

  const handleAddTable = async (name: string, type: string) => {
    try {
      const response = await apiFetch('/api/tables', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, type })
      });
      if (response.ok) {
        await fetchState(restaurantId || undefined);
        alert(`Table ${name} added onto the ${type} grid layout.`);
      } else {
        const contentType = response.headers.get("content-type") || "";
        if (contentType.includes("application/json")) {
          const errData = await response.json();
          alert(`Error adding table: ${errData.error || 'Unknown error'}`);
        } else {
          alert(`Error adding table: Server returned status ${response.status}`);
        }
      }
    } catch (err) {
      console.error("Failed to add table on backend:", err);
      alert("Failed to connect to the server to add table.");
    }
  };

  const handleSearchBill = (billNo: string) => {
    const found = orders.find(o => o.billNumber === billNo);
    if (found) {
      alert(`Found Bill #${billNo} (${found.type.toUpperCase()}):\nTotal: ₹${found.total}\nItems:\n${found.items.map(i => `${i.quantity}x ${i.name}`).join('\n')}\nStatus: ${found.status.toUpperCase()}`);
    } else {
      alert(`No bill matches number: ${billNo}`);
    }
  };

  const handleSearchKot = (kotNo: string) => {
    const found = orders.find(o => o.kotNumber === kotNo);
    if (found) {
      alert(`Found KOT #${kotNo} (Status: ${found.status.toUpperCase()}):\nTable: ${found.tableId || 'N/A'}\nItems:\n${found.items.map(i => `${i.quantity}x ${i.name}`).join('\n')}`);
    } else {
      alert(`No kitchen order ticket matches: ${kotNo}`);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-100 select-none">
      {window.location.pathname === '/register' ? (
        <RegisterPortal />
      ) : !restaurantId ? (
        <LoginPortal onLogin={(rId) => {
          localStorage.setItem('restaurantId', rId);
          setRestaurantId(rId);
        }} />
      ) : (
        <>
          {/* Header bar */}
          <Header
            onNewOrder={handleNewOrder}
            onNavigate={handleNavigate}
            onLogout={() => {
              localStorage.removeItem('restaurantId');
              setRestaurantId(null);
            }}
            currentView={currentView}
            totalOrders={orders.filter(o => o.status !== 'settled').length}
            preparingCount={orders.filter(o => o.status === 'pending').length}
            readyCount={orders.filter(o => o.status === 'ready').length}
            onSearchBill={handleSearchBill}
            onSearchKot={handleSearchKot}
            onToggleSidebar={() => setSidebarOpen(true)}
            restaurantDetails={restaurantDetails}
          />

          {/* Slide-out Sidebar Drawer */}
          <Sidebar
            isOpen={sidebarOpen}
            onClose={() => setSidebarOpen(false)}
            onNavigate={handleNavigate}
            currentView={currentView}
            restaurantDetails={restaurantDetails}
          />

          {/* Main Screen Layout Container */}
          <main className="flex-1 flex overflow-hidden min-w-0 w-full relative">
            {currentView === 'live' && (
              <LiveView
                orders={orders}
                onUpdateOrderStatus={handleUpdateOrderStatus}
                onRefresh={fetchState}
                restaurantDetails={restaurantDetails}
              />
            )}

            {currentView === 'tables' && (
              <TableView
                tables={tables}
                onSelectTable={handleSelectTable}
                onAddTable={handleAddTable}
                onRefresh={fetchState}
              />
            )}

            {currentView === 'billing' && (
              <BillingScreen
                categories={categories}
                menuItems={menuItems}
                initialTableId={selectedTableId}
                orders={orders}
                onSaveOrder={handleSaveOrder}
                onCancel={() => handleNavigate('live')}
                restaurantDetails={restaurantDetails}
                tables={tables}
              />
            )}

            {currentView === 'operations' && (
              <OperationsView
                categories={categories}
                menuItems={menuItems}
                expenses={expenses}
                cashflows={cashflows}
                onToggleMenuItem={handleToggleMenuItem}
                onAddExpense={handleAddExpense}
                onAddCashflow={handleAddCashflow}
                onNavigate={handleNavigate}
                restaurantDetails={restaurantDetails}
                onUpdateRestaurantDetails={handleUpdateRestaurantDetails}
                initialSubTool={operationsSubTool}
                restaurantHistory={restaurantHistory}
                onActivateRestaurantDetails={handleActivateRestaurantDetails}
                onDeleteRestaurantDetails={handleDeleteRestaurantDetails}
                restaurantId={restaurantId || ''}
                onRefresh={() => fetchState(restaurantId || undefined)}
              />
            )}

            {currentView === 'reports' && (
              <ReportsView
                onRefresh={fetchState}
                restaurantId={restaurantId || ''}
              />
            )}
          </main>
        </>
      )}
    </div>
  );
}
