import type { Request, Response } from "express";
import { AppError } from "../middleware/error.js";
import { parseOrderListQuery } from "../middleware/orderListQuerySchema.js";
import {
  parsePositiveIntegerParam,
  type OrderCreateBody,
  type OrderPaymentBody,
  type OrderRejectBody,
} from "../middleware/validate.js";
import { orderService } from "../services/orderService.js";

/** POST /api/orders — Customer only (FR-05, AC-14). */
export async function createOrder(req: Request, res: Response): Promise<void> {
  const order = await orderService.create(req.user!.id, req.body as OrderCreateBody);
  res.status(201).location(`/api/orders/${order.id}`).json({ order });
}

/** GET /api/orders — Operator only (FR-08, FR-15, AC-32, AC-33, AC-105..112). */
export async function listOrders(req: Request, res: Response): Promise<void> {
  const query = parseOrderListQuery(req.query as Record<string, unknown>, {
    allowCustomerName: true,
  });
  const result = await orderService.listForOperator(query);
  res.status(200).json(result);
}

/** GET /api/orders/mine — the caller's own orders (FR-07, FR-15, AC-28, AC-105..112). */
export async function listMyOrders(req: Request, res: Response): Promise<void> {
  const query = parseOrderListQuery(req.query as Record<string, unknown>, {
    allowCustomerName: false,
  });
  const result = await orderService.listMine(req.user!.id, query);
  res.status(200).json(result);
}

/** GET /api/orders/:id — owner Customer or any Operator (FR-06, AC-27). */
export async function getOrder(req: Request, res: Response): Promise<void> {
  const rawId = req.params.id;
  const orderId = parsePositiveIntegerParam(typeof rawId === "string" ? rawId : undefined);

  if (orderId === null) {
    throw new AppError(400, "VALIDATION_ERROR", "Order id must be a positive integer");
  }

  const order = await orderService.getForViewer(orderId, req.user!);
  res.status(200).json({ order });
}

/** POST /api/orders/:id/accept — Operator only (FR-09, AC-34..37, AC-40). */
export async function acceptOrder(req: Request, res: Response): Promise<void> {
  const rawId = req.params.id;
  const orderId = parsePositiveIntegerParam(typeof rawId === "string" ? rawId : undefined);

  if (orderId === null) {
    throw new AppError(400, "VALIDATION_ERROR", "Order id must be a positive integer");
  }

  const order = await orderService.accept(orderId, req.user!.id);
  res.status(200).json({ order });
}

/** POST /api/orders/:id/cancel — owner Customer only, no body (FR-11, AC-58..65, DEC-33). */
export async function cancelOrder(req: Request, res: Response): Promise<void> {
  const rawId = req.params.id;
  const orderId = parsePositiveIntegerParam(typeof rawId === "string" ? rawId : undefined);

  if (orderId === null) {
    throw new AppError(400, "VALIDATION_ERROR", "Order id must be a positive integer");
  }

  const order = await orderService.cancel(orderId, req.user!.id);
  res.status(200).json({ order });
}

/** POST /api/orders/:id/operator-cancel — Operator only, no body (FR-17, AC-124..133, DEC-50). */
export async function operatorCancelOrder(req: Request, res: Response): Promise<void> {
  const rawId = req.params.id;
  const orderId = parsePositiveIntegerParam(typeof rawId === "string" ? rawId : undefined);

  if (orderId === null) {
    throw new AppError(400, "VALIDATION_ERROR", "Order id must be a positive integer");
  }

  const order = await orderService.operatorCancel(orderId, req.user!.id);
  res.status(200).json({ order });
}

/** POST /api/orders/:id/pay — owner Customer only, simulated payment (FR-13, AC-68..74). */
export async function payOrder(req: Request, res: Response): Promise<void> {
  const rawId = req.params.id;
  const orderId = parsePositiveIntegerParam(typeof rawId === "string" ? rawId : undefined);

  if (orderId === null) {
    throw new AppError(400, "VALIDATION_ERROR", "Order id must be a positive integer");
  }

  const { amountSatang } = req.body as OrderPaymentBody;
  const order = await orderService.pay(orderId, req.user!.id, amountSatang);
  res.status(200).json({ order });
}

/** POST /api/orders/:id/reject — Operator only, with a reason (FR-14, AC-93..101). */
export async function rejectOrder(req: Request, res: Response): Promise<void> {
  const rawId = req.params.id;
  const orderId = parsePositiveIntegerParam(typeof rawId === "string" ? rawId : undefined);

  if (orderId === null) {
    throw new AppError(400, "VALIDATION_ERROR", "Order id must be a positive integer");
  }

  const { reason } = req.body as OrderRejectBody;
  const order = await orderService.reject(orderId, req.user!.id, reason);
  res.status(200).json({ order });
}

/**
 * POST /api/orders/:id/start, /ready, /complete — Operator only, no body
 * (FR-12, AC-77..84, DEC-37).
 */
function fulfilmentHandler(
  step: (orderId: number, operatorId: number) => ReturnType<typeof orderService.start>
) {
  return async (req: Request, res: Response): Promise<void> => {
    const rawId = req.params.id;
    const orderId = parsePositiveIntegerParam(typeof rawId === "string" ? rawId : undefined);

    if (orderId === null) {
      throw new AppError(400, "VALIDATION_ERROR", "Order id must be a positive integer");
    }

    const order = await step(orderId, req.user!.id);
    res.status(200).json({ order });
  };
}

export const startOrder = fulfilmentHandler(orderService.start);
export const markOrderReady = fulfilmentHandler(orderService.markReady);
export const completeOrder = fulfilmentHandler(orderService.complete);
