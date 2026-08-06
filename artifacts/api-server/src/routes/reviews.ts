import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, reviewsTable, usersTable } from "@workspace/db";
import { requireAuth } from "../lib/auth";

const router: IRouter = Router();

router.get("/products/:productId/reviews", async (req, res): Promise<void> => {
  const productId = parseInt(Array.isArray(req.params.productId) ? req.params.productId[0] : req.params.productId, 10);
  const rows = await db
    .select({ r: reviewsTable, u: usersTable })
    .from(reviewsTable)
    .leftJoin(usersTable, eq(reviewsTable.userId, usersTable.id))
    .where(eq(reviewsTable.productId, productId))
    .orderBy(reviewsTable.createdAt);

  res.json(rows.map((row) => ({
    id: row.r.id,
    productId: row.r.productId,
    userId: row.r.userId,
    userName: row.u?.name ?? "Anonymous",
    userAvatar: row.u?.avatar ?? null,
    rating: row.r.rating,
    comment: row.r.comment,
    createdAt: row.r.createdAt,
  })));
});

router.post("/products/:productId/reviews", requireAuth, async (req, res): Promise<void> => {
  const productId = parseInt(Array.isArray(req.params.productId) ? req.params.productId[0] : req.params.productId, 10);
  const { rating, comment } = req.body;
  if (!rating || rating < 1 || rating > 5) {
    res.status(400).json({ error: "Rating must be 1-5" });
    return;
  }
  const [rev] = await db.insert(reviewsTable).values({
    productId,
    userId: req.userId!,
    rating: parseInt(String(rating), 10),
    comment,
  }).returning();

  const [u] = await db.select().from(usersTable).where(eq(usersTable.id, req.userId!)).limit(1);
  res.status(201).json({
    id: rev.id,
    productId: rev.productId,
    userId: rev.userId,
    userName: u?.name ?? "Anonymous",
    userAvatar: u?.avatar ?? null,
    rating: rev.rating,
    comment: rev.comment,
    createdAt: rev.createdAt,
  });
});

export default router;
