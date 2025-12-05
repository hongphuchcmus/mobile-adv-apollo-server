import { eq } from "drizzle-orm";
import { GraphQLError } from "graphql";
import { db } from "../db/index.js";
import { carts, products, users } from "../db/schema.js";
import { QueryResolvers } from "../generated/graphql.js";

const queries: QueryResolvers = {
  users: async (_parent, _args, context) => {
    if (context.user && context.user.role == "ADMIN") {
      return await db
        .select({
          id: users.id,
          name: users.name,
          email: users.email,
        })
        .from(users);
    } else {
      throw new GraphQLError("Unauthorized", {
        extensions: { code: "UNAUTHORIZED", http: { status: 401 } },
      });
    }
  },
  user: async (_parent, args, context) => {
    if (context.user && context.user.id == args.id) {
      const res = await db
        .select({
          id: users.id,
          name: users.name,
          email: users.email,
        })
        .from(users)
        .where(eq(users.id, args.id));
      if (res.length == 0) {
        return null;
      }
      return res[0];
    } else {
      throw new GraphQLError("Unauthorized", {
        extensions: { code: "UNAUTHORIZED", http: { status: 401 } },
      });
    }
  },
  cart: async (_parent, args, context) => {
    if (
      context.user &&
      (context.user.role == "ADMIN" ||
        (context.user.role == "CUSTOMER" && context.user.id == args.userId))
    ) {
      const res = await db
        .select({
          userId: carts.userId,
          email: users.email,
          name: users.name,
          productId: products.id,
          productName: products.name,
          productDescription: products.description,
          productPrice: products.price,
          cartItemCount: carts.count,
        })
        .from(carts)
        .innerJoin(users, eq(carts.userId, users.id))
        .innerJoin(products, eq(carts.productId, products.id))
        .where(eq(users.id, args.userId));

      if (res.length == 0) {
        return null;
      }

      return {
        owner: {
          id: res[0].userId,
          email: res[0].email,
          name: res[0].name,
        },
        items: res.map((item) => ({
          product: {
            id: item.productId,
            name: item.productName,
            description: item.productDescription,
            price: item.productPrice,
          },
          count: item.cartItemCount,
        })),
      };
    } else {
      throw new GraphQLError("Unauthorized", {
        extensions: { code: "UNAUTHORIZED", http: { status: 401 } },
      });
    }
  },
  product: async (_parent, args, context) => {
    const res = await db
      .select({
        id: products.id,
        name: products.name,
        description: products.description,
        price: products.price,
      })
      .from(products)
      .where(eq(products.id, args.id));
    return res[0] || null;
  },
  products: async (_parent, _args, context) => {
    return await db
      .select({
        id: products.id,
        name: products.name,
        description: products.description,
        price: products.price,
      })
      .from(products);
  },
};

export default queries;
