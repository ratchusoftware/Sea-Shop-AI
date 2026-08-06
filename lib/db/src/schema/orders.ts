import { pgTable, text, serial, timestamp, integer, real, pgEnum, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";
import { addressesTable } from "./addresses";
import { productsTable } from "./products";

export const orderStatusEnum = pgEnum("order_status", [
  "placed", "confirmed", "cleaning", "packing", "out_for_delivery", "delivered", "cancelled", "refunded"
]);
export const paymentMethodEnum = pgEnum("payment_method", ["cod", "upi", "card", "wallet"]);

export const ordersTable = pgTable("orders", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id),
  addressId: integer("address_id").notNull().references(() => addressesTable.id),
  status: orderStatusEnum("status").notNull().default("placed"),
  subtotal: real("subtotal").notNull(),
  deliveryCharge: real("delivery_charge").notNull().default(0),
  packingCharge: real("packing_charge").notNull().default(0),
  gst: real("gst").notNull().default(0),
  discount: real("discount").notNull().default(0),
  couponCode: text("coupon_code"),
  total: real("total").notNull(),
  paymentMethod: paymentMethodEnum("payment_method").notNull().default("cod"),
  deliverySlot: text("delivery_slot"),
  deliveryDate: date("delivery_date", { mode: "string" }),
  razorpayOrderId: text("razorpay_order_id"),
  razorpayPaymentId: text("razorpay_payment_id"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const orderItemsTable = pgTable("order_items", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id").notNull().references(() => ordersTable.id),
  productId: integer("product_id").notNull().references(() => productsTable.id),
  quantity: integer("quantity").notNull(),
  weight: text("weight").notNull(),
  cut: text("cut").notNull(),
  addons: text("addons").array().notNull().default([]),
  unitPrice: real("unit_price").notNull(),
  totalPrice: real("total_price").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const orderTrackingTable = pgTable("order_tracking", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id").notNull().references(() => ordersTable.id),
  status: orderStatusEnum("status").notNull(),
  timestamp: timestamp("timestamp", { withTimezone: true }).notNull().defaultNow(),
});

export const insertOrderSchema = createInsertSchema(ordersTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type Order = typeof ordersTable.$inferSelect;

export const insertOrderItemSchema = createInsertSchema(orderItemsTable).omit({ id: true, createdAt: true });
export type InsertOrderItem = z.infer<typeof insertOrderItemSchema>;
export type OrderItem = typeof orderItemsTable.$inferSelect;
