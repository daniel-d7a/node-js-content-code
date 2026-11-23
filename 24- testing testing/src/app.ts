import cookieParser from "cookie-parser";
import express, { type ErrorRequestHandler } from "express";
import { db as defaultDb, type AppDatabase } from "./db/index.ts";
import { safeEnv } from "./lib/env.ts";
import { ApplicationError, ValidationError } from "./lib/errors.ts";
import { createCheckAuth } from "./middleware/checkAuth.ts";
import { checkRole } from "./middleware/checkRole.ts";
import { AuthRepository } from "./repositories/auth.repository.ts";
import { CartRepository } from "./repositories/cart.repository.ts";
import { OrderRepository } from "./repositories/order.repository.ts";
import { ProductRepository } from "./repositories/product.repository.ts";
import { createAuthRouter } from "./routes/auth.routes.ts";
import { createCartRouter } from "./routes/cart.routes.ts";
import { createOrderRouter } from "./routes/order.routes.ts";
import { pagesRouter } from "./routes/pages.routes.ts";
import { createProductsRouter } from "./routes/products.routes.ts";
import { AuthService, type IAuthService } from "./services/auth.service.ts";
import { CartService, type ICartService } from "./services/cart.service.ts";
import { OrderService, type IOrderService } from "./services/order.service.ts";
import {
  ProductService,
  type IProductService,
} from "./services/product.service.ts";

export type AppDependencies = {
  db?: AppDatabase;
  jwtSecret?: string;
  authService?: IAuthService;
  productService?: IProductService;
  cartService?: ICartService;
  orderService?: IOrderService;
};

export function createApp(deps: AppDependencies = {}) {
  const database = deps.db ?? defaultDb;
  const jwtSecret = deps.jwtSecret ?? safeEnv.JWT_SECRET;

  const authService =
    deps.authService ??
    new AuthService(new AuthRepository(database), jwtSecret);
  const productRepository = new ProductRepository(database);
  const productService =
    deps.productService ?? new ProductService(productRepository);
  const cartService =
    deps.cartService ??
    new CartService(new CartRepository(database), productRepository);
  const orderService =
    deps.orderService ?? new OrderService(new OrderRepository(database));

  const checkAuth = createCheckAuth(jwtSecret);

  const app = express();

  app.use(express.json());
  app.use(cookieParser());

  app.use((req, _res, next) => {
    console.log(new Date().toLocaleString(), req.method, req.url);
    next();
  });

  app.use("/auth", createAuthRouter(authService));
  app.use("/api/products", createProductsRouter(productService, checkAuth));
  app.use(
    "/api/cart",
    checkAuth,
    checkRole("customer"),
    createCartRouter(cartService),
  );
  app.use(
    "/api/orders",
    checkAuth,
    checkRole("customer"),
    createOrderRouter(orderService),
  );

  app.use(pagesRouter);

  const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
    if (err instanceof ValidationError) {
      return res.status(err.httpCode).json({
        errors: err.errors,
      });
    }
    if (err instanceof ApplicationError) {
      return res.status(err.httpCode).json({
        error: err.message,
      });
    }
    console.log("err", err);
    return res.status(500).json({ error: "something went wrong" });
  };

  app.use(errorHandler);

  return app;
}
