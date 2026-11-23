import { NotFoundError } from "../lib/errors.ts";
import type { ICartRepository } from "../repositories/cart.repository.ts";
import type { IProductRepository } from "../repositories/product.repository.ts";

export type CartItemDTO = {
  id: number;
  name: string;
  description: string | null;
  price: number | null;
  image: string | null;
  quantity: number | null;
};

export type CartDTO = {
  id: number | null;
  userId: number;
  products: CartItemDTO[];
};

export interface ICartService {
  getUserCart(userId: number): Promise<CartDTO>;
  addToCart(userId: number, productId: number, quantity: number): Promise<CartDTO>;
  updateProductQuantity(userId: number, productId: number, quantity: number): Promise<CartDTO>;
  removeFromCart(userId: number, productId: number): Promise<void>;
}

export class CartService implements ICartService {
  constructor(
    private cartRepository: ICartRepository,
    private productRepository: IProductRepository,
  ) {}

  async getUserCart(userId: number): Promise<CartDTO> {
    const rows = await this.cartRepository.getCartWithProducts(userId);
    const firstItem = rows[0];

    if (!firstItem) {
      return { id: null, userId, products: [] };
    }

    return {
      id: firstItem.cartId,
      userId,
      products: rows.map((row) => ({
        id: row.productId,
        name: row.name,
        description: row.description,
        price: row.price,
        image: row.image,
        quantity: row.quantity,
      })),
    };
  }

  async addToCart(
    userId: number,
    productId: number,
    quantity: number,
  ): Promise<CartDTO> {
    const product = await this.productRepository.findById(productId);
    if (!product) {
      throw new NotFoundError("product not found");
    }

    let cart = await this.cartRepository.findCartByUserId(userId);
    if (!cart) {
      cart = await this.cartRepository.createCart(userId);
    }

    const existing = await this.cartRepository.findCartProduct(
      cart.id,
      productId,
    );

    if (existing) {
      await this.cartRepository.incrementCartProduct(
        cart.id,
        productId,
        quantity,
      );
    } else {
      await this.cartRepository.addCartProduct(cart.id, productId, quantity);
    }

    return await this.getUserCart(userId);
  }

  async updateProductQuantity(
    userId: number,
    productId: number,
    quantity: number,
  ): Promise<CartDTO> {
    const cart = await this.cartRepository.findCartByUserId(userId);
    if (!cart) {
      throw new NotFoundError("cart not found");
    }

    const updated = await this.cartRepository.updateCartProductQuantity(
      cart.id,
      productId,
      quantity,
    );
    if (!updated) {
      throw new NotFoundError("product not found in cart");
    }

    return await this.getUserCart(userId);
  }

  async removeFromCart(userId: number, productId: number): Promise<void> {
    const cart = await this.cartRepository.findCartByUserId(userId);
    if (!cart) {
      throw new NotFoundError("cart not found");
    }

    const removed = await this.cartRepository.removeCartProduct(
      cart.id,
      productId,
    );
    if (!removed) {
      throw new NotFoundError("product not found in cart");
    }
  }
}
