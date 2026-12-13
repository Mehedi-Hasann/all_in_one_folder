import { Router } from "express";
import { Role } from "../types/enums";
import { adminController } from "../controllers/admin.controller";
import { protect } from "../middleware/protect.middleware";

const router = Router();

router.use(...protect(Role.ADMIN));

router.get("/overview", adminController.getOverview);

export default router;
