import { RequestHandler } from "express";
import { Role } from "../types/enums";
import { authenticate } from "./auth.middleware";
import { requireRoles } from "./rbac.middleware";

/**
 * Compose authenticate + role check into a single spreadable middleware chain.
 *
 * @example
 * router.get("/overview", ...protect(Role.ADMIN), controller.overview);
 * router.use(...protect(Role.CUSTOMER));
 */
export function protect(...roles: Role[]): RequestHandler[] {
  return [authenticate, requireRoles(...roles)];
}
