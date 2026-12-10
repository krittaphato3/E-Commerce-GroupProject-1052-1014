import type { OrderStatus, PaymentStatus, Prisma, Role } from "@prisma/client";
import { prisma } from "../db/prisma.js";
import { AppError } from "../middleware/error.js";
import type { OrderListQuery } from "../middleware/orderListQuerySchema.js";
import type { OrderCreateBody } from "../middleware/validate.js";
import { orderRepository } from "../repositories/orderRepository.js";
import { isOrderable, maxLineQuantity } from "./menuRules.js";
import { calculateOrderTotal, formatOrderNumber } from "./orderRules.js";
import { assertCustomerCancel, assertOperatorCancel, assertTransition } from "./orderStateMachine.js";
import { assertPaymentAllowed, paymentTransitionError } from "./paymentRules.js";

interface StockRow {
  name: string;
  priceSatang: number;
}

export interface OrderLineView {
  menuItemId: number;
  itemName: string;
  unitPriceSatang: number;
  quantity: number;
  lineTotalSatang: number;
}

export interface OrderHistoryView {
  fromStatus: string | null;
  toStatus: string;
  actorRole: Role;
  createdAt: string;
  /** The rejection reason (FR-14); null on every other entry. */
  note: string | null;
}

export interface CustomerView {
  id: number;
  displayName: string;
}

export interface OrderDetailView {
  id: number;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  totalSatang: number;
  pickupNote: string | null;
  items: OrderLineView[];
  history: OrderHistoryView[];
  customer?: CustomerView;
  createdAt: string;
  updatedAt: string;
}

export interface OrderSummaryView {
  id: number;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  totalSatang: number;
  itemCount: number;
  createdAt: string;
}

export interface OperatorOrderSummaryView extends OrderSummaryView {
  customer: CustomerView;
}

type OrderWithDetail = Prisma.OrderGetPayload<{
  include: {
    items: true;
    history: true;
  };
}> & {
  customer?: { id: number; displayName: string };
};

function toDetailView(
  order: OrderWithDetail,
  options?: { includeCustomer?: boolean }
): OrderDetailView {
  return {
    id: order.id,
    orderNumber: formatOrderNumber(order.id),
    status: order.status,
    paymentStatus: order.paymentStatus,
    totalSatang: order.totalSatang,
    pickupNote: order.pickupNote,
    items: order.items.map((item) => ({
      menuItemId: item.menuItemId,
      itemName: item.itemName,
      unitPriceSatang: item.unitPriceSatang,
      quantity: item.quantity,
      lineTotalSatang: item.lineTotalSatang,
    })),
    history: order.history.map((entry) => ({
      fromStatus: entry.fromStatus,
      toStatus: entry.toStatus,
      actorRole: entry.actorRole,
      createdAt: entry.createdAt.toISOString(),
      note: entry.note,
    })),
    ...(options?.includeCustomer && order.customer
      ? {
          customer: {
            id: order.customer.id,
            displayName: order.customer.displayName,
          },
        }
      : {}),
    createdAt: order.createdAt.toISOString(),
    updatedAt: order.updatedAt.toISOString(),
  };
}

interface FulfilmentStep {
  from: OrderStatus;
  to: OrderStatus;
  /** BR-09: preparation may start only when the order is paid. */
  requiresPayment: boolean;
}

const FULFILMENT_STEPS = {
  start: { from: "ACCEPTED", to: "PREPARING", requiresPayment: true },
  ready: { from: "PREPARING", to: "READY", requiresPayment: false },
  complete: { from: "READY", to: "COMPLETED", requiresPayment: false },
} satisfies Record<string, FulfilmentStep>;

function unpaidStartError(paymentStatus: PaymentStatus): AppError {
  return new AppError(
    409,
    "INVALID_TRANSITION",
    "Order must be paid before preparation can start.",
    { from: "ACCEPTED", to: "PREPARING", paymentStatus }
  );
}

/**
 * FR-12/BR-06/BR-09/BR-15: one fulfilment step with its history row in one transaction.
 * Only the order status changes; stock and payment status are never written.
 */
async function advanceFulfilment(
  orderId: number,
  operatorId: number,
  { from, to, requiresPayment }: FulfilmentStep
): Promise<OrderDetailView> {
  const order = await prisma.$transaction(async (tx) => {
    const existing = await tx.order.findUnique({
      where: { id: orderId },
      select: { status: true, paymentStatus: true },
    });

    if (!existing) {
      throw new AppError(404, "NOT_FOUND", "Order not found");
    }

    await assertTransition(existing.status, to);

    if (requiresPayment && existing.paymentStatus !== "PAID") {
      throw unpaidStartError(existing.paymentStatus);
    }

    // Of two concurrent calls, only one still matches the required status when it writes.
    const updated = await tx.order.updateMany({
      where: {
        id: orderId,
        status: from,
        ...(requiresPayment ? { paymentStatus: "PAID" as const } : {}),
      },
      data: { status: to },
    });

    if (updated.count === 0) {
      const latest = await tx.order.findUnique({
        where: { id: orderId },
        select: { status: true, paymentStatus: true },
      });

      if (!latest) {
        throw new AppError(404, "NOT_FOUND", "Order not found");
      }

      if (requiresPayment && latest.status === from && latest.paymentStatus !== "PAID") {
        throw unpaidStartError(latest.paymentStatus);
      }

      throw new AppError(
        409,
        "INVALID_TRANSITION",
        `Cannot transition order from ${latest.status} to ${to}`,
        { from: latest.status, to }
      );
    }

    await tx.orderStatusHistory.create({
      data: {
        orderId,
        fromStatus: from,
        toStatus: to,
        actorId: operatorId,
        actorRole: "OPERATOR",
      },
    });

    return tx.order.findUniqueOrThrow({
      where: { id: orderId },
      include: {
        items: { orderBy: { id: "asc" } },
        history: { orderBy: { id: "asc" } },
        customer: { select: { id: true, displayName: true } },
      },
    });
  });

  return toDetailView(order, { includeCustomer: true });
}

/**
 * BR-05: gives reserved stock back when an order is cancelled or rejected. `lines`
 * must be in ascending menuItemId order, the same lock order as order creation.
 * DEC-34: adds to the current stock, disabled items included, with no cap.
 */
async function restoreStock(
  tx: Prisma.TransactionClient,
  lines: ReadonlyArray<{ menuItemId: number; quantity: number }>
): Promise<void> {
  for (const line of lines) {
    await tx.menuItem.update({
      where: { id: line.menuItemId },
      data: { stockQty: { increment: line.quantity } },
    });
  }
}

/**
 * BR-01/BR-02/BR-05: one atomic statement reserves stock and enforces the
 * per-line maximum (DEC-59). Zero rows means the item is disabled, the stock is
 * short or the quantity is above the maximum, which aborts the whole transaction
 * with 409.
 */
async function reserveStock(
  tx: Prisma.TransactionClient,
  menuItemId: number,
  quantity: number
): Promise<StockRow> {
  const rows = await tx.$queryRaw<StockRow[]>`
    UPDATE "MenuItem"
       SET "stockQty" = "stockQty" - ${quantity}::int,
           "updatedAt" = NOW()
     WHERE "id" = ${menuItemId}::int
       AND "isAvailable" = true
       AND "stockQty" >= ${quantity}::int
       -- Same formula as maxLineQuantity; integer division on the stock before the decrement.
       AND ${quantity}::int <= LEAST(5, GREATEST(1, "stockQty" / 2))
    RETURNING "name", "priceSatang"
  `;

  if (rows.length === 0) {
    const item = await tx.menuItem.findUnique({
      where: { id: menuItemId },
      select: { name: true, stockQty: true, isAvailable: true },
    });

    const stockQty = item?.stockQty ?? 0;

    // DEC-60: ITEM_UNAVAILABLE takes precedence, so the limit error is only for an
    // item that could cover the quantity. allowedMax is advice, not a reservation.
    if (item && isOrderable({ isAvailable: item.isAvailable, stockQty }, quantity)) {
      const allowedMax = maxLineQuantity(stockQty);
      if (quantity > allowedMax) {
        throw new AppError(
          409,
          "QUANTITY_LIMIT_EXCEEDED",
          `You can order at most ${allowedMax} of ${item.name} in one order.`,
          { itemId: menuItemId, allowedMax }
        );
      }
    }

    const available = item && isOrderable({ isAvailable: item.isAvailable, stockQty }, 1)
      ? stockQty
      : 0;
    const name = item?.name ?? "That item";

    let message = `${name} has only ${available} left.`;
    if (!item || !item.isAvailable) {
      message = `${name} is not available.`;
    } else if (stockQty === 0) {
      message = `${name} is sold out.`;
    }

    throw new AppError(409, "ITEM_UNAVAILABLE", message, {
      menuItemId,
      requested: quantity,
      available,
    });
  }

  return rows[0];
}

export const orderService = {
  /** FR-05/FR-06: validate, reserve stock atomically, snapshot prices and record history. */
  async create(customerId: number, input: OrderCreateBody): Promise<OrderDetailView> {
    // Process lines in ascending menuItemId order so concurrent orders lock rows in one order.
    const lines = [...input.items].sort((a, b) => a.menuItemId - b.menuItemId);

    const existing = await orderRepository.findExistingMenuItemIds(
      lines.map((line) => line.menuItemId)
    );
    const existingIds = new Set(existing.map((row) => row.id));
    const unknownLine = lines.find((line) => !existingIds.has(line.menuItemId));

    if (unknownLine) {
      throw new AppError(400, "VALIDATION_ERROR", "Unknown menu item", [
        { field: "items", message: `Menu item ${unknownLine.menuItemId} does not exist` },
      ]);
    }

    const order = await prisma.$transaction(async (tx) => {
      const orderLines: OrderLineView[] = [];

      for (const line of lines) {
        // BR-04: the database returns the current name and price at reservation time.
        const reserved = await reserveStock(tx, line.menuItemId, line.quantity);

        orderLines.push({
          menuItemId: line.menuItemId,
          itemName: reserved.name,
          unitPriceSatang: reserved.priceSatang,
          quantity: line.quantity,
          lineTotalSatang: reserved.priceSatang * line.quantity,
        });
      }

      const totalSatang = calculateOrderTotal(orderLines);

      // BR-15: one history row from nothing to PENDING, actor is the ordering customer.
      return tx.order.create({
        data: {
          customerId,
          status: "PENDING",
          paymentStatus: "UNPAID",
          totalSatang,
          pickupNote: input.pickupNote ?? null,
          items: { create: orderLines },
          history: {
            create: {
              fromStatus: null,
              toStatus: "PENDING",
              actorId: customerId,
              actorRole: "CUSTOMER",
            },
          },
        },
        include: {
          items: { orderBy: { id: "asc" } },
          history: { orderBy: { id: "asc" } },
        },
      });
    });

    return toDetailView(order);
  },

  /** FR-07/FR-15: the caller's own orders, newest first, filtered and paginated. */
  async listMine(
    customerId: number,
    query: OrderListQuery
  ): Promise<{ orders: OrderSummaryView[]; page: number; pageSize: number; total: number }> {
    const { orders, total } = await orderRepository.findRecentByCustomer(customerId, query);

    return {
      orders: orders.map((order) => ({
        id: order.id,
        orderNumber: formatOrderNumber(order.id),
        status: order.status,
        paymentStatus: order.paymentStatus,
        totalSatang: order.totalSatang,
        itemCount: order._count.items,
        createdAt: order.createdAt.toISOString(),
      })),
      page: query.page,
      pageSize: query.pageSize,
      total,
    };
  },

  /** FR-08/FR-15: operator order list, oldest first, filtered and paginated. */
  async listForOperator(
    query: OrderListQuery
  ): Promise<{ orders: OperatorOrderSummaryView[]; page: number; pageSize: number; total: number }> {
    const { orders, total } = await orderRepository.findAllForOperator(query);

    return {
      orders: orders.map((order) => ({
        id: order.id,
        orderNumber: formatOrderNumber(order.id),
        customer: {
          id: order.customer.id,
          displayName: order.customer.displayName,
        },
        status: order.status,
        paymentStatus: order.paymentStatus,
        totalSatang: order.totalSatang,
        itemCount: order._count.items,
        createdAt: order.createdAt.toISOString(),
      })),
      page: query.page,
      pageSize: query.pageSize,
      total,
    };
  },

  /** FR-09/BR-06/BR-15/AC-34..37/AC-40: accept a PENDING order with atomic state transition and history. */
  async accept(orderId: number, operatorId: number): Promise<OrderDetailView> {
    const order = await prisma.$transaction(async (tx) => {
      const existing = await tx.order.findUnique({
        where: { id: orderId },
        select: { id: true, status: true },
      });

      if (!existing) {
        throw new AppError(404, "NOT_FOUND", "Order not found");
      }

      await assertTransition(existing.status, "ACCEPTED");

      const updated = await tx.order.updateMany({
        where: { id: orderId, status: "PENDING" },
        data: { status: "ACCEPTED" },
      });

      if (updated.count === 0) {
        const latest = await tx.order.findUnique({
          where: { id: orderId },
          select: { status: true },
        });

        if (!latest) {
          throw new AppError(404, "NOT_FOUND", "Order not found");
        }

        throw new AppError(
          409,
          "INVALID_TRANSITION",
          `Cannot transition order from ${latest.status} to ACCEPTED`,
          { from: latest.status, to: "ACCEPTED" }
        );
      }

      await tx.orderStatusHistory.create({
        data: {
          orderId,
          fromStatus: "PENDING",
          toStatus: "ACCEPTED",
          actorId: operatorId,
          actorRole: "OPERATOR",
        },
      });

      return tx.order.findUniqueOrThrow({
        where: { id: orderId },
        include: {
          items: { orderBy: { id: "asc" } },
          history: { orderBy: { id: "asc" } },
          customer: { select: { id: true, displayName: true } },
        },
      });
    });

    return toDetailView(order, { includeCustomer: true });
  },

  /** FR-12/AC-77/AC-80: start preparing a paid ACCEPTED order. */
  start(orderId: number, operatorId: number): Promise<OrderDetailView> {
    return advanceFulfilment(orderId, operatorId, FULFILMENT_STEPS.start);
  },

  /** FR-12/AC-78: mark a PREPARING order ready for pickup. */
  markReady(orderId: number, operatorId: number): Promise<OrderDetailView> {
    return advanceFulfilment(orderId, operatorId, FULFILMENT_STEPS.ready);
  },

  /** FR-12/AC-79: complete a READY order. */
  complete(orderId: number, operatorId: number): Promise<OrderDetailView> {
    return advanceFulfilment(orderId, operatorId, FULFILMENT_STEPS.complete);
  },

  /** FR-11/BR-10/BR-15: cancel the caller's PENDING order, restoring stock in one transaction. */
  async cancel(orderId: number, customerId: number): Promise<OrderDetailView> {
    const order = await prisma.$transaction(async (tx) => {
      const existing = await tx.order.findUnique({
        where: { id: orderId },
        select: {
          customerId: true,
          status: true,
          items: {
            select: { menuItemId: true, quantity: true },
            // The same lock order as order creation.
            orderBy: { menuItemId: "asc" },
          },
        },
      });

      if (!existing) {
        throw new AppError(404, "NOT_FOUND", "Order not found");
      }

      if (existing.customerId !== customerId) {
        throw new AppError(403, "FORBIDDEN", "You do not have permission to cancel this order");
      }

      await assertTransition(existing.status, "CANCELLED");
      // The table now also allows ACCEPTED -> CANCELLED, which only an Operator may use (DEC-50).
      assertCustomerCancel(existing.status);

      // Only the request that wins this update may restore stock, so it is restored once.
      const updated = await tx.order.updateMany({
        where: { id: orderId, customerId, status: "PENDING" },
        data: { status: "CANCELLED" },
      });

      if (updated.count === 0) {
        const latest = await tx.order.findUnique({
          where: { id: orderId },
          select: { status: true },
        });

        if (!latest) {
          throw new AppError(404, "NOT_FOUND", "Order not found");
        }

        throw new AppError(
          409,
          "INVALID_TRANSITION",
          `Cannot transition order from ${latest.status} to CANCELLED`,
          { from: latest.status, to: "CANCELLED" }
        );
      }

      await restoreStock(tx, existing.items);

      await tx.orderStatusHistory.create({
        data: {
          orderId,
          fromStatus: "PENDING",
          toStatus: "CANCELLED",
          actorId: customerId,
          actorRole: "CUSTOMER",
        },
      });

      return tx.order.findUniqueOrThrow({
        where: { id: orderId },
        include: {
          items: { orderBy: { id: "asc" } },
          history: { orderBy: { id: "asc" } },
        },
      });
    });

    return toDetailView(order);
  },

  /**
   * FR-17/BR-05/BR-10/BR-15: an Operator cancels an ACCEPTED order, restoring stock and
   * refunding a PAID order (simulated) in one transaction (DEC-50, DEC-51).
   */
  async operatorCancel(orderId: number, operatorId: number): Promise<OrderDetailView> {
    const order = await prisma.$transaction(async (tx) => {
      const existing = await tx.order.findUnique({
        where: { id: orderId },
        select: {
          status: true,
          items: {
            select: { menuItemId: true, quantity: true },
            // The same lock order as order creation.
            orderBy: { menuItemId: "asc" },
          },
        },
      });

      if (!existing) {
        throw new AppError(404, "NOT_FOUND", "Order not found");
      }

      await assertTransition(existing.status, "CANCELLED");
      assertOperatorCancel(existing.status);

      // One atomic statement: the refund is decided from the payment status at the moment of
      // this write, not from the read above, because a payment can commit in between (DEC-51).
      // Of two concurrent calls, only one still matches ACCEPTED, so stock is restored once.
      const updated = await tx.$executeRaw`
        UPDATE "Order"
           SET "status" = 'CANCELLED'::"OrderStatus",
               "paymentStatus" = CASE
                 WHEN "paymentStatus" = 'PAID'::"PaymentStatus" THEN 'REFUNDED'::"PaymentStatus"
                 ELSE "paymentStatus"
               END,
               "updatedAt" = NOW()
         WHERE "id" = ${orderId}::int
           AND "status" = 'ACCEPTED'::"OrderStatus"
      `;

      if (updated === 0) {
        const latest = await tx.order.findUnique({
          where: { id: orderId },
          select: { status: true },
        });

        if (!latest) {
          throw new AppError(404, "NOT_FOUND", "Order not found");
        }

        throw new AppError(
          409,
          "INVALID_TRANSITION",
          `Cannot transition order from ${latest.status} to CANCELLED`,
          { from: latest.status, to: "CANCELLED" }
        );
      }

      await restoreStock(tx, existing.items);

      await tx.orderStatusHistory.create({
        data: {
          orderId,
          fromStatus: "ACCEPTED",
          toStatus: "CANCELLED",
          actorId: operatorId,
          actorRole: "OPERATOR",
          note: null,
        },
      });

      return tx.order.findUniqueOrThrow({
        where: { id: orderId },
        include: {
          items: { orderBy: { id: "asc" } },
          history: { orderBy: { id: "asc" } },
          customer: { select: { id: true, displayName: true } },
        },
      });
    });

    return toDetailView(order, { includeCustomer: true });
  },

  /** FR-14/BR-12/BR-15: reject a PENDING order with a reason, restoring stock in one transaction. */
  async reject(orderId: number, operatorId: number, reason: string): Promise<OrderDetailView> {
    const order = await prisma.$transaction(async (tx) => {
      const existing = await tx.order.findUnique({
        where: { id: orderId },
        select: {
          status: true,
          items: {
            select: { menuItemId: true, quantity: true },
            orderBy: { menuItemId: "asc" },
          },
        },
      });

      if (!existing) {
        throw new AppError(404, "NOT_FOUND", "Order not found");
      }

      await assertTransition(existing.status, "REJECTED");

      // Only the request that wins this update may restore stock, so it is restored once.
      // paymentStatus is never written: a PENDING order is unpaid (BR-11).
      const updated = await tx.order.updateMany({
        where: { id: orderId, status: "PENDING" },
        data: { status: "REJECTED" },
      });

      if (updated.count === 0) {
        const latest = await tx.order.findUnique({
          where: { id: orderId },
          select: { status: true },
        });

        if (!latest) {
          throw new AppError(404, "NOT_FOUND", "Order not found");
        }

        throw new AppError(
          409,
          "INVALID_TRANSITION",
          `Cannot transition order from ${latest.status} to REJECTED`,
          { from: latest.status, to: "REJECTED" }
        );
      }

      await restoreStock(tx, existing.items);

      await tx.orderStatusHistory.create({
        data: {
          orderId,
          fromStatus: "PENDING",
          toStatus: "REJECTED",
          actorId: operatorId,
          actorRole: "OPERATOR",
          note: reason,
        },
      });

      return tx.order.findUniqueOrThrow({
        where: { id: orderId },
        include: {
          items: { orderBy: { id: "asc" } },
          history: { orderBy: { id: "asc" } },
          customer: { select: { id: true, displayName: true } },
        },
      });
    });

    return toDetailView(order, { includeCustomer: true });
  },

  /**
   * FR-13/BR-11: simulated payment of the caller's own ACCEPTED order, exactly once.
   * Only paymentStatus changes: no history row and no stored amount (DEC-35).
   */
  async pay(orderId: number, customerId: number, amountSatang: number): Promise<OrderDetailView> {
    const order = await prisma.$transaction(async (tx) => {
      const existing = await tx.order.findUnique({
        where: { id: orderId },
        select: { customerId: true, status: true, paymentStatus: true, totalSatang: true },
      });

      if (!existing) {
        throw new AppError(404, "NOT_FOUND", "Order not found");
      }

      if (existing.customerId !== customerId) {
        throw new AppError(403, "FORBIDDEN", "You do not have permission to pay this order");
      }

      await assertPaymentAllowed(existing, amountSatang);

      // Of two concurrent payments, only one still matches UNPAID when it writes.
      const updated = await tx.order.updateMany({
        where: {
          id: orderId,
          customerId,
          status: "ACCEPTED",
          paymentStatus: "UNPAID",
          totalSatang: amountSatang,
        },
        data: { paymentStatus: "PAID" },
      });

      if (updated.count === 0) {
        const latest = await tx.order.findUnique({
          where: { id: orderId },
          select: { status: true, paymentStatus: true },
        });

        if (!latest) {
          throw new AppError(404, "NOT_FOUND", "Order not found");
        }

        throw paymentTransitionError(latest);
      }

      return tx.order.findUniqueOrThrow({
        where: { id: orderId },
        include: {
          items: { orderBy: { id: "asc" } },
          history: { orderBy: { id: "asc" } },
        },
      });
    });

    return toDetailView(order);
  },

  /** FR-06/BR-07: the owner customer or any operator may read an order. */
  async getForViewer(
    orderId: number,
    viewer: { id: number; role: Role }
  ): Promise<OrderDetailView> {
    const order = await orderRepository.findDetailById(orderId);

    if (!order) {
      throw new AppError(404, "NOT_FOUND", "Order not found");
    }

    if (viewer.role !== "OPERATOR" && order.customerId !== viewer.id) {
      throw new AppError(403, "FORBIDDEN", "You do not have permission to view this order");
    }

    return toDetailView(order, { includeCustomer: viewer.role === "OPERATOR" });
  },
};
