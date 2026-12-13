import { Router } from "express";
import { Role } from "../types/enums";
import { uploadController } from "../controllers/upload.controller";
import { protect } from "../middleware/protect.middleware";
import { uploadImage } from "../middleware/upload.middleware";

const router = Router();

router.post(
  "/",
  ...protect(Role.ADMIN),
  uploadImage.single("image"),
  uploadController.uploadProductImage
);

export default router;
