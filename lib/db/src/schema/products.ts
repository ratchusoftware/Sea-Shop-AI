import { pgTable, text, serial, timestamp, boolean, integer, real, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { categoriesTable } from "./categories";

export const stockStatusEnum = pgEnum("stock_status", ["in_stock", "low_stock", "out_of_stock"]);

export const productsTable = pgTable("products", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description"),
  scientificName: text("scientific_name"),
  origin: text("origin"),
  categoryId: integer("category_id").notNull().references(() => categoriesTable.id),
  price: real("price").notNull(),
  offerPrice: real("offer_price"),
  unit: text("unit").notNull().default("kg"),
  stockStatus: stockStatusEnum("stock_status").notNull().default("in_stock"),
  stockQuantity: integer("stock_quantity").notNull().default(100),
  isFeatured: boolean("is_featured").notNull().default(false),
  isBestSeller: boolean("is_best_seller").notNull().default(false),
  isTodaysCatch: boolean("is_todays_catch").notNull().default(false),
  isActive: boolean("is_active").notNull().default(true),
  images: text("images").array().notNull().default([]),
  availableCuts: text("available_cuts").array().notNull().default([]),
  availableWeights: text("available_weights").array().notNull().default([]),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertProductSchema = createInsertSchema(productsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertProduct = z.infer<typeof insertProductSchema>;
export type Product = typeof productsTable.$inferSelect;
