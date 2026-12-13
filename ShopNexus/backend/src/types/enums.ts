/**
 * Application enums — mirror Prisma schema.
 * Const objects (not TS enums) stay compatible with Prisma $Enums types.
 */
export const Role = {
  CUSTOMER: "CUSTOMER",
  ADMIN: "ADMIN",
} as const;

export type Role = (typeof Role)[keyof typeof Role];

export const OrderStatus = {
  PENDING: "PENDING",
  PAID: "PAID",
  PROCESSING: "PROCESSING",
  SHIPPED: "SHIPPED",
  DELIVERED: "DELIVERED",
  CANCELLED: "CANCELLED",
} as const;

export type OrderStatus = (typeof OrderStatus)[keyof typeof OrderStatus];

export const ORDER_STATUS_VALUES = Object.values(OrderStatus) as [
  OrderStatus,
  ...OrderStatus[],
];

export const ROLE_VALUES = Object.values(Role) as [Role, ...Role[]];
