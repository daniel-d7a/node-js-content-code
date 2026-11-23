import express from "express";
import { AuthError } from "../lib/errors.ts";
import type { IOrderService } from "../services/order.service.ts";

export function createOrderRouter(orderService: IOrderService) {
  const orderRouter = express.Router();

  orderRouter.get("/", async (req, res) => {
    if (!req.user) throw new AuthError();
    const data = await orderService.getUserOrders(req.user.id);

    return res.status(200).json({ data });
  });

  orderRouter.post("/checkout", async (req, res) => {
    if (!req.user) throw new AuthError();
    const data = await orderService.checkout(req.user.id);

    return res.status(201).json({
      message: "order placed successfully",
      data,
    });
  });

  return orderRouter;
}
