import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, addressesTable } from "@workspace/db";
import { requireAuth } from "../lib/auth";

const router: IRouter = Router();

router.get("/addresses", requireAuth, async (req, res): Promise<void> => {
  const addrs = await db.select().from(addressesTable).where(eq(addressesTable.userId, req.userId!));
  res.json(addrs);
});

router.post("/addresses", requireAuth, async (req, res): Promise<void> => {
  const { label, fullName, phone, line1, line2, city, state, pincode, isDefault } = req.body;
  if (!fullName || !phone || !line1 || !city || !state || !pincode) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }
  // If isDefault, clear other defaults first
  if (isDefault) {
    await db.update(addressesTable).set({ isDefault: false }).where(eq(addressesTable.userId, req.userId!));
  }
  const [addr] = await db.insert(addressesTable).values({
    userId: req.userId!,
    label: label ?? "Home",
    fullName, phone, line1, line2, city, state, pincode,
    isDefault: isDefault ?? false,
  }).returning();
  res.status(201).json(addr);
});

router.patch("/addresses/:id", requireAuth, async (req, res): Promise<void> => {
  const id = parseInt(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id, 10);
  const { isDefault, ...rest } = req.body;
  if (isDefault) {
    await db.update(addressesTable).set({ isDefault: false }).where(eq(addressesTable.userId, req.userId!));
  }
  const updates = { ...rest, ...(isDefault !== undefined ? { isDefault } : {}) };
  const [addr] = await db.update(addressesTable).set(updates)
    .where(and(eq(addressesTable.id, id), eq(addressesTable.userId, req.userId!)))
    .returning();
  if (!addr) { res.status(404).json({ error: "Address not found" }); return; }
  res.json(addr);
});

router.delete("/addresses/:id", requireAuth, async (req, res): Promise<void> => {
  const id = parseInt(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id, 10);
  await db.delete(addressesTable).where(and(eq(addressesTable.id, id), eq(addressesTable.userId, req.userId!)));
  res.json({ message: "Address deleted" });
});

export default router;
