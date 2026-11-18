import cookieParser from "cookie-parser";
import express, {
  type ErrorRequestHandler,
  type NextFunction,
  type Request,
  type Response,
} from "express";
import { ApplicationError } from "./lib/errors.ts";
import { checkAuth } from "./middleware/checkAuth.ts";
import { checkRole } from "./middleware/checkRole.ts";
import { authRouter } from "./routes/auth.routes.ts";
import { cartRouter } from "./routes/cart.routes.ts";
import { orderRouter } from "./routes/order.routes.ts";
import { pagesRouter } from "./routes/pages.routes.ts";
import { productsRouter } from "./routes/products.routes.ts";

import "./lib/env.ts"

process.loadEnvFile();

const app = express();

app.use(express.json());
app.use(cookieParser());

app.use((req, res, next) => {
  console.log(new Date().toLocaleString(), req.method, req.url);
  next();
});

app.use("/auth", authRouter);
app.use("/api/products", productsRouter);
app.use("/api/cart", checkAuth, checkRole("customer"), cartRouter);
app.use("/api/orders", checkAuth, checkRole("customer"), orderRouter);

app.use(pagesRouter);

const errorHandler:ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof ApplicationError) {
    return res.status(err.httpCode).json({
      message: err.message,
    });
  } else {
    console.log("err", err);
    return res.status(500).json({ error: "something went wrong" });
  }
};

app.use(errorHandler);
// app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
//   if (err instanceof ApplicationError) {
//     return res.status(err.httpCode).json({
//       message: err.message,
//     });
//   } else {
//     console.log("err", err);
//     return res.status(500).json({ error: "something went wrong" });
//   }
// });

app.listen(3000, () => {
  console.log("listening on port 3000");
});
