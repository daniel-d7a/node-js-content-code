// Unit tests for CartService.
// CartService depends on two interfaces: ICartRepository and IProductRepository.
import { beforeEach, describe, expect, it, vi } from "vitest";
import { NotFoundError } from "../../lib/errors.ts";
import type { ICartRepository } from "../../repositories/cart.repository.ts";
import type { IProductRepository } from "../../repositories/product.repository.ts";
import { CartService } from "../../services/cart.service.ts";

describe("CartService", () => {
  let mockCartRepo: ICartRepository;
  let mockProductRepo: IProductRepository;
  let cartService: CartService;

  const sampleProduct = {
    id: 10,
    name: "Mouse",
    description: "Gaming mouse",
    price: 50,
    image: "img.png",
  };

  // Build fresh mocks for both repositories before each test.
  beforeEach(() => {
    mockCartRepo = {
      getCartWithProducts: vi.fn(),
      findCartByUserId: vi.fn(),
      createCart: vi.fn(),
      findCartProduct: vi.fn(),
      addCartProduct: vi.fn(),
      incrementCartProduct: vi.fn(),
      updateCartProductQuantity: vi.fn(),
      removeCartProduct: vi.fn(),
    };
    mockProductRepo = {
      findAll: vi.fn(),
      findById: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    };
    cartService = new CartService(mockCartRepo, mockProductRepo);
  });

  it("returns empty cart structure when user has no cart items", async () => {
    vi.mocked(mockCartRepo.getCartWithProducts).mockResolvedValue([]);

    const result = await cartService.getUserCart(5);

    expect(result).toEqual({ id: null, userId: 5, products: [] });
  });

  it("creates cart and adds product when user has no cart yet", async () => {
    // Arrange: product exists, user has no cart yet, and product is not in cart.
    vi.mocked(mockProductRepo.findById).mockResolvedValue(sampleProduct);
    vi.mocked(mockCartRepo.findCartByUserId).mockResolvedValue(null);
    vi.mocked(mockCartRepo.createCart).mockResolvedValue({ id: 3, user_id: 5 });
    vi.mocked(mockCartRepo.findCartProduct).mockResolvedValue(null);
    vi.mocked(mockCartRepo.getCartWithProducts).mockResolvedValue([
      {
        cartId: 3,
        productId: 10,
        name: "Mouse",
        description: "Gaming mouse",
        price: 50,
        image: "img.png",
        quantity: 2,
      },
    ]);

    // Act: add product 10 with quantity 2 for user 5.
    const result = await cartService.addToCart(5, 10, 2);

    // Assert: service creates a new cart and inserts the product.
    expect(mockCartRepo.createCart).toHaveBeenCalledWith(5);
    expect(mockCartRepo.addCartProduct).toHaveBeenCalledWith(3, 10, 2);
    expect(result.id).toBe(3);
    expect(result.products).toHaveLength(1);
  });

  it("increments quantity when product already exists in cart", async () => {
    // Arrange: user already has a cart that contains product 10.
    vi.mocked(mockProductRepo.findById).mockResolvedValue(sampleProduct);
    vi.mocked(mockCartRepo.findCartByUserId).mockResolvedValue({ id: 3, user_id: 5 });
    vi.mocked(mockCartRepo.findCartProduct).mockResolvedValue({ quantity: 1 });
    vi.mocked(mockCartRepo.getCartWithProducts).mockResolvedValue([]);

    // Act: add 2 more of product 10.
    await cartService.addToCart(5, 10, 2);

    // Assert: service increments the quantity instead of inserting a duplicate row.
    expect(mockCartRepo.incrementCartProduct).toHaveBeenCalledWith(3, 10, 2);
    expect(mockCartRepo.addCartProduct).not.toHaveBeenCalled();
  });

  it("throws NotFoundError when adding a non-existent product", async () => {
    vi.mocked(mockProductRepo.findById).mockResolvedValue(null);

    await expect(cartService.addToCart(5, 999, 1)).rejects.toThrow(
      NotFoundError,
    );
  });

  it("throws NotFoundError when updating quantity without a cart", async () => {
    vi.mocked(mockCartRepo.findCartByUserId).mockResolvedValue(null);

    await expect(cartService.updateProductQuantity(5, 10, 3)).rejects.toThrow(
      NotFoundError,
    );
  });

  it("throws NotFoundError when updating quantity for product not in cart", async () => {
    vi.mocked(mockCartRepo.findCartByUserId).mockResolvedValue({ id: 3, user_id: 5 });
    vi.mocked(mockCartRepo.updateCartProductQuantity).mockResolvedValue(false);

    await expect(cartService.updateProductQuantity(5, 10, 3)).rejects.toThrow(
      NotFoundError,
    );
  });

  it("throws NotFoundError when removing product not in cart", async () => {
    vi.mocked(mockCartRepo.findCartByUserId).mockResolvedValue({ id: 3, user_id: 5 });
    vi.mocked(mockCartRepo.removeCartProduct).mockResolvedValue(false);

    await expect(cartService.removeFromCart(5, 10)).rejects.toThrow(
      NotFoundError,
    );
  });
});
