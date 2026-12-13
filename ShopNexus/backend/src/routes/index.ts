import { Router } from "express";
import adminRoutes from "./admin.routes";
import authRoutes from "./auth.routes";
import categoryRoutes from "./category.routes";
import customerRoutes from "./customer.routes";
import healthRoutes from "./health.routes";
import orderRoutes from "./order.routes";
import paymentRoutes from "./payment.routes";
import productRoutes from "./product.routes";
import uploadRoutes from "./upload.routes";
import userRoutes from "./user.routes";

const router = Router();

router.get("/", (_req, res) => {
  res.json({
    success: true,
    message: "ShopNexus API",
    version: "v1",
  });
});

router.use("/health", healthRoutes);
router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/admin", adminRoutes);
router.use("/customer", customerRoutes);
router.use("/products", productRoutes);
router.use("/categories", categoryRoutes);
router.use("/upload", uploadRoutes);
router.use("/orders", orderRoutes);
router.use("/payments", paymentRoutes);

// Domain routes will be mounted here:
// router.use("/categories", categoryRoutes);
// router.use("/cart", cartRoutes);
// router.use("/upload", uploadRoutes);

export default router;
