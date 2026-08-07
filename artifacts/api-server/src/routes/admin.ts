import { Router, type IRouter } from "express";
import { eq, desc, sql, and, ilike } from "drizzle-orm";
import {
  db, ordersTable, orderItemsTable, orderTrackingTable, productsTable, usersTable, categoriesTable,
  addressesTable,
} from "@workspace/db";
import { requireAuth, requireAdmin } from "../lib/auth";
import { sendOrderNotifications, type NotificationPayload } from "../lib/notifications";

const router: IRouter = Router();

router.use(requireAuth, requireAdmin);

router.get("/admin/stats", async (_req, res): Promise<void> => {
  const [totalOrdersRow] = await db.select({ count: sql<number>`count(*)::int` }).from(ordersTable);
  const [totalRevenueRow] = await db.select({ sum: sql<number>`coalesce(sum(total),0)::float` }).from(ordersTable);
  const [totalCustomersRow] = await db.select({ count: sql<number>`count(*)::int` }).from(usersTable).where(eq(usersTable.role, "customer"));
  const [totalProductsRow] = await db.select({ count: sql<number>`count(*)::int` }).from(productsTable).where(eq(productsTable.isActive, true));
  const [pendingRow] = await db.select({ count: sql<number>`count(*)::int` }).from(ordersTable).where(eq(ordersTable.status, "placed"));
  const [lowStockRow] = await db.select({ count: sql<number>`count(*)::int` }).from(productsTable).where(eq(productsTable.stockStatus, "low_stock"));

  const today = new Date(); today.setHours(0, 0, 0, 0);
  const [todayOrdersRow] = await db.select({ count: sql<number>`count(*)::int` }).from(ordersTable)
    .where(sql`created_at >= ${today}`);
  const [todayRevenueRow] = await db.select({ sum: sql<number>`coalesce(sum(total),0)::float` }).from(ordersTable)
    .where(sql`created_at >= ${today}`);

  const recentOrders = await db.select({ o: ordersTable, u: usersTable })
    .from(ordersTable)
    .leftJoin(usersTable, eq(ordersTable.userId, usersTable.id))
    .orderBy(desc(ordersTable.createdAt))
    .limit(5);

  const topProductRows = await db.select({
    p: productsTable,
    sold: sql<number>`coalesce(sum(${orderItemsTable.quantity}), 0)::int`,
  })
    .from(productsTable)
    .leftJoin(orderItemsTable, eq(productsTable.id, orderItemsTable.productId))
    .groupBy(productsTable.id)
    .orderBy(desc(sql`coalesce(sum(${orderItemsTable.quantity}), 0)`))
    .limit(5);

  res.json({
    totalOrders: totalOrdersRow.count,
    totalRevenue: totalRevenueRow.sum,
    totalCustomers: totalCustomersRow.count,
    totalProducts: totalProductsRow.count,
    pendingOrders: pendingRow.count,
    todayOrders: todayOrdersRow.count,
    todayRevenue: todayRevenueRow.sum,
    lowStockCount: lowStockRow.count,
    recentOrders: recentOrders.map((r) => ({ id: r.o.id, userId: r.o.userId, status: r.o.status, total: r.o.total, createdAt: r.o.createdAt, items: [], address: null, subtotal: r.o.subtotal, deliveryCharge: r.o.deliveryCharge, packingCharge: r.o.packingCharge, gst: r.o.gst, discount: r.o.discount, couponCode: r.o.couponCode, paymentMethod: r.o.paymentMethod, deliverySlot: r.o.deliverySlot, deliveryDate: r.o.deliveryDate, trackingTimeline: [] })),
    topProducts: topProductRows.map((r) => ({ ...r.p, categoryName: null, rating: 0, reviewCount: 0 })),
  });
});

router.get("/admin/sales-chart", async (req, res): Promise<void> => {
  const period = (req.query.period as string) ?? "monthly";
  let rows: Array<{ label: string; orders: number; revenue: number }>;

  if (period === "daily") {
    const data = await db.execute(sql`
      SELECT to_char(created_at, 'YYYY-MM-DD') as label,
             count(*)::int as orders,
             coalesce(sum(total), 0)::float as revenue
      FROM orders
      WHERE created_at >= NOW() - INTERVAL '7 days'
      GROUP BY 1 ORDER BY 1
    `);
    rows = data.rows as typeof rows;
  } else if (period === "weekly") {
    const data = await db.execute(sql`
      SELECT to_char(date_trunc('week', created_at), 'YYYY-MM-DD') as label,
             count(*)::int as orders,
             coalesce(sum(total), 0)::float as revenue
      FROM orders
      WHERE created_at >= NOW() - INTERVAL '12 weeks'
      GROUP BY 1 ORDER BY 1
    `);
    rows = data.rows as typeof rows;
  } else {
    const data = await db.execute(sql`
      SELECT to_char(date_trunc('month', created_at), 'Mon YYYY') as label,
             count(*)::int as orders,
             coalesce(sum(total), 0)::float as revenue
      FROM orders
      WHERE created_at >= NOW() - INTERVAL '12 months'
      GROUP BY date_trunc('month', created_at), label
      ORDER BY date_trunc('month', created_at)
    `);
    rows = data.rows as typeof rows;
  }

  res.json(rows);
});

router.get("/admin/orders", async (req, res): Promise<void> => {
  const page = parseInt((req.query.page as string) ?? "1", 10) || 1;
  const limit = Math.min(parseInt((req.query.limit as string) ?? "20", 10) || 20, 100);
  const offset = (page - 1) * limit;
  const status = req.query.status as string | undefined;

  const conditions = status ? [eq(ordersTable.status, status as typeof ordersTable.$inferSelect["status"])] : [];
  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const [{ total }] = await db.select({ total: sql<number>`count(*)::int` }).from(ordersTable).where(whereClause);
  const orders = await db.select().from(ordersTable)
    .where(whereClause)
    .orderBy(desc(ordersTable.createdAt))
    .limit(limit).offset(offset);

  const items = orders.map((o) => ({
    ...o,
    items: [],
    address: null,
    trackingTimeline: [],
  }));

  res.json({ items, total, page, limit });
});

router.patch("/admin/orders/:id/status", async (req, res): Promise<void> => {
  const id = parseInt(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id, 10);
  const { status } = req.body;
  if (!status) { res.status(400).json({ error: "Status required" }); return; }

  const [order] = await db.update(ordersTable).set({ status }).where(eq(ordersTable.id, id)).returning();
  if (!order) { res.status(404).json({ error: "Order not found" }); return; }

  await db.insert(orderTrackingTable).values({ orderId: id, status });

  // Send email + WhatsApp notification to customer (fire-and-forget)
  (async () => {
    try {
      const [customer] = await db.select().from(usersTable).where(eq(usersTable.id, order.userId)).limit(1);
      if (!customer) return;

      const orderItems = await db.select({ oi: orderItemsTable, p: productsTable })
        .from(orderItemsTable)
        .leftJoin(productsTable, eq(orderItemsTable.productId, productsTable.id))
        .where(eq(orderItemsTable.orderId, id));

      const notifPayload: NotificationPayload = {
        orderId: id,
        customerName: customer.name,
        customerEmail: customer.email,
        customerPhone: customer.phone,
        status,
        items: orderItems.map((r) => ({
          productName: r.p?.name ?? "Unknown",
          quantity: r.oi.quantity,
          weight: r.oi.weight,
          cut: r.oi.cut,
          unitPrice: r.oi.unitPrice,
          totalPrice: r.oi.totalPrice,
        })),
        subtotal: order.subtotal,
        deliveryCharge: order.deliveryCharge,
        packingCharge: order.packingCharge,
        gst: order.gst,
        discount: order.discount,
        total: order.total,
        deliveryDate: order.deliveryDate,
        deliverySlot: order.deliverySlot,
        paymentMethod: order.paymentMethod,
      };

      await sendOrderNotifications(notifPayload);
    } catch { /* already logged inside sendOrderNotifications */ }
  })();

  res.json({ ...order, items: [], address: null, trackingTimeline: [] });
});

router.get("/admin/customers", async (req, res): Promise<void> => {
  const page = parseInt((req.query.page as string) ?? "1", 10) || 1;
  const limit = Math.min(parseInt((req.query.limit as string) ?? "20", 10) || 20, 100);
  const offset = (page - 1) * limit;
  const search = req.query.search as string | undefined;

  const conditions = [eq(usersTable.role, "customer")];
  if (search) conditions.push(ilike(usersTable.name, `%${search}%`));
  const whereClause = and(...conditions);

  const [{ total }] = await db.select({ total: sql<number>`count(*)::int` }).from(usersTable).where(whereClause);
  const users = await db.select().from(usersTable).where(whereClause)
    .orderBy(desc(usersTable.createdAt)).limit(limit).offset(offset);

  const items = users.map((u) => ({
    id: u.id, name: u.name, email: u.email, phone: u.phone,
    role: u.role, avatar: u.avatar, createdAt: u.createdAt,
  }));

  res.json({ items, total, page, limit });
});

router.get("/admin/inventory", async (_req, res): Promise<void> => {
  const rows = await db.select({ p: productsTable, c: categoriesTable })
    .from(productsTable)
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .orderBy(productsTable.stockQuantity);

  res.json(rows.map((r) => ({
    productId: r.p.id,
    productName: r.p.name,
    stockQuantity: r.p.stockQuantity,
    stockStatus: r.p.stockStatus,
    categoryName: r.c?.name ?? null,
  })));
});

export default router;
