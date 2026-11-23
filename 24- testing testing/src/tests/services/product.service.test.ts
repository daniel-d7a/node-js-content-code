// Unit tests for ProductService.
// These tests mock IProductRepository so no database connection is needed.
import { beforeEach, describe, expect, it, vi } from "vitest";
import { NotFoundError } from "../../lib/errors.ts";
import type { IProductRepository } from "../../repositories/product.repository.ts";
import { ProductService } from "../../services/product.service.ts";

describe("ProductService", () => {
  let mockProductRepo: IProductRepository;
  let productService: ProductService;

  const sampleProduct = {
    id: 1,
    name: "Keyboard",
    description: "Mechanical keyboard",
    image: "https://example.com/kb.png",
    price: 99.99,
  };

  // Reset all mock functions before each test.
  beforeEach(() => {
    mockProductRepo = {
      findAll: vi.fn(),
      findById: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    };
    productService = new ProductService(mockProductRepo);
  });

  it("lists products and passes optional search term", async () => {
    vi.mocked(mockProductRepo.findAll).mockResolvedValue([sampleProduct]);

    const result = await productService.listProducts("Key");

    expect(mockProductRepo.findAll).toHaveBeenCalledWith("Key");
    expect(result).toEqual([sampleProduct]);
  });

  it("returns product by id", async () => {
    vi.mocked(mockProductRepo.findById).mockResolvedValue(sampleProduct);

    const result = await productService.getProductById(1);

    expect(result).toEqual(sampleProduct);
  });

  it("throws NotFoundError when product id does not exist", async () => {
    vi.mocked(mockProductRepo.findById).mockResolvedValue(null);

    await expect(productService.getProductById(999)).rejects.toThrow(
      NotFoundError,
    );
  });

  it("creates a product", async () => {
    vi.mocked(mockProductRepo.create).mockResolvedValue(sampleProduct);

    const result = await productService.createProduct({
      name: "Keyboard",
      description: "Mechanical keyboard",
      price: 99.99,
    });

    expect(result).toEqual(sampleProduct);
  });

  it("updates an existing product", async () => {
    const updated = { ...sampleProduct, price: 79.99 };
    vi.mocked(mockProductRepo.update).mockResolvedValue(updated);

    const result = await productService.updateProduct(1, { price: 79.99 });

    expect(result).toEqual(updated);
  });

  it("throws NotFoundError when updating a missing product", async () => {
    vi.mocked(mockProductRepo.update).mockResolvedValue(null);

    await expect(
      productService.updateProduct(999, { price: 79.99 }),
    ).rejects.toThrow(NotFoundError);
  });

  it("deletes an existing product", async () => {
    vi.mocked(mockProductRepo.delete).mockResolvedValue(true);

    await expect(productService.deleteProduct(1)).resolves.toBeUndefined();
  });

  it("throws NotFoundError when deleting a missing product", async () => {
    vi.mocked(mockProductRepo.delete).mockResolvedValue(false);

    await expect(productService.deleteProduct(999)).rejects.toThrow(
      NotFoundError,
    );
  });
});
