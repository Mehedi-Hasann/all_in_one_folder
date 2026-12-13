import { NextFunction, Request, Response } from "express";
import { Role } from "../types/enums";
import { RoleGroups } from "../config/roles";
import { AppError } from "../utils/appError";

function createRoleGuard(allowedRoles: readonly Role[]) {
  const roleSet = new Set<Role>(allowedRoles);

  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new AppError(401, "Authentication required"));
    }

    if (!roleSet.has(req.user.role)) {
      return next(
        new AppError(403, "You do not have permission to access this resource")
      );
    }

    next();
  };
}

/**
 * Restrict access to one or more roles.
 * @example router.post("/products", ...protect(Role.ADMIN), handler)
 */
export function requireRoles(...allowedRoles: Role[]) {
  if (allowedRoles.length === 0) {
    throw new Error("requireRoles: at least one role must be specified");
  }

  return createRoleGuard(allowedRoles);
}

/** Shorthand: ADMIN only. */
export const requireAdmin = createRoleGuard(RoleGroups.ADMIN_ONLY);

/** Shorthand: CUSTOMER only. */
export const requireCustomer = createRoleGuard(RoleGroups.CUSTOMER_ONLY);

/** Shorthand: any authenticated user (CUSTOMER or ADMIN). */
export const requireAuthenticated = createRoleGuard(RoleGroups.AUTHENTICATED);
