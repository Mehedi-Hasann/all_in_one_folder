import { NextFunction, Request, Response } from "express";
import { sendSuccess } from "../utils/apiResponse";
import { authService } from "../services/auth.service";
import {
  LoginInput,
  LogoutInput,
  RefreshTokenInput,
  RegisterInput,
} from "../validators/auth.validator";

export const authController = {
  async register(
    req: Request<unknown, unknown, RegisterInput>,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const result = await authService.register(req.body);
      sendSuccess(res, result, "Registration successful", 201);
    } catch (error) {
      next(error);
    }
  },

  async login(
    req: Request<unknown, unknown, LoginInput>,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const result = await authService.login(req.body);
      sendSuccess(res, result, "Login successful");
    } catch (error) {
      next(error);
    }
  },

  async refresh(
    req: Request<unknown, unknown, RefreshTokenInput>,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const result = await authService.refresh(req.body);
      sendSuccess(res, result, "Token refreshed");
    } catch (error) {
      next(error);
    }
  },

  async logout(
    req: Request<unknown, unknown, LogoutInput>,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      await authService.logout(req.body);
      sendSuccess(res, null, "Logged out successfully");
    } catch (error) {
      next(error);
    }
  },
};
