import { eq, sql } from "drizzle-orm";
import type { AppDatabase } from "../db/index.ts";
import { cartProduct, carts, orderProduct, orders, products } from "../db/schema.ts";

export type OrderRow = {
  orderId: number;
  userId: number;
  status: string | null;
  createdAt: Date | null;
  productId: number;
  name: string;
  description: string | null;
  image: string | null;
  price: number;
  quantity: number | null;
  lineTotal: number;
};

export type CreatedOrderResult = {
  id: number;
  userId: number;
  status: string | null;
  createdAt: Date | null;
  total: number;
  products: {
    id: number;
    name: string;
    description: string | null;
    price: number | null;
    image: string | null;
    quantity: number | null;
  }[];
};

export interface IOrderRepository {
  findOrdersByUserId(userId: number): Promise<OrderRow[]>;
  createOrderFromCart(userId: number): Promise<CreatedOrderResult | null>;
}

export class OrderRepository implements IOrderRepository {
  constructor(private db: AppDatabase) {}

  async findOrdersByUserId(userId: number): Promise<OrderRow[]> {
    return await this.db
      .select({
        orderId: orders.id,
        userId: orders.user_id,
        status: orders.status,
        createdAt: orders.created_at,
        productId: products.id,
        name: products.name,
        description: products.description,
        image: products.image,
        price: orderProduct.price,
        quantity: orderProduct.quantity,
        lineTotal: sql`order_product.price * order_product.quantity`.mapWith(
          Number,
        ),
      })
      .from(orders)
      .innerJoin(orderProduct, eq(orderProduct.orderId, orders.id))
      .innerJoin(products, eq(orderProduct.productId, products.id))
      .where(eq(orders.user_id, userId));
  }

  async createOrderFromCart(userId: number): Promise<CreatedOrderResult | null> {
    return await this.db.transaction(async (tx) => {
      const rows = await tx
        .select({
          cartId: carts.id,
          productId: products.id,
          name: products.name,
          description: products.description,
          image: products.image,
          price: products.price,
          quantity: cartProduct.quantity,
        })
        .from(carts)
        .innerJoin(cartProduct, eq(carts.id, cartProduct.cartId))
        .innerJoin(products, eq(cartProduct.productId, products.id))
        .where(eq(carts.user_id, userId));

      if (rows.length === 0) {
        return null;
      }

      const firstRow = rows[0];
      if (!firstRow) {
        return null;
      }

      const total = Number(
        rows
          .reduce((sum, row) => sum + (row.price ?? 0) * (row.quantity ?? 0), 0)
          .toFixed(2),
      );

      const [order] = await tx
        .insert(orders)
        .values({ user_id: userId })
        .returning();

      if (!order) {
        throw new Error("Failed to create order");
      }

      await tx.insert(orderProduct).values(
        rows.map((row) => ({
          orderId: order.id,
          productId: row.productId,
          quantity: row.quantity,
          price: row.price ?? 0,
        })),
      );

      await tx.delete(cartProduct).where(eq(cartProduct.cartId, firstRow.cartId));

      return {
        id: order.id,
        userId: order.user_id,
        products: rows.map((row) => ({
          id: row.productId,
          name: row.name,
          description: row.description,
          price: row.price,
          image: row.image,
          quantity: row.quantity,
        })),
        total,
        status: order.status,
        createdAt: order.created_at,
      };
    });
  }
}
