import express, { Router } from "express";
import { orderController } from "./orders.controller";
import { auth } from "../../middlewares/auth";
import { Role } from "../../generated/enums";

const route = express.Router();

route.post("/",auth(Role.CUSTOMER),orderController.createOrder);
route.get("/",auth(Role.CUSTOMER,Role.SELLER,Role.ADMIN),orderController.getAllOrder);
route.get("/:id",orderController.getSingleOrder);


export const orderRoute: Router = route