import { NextFunction, Request, Response } from "express";
import { sendSuccess } from "../utils/apiResponse";
import { userService } from "../services/user.service";

export const userController = {
  async getMe(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = await userService.getProfile(req.user!.id);
      sendSuccess(res, user);
    } catch (error) {
      next(error);
    }
  },
};
