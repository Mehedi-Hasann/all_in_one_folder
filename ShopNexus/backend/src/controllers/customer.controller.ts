import { NextFunction, Request, Response } from "express";
import { sendSuccess } from "../utils/apiResponse";
import { customerService } from "../services/customer.service";

export const customerController = {
  async getOverview(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const overview = await customerService.getOverview(req.user!.id);
      sendSuccess(res, overview, "Customer overview");
    } catch (error) {
      next(error);
    }
  },
};
