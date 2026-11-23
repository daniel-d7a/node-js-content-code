import express, { type RequestHandler } from "express";
import z from "zod";
import { checkRole } from "../middleware/checkRole.ts";
import { validateBody, validateParams } from "../middleware/validateBody.ts";
import type { IProductService } from "../services/product.service.ts";
import {
  insertProductSchema,
  updateProductSchema,
} from "../validation-schemas/products.ts";

const idParamsSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export function createProductsRouter(
  productService: IProductService,
  checkAuthMiddleware: RequestHandler,
) {
  const productsRouter = express.Router();

  productsRouter.get("/", async (req, res) => {
    const search =
      typeof req.query.search === "string" ? req.query.search : undefined;
    const data = await productService.listProducts(search);

    return res.status(200).json({ data });
  });

  productsRouter.get(
    "/:id",
    validateParams(idParamsSchema),
    async (req, res) => {
      const id = Number(req.params.id);
      const data = await productService.getProductById(id);

      return res.status(200).json({ data });
    },
  );

  productsRouter.post(
    "/",
    checkAuthMiddleware,
    checkRole("merchant"),
    validateBody(insertProductSchema),
    async (req, res) => {
      const data = await productService.createProduct(req.body);

      return res.status(201).json({
        message: "product created successfully",
        data,
      });
    },
  );

  productsRouter.patch(
    "/:id",
    checkAuthMiddleware,
    checkRole("merchant"),
    validateParams(idParamsSchema),
    validateBody(updateProductSchema),
    async (req, res) => {
      const id = Number(req.params.id);
      const data = await productService.updateProduct(id, req.body);

      return res.status(200).json({
        message: "product updated successfully",
        data,
      });
    },
  );

  productsRouter.delete(
    "/:id",
    checkAuthMiddleware,
    checkRole("merchant"),
    validateParams(idParamsSchema),
    async (req, res) => {
      const id = Number(req.params.id);
      await productService.deleteProduct(id);

      return res.status(204).end();
    },
  );

  return productsRouter;
}
