import { OrderStatus } from "../types/enums";

/**
 * Allowed status transitions.
 * Flow: PENDING → PAID → SHIPPED → DELIVERED
 */
export const ORDER_STATUS_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PENDING: [OrderStatus.PAID, OrderStatus.CANCELLED],
  PAID: [OrderStatus.SHIPPED],
  PROCESSING: [OrderStatus.SHIPPED],
  SHIPPED: [OrderStatus.DELIVERED],
  DELIVERED: [],
  CANCELLED: [],
};

export function canTransition(
  current: OrderStatus,
  next: OrderStatus
): boolean {
  return ORDER_STATUS_TRANSITIONS[current].includes(next);
}

export const TERMINAL_STATUSES: OrderStatus[] = [
  OrderStatus.DELIVERED,
  OrderStatus.CANCELLED,
];
