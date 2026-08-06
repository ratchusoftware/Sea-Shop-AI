import { Router, type IRouter } from "express";
import { eq, and, ilike, sql, asc, desc } from "drizzle-orm";
import { db, productsTable, categoriesTable, reviewsTable } from "@workspace/db";
import { requireAuth, requireAdmin } from "../lib/auth";

const router: IRouter = Router();

function formatProduct(p: Record<string, unknown>, categoryName?: string | null, rating?: number, reviewCount?: number) {
  return {
    ...p,
    categoryName: categoryName ?? null,
    rating: rating ?? 0,
    reviewCount: reviewCount ?? 0,
  };
}

router.get("/products/featured", async (_req, res): Promise<void> => {
  const allProducts = await db
    .select({ p: productsTable, c: categoriesTable })
    .from(productsTable)
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(eq(productsTable.isActive, true));

  const todaysCatch = allProducts.filter((r) => r.p.isTodaysCatch).slice(0, 8).map((r) =>
    formatProduct(r.p as unknown as Record<string, unknown>, r.c?.name));
  const bestSellers = allProducts.filter((r) => r.p.isBestSeller).slice(0, 8).map((r) =>
    formatProduct(r.p as unknown as Record<string, unknown>, r.c?.name));
  const seasonal = allProducts.filter((r) => r.p.isFeatured).slice(0, 8).map((r) =>
    formatProduct(r.p as unknown as Record<string, unknown>, r.c?.name));
  const recentlyAdded = [...allProducts].sort((a, b) =>
    new Date(b.p.createdAt).getTime() - new Date(a.p.createdAt).getTime()
  ).slice(0, 8).map((r) => formatProduct(r.p as unknown as Record<string, unknown>, r.c?.name));

  res.json({ todaysCatch, bestSellers, seasonal, recentlyAdded });
});

router.get("/products", async (req, res): Promise<void> => {
  const page = parseInt((req.query.page as string) ?? "1", 10) || 1;
  const limit = Math.min(parseInt((req.query.limit as string) ?? "20", 10) || 20, 100);
  const offset = (page - 1) * limit;
  const categoryId = req.query.categoryId ? parseInt(req.query.categoryId as string, 10) : undefined;
  const search = req.query.search as string | undefined;
  const featured = req.query.featured === "true" ? true : undefined;
  const bestSeller = req.query.bestSeller === "true" ? true : undefined;
  const todaysCatch = req.query.todaysCatch === "true" ? true : undefined;
  const sortBy = (req.query.sortBy as string) ?? "popularity";

  const conditions = [eq(productsTable.isActive, true)];
  if (categoryId) conditions.push(eq(productsTable.categoryId, categoryId));
  if (search) conditions.push(ilike(productsTable.name, `%${search}%`));
  if (featured !== undefined) conditions.push(eq(productsTable.isFeatured, featured));
  if (bestSeller !== undefined) conditions.push(eq(productsTable.isBestSeller, bestSeller));
  if (todaysCatch !== undefined) conditions.push(eq(productsTable.isTodaysCatch, todaysCatch));

  const whereClause = and(...conditions);

  let orderBy;
  switch (sortBy) {
    case "price_asc": orderBy = asc(productsTable.price); break;
    case "price_desc": orderBy = desc(productsTable.price); break;
    case "name_asc": orderBy = asc(productsTable.name); break;
    default: orderBy = desc(productsTable.createdAt);
  }

  const [{ total }] = await db
    .select({ total: sql<number>`count(*)::int` })
    .from(productsTable)
    .where(whereClause);

  const rows = await db
    .select({ p: productsTable, c: categoriesTable })
    .from(productsTable)
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(whereClause)
    .orderBy(orderBy)
    .limit(limit)
    .offset(offset);

  const items = rows.map((r) => formatProduct(r.p as unknown as Record<string, unknown>, r.c?.name));
  res.json({ items, total, page, limit });
});

router.get("/products/:id", async (req, res): Promise<void> => {
  const id = parseInt(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id, 10);
  const [row] = await db
    .select({ p: productsTable, c: categoriesTable })
    .from(productsTable)
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(eq(productsTable.id, id))
    .limit(1);

  if (!row) { res.status(404).json({ error: "Product not found" }); return; }

  const [ratingRow] = await db
    .select({ avg: sql<number>`avg(rating)::float`, cnt: sql<number>`count(*)::int` })
    .from(reviewsTable)
    .where(eq(reviewsTable.productId, id));

  res.json(formatProduct(
    row.p as unknown as Record<string, unknown>,
    row.c?.name,
    ratingRow?.avg ?? 0,
    ratingRow?.cnt ?? 0
  ));
});

router.post("/products", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const { name, slug, categoryId, price, unit, ...rest } = req.body;
  if (!name || !slug || !categoryId || !price) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }
  const [p] = await db.insert(productsTable).values({ name, slug, categoryId, price, unit: unit ?? "kg", ...rest }).returning();
  res.status(201).json(formatProduct(p as unknown as Record<string, unknown>));
});

router.patch("/products/:id", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const id = parseInt(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id, 10);
  const [p] = await db.update(productsTable).set(req.body).where(eq(productsTable.id, id)).returning();
  if (!p) { res.status(404).json({ error: "Product not found" }); return; }
  res.json(formatProduct(p as unknown as Record<string, unknown>));
});

router.delete("/products/:id", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const id = parseInt(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id, 10);
  await db.delete(productsTable).where(eq(productsTable.id, id));
  res.json({ message: "Product deleted" });
});

export default router;
