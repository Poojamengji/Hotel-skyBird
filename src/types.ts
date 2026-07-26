export interface Customer {
  mobile: string;
  name: string;
  address?: string;
  locality?: string;
}

export interface OrderItem {
  menuItemId: string;
  name: string;
  quantity: number;
  price: number;
}

export type OrderType = 'dine_in' | 'delivery' | 'pick_up';
export type OrderStatus = 'pending' | 'ready' | 'settled';
export type PaymentMethod = 'cash' | 'card' | 'due';

export interface Order {
  id: string;
  billNumber: string;
  kotNumber: string;
  type: OrderType;
  tableId?: string;
  customer?: Customer;
  items: OrderItem[];
  total: number;
  paymentMethod?: PaymentMethod;
  status: OrderStatus;
  complimentary?: boolean;
  isPaid?: boolean;
  createdAt: string; // ISO or Time string
  timeStr: string; // HH:MM like '14:21'
  elapsedMinutes?: number;
}

export type TableStatus = 'blank' | 'running' | 'printed' | 'paid' | 'running_kot';

export interface Table {
  id: string;
  name: string;
  type: string;
  status: TableStatus;
  orderId?: string;
  amount?: number;
  minutesElapsed?: number;
}

export interface MenuItem {
  id: string;
  name: string;
  price: number;
  category: string;
  shortCode: string;
  available: boolean;
}

export interface Category {
  id: string;
  name: string;
}

export interface Expense {
  id: string;
  category: string;
  amount: number;
  description: string;
  date: string;
}

export interface CashFlow {
  id: string;
  type: 'in' | 'out';
  amount: number;
  description: string;
  source: 'billing' | 'top_up' | 'withdrawal' | 'expense';
  date: string;
}

export interface RestaurantDetails {
  name: string;
  kotName: string;
  tagline: string;
  gstin: string;
  address?: string;
  phone?: string;
  email?: string;
  printerName?: string;
  kotPrinterName?: string;
}

export interface RestaurantRecord extends RestaurantDetails {
  id: string;
  savedAt: string;
  isActive: boolean;
}

