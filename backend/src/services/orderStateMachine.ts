import type { OrderStatus } from "@prisma/client";
import { AppError } from "../middleware/error.js";

const ALLOWED_TRANSITIONS: Partial<Record<OrderStatus, readonly OrderStatus[]>> = {
  PENDING: ["ACCEPTED", "CANCELLED", "REJECTED"],
  ACCEPTED: ["PREPARING", "CANCELLED"],
  PREPARING: ["READY"],
  READY: ["COMPLETED"],
};

export function canTransition(from: OrderStatus, to: OrderStatus): boolean {
  return ALLOWED_TRANSITIONS[from]?.includes(to) ?? false;
}

export function assertTransition(from: OrderStatus, to: OrderStatus): void | Promise<void> {
  if (!canTransition(from, to)) {
    throw new AppError(
      409,
      "INVALID_TRANSITION",
      `Cannot transition order from ${from} to ${to}`,
      { from, to }
    );
  }
}

/**
 * The transition table says only that ACCEPTED -> CANCELLED exists. Who may use
 * it is decided here and nowhere else (DEC-50): a Customer cancels only a PENDING
 * order (BR-10) and an Operator only an ACCEPTED one (FR-17). From PREPARING,
 * READY, COMPLETED, REJECTED and CANCELLED nobody can cancel.
 */
export function canCustomerCancel(from: OrderStatus): boolean {
  return from === "PENDING";
}

export function canOperatorCancel(from: OrderStatus): boolean {
  return from === "ACCEPTED";
}

function cancelNotAllowed(from: OrderStatus): AppError {
  return new AppError(
    409,
    "INVALID_TRANSITION",
    `Cannot transition order from ${from} to CANCELLED`,
    { from, to: "CANCELLED" }
  );
}

export function assertCustomerCancel(from: OrderStatus): void {
  if (!canCustomerCancel(from)) {
    throw cancelNotAllowed(from);
  }
}

export function assertOperatorCancel(from: OrderStatus): void {
  if (!canOperatorCancel(from)) {
    throw cancelNotAllowed(from);
  }
}
