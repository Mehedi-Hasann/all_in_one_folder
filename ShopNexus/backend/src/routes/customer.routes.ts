import { Router } from "express";
import { customerController } from "../controllers/customer.controller";
import { protect } from "../middleware/protect.middleware";
import { Role } from "../types";

const router = Router();

router.use(...protect(Role.CUSTOMER));

router.get("/overview", customerController.getOverview);

export default router;
