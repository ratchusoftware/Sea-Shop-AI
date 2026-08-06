import { Router, type IRouter } from "express";
import { eq, and, desc } from "drizzle-orm";
import { db, ordersTable, orderItemsTable, orderTrackingTable, cartItemsTable, addressesTable, productsTable, usersTable } from "@workspace/db";
import { requireAuth } from "../lib/auth";
import { sendOrderNotifications, type NotificationPayload } from "../lib/notifications";

const router: IRouter = Router();

const TRACKING_LABELS: Record<string, string> = {
  placed: "Order Placed",
  confirmed: "Order Confirmed",
  cleaning: "Cleaning & Processing",
  packing: "Packing",
  out_for_delivery: "Out for Delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
  refunded: "Refunded",
};

const STATUS_FLOW = ["placed", "confirmed", "cleaning", "packing", "out_for_delivery", "delivered"];

async function buildOrderResponse(order: typeof ordersTable.$inferSelect) {
  const items = await db.select({ oi: orderItemsTable, p: productsTable })
    .from(orderItemsTable)
    .leftJoin(productsTable, eq(orderItemsTable.productId, productsTable.id))
    .where(eq(orderItemsTable.orderId, order.id));

  const [address] = await db.select().from(addressesTable).where(eq(addressesTable.id, order.addressId)).limit(1);
  const tracking = await db.select().from(orderTrackingTable)
    .where(eq(orderTrackingTable.orderId, order.id))
    .orderBy(orderTrackingTable.timestamp);

  const completedStatuses = new Set(tracking.map((t) => t.status));

  const timeline = STATUS_FLOW.map((s) => ({
    status: s,
    label: TRACKING_LABELS[s],
    timestamp: tracking.find((t) => t.status === s)?.timestamp?.toISOString() ?? null,
    completed: completedStatuses.has(s as typeof order.status),
  }));

  return {
    id: order.id,
    userId: order.userId,
    status: order.status,
    items: items.map((r) => ({
      id: r.oi.id,
      productId: r.oi.productId,
      productName: r.p?.name ?? "",
      productImage: r.p?.images?.[0] ?? null,
      quantity: r.oi.quantity,
      weight: r.oi.weight,
      cut: r.oi.cut,
      addons: r.oi.addons,
      unitPrice: r.oi.unitPrice,
      totalPrice: r.oi.totalPrice,
    })),
    address: address ?? null,
    subtotal: order.subtotal,
    deliveryCharge: order.deliveryCharge,
    packingCharge: order.packingCharge,
    gst: order.gst,
    discount: order.discount,
    couponCode: order.couponCode,
    total: order.total,
    paymentMethod: order.paymentMethod,
    deliverySlot: order.deliverySlot,
    deliveryDate: order.deliveryDate,
    trackingTimeline: timeline,
    createdAt: order.createdAt,
  };
}

router.get("/orders", requireAuth, async (req, res): Promise<void> => {
  const orders = await db.select().from(ordersTable)
    .where(eq(ordersTable.userId, req.userId!))
    .orderBy(desc(ordersTable.createdAt));
  const result = await Promise.all(orders.map(buildOrderResponse));
  res.json(result);
});

router.post("/orders", requireAuth, async (req, res): Promise<void> => {
  const { addressId, paymentMethod, deliverySlot, deliveryDate } = req.body;
  if (!addressId || !paymentMethod) {
    res.status(400).json({ error: "Address and payment method required" });
    return;
  }

  const sessionId = `user_${req.userId}`;
  const cartItems = await db.select({ ci: cartItemsTable, p: productsTable })
    .from(cartItemsTable)
    .leftJoin(productsTable, eq(cartItemsTable.productId, productsTable.id))
    .where(eq(cartItemsTable.sessionId, sessionId));

  if (cartItems.length === 0) {
    res.status(400).json({ error: "Cart is empty" });
    return;
  }

  const subtotal = cartItems.reduce((s, r) => s + r.ci.unitPrice * r.ci.quantity, 0);
  const deliveryCharge = subtotal > 500 ? 0 : 49;
  const packingCharge = 15;
  const gst = Math.round(subtotal * 0.05 * 100) / 100;
  const total = Math.round((subtotal + deliveryCharge + packingCharge + gst) * 100) / 100;

  const [order] = await db.insert(ordersTable).values({
    userId: req.userId!,
    addressId,
    status: "placed",
    subtotal: Math.round(subtotal * 100) / 100,
    deliveryCharge,
    packingCharge,
    gst,
    discount: 0,
    total,
    paymentMethod,
    deliverySlot,
    deliveryDate,
  }).returning();

  await db.insert(orderItemsTable).values(
    cartItems.map((r) => ({
      orderId: order.id,
      productId: r.ci.productId,
      quantity: r.ci.quantity,
      weight: r.ci.weight,
      cut: r.ci.cut,
      addons: r.ci.addons,
      unitPrice: r.ci.unitPrice,
      totalPrice: r.ci.unitPrice * r.ci.quantity,
    }))
  );

  await db.insert(orderTrackingTable).values({ orderId: order.id, status: "placed" });
  await db.delete(cartItemsTable).where(eq(cartItemsTable.sessionId, sessionId));

  const orderResponse = await buildOrderResponse(order);

  // Fetch customer details for notifications
  const [customer] = await db.select().from(usersTable).where(eq(usersTable.id, req.userId!)).limit(1);
  if (customer) {
    const notifPayload: NotificationPayload = {
      orderId: order.id,
      customerName: customer.name,
      customerEmail: customer.email,
      customerPhone: customer.phone,
      status: "placed",
      items: orderResponse.items.map((i) => ({
        productName: i.productName,
        quantity: i.quantity,
        weight: i.weight,
        cut: i.cut,
        unitPrice: i.unitPrice,
        totalPrice: i.totalPrice,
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
    // Fire-and-forget — don't block the response
    sendOrderNotifications(notifPayload).catch(() => {});
  }

  res.status(201).json(orderResponse);
});

router.get("/orders/:id", requireAuth, async (req, res): Promise<void> => {
  const id = parseInt(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id, 10);
  const [order] = await db.select().from(ordersTable)
    .where(and(eq(ordersTable.id, id), eq(ordersTable.userId, req.userId!)))
    .limit(1);
  if (!order) { res.status(404).json({ error: "Order not found" }); return; }
  res.json(await buildOrderResponse(order));
});

router.post("/orders/:id/cancel", requireAuth, async (req, res): Promise<void> => {
  const id = parseInt(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id, 10);
  const [order] = await db.update(ordersTable)
    .set({ status: "cancelled" })
    .where(and(eq(ordersTable.id, id), eq(ordersTable.userId, req.userId!)))
    .returning();
  if (!order) { res.status(404).json({ error: "Order not found" }); return; }
  await db.insert(orderTrackingTable).values({ orderId: id, status: "cancelled" });
  res.json(await buildOrderResponse(order));
});

export default router;
