import { and, eq, sql } from "drizzle-orm";
import type { AppDatabase } from "../db/index.ts";
import { cartProduct, carts, products, type Cart } from "../db/schema.ts";

export type CartProductRow = {
  cartId: number;
  productId: number;
  name: string;
  description: string | null;
  price: number | null;
  image: string | null;
  quantity: number | null;
};

export interface ICartRepository {
  getCartWithProducts(userId: number): Promise<CartProductRow[]>;
  findCartByUserId(userId: number): Promise<Cart | null>;
  createCart(userId: number): Promise<Cart>;
  findCartProduct(cartId: number, productId: number): Promise<{ quantity: number | null } | null>;
  addCartProduct(cartId: number, productId: number, quantity: number): Promise<void>;
  incrementCartProduct(cartId: number, productId: number, quantity: number): Promise<void>;
  updateCartProductQuantity(cartId: number, productId: number, quantity: number): Promise<boolean>;
  removeCartProduct(cartId: number, productId: number): Promise<boolean>;
}

export class CartRepository implements ICartRepository {
  constructor(private db: AppDatabase) {}

  async getCartWithProducts(userId: number): Promise<CartProductRow[]> {
    return await this.db
      .select({
        cartId: carts.id,
        productId: products.id,
        name: products.name,
        description: products.description,
        price: products.price,
        image: products.image,
        quantity: cartProduct.quantity,
      })
      .from(carts)
      .innerJoin(cartProduct, eq(carts.id, cartProduct.cartId))
      .innerJoin(products, eq(cartProduct.productId, products.id))
      .where(eq(carts.user_id, userId));
  }

  async findCartByUserId(userId: number): Promise<Cart | null> {
    const [cart] = await this.db
      .select()
      .from(carts)
      .where(eq(carts.user_id, userId))
      .limit(1);

    return cart ?? null;
  }

  async createCart(userId: number): Promise<Cart> {
    const [cart] = await this.db
      .insert(carts)
      .values({ user_id: userId })
      .returning();

    if (!cart) {
      throw new Error("Failed to create cart");
    }
    return cart;
  }

  async findCartProduct(cartId: number, productId: number) {
    const [existing] = await this.db
      .select({ quantity: cartProduct.quantity })
      .from(cartProduct)
      .where(
        and(
          eq(cartProduct.cartId, cartId),
          eq(cartProduct.productId, productId),
        ),
      )
      .limit(1);

    return existing ?? null;
  }

  async addCartProduct(cartId: number, productId: number, quantity: number): Promise<void> {
    await this.db.insert(cartProduct).values({
      cartId,
      productId,
      quantity,
    });
  }

  async incrementCartProduct(cartId: number, productId: number, quantity: number): Promise<void> {
    await this.db
      .update(cartProduct)
      .set({ quantity: sql`${cartProduct.quantity} + ${quantity}` })
      .where(
        and(
          eq(cartProduct.cartId, cartId),
          eq(cartProduct.productId, productId),
        ),
      );
  }

  async updateCartProductQuantity(cartId: number, productId: number, quantity: number): Promise<boolean> {
    const updated = await this.db
      .update(cartProduct)
      .set({ quantity })
      .where(
        and(
          eq(cartProduct.cartId, cartId),
          eq(cartProduct.productId, productId),
        ),
      )
      .returning();

    return updated.length > 0;
  }

  async removeCartProduct(cartId: number, productId: number): Promise<boolean> {
    const deleted = await this.db
      .delete(cartProduct)
      .where(
        and(
          eq(cartProduct.cartId, cartId),
          eq(cartProduct.productId, productId),
        ),
      )
      .returning();

    return deleted.length > 0;
  }
}
