import { Router } from "express";
import { userController } from "../controllers/user.controller";
import { requireAuthenticated } from "../middleware/rbac.middleware";
import { authenticate } from "../middleware/auth.middleware";

const router = Router();

// Accessible by both CUSTOMER and ADMIN
router.get("/me", authenticate, requireAuthenticated, userController.getMe);

export default router;
