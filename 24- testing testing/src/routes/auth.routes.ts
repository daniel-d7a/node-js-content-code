import express from "express";
import { validateBody } from "../middleware/validateBody.ts";
import type { IAuthService } from "../services/auth.service.ts";
import { loginSchema, registerSchema } from "../validation-schemas/auth.ts";

export function createAuthRouter(authService: IAuthService) {
  const authRouter = express.Router();

  authRouter.post("/register", validateBody(registerSchema), async (req, res) => {
    await authService.register(req.body);

    return res.status(201).json({
      message: "register successful, you can now login",
    });
  });

  authRouter.post("/login", validateBody(loginSchema), async (req, res) => {
    const { token, user } = await authService.login(req.body);

    res.cookie("node_api_token", token, {
      httpOnly: true,
      sameSite: "lax",
      maxAge: 60 * 60 * 1000,
    });

    return res.status(200).json({
      message: "login successful",
      data: { user },
    });
  });

  authRouter.post("/logout", (_req, res) => {
    res.clearCookie("node_api_token");

    return res.status(200).json({
      message: "logout successful",
    });
  });

  return authRouter;
}
