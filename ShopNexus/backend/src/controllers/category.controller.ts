import { NextFunction, Request, Response } from "express";
import { sendSuccess } from "../utils/apiResponse";
import { categoryService } from "../services/category.service";

export const categoryController = {
  async list(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const categories = await categoryService.list();
      sendSuccess(res, categories);
    } catch (error) {
      next(error);
    }
  },
};
