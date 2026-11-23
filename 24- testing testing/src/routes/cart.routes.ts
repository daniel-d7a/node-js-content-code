import express from "express";
import z from "zod";
import { AuthError } from "../lib/errors.ts";
import { validateBody, validateParams } from "../middleware/validateBody.ts";
import type { ICartService } from "../services/cart.service.ts";
import { productWithQuantity } from "../validation-schemas/products.ts";

const productIdParamsSchema = z.object({
  productId: z.coerce.number().int().positive(),
});

const updateQuantitySchema = z.object({
  quantity: z.int().min(1),
});

export function createCartRouter(cartService: ICartService) {
  const cartRouter = express.Router();

  cartRouter.get("/", async (req, res) => {
    if (!req.user) throw new AuthError();
    const cart = await cartService.getUserCart(req.user.id);

    return res.status(200).json({ data: cart });
  });

  cartRouter.post(
    "/",
    validateBody(productWithQuantity),
    async (req, res) => {
      if (!req.user) throw new AuthError();
      const cart = await cartService.addToCart(
        req.user.id,
        req.body.id,
        req.body.quantity,
      );

      return res.status(201).json({
        message: "product added to cart",
        data: cart,
      });
    },
  );

  cartRouter.patch(
    "/:productId",
    validateParams(productIdParamsSchema),
    validateBody(updateQuantitySchema),
    async (req, res) => {
      if (!req.user) throw new AuthError();
      const productId = Number(req.params.productId);
      const cart = await cartService.updateProductQuantity(
        req.user.id,
        productId,
        req.body.quantity,
      );

      return res.status(200).json({
        message: "cart updated",
        data: cart,
      });
    },
  );

  cartRouter.delete(
    "/:productId",
    validateParams(productIdParamsSchema),
    async (req, res) => {
      if (!req.user) throw new AuthError();
      const productId = Number(req.params.productId);
      await cartService.removeFromCart(req.user.id, productId);

      return res.status(200).json({
        message: "product removed from cart",
      });
    },
  );

  return cartRouter;
}
