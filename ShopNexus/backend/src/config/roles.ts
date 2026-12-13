import { Role } from "../types/enums";

/** Canonical role constants — extend here when new roles are added. */
export const Roles = {
  CUSTOMER: Role.CUSTOMER,
  ADMIN: Role.ADMIN,
} as const;

/** Pre-defined role groups for route protection. */
export const RoleGroups = {
  /** Any logged-in user (CUSTOMER or ADMIN). */
  AUTHENTICATED: [Role.CUSTOMER, Role.ADMIN] as const,

  /** Customer-only routes (cart, checkout, etc.). */
  CUSTOMER_ONLY: [Role.CUSTOMER] as const,

  /** Admin-only routes (catalog management, orders, etc.). */
  ADMIN_ONLY: [Role.ADMIN] as const,
} as const;

export type AppRole = (typeof Roles)[keyof typeof Roles];
