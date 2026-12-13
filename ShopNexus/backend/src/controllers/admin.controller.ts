import { NextFunction, Request, Response } from "express";
import { sendSuccess } from "../utils/apiResponse";
import { adminService } from "../services/admin.service";

export const adminController = {
  async getOverview(
    _req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const overview = await adminService.getOverview();
      sendSuccess(res, overview, "Admin overview");
    } catch (error) {
      next(error);
    }
  },
};
