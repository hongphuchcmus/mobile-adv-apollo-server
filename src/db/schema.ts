import {
  integer,
  primaryKey,
  real,
  sqliteTable,
  text,
} from "drizzle-orm/sqlite-core";

export const users = sqliteTable("users", {
  id: integer().primaryKey(),
  name: text().notNull(),
  email: text().notNull().unique(),
  password: text().notNull(),
  role: text().notNull().default("CUSTOMER"),
});

export const products = sqliteTable("products", {
  id: integer().primaryKey(),
  name: text().notNull(),
  description: text().notNull(),
  price: real().notNull(),
});

export const carts = sqliteTable(
  "carts",
  {
    userId: integer()
      .notNull()
      .references(() => users.id),
    productId: integer()
      .notNull()
      .references(() => products.id),
    count: integer().notNull(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.productId] })],
);
