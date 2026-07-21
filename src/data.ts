import { MenuItem, Category, Table, Order } from './types';

export const INITIAL_CATEGORIES: Category[] = [
  { id: 'drinks', name: 'Drinks & Beverages' },
  { id: 'kaju', name: 'Kaju Items' },
  { id: 'paneer', name: 'Paneer Items' },
  { id: 'roti', name: 'Roti & Naan' },
  { id: 'rice', name: 'Rice & Biryani' },
  { id: 'starters', name: 'Special Starters' },
  { id: 'soups', name: 'Soups & Salads' },
  { id: 'dal', name: 'Dal Items' },
];

export const INITIAL_MENU_ITEMS: MenuItem[] = [
  // Drinks
  { id: 'd1', name: '7Up', price: 40, category: 'drinks', shortCode: '7UP', available: true },
  { id: 'd2', name: 'Campa', price: 30, category: 'drinks', shortCode: 'CMP', available: true },
  { id: 'd3', name: 'Fanta', price: 40, category: 'drinks', shortCode: 'FNT', available: true },
  { id: 'd4', name: 'Water Bottle 1Ltr', price: 20, category: 'drinks', shortCode: 'WB1', available: true },
  { id: 'd5', name: 'Water Bottle 2Ltr', price: 35, category: 'drinks', shortCode: 'WB2', available: true },
  { id: 'd6', name: 'Monster', price: 110, category: 'drinks', shortCode: 'MNS', available: true },
  { id: 'd7', name: 'Pepsi', price: 40, category: 'drinks', shortCode: 'PEP', available: true },
  { id: 'd8', name: 'Red Bull', price: 150, category: 'drinks', shortCode: 'RB', available: true },
  { id: 'd9', name: 'Thumps Up', price: 40, category: 'drinks', shortCode: 'TU', available: true },
  { id: 'd10', name: 'Jira Soda', price: 30, category: 'drinks', shortCode: 'JS', available: true },

  // Kaju
  { id: 'k1', name: 'Jain Kaju Masala', price: 220, category: 'kaju', shortCode: 'JKM', available: true },
  { id: 'k2', name: 'Kaju Khorma', price: 200, category: 'kaju', shortCode: 'KKH', available: true },
  { id: 'k3', name: 'Kaju Masala', price: 190, category: 'kaju', shortCode: 'KM', available: true },
  { id: 'k4', name: 'Kaju Mushroom', price: 240, category: 'kaju', shortCode: 'KMU', available: true },
  { id: 'k5', name: 'Kaju Paneer', price: 230, category: 'kaju', shortCode: 'KP', available: true },
  { id: 'k6', name: 'Kaju Singapore', price: 250, category: 'kaju', shortCode: 'KS', available: true },

  // Paneer
  { id: 'p1', name: 'Paneer Butter Masala', price: 180, category: 'paneer', shortCode: 'PBM', available: true },
  { id: 'p2', name: 'Paneer Tikka Masala', price: 200, category: 'paneer', shortCode: 'PTM', available: true },
  { id: 'p3', name: 'Paneer Kadhai', price: 190, category: 'paneer', shortCode: 'PKD', available: true },

  // Roti
  { id: 'r1', name: 'Tandoori Roti', price: 15, category: 'roti', shortCode: 'TR', available: true },
  { id: 'r2', name: 'Butter Naan', price: 40, category: 'roti', shortCode: 'BN', available: true },
  { id: 'r3', name: 'Chapati', price: 12, category: 'roti', shortCode: 'CH', available: true },
  { id: 'r4', name: 'Butter Kulcha', price: 45, category: 'roti', shortCode: 'BK', available: true },

  // Rice
  { id: 'rc1', name: 'Jeera Rice', price: 120, category: 'rice', shortCode: 'JR', available: true },
  { id: 'rc2', name: 'Jeera Half Rice', price: 70, category: 'rice', shortCode: 'JHR', available: true },
  { id: 'rc3', name: 'Veg Biryani', price: 180, category: 'rice', shortCode: 'VB', available: true },

  // Starters
  { id: 's1', name: 'Gobi Manchurian', price: 130, category: 'starters', shortCode: 'GM', available: true },
  { id: 's2', name: 'Spl Veg Patiyala', price: 220, category: 'starters', shortCode: 'SVP', available: true },
  { id: 's3', name: 'Veg Crispy', price: 150, category: 'starters', shortCode: 'VC', available: true },

  // Soups
  { id: 'sp1', name: 'Tomato Soup', price: 100, category: 'soups', shortCode: 'TS', available: true },
  { id: 'sp2', name: 'Manchow Soup', price: 110, category: 'soups', shortCode: 'MS', available: true },

  // Dal
  { id: 'dl1', name: 'Dal Tadka', price: 140, category: 'dal', shortCode: 'DT', available: true },
  { id: 'dl2', name: 'Dal Fry', price: 120, category: 'dal', shortCode: 'DF', available: true },
];

export const INITIAL_TABLES: Table[] = [
  // General AC (G1 to G9)
  { id: 'G1', name: 'G1', type: 'General AC', status: 'running', orderId: 'ord_7_g1', amount: 420 },
  { id: 'G2', name: 'G2', type: 'General AC', status: 'printed', orderId: 'ord_10_g2', amount: 1165 },
  { id: 'G3', name: 'G3', type: 'General AC', status: 'running_kot', orderId: 'ord_5_g3', amount: 195 },
  { id: 'G4', name: 'G4', type: 'General AC', status: 'paid', orderId: 'ord_3', amount: 120 },
  { id: 'G5', name: 'G5', type: 'General AC', status: 'running', orderId: 'ord_7', amount: 380 },
  { id: 'G6', name: 'G6', type: 'General AC', status: 'running', orderId: 'ord_8', amount: 320 },
  { id: 'G7', name: 'G7', type: 'General AC', status: 'printed', orderId: 'ord_10', amount: 490 },
  { id: 'G8', name: 'G8', type: 'General AC', status: 'running_kot', orderId: 'ord_1', amount: 500 },
  { id: 'G9', name: 'G9', type: 'General AC', status: 'blank' },

  // Family AC (F1 to F7)
  { id: 'F1', name: 'F1', type: 'Family AC', status: 'blank' },
  { id: 'F2', name: 'F2', type: 'Family AC', status: 'blank' },
  { id: 'F3', name: 'F3', type: 'Family AC', status: 'blank' },
  { id: 'F4', name: 'F4', type: 'Family AC', status: 'blank' },
  { id: 'F5', name: 'F5', type: 'Family AC', status: 'blank' },
  { id: 'F6', name: 'F6', type: 'Family AC', status: 'blank' },
  { id: 'F7', name: 'F7', type: 'Family AC', status: 'blank' },
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'ord_1',
    billNumber: '1',
    kotNumber: '1',
    type: 'dine_in',
    tableId: 'G8',
    items: [
      { menuItemId: 'd4', name: 'Water Bottle 1Ltr', quantity: 1, price: 20 },
      { menuItemId: 's1', name: 'Gobi Manchurian', quantity: 1, price: 130 },
      { menuItemId: 'p1', name: 'Paneer Butter Masala', quantity: 1, price: 150 },
      { menuItemId: 'r1', name: 'Tandoori Roti', quantity: 4, price: 15 },
      { menuItemId: 'rc1', name: 'Jeera Rice', quantity: 1, price: 140 },
    ],
    total: 500,
    status: 'pending',
    createdAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
    timeStr: '03:45',
    elapsedMinutes: 15,
  },
  {
    id: 'ord_3',
    billNumber: '3',
    kotNumber: '3',
    type: 'dine_in',
    tableId: 'G4',
    items: [
      { menuItemId: 'dl2', name: 'Dal Fry', quantity: 1, price: 120 },
    ],
    total: 120,
    status: 'settled',
    isPaid: true,
    paymentMethod: 'cash',
    createdAt: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
    timeStr: '03:15',
    elapsedMinutes: 45,
  },
  {
    id: 'ord_5_g3',
    billNumber: '53',
    kotNumber: '53',
    type: 'dine_in',
    tableId: 'G3',
    items: [
      { menuItemId: 'dl2', name: 'Dal Fry', quantity: 1, price: 120 },
      { menuItemId: 'r2', name: 'Butter Naan', quantity: 1, price: 40 },
      { menuItemId: 'r1', name: 'Tandoori Roti', quantity: 1, price: 15 },
      { menuItemId: 'd4', name: 'Water Bottle 1Ltr', quantity: 1, price: 20 },
    ],
    total: 195,
    status: 'pending',
    createdAt: new Date(Date.now() - 18 * 60 * 1000).toISOString(),
    timeStr: '03:42',
    elapsedMinutes: 18,
  },
  {
    id: 'ord_7_g1',
    billNumber: '71',
    kotNumber: '71',
    type: 'dine_in',
    tableId: 'G1',
    items: [
      { menuItemId: 'rc3', name: 'Veg Biryani', quantity: 1, price: 180 },
      { menuItemId: 'p1', name: 'Paneer Butter Masala', quantity: 1, price: 180 },
      { menuItemId: 'r2', name: 'Butter Naan', quantity: 1, price: 40 },
      { menuItemId: 'd4', name: 'Water Bottle 1Ltr', quantity: 1, price: 20 },
    ],
    total: 420,
    status: 'pending',
    createdAt: new Date(Date.now() - 21 * 60 * 1000).toISOString(),
    timeStr: '03:39',
    elapsedMinutes: 21,
  },
  {
    id: 'ord_10_g2',
    billNumber: '102',
    kotNumber: '102',
    type: 'dine_in',
    tableId: 'G2',
    items: [
      { menuItemId: 'rc3', name: 'Veg Biryani', quantity: 3, price: 180 },
      { menuItemId: 'p2', name: 'Paneer Tikka Masala', quantity: 2, price: 200 },
      { menuItemId: 'r2', name: 'Butter Naan', quantity: 5, price: 40 },
      { menuItemId: 'd4', name: 'Water Bottle 1Ltr', quantity: 1, price: 20 },
      { menuItemId: 'd5', name: 'Water Bottle 2Ltr', quantity: 1, price: 35 },
    ],
    total: 1165,
    status: 'pending',
    createdAt: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
    timeStr: '03:35',
    elapsedMinutes: 25,
  },
  {
    id: 'ord_11',
    billNumber: '11',
    kotNumber: '12',
    type: 'pick_up',
    customer: { mobile: '9876543210', name: 'Anil Kumar' },
    items: [
      { menuItemId: 'k2', name: 'Kaju Khorma', quantity: 1, price: 200 },
      { menuItemId: 'r1', name: 'Tandoori Roti', quantity: 5, price: 15 },
    ],
    total: 240, // Discounted / Custom set total to match screen image Total: 240
    status: 'ready',
    createdAt: new Date(Date.now() - 78 * 60 * 1000).toISOString(),
    timeStr: '01:17',
    elapsedMinutes: 78,
  },
  {
    id: 'ord_10',
    billNumber: '10',
    kotNumber: '10',
    type: 'dine_in',
    tableId: 'G7',
    items: [
      { menuItemId: 'k3', name: 'Kaju Masala', quantity: 1, price: 190 },
      { menuItemId: 'r2', name: 'Butter Naan', quantity: 5, price: 40 },
      { menuItemId: 'rc1', name: 'Jeera Rice', quantity: 1, price: 120 },
      { menuItemId: 'd4', name: 'Water Bottle 1Ltr', quantity: 2, price: 20 },
    ],
    total: 490, // Match the exact ₹490 bill value from image
    status: 'pending',
    createdAt: new Date(Date.now() - 3 * 60 * 1000).toISOString(),
    timeStr: '03:15',
    elapsedMinutes: 3,
  },
  {
    id: 'ord_9',
    billNumber: '9',
    kotNumber: '9',
    type: 'pick_up',
    customer: { mobile: '8877665544', name: 'Suresh Raina' },
    items: [
      { menuItemId: 'k2', name: 'Kaju Khorma', quantity: 2, price: 200 },
      { menuItemId: 's1', name: 'Gobi Manchurian', quantity: 1, price: 130 },
    ],
    total: 460, // Match screenshot ₹460
    status: 'ready',
    createdAt: new Date(Date.now() - 17 * 60 * 1000).toISOString(),
    timeStr: '17:03',
    elapsedMinutes: 17,
  },
  {
    id: 'ord_8',
    billNumber: '8',
    kotNumber: '8',
    type: 'dine_in',
    tableId: 'G6',
    items: [
      { menuItemId: 'd4', name: 'Water Bottle 1Ltr', quantity: 1, price: 20 },
      { menuItemId: 's2', name: 'Spl Veg Patiyala', quantity: 1, price: 220 },
      { menuItemId: 'r2', name: 'Butter Naan', quantity: 4, price: 40 },
    ],
    total: 320, // Match screenshot total ₹320
    status: 'pending',
    createdAt: new Date(Date.now() - 22 * 60 * 1000).toISOString(),
    timeStr: '22:22',
    elapsedMinutes: 22,
  },
  {
    id: 'ord_7',
    billNumber: '7',
    kotNumber: '7',
    type: 'dine_in',
    tableId: 'G5',
    items: [
      { menuItemId: 'd4', name: 'Water Bottle 1Ltr', quantity: 1, price: 20 },
      { menuItemId: 'k3', name: 'Kaju Masala', quantity: 1, price: 190 },
      { menuItemId: 'r4', name: 'Butter Kulcha', quantity: 4, price: 45 },
      { menuItemId: 'rc2', name: 'Jeera Half Rice', quantity: 1, price: 70 },
    ],
    total: 380, // Match screenshot total ₹380
    status: 'pending',
    createdAt: new Date(Date.now() - 24 * 60 * 1000).toISOString(),
    timeStr: '24:21',
    elapsedMinutes: 24,
  },
  {
    id: 'ord_6',
    billNumber: '6',
    kotNumber: '6',
    type: 'pick_up',
    customer: { mobile: '7766554433', name: 'Ramesh Singh' },
    items: [
      { menuItemId: 'd4', name: 'Water Bottle 1Ltr', quantity: 1, price: 20 },
      { menuItemId: 's1', name: 'Gobi Manchurian', quantity: 1, price: 130 },
    ],
    total: 150, // Match screenshot total ₹150
    status: 'ready',
    createdAt: new Date(Date.now() - 29 * 60 * 1000).toISOString(),
    timeStr: '29:31',
    elapsedMinutes: 29,
  },
  {
    id: 'ord_5',
    billNumber: '5',
    kotNumber: '5',
    type: 'dine_in',
    tableId: 'G4',
    items: [
      { menuItemId: 'sp1', name: 'Tomato Soup', quantity: 1, price: 100 },
      { menuItemId: 'd4', name: 'Water Bottle 1Ltr', quantity: 1, price: 20 },
    ],
    total: 120, // Match screenshot total ₹120
    status: 'pending',
    createdAt: new Date(Date.now() - 36 * 60 * 1000).toISOString(),
    timeStr: '36:05',
    elapsedMinutes: 36,
  },
  {
    id: 'ord_4',
    billNumber: '4',
    kotNumber: '4',
    type: 'pick_up',
    customer: { mobile: '9988776655', name: 'Pooja Hegde' },
    items: [
      { menuItemId: 'dl1', name: 'Dal Tadka', quantity: 1, price: 140 },
      { menuItemId: 'k5', name: 'Kaju Paneer', quantity: 1, price: 230 },
      { menuItemId: 'r1', name: 'Tandoori Roti', quantity: 10, price: 15 },
      { menuItemId: 'r3', name: 'Chapati', quantity: 10, price: 12 },
      { menuItemId: 'rc1', name: 'Jeera Rice', quantity: 3, price: 120 },
    ],
    total: 1040, // Match screenshot total ₹1040
    status: 'ready',
    createdAt: new Date(Date.now() - 40 * 60 * 1000).toISOString(),
    timeStr: '40:05',
    elapsedMinutes: 40,
  },
];
