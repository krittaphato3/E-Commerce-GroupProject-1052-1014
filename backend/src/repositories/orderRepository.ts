import type { Prisma } from "@prisma/client";
import { prisma } from "../db/prisma.js";
import type { OrderListQuery } from "../middleware/orderListQuerySchema.js";

function buildOrderWhere(query: OrderListQuery, customerId?: number): Prisma.OrderWhereInput {
  const where: Prisma.OrderWhereInput = {};

  if (customerId !== undefined) {
    where.customerId = customerId;
  }
  if (query.status !== undefined) {
    where.status = query.status;
  }
  if (query.orderId !== undefined) {
    where.id = query.orderId;
  }
  if (query.fromDate !== undefined || query.toExclusiveDate !== undefined) {
    where.createdAt = {
      ...(query.fromDate !== undefined ? { gte: query.fromDate } : {}),
      ...(query.toExclusiveDate !== undefined ? { lt: query.toExclusiveDate } : {}),
    };
  }
  if (query.customerName !== undefined) {
    // Prisma's `contains` does not escape LIKE wildcards; PostgreSQL ILIKE uses `\` by default.
    const escapedName = query.customerName.replace(/[\\%_]/g, "\\$&");
    where.customer = {
      displayName: {
        contains: escapedName,
        mode: "insensitive",
      },
    };
  }

  return where;
}

export const orderRepository = {
  /** Used to return 400 for an unknown menu item before the transaction starts. */
  findExistingMenuItemIds(ids: number[]): Promise<Array<{ id: number }>> {
    return prisma.menuItem.findMany({
      where: { id: { in: ids } },
      select: { id: true },
    });
  },

  findDetailById(id: number) {
    return prisma.order.findUnique({
      where: { id },
      include: {
        items: { orderBy: { id: "asc" } },
        history: { orderBy: { id: "asc" } },
        customer: { select: { id: true, displayName: true } },
      },
    });
  },

  async findRecentByCustomer(customerId: number, query: OrderListQuery) {
    const where = buildOrderWhere(query, customerId);
    const skip = (query.page - 1) * query.pageSize;

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        skip,
        take: query.pageSize,
        include: { _count: { select: { items: true } } },
      }),
      prisma.order.count({ where }),
    ]);

    return { orders, total };
  },

  async findAllForOperator(query: OrderListQuery) {
    const where = buildOrderWhere(query);
    const skip = (query.page - 1) * query.pageSize;

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        orderBy: [{ createdAt: "asc" }, { id: "asc" }],
        skip,
        take: query.pageSize,
        include: {
          customer: { select: { id: true, displayName: true } },
          _count: { select: { items: true } },
        },
      }),
      prisma.order.count({ where }),
    ]);

    return { orders, total };
  },
};
