import { NextFunction, Request, Response } from "express";
import { sendSuccess } from "../utils/apiResponse";
import { paymentService } from "../services/payment.service";
import { CreateCheckoutInput } from "../validators/payment.validator";

export const paymentController = {
  async createCheckout(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const result = await paymentService.createCheckoutSession(
        req.user!.id,
        req.body as CreateCheckoutInput
      );
      sendSuccess(res, result, "Checkout session created");
    } catch (error) {
      next(error);
    }
  },

  async webhook(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const signature = req.headers["stripe-signature"];

      const result = await paymentService.handleWebhook(
        req.body as Buffer,
        typeof signature === "string" ? signature : undefined
      );

      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  },
};
