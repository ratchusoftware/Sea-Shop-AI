import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import {
  db,
  ordersTable,
  orderItemsTable,
  orderTrackingTable,
  cartItemsTable,
  addressesTable,
  productsTable,
  usersTable,
} from "@workspace/db";
import { requireAuth } from "../lib/auth";
import { getRazorpayClient, verifyPaymentSignature, verifyWebhookSignature, RAZORPAY_KEY_ID } from "../lib/razorpay";
import { sendOrderNotifications, type NotificationPayload } from "../lib/notifications";

const router: IRouter = Router();

// ── helpers ───────────────────────────────────────────────────────────────────

async function buildOrderResponse(order: typeof ordersTable.$inferSelect) {
  const items = await db
    .select({ oi: orderItemsTable, p: productsTable })
    .from(orderItemsTable)
    .leftJoin(productsTable, eq(orderItemsTable.productId, productsTable.id))
    .where(eq(orderItemsTable.orderId, order.id));

  const [address] = await db
    .select()
    .from(addressesTable)
    .where(eq(addressesTable.id, order.addressId))
    .limit(1);

  const tracking = await db
    .select()
    .from(orderTrackingTable)
    .where(eq(orderTrackingTable.orderId, order.id))
    .orderBy(orderTrackingTable.timestamp);

  const STATUS_FLOW = ["placed", "confirmed", "cleaning", "packing", "out_for_delivery", "delivered"];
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
    razorpayOrderId: order.razorpayOrderId,
    razorpayPaymentId: order.razorpayPaymentId,
    trackingTimeline: timeline,
    createdAt: order.createdAt,
  };
}

// ── POST /payments/create-order ───────────────────────────────────────────────
// Creates a Razorpay order + a pending DB order. The cart is NOT cleared yet.
router.post("/payments/create-order", requireAuth, async (req, res): Promise<void> => {
  const { addressId, paymentMethod, deliverySlot, deliveryDate } = req.body;

  if (!addressId || !paymentMethod) {
    res.status(400).json({ error: "Address and payment method required" });
    return;
  }
  if (paymentMethod === "cod") {
    res.status(400).json({ error: "Use /orders endpoint for Cash on Delivery" });
    return;
  }

  const keyId = RAZORPAY_KEY_ID();
  if (!keyId) {
    res.status(503).json({ error: "Online payment is not configured on this server." });
    return;
  }

  // Load cart
  const sessionId = `user_${req.userId}`;
  const cartItems = await db
    .select({ ci: cartItemsTable, p: productsTable })
    .from(cartItemsTable)
    .leftJoin(productsTable, eq(cartItemsTable.productId, productsTable.id))
    .where(eq(cartItemsTable.sessionId, sessionId));

  if (cartItems.length === 0) {
    res.status(400).json({ error: "Cart is empty" });
    return;
  }

  // Compute totals
  const subtotal = cartItems.reduce((s, r) => s + r.ci.unitPrice * r.ci.quantity, 0);
  const deliveryCharge = subtotal > 500 ? 0 : 49;
  const packingCharge = 15;
  const gst = Math.round(subtotal * 0.05 * 100) / 100;
  const total = Math.round((subtotal + deliveryCharge + packingCharge + gst) * 100) / 100;

  let razorpay;
  try {
    razorpay = getRazorpayClient();
  } catch {
    res.status(503).json({ error: "Online payment is not configured on this server." });
    return;
  }

  // Create Razorpay order (amount in paise)
  const rzpOrder = await razorpay.orders.create({
    amount: Math.round(total * 100), // paise
    currency: "INR",
    receipt: `usr_${req.userId}_${Date.now()}`,
  });

  // Create pending DB order
  const [order] = await db
    .insert(ordersTable)
    .values({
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
      razorpayOrderId: rzpOrder.id,
    })
    .returning();

  // Insert order items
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

  res.json({
    orderId: order.id,           // our DB order id
    razorpayOrderId: rzpOrder.id,
    amount: rzpOrder.amount,     // in paise
    currency: rzpOrder.currency,
    keyId,                       // public key for the checkout modal
  });
});

// ── POST /payments/verify ─────────────────────────────────────────────────────
// Called by the frontend after Razorpay modal success. Verifies signature and
// marks order as confirmed. Also clears the cart.
router.post("/payments/verify", requireAuth, async (req, res): Promise<void> => {
  const { orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;

  if (!orderId || !razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
    res.status(400).json({ error: "Missing payment verification fields" });
    return;
  }

  // Ensure order belongs to this user
  const [order] = await db
    .select()
    .from(ordersTable)
    .where(and(eq(ordersTable.id, orderId), eq(ordersTable.userId, req.userId!)))
    .limit(1);

  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }

  // Verify signature
  const valid = verifyPaymentSignature({ razorpayOrderId, razorpayPaymentId, razorpaySignature });
  if (!valid) {
    res.status(400).json({ error: "Payment verification failed. Please contact support." });
    return;
  }

  // Update order to confirmed + store payment id
  const [updated] = await db
    .update(ordersTable)
    .set({ status: "confirmed", razorpayPaymentId })
    .where(eq(ordersTable.id, orderId))
    .returning();

  await db.insert(orderTrackingTable).values({ orderId, status: "confirmed" });

  // Clear cart
  const sessionId = `user_${req.userId}`;
  await db.delete(cartItemsTable).where(eq(cartItemsTable.sessionId, sessionId));

  const orderResponse = await buildOrderResponse(updated);

  // Fire notifications
  const [customer] = await db.select().from(usersTable).where(eq(usersTable.id, req.userId!)).limit(1);
  if (customer) {
    const notifPayload: NotificationPayload = {
      orderId: updated.id,
      customerName: customer.name,
      customerEmail: customer.email,
      customerPhone: customer.phone,
      status: "confirmed",
      items: orderResponse.items.map((i) => ({
        productName: i.productName,
        quantity: i.quantity,
        weight: i.weight,
        cut: i.cut,
        unitPrice: i.unitPrice,
        totalPrice: i.totalPrice,
      })),
      subtotal: updated.subtotal,
      deliveryCharge: updated.deliveryCharge,
      packingCharge: updated.packingCharge,
      gst: updated.gst,
      discount: updated.discount,
      total: updated.total,
      deliveryDate: updated.deliveryDate,
      deliverySlot: updated.deliverySlot,
      paymentMethod: updated.paymentMethod,
    };
    sendOrderNotifications(notifPayload).catch(() => {});
  }

  res.json(orderResponse);
});

// ── POST /payments/webhook ────────────────────────────────────────────────────
// Razorpay webhook — raw body needed for signature verification.
// Mounted BEFORE express.json(), so body arrives as Buffer via express.raw().
router.post("/payments/webhook", async (req, res): Promise<void> => {
  const signature = req.headers["x-razorpay-signature"] as string | undefined;

  if (!signature) {
    res.status(400).json({ error: "Missing signature header" });
    return;
  }

  const rawBody = typeof req.body === "string" ? req.body : JSON.stringify(req.body);

  const valid = verifyWebhookSignature(rawBody, signature);
  if (!valid) {
    res.status(400).json({ error: "Invalid webhook signature" });
    return;
  }

  let payload: any;
  try {
    payload = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
  } catch {
    res.status(400).json({ error: "Invalid JSON body" });
    return;
  }

  const event = payload?.event as string | undefined;

  if (event === "payment.captured") {
    const razorpayPaymentId = payload?.payload?.payment?.entity?.id as string | undefined;
    const razorpayOrderId = payload?.payload?.payment?.entity?.order_id as string | undefined;

    if (razorpayOrderId) {
      // Find matching order
      const [order] = await db
        .select()
        .from(ordersTable)
        .where(eq(ordersTable.razorpayOrderId, razorpayOrderId))
        .limit(1);

      if (order && order.status === "placed") {
        await db
          .update(ordersTable)
          .set({ status: "confirmed", razorpayPaymentId: razorpayPaymentId ?? null })
          .where(eq(ordersTable.id, order.id));

        // Idempotent: check if tracking already has "confirmed"
        const existingTracking = await db
          .select()
          .from(orderTrackingTable)
          .where(and(eq(orderTrackingTable.orderId, order.id), eq(orderTrackingTable.status, "confirmed")))
          .limit(1);

        if (existingTracking.length === 0) {
          await db.insert(orderTrackingTable).values({ orderId: order.id, status: "confirmed" });
          // Clear cart (belt-and-suspenders: verify endpoint may have already done it)
          const sessionId = `user_${order.userId}`;
          await db.delete(cartItemsTable).where(eq(cartItemsTable.sessionId, sessionId));
        }
      }
    }
  }

  if (event === "payment.failed") {
    const razorpayOrderId = payload?.payload?.payment?.entity?.order_id as string | undefined;
    if (razorpayOrderId) {
      const [order] = await db
        .select()
        .from(ordersTable)
        .where(eq(ordersTable.razorpayOrderId, razorpayOrderId))
        .limit(1);

      if (order && order.status === "placed") {
        await db
          .update(ordersTable)
          .set({ status: "cancelled" })
          .where(eq(ordersTable.id, order.id));

        await db.insert(orderTrackingTable).values({ orderId: order.id, status: "cancelled" });
      }
    }
  }

  res.json({ received: true });
});

export default router;
