import type { Product } from "../db/schema.ts";
import { NotFoundError } from "../lib/errors.ts";
import type {
  CreateProductInput,
  IProductRepository,
  UpdateProductInput,
} from "../repositories/product.repository.ts";

export interface IProductService {
  listProducts(search?: string): Promise<Product[]>;
  getProductById(id: number): Promise<Product>;
  createProduct(data: CreateProductInput): Promise<Product>;
  updateProduct(id: number, data: UpdateProductInput): Promise<Product>;
  deleteProduct(id: number): Promise<void>;
}

export class ProductService implements IProductService {
  constructor(private productRepository: IProductRepository) {}

  async listProducts(search?: string): Promise<Product[]> {
    return await this.productRepository.findAll(search);
  }

  async getProductById(id: number): Promise<Product> {
    const product = await this.productRepository.findById(id);
    if (!product) {
      throw new NotFoundError("product not found");
    }
    return product;
  }

  async createProduct(data: CreateProductInput): Promise<Product> {
    return await this.productRepository.create(data);
  }

  async updateProduct(id: number, data: UpdateProductInput): Promise<Product> {
    const updated = await this.productRepository.update(id, data);
    if (!updated) {
      throw new NotFoundError("product not found");
    }
    return updated;
  }

  async deleteProduct(id: number): Promise<void> {
    const deleted = await this.productRepository.delete(id);
    if (!deleted) {
      throw new NotFoundError("product not found");
    }
  }
}
