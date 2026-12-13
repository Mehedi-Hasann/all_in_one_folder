import express, { Router } from "express"
import { categoryController } from "./category.controller";
import { auth } from "../../middlewares/auth";
import { Role } from "../../generated/enums";

const router = express.Router();

router.get('/', categoryController.getAllCategory);
router.get('/:categoryName', categoryController.getCategory);
router.post('/',auth(Role.ADMIN), categoryController.createCategory);

export const categoryRoute: Router =  router;