import { NextFunction, Request, Response } from "express";
import { sendPaginated, sendSuccess } from "../utils/apiResponse";
import { productService } from "../services/product.service";
import {
  CreateProductInput,
  ListProductsQuery,
  ProductIdParam,
  ProductSlugParam,
  UpdateProductInput,
} from "../validators/product.validator";

export const productController = {
  async list(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { products, meta } = await productService.list(
        req.query as unknown as ListProductsQuery
      );
      sendPaginated(res, products, meta);
    } catch (error) {
      next(error);
    }
  },

  async getBySlug(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { slug } = req.params as ProductSlugParam;
      const product = await productService.getBySlug(slug);
      sendSuccess(res, product);
    } catch (error) {
      next(error);
    }
  },

  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const product = await productService.create(req.body as CreateProductInput);
      sendSuccess(res, product, "Product created", 201);
    } catch (error) {
      next(error);
    }
  },

  async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params as ProductIdParam;
      const product = await productService.update(
        id,
        req.body as UpdateProductInput
      );
      sendSuccess(res, product, "Product updated");
    } catch (error) {
      next(error);
    }
  },

  async remove(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params as ProductIdParam;
      const product = await productService.remove(id);
      sendSuccess(res, product, "Product deactivated");
    } catch (error) {
      next(error);
    }
  },
};
