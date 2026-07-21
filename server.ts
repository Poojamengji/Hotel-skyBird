import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import bcrypt from "bcryptjs";
import { db } from "./src/db/index.ts";
import * as schema from "./src/db/schema.ts";
const { restaurants, items: dbItems, categories: dbCategories } = schema;

// Mock database storage loaded with initial seed data
import { INITIAL_CATEGORIES, INITIAL_MENU_ITEMS, INITIAL_TABLES, INITIAL_ORDERS } from "./src/data.ts";
import { Order, Table, MenuItem, Category, Expense, CashFlow } from "./src/types.ts";
import { eq } from "drizzle-orm";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Memory tables (Initialize with initial seed data)
  let dbOrders: Order[] = [...INITIAL_ORDERS];
  let dbTables: Table[] = [...INITIAL_TABLES];
  let dbMenuItems: MenuItem[] = [...INITIAL_MENU_ITEMS];
  let dbCategories: Category[] = [...INITIAL_CATEGORIES];
  let dbExpenses: Expense[] = [];
  let dbCashflows: CashFlow[] = [];

  let dbRestaurantList: any[] = [];
  let dbRestaurantDetails = {
    name: "",
    kotName: "",
    tagline: "",
    gstin: "",
    address: "",
    phone: "",
    email: "",
    printerName: "XP-80 Thermal POS",
    kotPrinterName: "KOT-80 Kitchen Printer"
  };

  // Helper: Increment order & KOT numbers
  const getNextBillAndKotNumbers = () => {
    let maxBill = 11;
    let maxKot = 12;
    dbOrders.forEach(o => {
      const bNum = parseInt(o.billNumber, 10);
      const kNum = parseInt(o.kotNumber, 10);
      if (!isNaN(bNum) && bNum > maxBill) maxBill = bNum;
      if (!isNaN(kNum) && kNum > maxKot) maxKot = kNum;
    });
    return {
      billNumber: String(maxBill + 1),
      kotNumber: String(maxKot + 1)
    };
  };

  // API: Get entire state (dashboard summary)
  app.get("/api/dashboard", (req, res) => {
    const totalOrdersCount = dbOrders.length;
    const activeOrdersCount = dbOrders.filter(o => o.status !== 'settled').length;
    const readyOrdersCount = dbOrders.filter(o => o.status === 'ready').length;
    const settledOrdersCount = dbOrders.filter(o => o.status === 'settled').length;

    const totalSales = dbOrders
      .filter(o => o.status === 'settled')
      .reduce((sum, o) => sum + (o.complimentary ? 0 : o.total), 0);

    res.json({
      totalOrdersCount,
      activeOrdersCount,
      readyOrdersCount,
      settledOrdersCount,
      totalSales,
      tables: dbTables,
      orders: dbOrders,
    });
  });

  // API: Restaurant Details endpoints
  app.get("/api/restaurant", (req, res) => {
    res.json(dbRestaurantDetails);
  });

  app.post("/api/login", async (req, res) => {
    const { username, password } = req.body;
    try {
      const result = await db.select().from(restaurants).where(eq(restaurants.username, username));
      if (result.length === 0) {
        return res.status(401).json({ error: "Invalid username or password" });
      }
      const restaurant = result[0];
      const valid = await bcrypt.compare(password, restaurant.password);
      if (!valid) {
        return res.status(401).json({ error: "Invalid username or password" });
      }
      res.json({ restaurantId: restaurant.id });
    } catch (error) {
      console.error("Error logging in:", error);
      res.status(500).json({ error: "Failed to login" });
    }
  });

  app.post("/api/register", async (req, res) => {
    const { name, ownerName, mobile, email, username, password, address, logo } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    try {
      await db.insert(restaurants).values({
        name,
        ownerName,
        mobile,
        email,
        username,
        password: hashedPassword,
        address,
        logo
      });
      res.status(201).json({ success: true });
    } catch (error: any) {
      console.error("Error registering restaurant:", error);
      if (error.code === '23505') {
        res.status(400).json({ error: "Username already exists" });
      } else {
        res.status(500).json({ error: "Failed to register restaurant" });
      }
    }
  });

  app.put("/api/restaurant", (req, res) => {
    const { name, kotName, tagline, gstin, address, phone, email, printerName, kotPrinterName } = req.body;
    if (name !== undefined) dbRestaurantDetails.name = name;
    if (kotName !== undefined) dbRestaurantDetails.kotName = kotName;
    if (tagline !== undefined) dbRestaurantDetails.tagline = tagline;
    if (gstin !== undefined) dbRestaurantDetails.gstin = gstin;
    if (address !== undefined) dbRestaurantDetails.address = address;
    if (phone !== undefined) dbRestaurantDetails.phone = phone;
    if (email !== undefined) dbRestaurantDetails.email = email;
    if (printerName !== undefined) dbRestaurantDetails.printerName = printerName;
    if (kotPrinterName !== undefined) dbRestaurantDetails.kotPrinterName = kotPrinterName;

    // Create a new distinct historic record
    const newId = `res_${Date.now()}`;
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const savedAt = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
    
    // Set all others to inactive
    dbRestaurantList.forEach(r => r.isActive = false);

    const newRecord = {
      id: newId,
      name: dbRestaurantDetails.name,
      kotName: dbRestaurantDetails.kotName,
      tagline: dbRestaurantDetails.tagline,
      gstin: dbRestaurantDetails.gstin,
      address: dbRestaurantDetails.address,
      phone: dbRestaurantDetails.phone,
      email: dbRestaurantDetails.email,
      printerName: dbRestaurantDetails.printerName,
      kotPrinterName: dbRestaurantDetails.kotPrinterName,
      savedAt,
      isActive: true
    };
    dbRestaurantList.push(newRecord);

    res.json(dbRestaurantDetails);
  });

  app.get("/api/restaurant/history", (req, res) => {
    res.json(dbRestaurantList);
  });

  app.post("/api/restaurant/activate", (req, res) => {
    const { id } = req.body;
    const record = dbRestaurantList.find(r => r.id === id);
    if (record) {
      dbRestaurantList.forEach(r => r.isActive = (r.id === id));
      dbRestaurantDetails.name = record.name;
      dbRestaurantDetails.kotName = record.kotName;
      dbRestaurantDetails.tagline = record.tagline;
      dbRestaurantDetails.gstin = record.gstin;
      dbRestaurantDetails.address = record.address;
      dbRestaurantDetails.phone = record.phone;
      dbRestaurantDetails.email = record.email;
      if (record.printerName !== undefined) dbRestaurantDetails.printerName = record.printerName;
      if (record.kotPrinterName !== undefined) dbRestaurantDetails.kotPrinterName = record.kotPrinterName;
      res.json({ success: true, active: dbRestaurantDetails, list: dbRestaurantList });
    } else {
      res.status(404).json({ error: "Restaurant record not found" });
    }
  });

  app.get("/api/categories/:restaurantId", async (req, res) => {
    const { restaurantId } = req.params;
    const parsedId = parseInt(restaurantId);
    try {
      const result = await db.select().from(schema.categories).where(eq(schema.categories.restaurantId, parsedId));
      res.json(result);
    } catch (e) {
      console.error("DEBUG: Error fetching categories", e);
      res.status(500).json({ error: "Internal Server Error" });
    }
  });

  app.post("/api/categories", async (req, res) => {
    const { restaurantId, name } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ error: "Category name is required" });
    }
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    try {
      const parsedResId = parseInt(restaurantId);
      const existing = await db.select().from(schema.categories).where(eq(schema.categories.restaurantId, parsedResId));
      const normalizedNewName = name.trim().toLowerCase();
      const isDuplicate = existing.some(c => c.name.trim().toLowerCase() === normalizedNewName);
      if (isDuplicate) {
        return res.status(400).json({ error: "Category already exists" });
      }

      await db.insert(schema.categories).values({ 
        restaurantId: parsedResId, 
        name: name.trim(), 
        slug 
      });
      res.status(201).json({ success: true });
    } catch (e) {
      console.error("DEBUG: Error inserting category", e);
      res.status(500).json({ error: "Internal Server Error" });
    }
  });

  app.get("/api/items/:restaurantId", async (req, res) => {
    const { restaurantId } = req.params;
    const parsedId = parseInt(restaurantId);
    try {
      const result = await db.select().from(schema.items).where(eq(schema.items.restaurantId, parsedId));
      res.json(result);
    } catch (e) {
      console.error("DEBUG: Error fetching items", e);
      res.status(500).json({ error: "Internal Server Error" });
    }
  });

  app.post("/api/items", async (req, res) => {
    const { restaurantId, name, price, categoryId } = req.body;
    await db.insert(dbItems).values({ 
      restaurantId: parseInt(restaurantId), 
      name, 
      price: parseInt(price), 
      categoryId: parseInt(categoryId) 
    });
    res.status(201).json({ success: true });
  });

  app.put("/api/items/:id", async (req, res) => {
    const { id } = req.params;
    const { name, price, categoryId } = req.body;
    try {
      await db.update(dbItems)
        .set({ 
          name, 
          price: parseInt(price), 
          categoryId: parseInt(categoryId) 
        })
        .where(eq(dbItems.id, parseInt(id)));
      res.json({ success: true });
    } catch (e) {
      console.error("DEBUG: Error updating item", e);
      res.status(500).json({ error: "Internal Server Error" });
    }
  });

  app.delete("/api/items/:id", async (req, res) => {
    const { id } = req.params;
    try {
      await db.delete(dbItems).where(eq(dbItems.id, parseInt(id)));
      res.json({ success: true });
    } catch (e) {
      console.error("DEBUG: Error deleting item", e);
      res.status(500).json({ error: "Internal Server Error" });
    }
  });

  // API: Orders endpoints
  app.get("/api/orders", (req, res) => {
    res.json(dbOrders);
  });

  app.post("/api/orders", (req, res) => {
    const { type, tableId, customer, items, total, complimentary, paymentMethod, isKotOnly } = req.body;
    const { billNumber, kotNumber } = getNextBillAndKotNumbers();
    const now = new Date();
    
    // Format minutes/seconds for matching the photo layout (e.g. 17:03, 24:21)
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const timeStr = `${hh}:${mm}`;

    const newOrder: Order = {
      id: `ord_${Date.now()}`,
      billNumber,
      kotNumber,
      type,
      tableId,
      customer,
      items,
      total,
      complimentary: !!complimentary,
      paymentMethod: paymentMethod || undefined,
      status: 'pending',
      createdAt: now.toISOString(),
      timeStr,
      elapsedMinutes: 0
    };

    dbOrders.unshift(newOrder); // Add to beginning

    // Update Table status if it's a Dine In order
    if (type === 'dine_in' && tableId) {
      const tableIdx = dbTables.findIndex(t => t.id === tableId);
      if (tableIdx !== -1) {
        dbTables[tableIdx].status = isKotOnly ? 'running_kot' : 'running';
        dbTables[tableIdx].orderId = newOrder.id;
        dbTables[tableIdx].amount = total;
        dbTables[tableIdx].minutesElapsed = 0;
      }
    }

    // Add cashflow if paid immediately on pick_up or delivery
    if ((type === 'pick_up' || type === 'delivery') && paymentMethod && paymentMethod !== 'due') {
      dbCashflows.push({
        id: `cf_${Date.now()}`,
        type: 'in',
        amount: total,
        description: `Order #${billNumber} Payment (${paymentMethod})`,
        source: 'billing',
        date: now.toISOString().split('T')[0]
      });
    }

    res.status(201).json(newOrder);
  });

  app.put("/api/orders/:id", (req, res) => {
    const { id } = req.params;
    const { status, paymentMethod, complimentary } = req.body;

    const orderIdx = dbOrders.findIndex(o => o.id === id);
    if (orderIdx === -1) {
      return res.status(404).json({ error: "Order not found" });
    }

    const order = dbOrders[orderIdx];
    
    if (status) order.status = status;
    if (paymentMethod) order.paymentMethod = paymentMethod;
    if (complimentary !== undefined) order.complimentary = complimentary;

    // Handle settlement
    if (status === 'settled') {
      order.isPaid = true;

      // Reset Table
      if (order.type === 'dine_in' && order.tableId) {
        const tableIdx = dbTables.findIndex(t => t.id === order.tableId);
        if (tableIdx !== -1) {
          dbTables[tableIdx].status = 'blank';
          delete dbTables[tableIdx].orderId;
          delete dbTables[tableIdx].amount;
          delete dbTables[tableIdx].minutesElapsed;
        }
      }

      // Add to cashflow
      if (!order.complimentary && order.paymentMethod && order.paymentMethod !== 'due') {
        dbCashflows.push({
          id: `cf_${Date.now()}`,
          type: 'in',
          amount: order.total,
          description: `Order #${order.billNumber} Settle (${order.paymentMethod})`,
          source: 'billing',
          date: new Date().toISOString().split('T')[0]
        });
      }
    }

    res.json(order);
  });

  // API: Tables endpoints
  app.get("/api/tables", (req, res) => {
    res.json(dbTables);
  });

  app.put("/api/tables/:id", (req, res) => {
    const { id } = req.params;
    const { status, amount, orderId } = req.body;

    const tableIdx = dbTables.findIndex(t => t.id === id);
    if (tableIdx === -1) {
      return res.status(404).json({ error: "Table not found" });
    }

    if (status) dbTables[tableIdx].status = status;
    if (amount !== undefined) dbTables[tableIdx].amount = amount;
    if (orderId !== undefined) dbTables[tableIdx].orderId = orderId;

    res.json(dbTables[tableIdx]);
  });

  app.post("/api/tables", (req, res) => {
    const { name, type } = req.body;
    if (!name) {
      return res.status(400).json({ error: "Table name is required" });
    }
    const id = name.toUpperCase().replace(/\s+/g, '_');
    const exists = dbTables.some(t => t.id === id);
    if (exists) {
      return res.status(400).json({ error: "Table already exists" });
    }
    const newTable: Table = {
      id,
      name,
      type: type || 'General AC',
      status: 'blank'
    };
    dbTables.push(newTable);
    res.status(201).json(newTable);
  });

  // API: Menu items
  app.get("/api/menu", (req, res) => {
    res.json({
      items: dbMenuItems,
      categories: dbCategories,
    });
  });

  app.post("/api/menu/toggle", (req, res) => {
    const { id } = req.body;
    const itemIdx = dbMenuItems.findIndex(item => item.id === id);
    if (itemIdx === -1) {
      return res.status(404).json({ error: "Item not found" });
    }
    dbMenuItems[itemIdx].available = !dbMenuItems[itemIdx].available;
    res.json(dbMenuItems[itemIdx]);
  });

  // API: Expenses & Cashflows
  app.get("/api/expenses", (req, res) => {
    res.json(dbExpenses);
  });

  app.post("/api/expenses", (req, res) => {
    const { category, amount, description } = req.body;
    const newExpense: Expense = {
      id: `exp_${Date.now()}`,
      category,
      amount: Number(amount),
      description,
      date: new Date().toISOString().split('T')[0]
    };
    dbExpenses.unshift(newExpense);

    // Register out-cashflow
    dbCashflows.push({
      id: `cf_${Date.now()}`,
      type: 'out',
      amount: Number(amount),
      description: `Expense: ${description} (${category})`,
      source: 'expense',
      date: newExpense.date
    });

    res.status(201).json(newExpense);
  });

  app.get("/api/cashflows", (req, res) => {
    res.json(dbCashflows);
  });

  app.post("/api/cashflows", (req, res) => {
    const { type, amount, description, source } = req.body;
    const newCf: CashFlow = {
      id: `cf_${Date.now()}`,
      type,
      amount: Number(amount),
      description,
      source: source || 'top_up',
      date: new Date().toISOString().split('T')[0]
    };
    dbCashflows.unshift(newCf);
    res.status(201).json(newCf);
  });

  // API: Reports & Analytical statistics
  app.get("/api/reports/sales", (req, res) => {
    // Top-selling items aggregation
    const itemsCount: { [key: string]: { name: string; qty: number; revenue: number } } = {};
    
    dbOrders.forEach(o => {
      // count all orders regardless of settle status to show popularity, or filter settled
      o.items.forEach(item => {
        if (!itemsCount[item.menuItemId]) {
          itemsCount[item.menuItemId] = { name: item.name, qty: 0, revenue: 0 };
        }
        itemsCount[item.menuItemId].qty += item.quantity;
        itemsCount[item.menuItemId].revenue += item.quantity * item.price;
      });
    });

    const topSellingItems = Object.values(itemsCount)
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 8);

    // Payment method share
    const paymentShare = { cash: 0, card: 0, due: 0 };
    dbOrders.forEach(o => {
      if (o.status === 'settled' && o.paymentMethod) {
        paymentShare[o.paymentMethod] += o.total;
      }
    });

    // Orders by category
    const categoryShare: { [key: string]: number } = {};
    dbOrders.forEach(o => {
      o.items.forEach(item => {
        const menuItem = dbMenuItems.find(mi => mi.id === item.menuItemId);
        if (menuItem) {
          const catName = dbCategories.find(c => c.id === menuItem.category)?.name || 'Other';
          categoryShare[catName] = (categoryShare[catName] || 0) + (item.quantity * item.price);
        }
      });
    });

    res.json({
      topSellingItems,
      paymentShare,
      categoryShare,
      cashOnHand: dbCashflows.reduce((sum, cf) => cf.type === 'in' ? sum + cf.amount : sum - cf.amount, 0),
      totalExpenses: dbExpenses.reduce((sum, e) => sum + e.amount, 0),
    });
  });

  // Vite integration
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.get("/register", (req, res) => {
    res.sendFile(path.join(process.cwd(), "index.html"));
  });


  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Restaurant Management Server started at http://localhost:${PORT}`);
  });
}

startServer();
