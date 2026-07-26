import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import bcrypt from "bcryptjs";
import { db } from "./src/db/index.ts";
import * as schema from "./src/db/schema.ts";
import { eq, and } from "drizzle-orm";

// Import types for runtime consistency
import { Order, Table, MenuItem, Category, Expense, CashFlow } from "./src/types.ts";

// Import initial seed configurations to automatically prepopulate newly registered restaurants
import { INITIAL_CATEGORIES, INITIAL_MENU_ITEMS } from "./src/data.ts";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Helper middleware to extract restaurantId from headers, query, or body
  const getRestaurantId = (req: express.Request): number | null => {
    const rHeader = req.headers["x-restaurant-id"];
    const rQuery = req.query.restaurantId;
    const rBody = req.body.restaurantId;
    const rawId = rHeader || rQuery || rBody;

    if (!rawId) return null;
    const parsed = parseInt(String(rawId), 10);
    return isNaN(parsed) ? null : parsed;
  };

  // API: Login endpoint
  app.post("/api/login", async (req, res) => {
    const { username, password } = req.body;
    try {
      const result = await db.select().from(schema.restaurants).where(eq(schema.restaurants.username, username));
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

  // API: Register endpoint
  app.post("/api/register", async (req, res) => {
    const { name, ownerName, mobile, email, username, password, address, logo } = req.body;
    if (!name || !username || !password) {
      return res.status(400).json({ error: "Name, username, and password are required" });
    }
    try {
      const hashedPassword = await bcrypt.hash(password, 10);
      const [newRes] = await db.insert(schema.restaurants).values({
        name,
        ownerName: ownerName || "",
        mobile: mobile || "",
        email: email || "",
        username,
        password: hashedPassword,
        address: address || "",
        logo: logo || "",
        kotName: name + " KOT",
        tagline: "Quality Food, Great Service",
        phone: mobile || ""
      }).returning();

      res.status(201).json({ success: true, restaurantId: newRes.id });
    } catch (error: any) {
      console.error("Error registering restaurant:", error);
      if (error.code === '23505') {
        res.status(400).json({ error: "Username already exists" });
      } else {
        res.status(500).json({ error: "Failed to register restaurant" });
      }
    }
  });

  // API: Get Restaurant Details
  app.get("/api/restaurant", async (req, res) => {
    const resId = getRestaurantId(req);
    if (!resId) {
      return res.status(400).json({ error: "Restaurant ID is required" });
    }
    try {
      const result = await db.select().from(schema.restaurants).where(eq(schema.restaurants.id, resId));
      if (result.length === 0) {
        return res.status(404).json({ error: "Restaurant not found" });
      }
      const r = result[0];
      res.json({
        name: r.name,
        kotName: r.kotName ?? (r.name + " KOT"),
        tagline: r.tagline ?? "Quality Food, Great Service",
        gstin: r.gstin ?? "27SHRIDEVI9481R1Z2",
        address: r.address ?? "",
        phone: r.phone ?? (r.mobile ?? ""),
        email: r.email ?? "",
        printerName: r.printerName ?? "XP-80 Thermal POS",
        kotPrinterName: r.kotPrinterName ?? "KOT-80 Kitchen Printer"
      });
    } catch (err) {
      console.error("Error fetching restaurant:", err);
      res.status(500).json({ error: "Failed to fetch restaurant details" });
    }
  });

  // API: Update Restaurant Details
  app.put("/api/restaurant", async (req, res) => {
    const resId = getRestaurantId(req);
    if (!resId) {
      return res.status(400).json({ error: "Restaurant ID is required" });
    }
    const { name, kotName, tagline, gstin, address, phone, email, printerName, kotPrinterName } = req.body;
    try {
      await db.update(schema.restaurants)
        .set({
          name: name !== undefined ? name : undefined,
          kotName: kotName !== undefined ? kotName : undefined,
          tagline: tagline !== undefined ? tagline : undefined,
          gstin: gstin !== undefined ? gstin : undefined,
          address: address !== undefined ? address : undefined,
          phone: phone !== undefined ? phone : undefined,
          email: email !== undefined ? email : undefined,
          printerName: printerName !== undefined ? printerName : undefined,
          kotPrinterName: kotPrinterName !== undefined ? kotPrinterName : undefined
        })
        .where(eq(schema.restaurants.id, resId));

      const result = await db.select().from(schema.restaurants).where(eq(schema.restaurants.id, resId));
      const r = result[0];
      res.json({
        name: r.name,
        kotName: r.kotName ?? r.name,
        tagline: r.tagline ?? "",
        gstin: r.gstin ?? "",
        address: r.address ?? "",
        phone: r.phone ?? "",
        email: r.email ?? "",
        printerName: r.printerName ?? "XP-80 Thermal POS",
        kotPrinterName: r.kotPrinterName ?? "KOT-80 Kitchen Printer"
      });
    } catch (err) {
      console.error("Error updating restaurant:", err);
      res.status(500).json({ error: "Failed to update restaurant details" });
    }
  });

  // API: Get config history (mock history list containing only the active config record)
  app.get("/api/restaurant/history", async (req, res) => {
    const resId = getRestaurantId(req);
    if (!resId) {
      return res.status(400).json({ error: "Restaurant ID is required" });
    }
    try {
      const result = await db.select().from(schema.restaurants).where(eq(schema.restaurants.id, resId));
      if (result.length === 0) {
        return res.json([]);
      }
      const r = result[0];
      const record = {
        id: `res_active`,
        name: r.name,
        kotName: r.kotName || r.name,
        tagline: r.tagline || "",
        gstin: r.gstin || "",
        address: r.address || "",
        phone: r.phone || "",
        email: r.email || "",
        printerName: r.printerName || "XP-80 Thermal POS",
        kotPrinterName: r.kotPrinterName || "KOT-80 Kitchen Printer",
        savedAt: new Date().toISOString(),
        isActive: true
      };
      res.json([record]);
    } catch (err) {
      console.error("Error fetching restaurant history:", err);
      res.status(500).json({ error: "Failed to fetch history" });
    }
  });

  app.post("/api/restaurant/activate", async (req, res) => {
    const resId = getRestaurantId(req);
    if (!resId) {
      return res.status(400).json({ error: "Restaurant ID is required" });
    }
    try {
      const result = await db.select().from(schema.restaurants).where(eq(schema.restaurants.id, resId));
      if (result.length === 0) {
        return res.status(404).json({ error: "Restaurant not found" });
      }
      const r = result[0];
      const details = {
        name: r.name,
        kotName: r.kotName || r.name,
        tagline: r.tagline || "",
        gstin: r.gstin || "",
        address: r.address || "",
        phone: r.phone || "",
        email: r.email || "",
        printerName: r.printerName || "XP-80 Thermal POS",
        kotPrinterName: r.kotPrinterName || "KOT-80 Kitchen Printer"
      };
      res.json({
        success: true,
        active: details,
        list: [{ ...details, id: "res_active", savedAt: new Date().toISOString(), isActive: true }]
      });
    } catch (err) {
      console.error("Error activating config:", err);
      res.status(500).json({ error: "Failed to activate config" });
    }
  });

  const seedingPromises = new Map<number, Promise<void>>();
  const ensureSeeded = (restaurantId: number): Promise<void> => {
    if (!seedingPromises.has(restaurantId)) {
      const p = (async () => {
        // 1. Seed categories & items if empty
        const catList = await db.select().from(schema.categories).where(eq(schema.categories.restaurantId, restaurantId));
        if (catList.length === 0) {
          console.log(`Auto-seeding default categories & items for restaurant: ${restaurantId}`);
          const catMap: { [key: string]: number } = {};
          for (const c of INITIAL_CATEGORIES) {
            const slug = c.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
            const [inserted] = await db.insert(schema.categories).values({
              restaurantId,
              name: c.name,
              slug
            }).returning();
            catMap[c.id] = inserted.id;
          }

          for (const item of INITIAL_MENU_ITEMS) {
            const dbCatId = catMap[item.category];
            if (dbCatId) {
              await db.insert(schema.items).values({
                restaurantId,
                categoryId: dbCatId,
                name: item.name,
                price: item.price,
                available: true
              });
            }
          }
        }

        // 2. Seed tables if empty
        const tablesList = await db.select().from(schema.tables).where(eq(schema.tables.restaurantId, restaurantId));
        if (tablesList.length === 0) {
          console.log(`Auto-seeding default tables layout for restaurant ID: ${restaurantId}`);
          const defaultTables = [
            { id: `T1_${restaurantId}`, restaurantId, name: "Table 1", type: "General AC", status: "blank" },
            { id: `T2_${restaurantId}`, restaurantId, name: "Table 2", type: "General AC", status: "blank" },
            { id: `T3_${restaurantId}`, restaurantId, name: "Table 3", type: "General AC", status: "blank" },
            { id: `T4_${restaurantId}`, restaurantId, name: "Table 4", type: "General AC", status: "blank" },
            { id: `T5_${restaurantId}`, restaurantId, name: "Table 5", type: "General AC", status: "blank" },
            { id: `T6_${restaurantId}`, restaurantId, name: "Table 6", type: "General AC", status: "blank" },
            { id: `T7_${restaurantId}`, restaurantId, name: "Table 7", type: "Family AC", status: "blank" },
            { id: `T8_${restaurantId}`, restaurantId, name: "Table 8", type: "Family AC", status: "blank" },
            { id: `T9_${restaurantId}`, restaurantId, name: "Table 9", type: "Family AC", status: "blank" }
          ];
          for (const t of defaultTables) {
            await db.insert(schema.tables).values(t);
          }
        }
      })();
      seedingPromises.set(restaurantId, p);
    }
    return seedingPromises.get(restaurantId)!;
  };

  // API: Get categories
  app.get("/api/categories/:restaurantId", async (req, res) => {
    const parsedId = parseInt(req.params.restaurantId, 10);
    if (isNaN(parsedId)) {
      return res.status(400).json({ error: "Invalid Restaurant ID" });
    }
    try {
      await ensureSeeded(parsedId);
      const catList = await db.select().from(schema.categories).where(eq(schema.categories.restaurantId, parsedId));
      res.json(catList);
    } catch (e) {
      console.error("Error fetching categories", e);
      res.status(500).json({ error: "Internal Server Error" });
    }
  });

  // API: Create Category
  app.post("/api/categories", async (req, res) => {
    const { restaurantId, name } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ error: "Category name is required" });
    }
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    try {
      const parsedResId = parseInt(restaurantId);
      if (isNaN(parsedResId)) {
        return res.status(400).json({ error: "Invalid Restaurant ID" });
      }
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
      console.error("Error inserting category", e);
      res.status(500).json({ error: "Internal Server Error" });
    }
  });

  // API: Get items
  app.get("/api/items/:restaurantId", async (req, res) => {
    const parsedId = parseInt(req.params.restaurantId, 10);
    if (isNaN(parsedId)) {
      return res.status(400).json({ error: "Invalid Restaurant ID" });
    }
    try {
      await ensureSeeded(parsedId);
      const result = await db.select().from(schema.items).where(eq(schema.items.restaurantId, parsedId));
      res.json(result);
    } catch (e) {
      console.error("Error fetching items", e);
      res.status(500).json({ error: "Internal Server Error" });
    }
  });

  // API: Create item
  app.post("/api/items", async (req, res) => {
    const { restaurantId, name, price, categoryId } = req.body;
    const parsedResId = parseInt(restaurantId);
    const parsedCatId = parseInt(categoryId);
    const parsedPrice = parseInt(price);

    if (isNaN(parsedResId) || isNaN(parsedCatId) || !name || isNaN(parsedPrice)) {
      return res.status(400).json({ error: "Invalid item configuration fields" });
    }
    try {
      await db.insert(schema.items).values({ 
        restaurantId: parsedResId, 
        categoryId: parsedCatId,
        name, 
        price: parsedPrice,
        available: true
      });
      res.status(201).json({ success: true });
    } catch (e) {
      console.error("Error creating item:", e);
      res.status(500).json({ error: "Failed to create item" });
    }
  });

  // API: Update item
  app.put("/api/items/:id", async (req, res) => {
    const { id } = req.params;
    const { name, price, categoryId } = req.body;
    try {
      await db.update(schema.items)
        .set({ 
          name, 
          price: price !== undefined ? parseInt(price) : undefined, 
          categoryId: categoryId !== undefined ? parseInt(categoryId) : undefined 
        })
        .where(eq(schema.items.id, parseInt(id)));
      res.json({ success: true });
    } catch (e) {
      console.error("Error updating item", e);
      res.status(500).json({ error: "Internal Server Error" });
    }
  });

  // API: Delete item
  app.delete("/api/items/:id", async (req, res) => {
    const { id } = req.params;
    try {
      await db.delete(schema.items).where(eq(schema.items.id, parseInt(id)));
      res.json({ success: true });
    } catch (e) {
      console.error("Error deleting item", e);
      res.status(500).json({ error: "Internal Server Error" });
    }
  });

  // API: Get dashboard summary
  app.get("/api/dashboard", async (req, res) => {
    const resId = getRestaurantId(req);
    if (!resId) {
      return res.status(400).json({ error: "Restaurant ID is required" });
    }
    try {
      await ensureSeeded(resId);
      const ordersResult = await db.select().from(schema.orders).where(eq(schema.orders.restaurantId, resId));
      const tablesResult = await db.select().from(schema.tables).where(eq(schema.tables.restaurantId, resId));

      const mappedOrders = ordersResult.map(o => {
        let elapsed = o.elapsedMinutes || 0;
        if (o.status !== 'settled') {
          try {
            const diff = Date.now() - new Date(o.createdAt).getTime();
            elapsed = diff > 0 ? Math.floor(diff / 60000) : 0;
          } catch (e) {
            console.error("Error parsing order createdAt", o.createdAt, e);
          }
        }
        return {
          id: o.id,
          billNumber: o.billNumber,
          kotNumber: o.kotNumber,
          type: o.type,
          tableId: o.tableId || undefined,
          customer: o.customer || undefined,
          items: o.items,
          total: o.total,
          paymentMethod: o.paymentMethod || undefined,
          status: o.status,
          complimentary: o.complimentary,
          isPaid: o.isPaid,
          createdAt: o.createdAt,
          timeStr: o.timeStr,
          elapsedMinutes: elapsed
        };
      });

      const mappedTables = tablesResult.map(t => {
        let minElapsed = t.minutesElapsed || 0;
        if (t.status !== 'blank' && t.orderId) {
          const matchingOrder = ordersResult.find(o => o.id === t.orderId);
          if (matchingOrder) {
            try {
              const diff = Date.now() - new Date(matchingOrder.createdAt).getTime();
              minElapsed = diff > 0 ? Math.floor(diff / 60000) : 0;
            } catch (e) {
              console.error("Error parsing matching order createdAt", matchingOrder.createdAt, e);
            }
          }
        }
        return {
          id: t.id,
          name: t.name,
          type: t.type,
          status: t.status,
          orderId: t.orderId || undefined,
          amount: t.amount || undefined,
          minutesElapsed: minElapsed
        };
      });

      const totalOrdersCount = mappedOrders.length;
      const activeOrdersCount = mappedOrders.filter(o => o.status !== 'settled').length;
      const readyOrdersCount = mappedOrders.filter(o => o.status === 'ready').length;
      const settledOrdersCount = mappedOrders.filter(o => o.status === 'settled').length;

      const totalSales = mappedOrders
        .filter(o => o.status === 'settled')
        .reduce((sum, o) => sum + (o.complimentary ? 0 : o.total), 0);

      res.json({
        totalOrdersCount,
        activeOrdersCount,
        readyOrdersCount,
        settledOrdersCount,
        totalSales,
        tables: mappedTables,
        orders: mappedOrders
      });
    } catch (err) {
      console.error("Error generating dashboard stats:", err);
      res.status(500).json({ error: "Failed to generate dashboard statistics" });
    }
  });

  // API: Get Orders
  app.get("/api/orders", async (req, res) => {
    const resId = getRestaurantId(req);
    if (!resId) {
      return res.status(400).json({ error: "Restaurant ID is required" });
    }
    try {
      const ordersResult = await db.select().from(schema.orders).where(eq(schema.orders.restaurantId, resId));
      const sorted = ordersResult.sort((a, b) => b.id.localeCompare(a.id));
      res.json(sorted);
    } catch (err) {
      console.error("Error fetching orders:", err);
      res.status(500).json({ error: "Failed to fetch orders" });
    }
  });

  // API: Create Order
  app.post("/api/orders", async (req, res) => {
    const resId = getRestaurantId(req);
    if (!resId) {
      return res.status(400).json({ error: "Restaurant ID is required" });
    }
    const { type, tableId, customer, items, total, complimentary, paymentMethod, isKotOnly } = req.body;
    try {
      // Generate next sequential KOT and Bill numbers for this restaurant
      const ordersResult = await db.select().from(schema.orders).where(eq(schema.orders.restaurantId, resId));
      let maxBill = 11;
      let maxKot = 12;
      ordersResult.forEach(o => {
        const bNum = parseInt(o.billNumber, 10);
        const kNum = parseInt(o.kotNumber, 10);
        if (!isNaN(bNum) && bNum > maxBill) maxBill = bNum;
        if (!isNaN(kNum) && kNum > maxKot) maxKot = kNum;
      });
      const billNumber = String(maxBill + 1);
      const kotNumber = String(maxKot + 1);

      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      const timeStr = `${hh}:${mm}`;

      const orderId = `ord_${Date.now()}`;
      const newOrder = {
        id: orderId,
        restaurantId: resId,
        billNumber,
        kotNumber,
        type,
        tableId: tableId || null,
        customer: customer || null,
        items,
        total: parseInt(total) || 0,
        paymentMethod: paymentMethod || null,
        status: 'pending',
        complimentary: !!complimentary,
        isPaid: false,
        createdAt: now.toISOString(),
        timeStr,
        elapsedMinutes: 0
      };

      await db.insert(schema.orders).values(newOrder);

      // Update Table status if it's a Dine In order
      if (type === 'dine_in' && tableId) {
        await db.update(schema.tables)
          .set({
            status: isKotOnly ? 'running_kot' : 'running',
            orderId: orderId,
            amount: parseInt(total) || 0,
            minutesElapsed: 0
          })
          .where(and(eq(schema.tables.restaurantId, resId), eq(schema.tables.id, tableId)));
      }

      // Add cashflow entry if settled immediately
      if ((type === 'pick_up' || type === 'delivery') && paymentMethod && paymentMethod !== 'due') {
        const cfId = `cf_${Date.now()}`;
        await db.insert(schema.cashflows).values({
          id: cfId,
          restaurantId: resId,
          type: 'in',
          amount: parseInt(total) || 0,
          description: `Order #${billNumber} Payment (${paymentMethod})`,
          source: 'billing',
          date: now.toISOString().split('T')[0]
        });
      }

      res.status(201).json(newOrder);
    } catch (err) {
      console.error("Error creating order:", err);
      res.status(500).json({ error: "Failed to create order" });
    }
  });

  // API: Update Order Status
  app.put("/api/orders/:id", async (req, res) => {
    const { id } = req.params;
    const resId = getRestaurantId(req);
    if (!resId) {
      return res.status(400).json({ error: "Restaurant ID is required" });
    }
    const { status, paymentMethod, complimentary } = req.body;
    try {
      const existingResult = await db.select().from(schema.orders).where(and(eq(schema.orders.restaurantId, resId), eq(schema.orders.id, id)));
      if (existingResult.length === 0) {
        return res.status(404).json({ error: "Order not found" });
      }
      const order = existingResult[0];

      const updatedFields: any = {};
      if (status) updatedFields.status = status;
      if (paymentMethod) updatedFields.paymentMethod = paymentMethod;
      if (complimentary !== undefined) updatedFields.complimentary = complimentary;

      if (status === 'settled') {
        updatedFields.isPaid = true;
      }

      await db.update(schema.orders)
        .set(updatedFields)
        .where(and(eq(schema.orders.restaurantId, resId), eq(schema.orders.id, id)));

      if (status === 'settled') {
        // Reset Table status
        if (order.type === 'dine_in' && order.tableId) {
          await db.update(schema.tables)
            .set({
              status: 'blank',
              orderId: null,
              amount: null,
              minutesElapsed: 0
            })
            .where(and(eq(schema.tables.restaurantId, resId), eq(schema.tables.id, order.tableId)));
        }

        // Cash flow record bookkeeping
        const finalPaymentMethod = paymentMethod || order.paymentMethod;
        const isComp = complimentary !== undefined ? complimentary : order.complimentary;
        if (!isComp && finalPaymentMethod && finalPaymentMethod !== 'due') {
          const cfId = `cf_${Date.now()}`;
          await db.insert(schema.cashflows).values({
            id: cfId,
            restaurantId: resId,
            type: 'in',
            amount: order.total,
            description: `Order #${order.billNumber} Settle (${finalPaymentMethod})`,
            source: 'billing',
            date: new Date().toISOString().split('T')[0]
          });
        }
      }

      const freshResult = await db.select().from(schema.orders).where(and(eq(schema.orders.restaurantId, resId), eq(schema.orders.id, id)));
      res.json(freshResult[0]);
    } catch (err) {
      console.error("Error updating order:", err);
      res.status(500).json({ error: "Failed to update order" });
    }
  });

  // API: Get Tables
  app.get("/api/tables", async (req, res) => {
    const resId = getRestaurantId(req);
    if (!resId) {
      return res.status(400).json({ error: "Restaurant ID is required" });
    }
    try {
      await ensureSeeded(resId);
      const result = await db.select().from(schema.tables).where(eq(schema.tables.restaurantId, resId));
      res.json(result);
    } catch (err) {
      console.error("Error fetching tables:", err);
      res.status(500).json({ error: "Failed to fetch tables" });
    }
  });

  // API: Create custom Table
  app.post("/api/tables", async (req, res) => {
    const resId = getRestaurantId(req);
    if (!resId) {
      return res.status(400).json({ error: "Restaurant ID is required" });
    }
    const { name, type } = req.body;
    if (!name) {
      return res.status(400).json({ error: "Table name is required" });
    }
    try {
      const id = name.toUpperCase().replace(/\s+/g, '_') + `_${resId}`;
      const existing = await db.select().from(schema.tables).where(and(eq(schema.tables.restaurantId, resId), eq(schema.tables.id, id)));
      if (existing.length > 0) {
        return res.status(400).json({ error: "Table already exists" });
      }
      const newTable = {
        id,
        restaurantId: resId,
        name,
        type: type || 'General AC',
        status: 'blank',
        orderId: null,
        amount: null,
        minutesElapsed: 0
      };
      await db.insert(schema.tables).values(newTable);
      res.status(201).json(newTable);
    } catch (err) {
      console.error("Error creating table:", err);
      res.status(500).json({ error: "Failed to create table" });
    }
  });

  // API: Update Table Status
  app.put("/api/tables/:id", async (req, res) => {
    const { id } = req.params;
    const resId = getRestaurantId(req);
    if (!resId) {
      return res.status(400).json({ error: "Restaurant ID is required" });
    }
    const { status, amount, orderId } = req.body;
    try {
      await db.update(schema.tables)
        .set({
          status: status || undefined,
          amount: amount !== undefined ? amount : undefined,
          orderId: orderId !== undefined ? orderId : undefined
        })
        .where(and(eq(schema.tables.restaurantId, resId), eq(schema.tables.id, id)));
      const fresh = await db.select().from(schema.tables).where(and(eq(schema.tables.restaurantId, resId), eq(schema.tables.id, id)));
      res.json(fresh[0]);
    } catch (err) {
      console.error("Error updating table:", err);
      res.status(500).json({ error: "Failed to update table" });
    }
  });

  // API: Get Expenses
  app.get("/api/expenses", async (req, res) => {
    const resId = getRestaurantId(req);
    if (!resId) {
      return res.status(400).json({ error: "Restaurant ID is required" });
    }
    try {
      const result = await db.select().from(schema.expenses).where(eq(schema.expenses.restaurantId, resId));
      res.json(result);
    } catch (err) {
      console.error("Error fetching expenses:", err);
      res.status(500).json({ error: "Failed to fetch expenses" });
    }
  });

  // API: Log Expense
  app.post("/api/expenses", async (req, res) => {
    const resId = getRestaurantId(req);
    if (!resId) {
      return res.status(400).json({ error: "Restaurant ID is required" });
    }
    const { category, amount, description } = req.body;
    try {
      const expId = `exp_${Date.now()}`;
      const dateStr = new Date().toISOString().split('T')[0];
      const newExpense = {
        id: expId,
        restaurantId: resId,
        category,
        amount: Number(amount) || 0,
        description: description || "",
        date: dateStr
      };
      await db.insert(schema.expenses).values(newExpense);

      // Record direct cash outflow
      await db.insert(schema.cashflows).values({
        id: `cf_${Date.now()}`,
        restaurantId: resId,
        type: 'out',
        amount: Number(amount) || 0,
        description: `Expense: ${description} (${category})`,
        source: 'expense',
        date: dateStr
      });

      res.status(201).json(newExpense);
    } catch (err) {
      console.error("Error creating expense:", err);
      res.status(500).json({ error: "Failed to create expense" });
    }
  });

  // API: Get Cashflows
  app.get("/api/cashflows", async (req, res) => {
    const resId = getRestaurantId(req);
    if (!resId) {
      return res.status(400).json({ error: "Restaurant ID is required" });
    }
    try {
      const result = await db.select().from(schema.cashflows).where(eq(schema.cashflows.restaurantId, resId));
      res.json(result);
    } catch (err) {
      console.error("Error fetching cashflows:", err);
      res.status(500).json({ error: "Failed to fetch cashflows" });
    }
  });

  // API: Create Cashflow adjustment
  app.post("/api/cashflows", async (req, res) => {
    const resId = getRestaurantId(req);
    if (!resId) {
      return res.status(400).json({ error: "Restaurant ID is required" });
    }
    const { type, amount, description, source } = req.body;
    try {
      const newCf = {
        id: `cf_${Date.now()}`,
        restaurantId: resId,
        type,
        amount: Number(amount) || 0,
        description: description || "",
        source: source || 'top_up',
        date: new Date().toISOString().split('T')[0]
      };
      await db.insert(schema.cashflows).values(newCf);
      res.status(201).json(newCf);
    } catch (err) {
      console.error("Error creating cashflow:", err);
      res.status(500).json({ error: "Failed to create cashflow" });
    }
  });

  // API: Reports and Performance Analytics
  app.get("/api/reports/sales", async (req, res) => {
    const resId = getRestaurantId(req);
    if (!resId) {
      return res.status(400).json({ error: "Restaurant ID is required" });
    }
    try {
      const ordersResult = await db.select().from(schema.orders).where(eq(schema.orders.restaurantId, resId));
      const expensesResult = await db.select().from(schema.expenses).where(eq(schema.expenses.restaurantId, resId));
      const cashflowsResult = await db.select().from(schema.cashflows).where(eq(schema.cashflows.restaurantId, resId));
      
      const itemsResult = await db.select().from(schema.items).where(eq(schema.items.restaurantId, resId));
      const categoriesResult = await db.select().from(schema.categories).where(eq(schema.categories.restaurantId, resId));

      // Calculate top selling menu items
      const itemsCount: { [key: string]: { name: string; qty: number; revenue: number } } = {};
      ordersResult.forEach(o => {
        const orderItems = o.items as any[];
        if (Array.isArray(orderItems)) {
          orderItems.forEach(item => {
            const mId = String(item.menuItemId);
            if (!itemsCount[mId]) {
              itemsCount[mId] = { name: item.name, qty: 0, revenue: 0 };
            }
            itemsCount[mId].qty += item.quantity || 0;
            itemsCount[mId].revenue += (item.quantity || 0) * (item.price || 0);
          });
        }
      });

      const topSellingItems = Object.values(itemsCount)
        .sort((a, b) => b.qty - a.qty)
        .slice(0, 8);

      // Payment methods aggregates
      const paymentShare = { cash: 0, card: 0, due: 0 };
      ordersResult.forEach(o => {
        if (o.status === 'settled' && o.paymentMethod) {
          const pm = o.paymentMethod as 'cash' | 'card' | 'due';
          if (paymentShare[pm] !== undefined) {
            paymentShare[pm] += o.total;
          }
        }
      });

      // Segment sales revenue by product categories
      const categoryShare: { [key: string]: number } = {};
      ordersResult.forEach(o => {
        const orderItems = o.items as any[];
        if (Array.isArray(orderItems)) {
          orderItems.forEach(item => {
            const menuItem = itemsResult.find(mi => String(mi.id) === String(item.menuItemId));
            if (menuItem) {
              const cat = categoriesResult.find(c => c.id === menuItem.categoryId);
              const catName = cat ? cat.name : 'Other';
              categoryShare[catName] = (categoryShare[catName] || 0) + ((item.quantity || 0) * (item.price || 0));
            }
          });
        }
      });

      res.json({
        topSellingItems,
        paymentShare,
        categoryShare,
        cashOnHand: cashflowsResult.reduce((sum, cf) => cf.type === 'in' ? sum + cf.amount : sum - cf.amount, 0),
        totalExpenses: expensesResult.reduce((sum, e) => sum + e.amount, 0)
      });
    } catch (err) {
      console.error("Error compiling reports:", err);
      res.status(500).json({ error: "Failed to compile analytical reports" });
    }
  });

  // Fallback endpoint for legacy menu loading without a restaurantId context
  app.get("/api/menu", (req, res) => {
    res.json({ items: [], categories: [] });
  });

  // Legacy toggler fallback
  app.post("/api/menu/toggle", async (req, res) => {
    const { id } = req.body;
    try {
      const existing = await db.select().from(schema.items).where(eq(schema.items.id, parseInt(id)));
      if (existing.length === 0) {
        return res.status(404).json({ error: "Item not found" });
      }
      const item = existing[0];
      const newStatus = !item.available;
      await db.update(schema.items).set({ available: newStatus }).where(eq(schema.items.id, parseInt(id)));
      res.json({ ...item, available: newStatus });
    } catch (err) {
      console.error("Error toggling item availability:", err);
      res.status(500).json({ error: "Failed to toggle status" });
    }
  });

  // Vite Assets and Single Page Application routing Integration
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
