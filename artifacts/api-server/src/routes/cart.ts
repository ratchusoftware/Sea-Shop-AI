import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, cartItemsTable, productsTable, couponsTable } from "@workspace/db";
import { optionalAuth } from "../lib/auth";

const router: IRouter = Router();

function getSessionId(req: { cookies?: Record<string, string>; headers: Record<string, string | string[] | undefined>; userId?: number }): string {
  // Use userId as session key if logged in, else a header-based session
  if (req.userId) return `user_${req.userId}`;
  const sid = req.headers["x-session-id"];
  return typeof sid === "string" ? sid : "guest";
}

async function buildCart(sessionId: string) {
  const items = await db
    .select({ ci: cartItemsTable, p: productsTable })
    .from(cartItemsTable)
    .leftJoin(productsTable, eq(cartItemsTable.productId, productsTable.id))
    .where(eq(cartItemsTable.sessionId, sessionId));

  const cartItems = items.map((row) => ({
    id: row.ci.id,
    productId: row.ci.productId,
    productName: row.p?.name ?? "",
    productImage: row.p?.images?.[0] ?? null,
    quantity: row.ci.quantity,
    weight: row.ci.weight,
    cut: row.ci.cut,
    addons: row.ci.addons,
    unitPrice: row.ci.unitPrice,
    totalPrice: row.ci.unitPrice * row.ci.quantity,
  }));

  const subtotal = cartItems.reduce((s, i) => s + i.totalPrice, 0);
  const deliveryCharge = subtotal > 500 ? 0 : 49;
  const packingCharge = cartItems.length > 0 ? 15 : 0;
  const gst = Math.round(subtotal * 0.05 * 100) / 100;
  const discount = 0;
  const total = Math.round((subtotal + deliveryCharge + packingCharge + gst - discount) * 100) / 100;
  const itemCount = cartItems.reduce((s, i) => s + i.quantity, 0);

  return {
    items: cartItems,
    subtotal: Math.round(subtotal * 100) / 100,
    deliveryCharge,
    packingCharge,
    gst,
    discount,
    couponCode: null,
    total,
    itemCount,
    estimatedDelivery: "2-4 hours",
  };
}

router.get("/cart", optionalAuth, async (req, res): Promise<void> => {
  const sessionId = getSessionId(req as Parameters<typeof getSessionId>[0]);
  res.json(await buildCart(sessionId));
});

router.delete("/cart", optionalAuth, async (req, res): Promise<void> => {
  const sessionId = getSessionId(req as Parameters<typeof getSessionId>[0]);
  await db.delete(cartItemsTable).where(eq(cartItemsTable.sessionId, sessionId));
  res.json({ message: "Cart cleared" });
});

router.post("/cart/items", optionalAuth, async (req, res): Promise<void> => {
  const sessionId = getSessionId(req as Parameters<typeof getSessionId>[0]);
  const { productId, quantity, weight, cut, addons } = req.body;
  if (!productId || !weight || !cut) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }
  const [product] = await db.select().from(productsTable).where(eq(productsTable.id, productId)).limit(1);
  if (!product) { res.status(404).json({ error: "Product not found" }); return; }

  const unitPrice = product.offerPrice ?? product.price;

  // Check if same product+cut+weight already in cart
  const [existing] = await db.select().from(cartItemsTable)
    .where(and(
      eq(cartItemsTable.sessionId, sessionId),
      eq(cartItemsTable.productId, productId),
      eq(cartItemsTable.cut, cut),
      eq(cartItemsTable.weight, weight),
    )).limit(1);

  if (existing) {
    await db.update(cartItemsTable)
      .set({ quantity: existing.quantity + (parseInt(String(quantity), 10) || 1) })
      .where(eq(cartItemsTable.id, existing.id));
  } else {
    await db.insert(cartItemsTable).values({
      sessionId,
      userId: req.userId,
      productId,
      quantity: parseInt(String(quantity), 10) || 1,
      weight,
      cut,
      addons: addons ?? [],
      unitPrice,
    });
  }

  res.status(201).json(await buildCart(sessionId));
});

router.patch("/cart/items/:id", optionalAuth, async (req, res): Promise<void> => {
  const sessionId = getSessionId(req as Parameters<typeof getSessionId>[0]);
  const id = parseInt(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id, 10);
  const { quantity, weight, cut, addons } = req.body;
  const updates: Record<string, unknown> = {};
  if (quantity !== undefined) updates.quantity = parseInt(String(quantity), 10);
  if (weight !== undefined) updates.weight = weight;
  if (cut !== undefined) updates.cut = cut;
  if (addons !== undefined) updates.addons = addons;
  await db.update(cartItemsTable).set(updates).where(and(eq(cartItemsTable.id, id), eq(cartItemsTable.sessionId, sessionId)));
  res.json(await buildCart(sessionId));
});

router.delete("/cart/items/:id", optionalAuth, async (req, res): Promise<void> => {
  const sessionId = getSessionId(req as Parameters<typeof getSessionId>[0]);
  const id = parseInt(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id, 10);
  await db.delete(cartItemsTable).where(and(eq(cartItemsTable.id, id), eq(cartItemsTable.sessionId, sessionId)));
  res.json(await buildCart(sessionId));
});

router.post("/cart/coupon", optionalAuth, async (req, res): Promise<void> => {
  const { code } = req.body;
  if (!code) { res.status(400).json({ error: "Coupon code required" }); return; }

  const [coupon] = await db.select().from(couponsTable).where(eq(couponsTable.code, code.toUpperCase())).limit(1);
  if (!coupon || !coupon.isActive) {
    res.status(400).json({ error: "Invalid or expired coupon" });
    return;
  }

  // For now just return a modified cart with discount note
  const sessionId = getSessionId(req as Parameters<typeof getSessionId>[0]);
  const cart = await buildCart(sessionId);
  const discount = coupon.discountPercent
    ? Math.round(cart.subtotal * coupon.discountPercent / 100 * 100) / 100
    : (coupon.discountFlat ?? 0);
  cart.discount = discount;
  cart.couponCode = code.toUpperCase();
  cart.total = Math.max(0, Math.round((cart.subtotal + cart.deliveryCharge + cart.packingCharge + cart.gst - discount) * 100) / 100);
  res.json(cart);
});

export default router;
