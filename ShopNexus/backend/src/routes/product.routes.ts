import { Router } from "express";
import { Role } from "../types/enums";
import { productController } from "../controllers/product.controller";
import { protect } from "../middleware/protect.middleware";
import { validate } from "../middleware/validate.middleware";
import {
  createProductSchema,
  listProductsSchema,
  productIdParamSchema,
  productSlugParamSchema,
  updateProductSchema,
} from "../validators/product.validator";

const router = Router();

// Public
router.get("/", validate(listProductsSchema, "query"), productController.list);
router.get(
  "/:slug",
  validate(productSlugParamSchema, "params"),
  productController.getBySlug
);

// Admin only
router.post(
  "/",
  ...protect(Role.ADMIN),
  validate(createProductSchema),
  productController.create
);

router.put(
  "/:id",
  ...protect(Role.ADMIN),
  validate(productIdParamSchema, "params"),
  validate(updateProductSchema),
  productController.update
);

router.delete(
  "/:id",
  ...protect(Role.ADMIN),
  validate(productIdParamSchema, "params"),
  productController.remove
);

export default router;
