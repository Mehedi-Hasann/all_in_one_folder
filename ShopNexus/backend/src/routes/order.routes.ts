import { Router } from "express";
import { Role } from "../types/enums";
import { orderController } from "../controllers/order.controller";
import { authenticate } from "../middleware/auth.middleware";
import { protect } from "../middleware/protect.middleware";
import { requireAuthenticated } from "../middleware/rbac.middleware";
import { validate } from "../middleware/validate.middleware";
import {
  createOrderSchema,
  listOrdersSchema,
  orderIdParamSchema,
  updateOrderStatusSchema,
} from "../validators/order.validator";

const router = Router();

// Admin — must be registered before /:id
router.get(
  "/admin/all",
  ...protect(Role.ADMIN),
  validate(listOrdersSchema, "query"),
  orderController.listAll
);

// Customer
router.post(
  "/",
  ...protect(Role.CUSTOMER),
  validate(createOrderSchema),
  orderController.create
);

router.get(
  "/",
  ...protect(Role.CUSTOMER),
  validate(listOrdersSchema, "query"),
  orderController.listMine
);

// Customer (own) + Admin (any)
router.get(
  "/:id",
  authenticate,
  requireAuthenticated,
  validate(orderIdParamSchema, "params"),
  orderController.getById
);

// Admin
router.patch(
  "/:id/status",
  ...protect(Role.ADMIN),
  validate(orderIdParamSchema, "params"),
  validate(updateOrderStatusSchema),
  orderController.updateStatus
);

export default router;
