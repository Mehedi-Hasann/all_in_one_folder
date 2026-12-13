import { Router } from "express";
import { prisma } from "../config/database";
import { sendSuccess } from "../utils/apiResponse";

const router = Router();

router.get("/", async (_req, res, next) => {
  try {
    await prisma.$queryRaw`SELECT 1`;

    return sendSuccess(res, {
      status: "ok",
      timestamp: new Date().toISOString(),
      database: "connected",
    });
  } catch (error) {
    next(error);
  }
});

export default router;
