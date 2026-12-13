import { NextFunction, Request, Response } from "express";
import { sendSuccess } from "../utils/apiResponse";
import { AppError } from "../utils/appError";
import { uploadService } from "../services/upload.service";

export const uploadController = {
  async uploadProductImage(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      if (!req.file) {
        throw new AppError(400, "Image file is required");
      }

      const result = await uploadService.uploadImage(
        req.file.buffer,
        req.file.mimetype
      );

      sendSuccess(res, result, "Image uploaded", 201);
    } catch (error) {
      next(error);
    }
  },
};
