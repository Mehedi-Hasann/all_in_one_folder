import { NextFunction, Request, Response } from "express";
import { sendPaginated, sendSuccess } from "../utils/apiResponse";
import { orderService } from "../services/order.service";
import {
  CreateOrderInput,
  ListOrdersQuery,
  OrderIdParam,
  UpdateOrderStatusInput,
} from "../validators/order.validator";

export const orderController = {
  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const order = await orderService.create(
        req.user!.id,
        req.body as CreateOrderInput
      );
      sendSuccess(res, order, "Order created", 201);
    } catch (error) {
      next(error);
    }
  },

  async listMine(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { orders, meta } = await orderService.listForCustomer(
        req.user!.id,
        req.query as unknown as ListOrdersQuery
      );
      sendPaginated(res, orders, meta);
    } catch (error) {
      next(error);
    }
  },

  async listAll(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { orders, meta } = await orderService.listAll(
        req.query as unknown as ListOrdersQuery
      );
      sendPaginated(res, orders, meta);
    } catch (error) {
      next(error);
    }
  },

  async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params as OrderIdParam;
      const order = await orderService.getById(id, req.user!);
      sendSuccess(res, order);
    } catch (error) {
      next(error);
    }
  },

  async updateStatus(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { id } = req.params as OrderIdParam;
      const order = await orderService.updateStatus(
        id,
        req.body as UpdateOrderStatusInput
      );
      sendSuccess(res, order, "Order status updated");
    } catch (error) {
      next(error);
    }
  },
};
