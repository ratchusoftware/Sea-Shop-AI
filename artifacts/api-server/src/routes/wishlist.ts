import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, wishlistTable, productsTable, categoriesTable } from "@workspace/db";
import { requireAuth } from "../lib/auth";

const router: IRouter = Router();

router.get("/wishlist", requireAuth, async (req, res): Promise<void> => {
  const rows = await db
    .select({ w: wishlistTable, p: productsTable, c: categoriesTable })
    .from(wishlistTable)
    .leftJoin(productsTable, eq(wishlistTable.productId, productsTable.id))
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(eq(wishlistTable.userId, req.userId!));

  res.json(rows.map((r) => ({
    id: r.w.id,
    productId: r.w.productId,
    product: r.p ? { ...r.p, categoryName: r.c?.name ?? null, rating: 0, reviewCount: 0 } : null,
  })));
});

router.post("/wishlist", requireAuth, async (req, res): Promise<void> => {
  const { productId } = req.body;
  if (!productId) { res.status(400).json({ error: "productId required" }); return; }

  const existing = await db.select().from(wishlistTable)
    .where(and(eq(wishlistTable.userId, req.userId!), eq(wishlistTable.productId, productId))).limit(1);
  if (existing.length > 0) {
    res.status(201).json({ id: existing[0].id, productId });
    return;
  }

  const [w] = await db.insert(wishlistTable).values({ userId: req.userId!, productId }).returning();
  const [p] = await db.select({ p: productsTable, c: categoriesTable })
    .from(productsTable)
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(eq(productsTable.id, productId)).limit(1);

  res.status(201).json({
    id: w.id,
    productId: w.productId,
    product: p?.p ? { ...p.p, categoryName: p.c?.name ?? null, rating: 0, reviewCount: 0 } : null,
  });
});

router.delete("/wishlist/:productId", requireAuth, async (req, res): Promise<void> => {
  const productId = parseInt(Array.isArray(req.params.productId) ? req.params.productId[0] : req.params.productId, 10);
  await db.delete(wishlistTable)
    .where(and(eq(wishlistTable.userId, req.userId!), eq(wishlistTable.productId, productId)));
  res.json({ message: "Removed from wishlist" });
});

export default router;
