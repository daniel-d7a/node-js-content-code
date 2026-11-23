import { eq, ilike, or } from "drizzle-orm";
import type { AppDatabase } from "../db/index.ts";
import { products, type Product } from "../db/schema.ts";

export type CreateProductInput = {
  name: string;
  description: string;
  price: number;
  image?: string | null | undefined;
};

export type UpdateProductInput = {
  name?: string | undefined;
  description?: string | undefined;
  price?: number | undefined;
  image?: string | null | undefined;
};

export interface IProductRepository {
  findAll(search?: string): Promise<Product[]>;
  findById(id: number): Promise<Product | null>;
  create(data: CreateProductInput): Promise<Product>;
  update(id: number, data: UpdateProductInput): Promise<Product | null>;
  delete(id: number): Promise<boolean>;
}

export class ProductRepository implements IProductRepository {
  constructor(private db: AppDatabase) {}

  async findAll(search?: string): Promise<Product[]> {
    const query = this.db
      .select({
        id: products.id,
        name: products.name,
        description: products.description,
        image: products.image,
        price: products.price,
      })
      .from(products);

    if (search) {
      const pattern = `%${search}%`;
      return await query.where(
        or(ilike(products.name, pattern), ilike(products.description, pattern)),
      );
    }

    return await query;
  }

  async findById(id: number): Promise<Product | null> {
    const [product] = await this.db
      .select({
        id: products.id,
        name: products.name,
        description: products.description,
        image: products.image,
        price: products.price,
      })
      .from(products)
      .where(eq(products.id, id))
      .limit(1);

    return product ?? null;
  }

  async create(data: CreateProductInput): Promise<Product> {
    const [created] = await this.db
      .insert(products)
      .values({
        name: data.name,
        description: data.description,
        price: data.price,
        image: data.image ?? "",
      })
      .returning();

    if (!created) {
      throw new Error("Failed to create product");
    }
    return created;
  }

  async update(id: number, data: UpdateProductInput): Promise<Product | null> {
    const patchData: Partial<typeof products.$inferInsert> = {};
    if (data.name !== undefined) patchData.name = data.name;
    if (data.description !== undefined) patchData.description = data.description;
    if (data.price !== undefined) patchData.price = data.price;
    if (data.image !== undefined) patchData.image = data.image;

    const [updated] = await this.db
      .update(products)
      .set(patchData)
      .where(eq(products.id, id))
      .returning();

    return updated ?? null;
  }

  async delete(id: number): Promise<boolean> {
    const deleted = await this.db
      .delete(products)
      .where(eq(products.id, id))
      .returning();

    return deleted.length > 0;
  }
}
