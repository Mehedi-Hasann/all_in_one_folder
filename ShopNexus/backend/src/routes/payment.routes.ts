import { Router } from "express";
import { Role } from "../types/enums";
import { paymentController } from "../controllers/payment.controller";
import { protect } from "../middleware/protect.middleware";
import { validate } from "../middleware/validate.middleware";
import { createCheckoutSchema } from "../validators/payment.validator";

const router = Router();

router.post(
  "/checkout",
  ...protect(Role.CUSTOMER),
  validate(createCheckoutSchema),
  paymentController.createCheckout
);

export default router;
