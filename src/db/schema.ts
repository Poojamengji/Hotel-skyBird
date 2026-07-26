import { integer, pgTable, serial, text, timestamp, boolean, jsonb } from 'drizzle-orm/pg-core';

export const restaurants = pgTable('restaurants', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  ownerName: text('owner_name').notNull(),
  mobile: text('mobile').notNull(),
  email: text('email').notNull(),
  username: text('username').notNull().unique(),
  password: text('password').notNull(),
  address: text('address'),
  logo: text('logo'),
  kotName: text('kot_name'),
  tagline: text('tagline'),
  gstin: text('gstin'),
  phone: text('phone'),
  printerName: text('printer_name'),
  kotPrinterName: text('kot_printer_name'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  restaurantId: integer('restaurant_id').references(() => restaurants.id).notNull(),
  email: text('email').notNull(),
  role: text('role').default('staff'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const categories = pgTable('categories', {
  id: serial('id').primaryKey(),
  restaurantId: integer('restaurant_id').references(() => restaurants.id).notNull(),
  name: text('name').notNull(),
  slug: text('slug').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

export const items = pgTable('items', {
  id: serial('id').primaryKey(),
  restaurantId: integer('restaurant_id').references(() => restaurants.id).notNull(),
  categoryId: integer('category_id').references(() => categories.id).notNull(),
  name: text('name').notNull(),
  price: integer('price').notNull(),
  available: boolean('available').default(true),
  createdAt: timestamp('created_at').defaultNow(),
});

export const orders = pgTable('orders', {
  id: text('id').primaryKey(),
  restaurantId: integer('restaurant_id').references(() => restaurants.id).notNull(),
  billNumber: text('bill_number').notNull(),
  kotNumber: text('kot_number').notNull(),
  type: text('type').notNull(),
  tableId: text('table_id'),
  customer: jsonb('customer'),
  items: jsonb('items').notNull(),
  total: integer('total').notNull(),
  paymentMethod: text('payment_method'),
  status: text('status').notNull(),
  complimentary: boolean('complimentary').default(false),
  isPaid: boolean('is_paid').default(false),
  createdAt: text('created_at').notNull(),
  timeStr: text('time_str').notNull(),
  elapsedMinutes: integer('elapsed_minutes').default(0),
});

export const tables = pgTable('tables', {
  id: text('id').primaryKey(),
  restaurantId: integer('restaurant_id').references(() => restaurants.id).notNull(),
  name: text('name').notNull(),
  type: text('type').notNull(),
  status: text('status').notNull(),
  orderId: text('order_id'),
  amount: integer('amount'),
  minutesElapsed: integer('minutes_elapsed').default(0),
});

export const expenses = pgTable('expenses', {
  id: text('id').primaryKey(),
  restaurantId: integer('restaurant_id').references(() => restaurants.id).notNull(),
  category: text('category').notNull(),
  amount: integer('amount').notNull(),
  description: text('description').notNull(),
  date: text('date').notNull(),
});

export const cashflows = pgTable('cashflows', {
  id: text('id').primaryKey(),
  restaurantId: integer('restaurant_id').references(() => restaurants.id).notNull(),
  type: text('type').notNull(),
  amount: integer('amount').notNull(),
  description: text('description').notNull(),
  source: text('source').notNull(),
  date: text('date').notNull(),
});
