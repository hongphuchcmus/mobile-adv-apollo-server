import { and, eq } from "drizzle-orm";
import { signToken } from "../auth/index.js";
import { db } from "../db/index.js";
import { carts, products, users } from "../db/schema.js";
import { MutationResolvers } from "../generated/graphql.js";

const mutations: MutationResolvers = {
  login: async (_parent, args) => {
    try {
      const res = await db
        .select({
          id: users.id,
          name: users.name,
          email: users.email,
          role: users.role,
        })
        .from(users)
        .where(
          and(eq(users.email, args.email), eq(users.password, args.password)),
        );

      if (res.length == 0) {
        return {
          success: false,
          message: "Invalid email or password",
        };
      }

      return {
        success: true,
        message: "Login successful",
        token: signToken(res[0]),
        user: {
          id: res[0].id,
          name: res[0].name,
          email: res[0].email,
          role: res[0].role,
        },
      };
    } catch (error) {
      console.error("Error during login:", error);
      return {
        success: false,
        message: "Login failed due to server error",
      };
    }
  },
  addToCart: async (_parent, args, context) => {
    try {
      if (
        context.user &&
        context.user.role == "CUSTOMER" &&
        context.user.id == args.userId
      ) {
        // Check if the cart item already exists
        const res = await db
          .select()
          .from(carts)
          .where(
            and(
              eq(carts.userId, args.userId),
              eq(carts.productId, args.productId),
            ),
          )
          .limit(1);
        const existingCartItem = res[0] ?? null;
        if (existingCartItem) {
          // If it exists, update the count
          await db
            .update(carts)
            .set({
              count: existingCartItem.count + args.count,
            })
            .where(
              and(
                eq(carts.userId, args.userId),
                eq(carts.productId, args.productId),
              ),
            );

          return {
            success: true,
            message: `${args.count} items added to cart successfully`,
          };
        }

        // If it doesn't exist, insert a new cart item
        await db.insert(carts).values({
          userId: args.userId,
          productId: args.productId,
          count: args.count,
        });

        const updt = await db
          .select({
            userId: users.id,
            userName: users.name,
            userEmail: users.email,
            productId: carts.productId,
            productName: products.name,
            productPrice: products.price,
            productDescription: products.description,
            count: carts.count,
          })
          .from(carts)
          .innerJoin(products, eq(carts.productId, products.id))
          .innerJoin(users, eq(carts.userId, users.id))
          .where(eq(carts.userId, args.userId));

        if (updt.length == 0) {
          return {
            success: false,
            message: "Failed to retrieve updated cart",
          };
        }
        return {
          success: true,
          message: `${args.count} items added to cart successfully`,
          updatedCart: {
            owner: {
              id: updt[0].userId,
              name: updt[0].userName,
              email: updt[0].userEmail,
            },
            items: updt.map((item) => ({
              product: {
                id: item.productId,
                name: item.productName,
                description: item.productDescription,
                price: item.productPrice,
              },
              count: item.count,
            })),
          },
        };
      }

      return {
        success: false,
        message: "Unauthorized to add items to cart",
      };
    } catch (error) {
      console.error("Error adding to cart:", error);

      return {
        success: false,
        message: "Failed to add items to cart",
      };
    }
  },
  removeFromCart: async (_parent, args, context) => {
    try {
      if (
        context.user &&
        context.user.role == "CUSTOMER" &&
        context.user.id == args.userId
      ) {
        const existingCartItem = await db
          .select()
          .from(carts)
          .where(
            and(
              eq(carts.userId, args.userId),
              eq(carts.productId, args.productId),
            ),
          );
        if (existingCartItem.length == 0) {
          return {
            success: false,
            message: "No such item in cart to remove",
          };
        }

        const res = await db
          .update(carts)
          .set({ count: existingCartItem[0].count - args.count })
          .where(
            and(
              eq(carts.userId, args.userId),
              eq(carts.productId, args.productId),
            ),
          )
          .limit(1)
          .returning({
            newCount: carts.count,
          });

        if (res.length == 0) {
          return {
            success: false,
            message: "No such item in cart to remove",
          };
        }

        if (res[0].newCount <= 0) {
          await db
            .delete(carts)
            .where(
              and(
                eq(carts.userId, args.userId),
                eq(carts.productId, args.productId),
              ),
            );
        }

        return {
          success: true,
          message: `Removed ${args.count} item from cart successfully`,
        };
      }

      return {
        success: false,
        message: "Unauthorized to remove items from cart",
      };
    } catch (error) {
      console.error("Error removing from cart:", error);

      return {
        success: false,
        message: "Failed to remove item from cart",
      };
    }
  },
  clearCart: async (_parent, args) => {
    try {
      const res = await db
        .delete(carts)
        .where(eq(carts.userId, args.userId))
        .returning({
          deletedProductId: carts.productId,
        });

      if (res.length === 0) {
        return {
          success: false,
          message: "No items in cart to clear",
        };
      }
      return {
        success: true,
        message: `Cart cleared successfully`,
      };
    } catch (error) {
      console.error("Error clearing cart:", error);
      return {
        success: false,
        message: `Failed to clear cart`,
      };
    }
  },
  changeEmail: async (_parent, args, context) => {
    try {
      if (context.user && context.user.id == args.userId) {
        await db
          .update(users)
          .set({ email: args.newEmail })
          .where(eq(users.id, args.userId));

        return {
          success: true,
          message: `Email changed successfully`,
        };
      }

      return {
        success: false,
        message: "Unauthorized to change email",
      };
    } catch (error) {
      console.error("Error changing email:", error);
      return {
        success: false,
        message: "Failed to change email",
      };
    }
  },
  changeUsername: async (_parent, args, context) => {
    try {
      if (context.user && context.user.id == args.userId) {
        await db
          .update(users)
          .set({ name: args.newUsername })
          .where(eq(users.id, args.userId));

        return {
          success: true,
          message: `Username changed successfully`,
        };
      }

      return {
        success: false,
        message: "Unauthorized to change username",
      };
    } catch (error) {
      console.error("Error changing username:", error);

      return {
        success: false,
        message: "Failed to change username",
      };
    }
  },
};

export default mutations;
