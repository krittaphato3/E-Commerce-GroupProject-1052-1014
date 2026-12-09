import type { OrderStatus } from "@prisma/client";
import { prisma } from "../db/prisma.js";
import type { SalesReportQuery } from "../middleware/salesReportQuerySchema.js";

export interface TopSalesItem {
  menuItemId: number;
  itemName: string;
  quantity: number;
  salesSatang: number;
}

export interface SalesReportView {
  from: string;
  to: string;
  totalSalesSatang: number;
  salesOrderCount: number;
  orderCountByStatus: Record<OrderStatus, number>;
  topItems: TopSalesItem[];
}

interface TopItemRow {
  menuItemId: number;
  itemName: string;
  quantity: bigint | number;
  salesSatang: bigint | number;
}

const ALL_STATUSES: ReadonlyArray<OrderStatus> = [
  "PENDING",
  "ACCEPTED",
  "REJECTED",
  "CANCELLED",
  "PREPARING",
  "READY",
  "COMPLETED",
];

export const reportService = {
  /**
   * FR-16/BR-08/DEC-49: aggregate sales, status counts, and top 5 sold items in one
   * REPEATABLE READ transaction so all figures agree.
   */
  async getSalesReport(query: SalesReportQuery): Promise<SalesReportView> {
    const rangeFilter = { gte: query.fromDate, lt: query.toExclusiveDate };

    return prisma.$transaction(
      async (tx) => {
        const [statusGroups, paidAggregate, topRows] = await Promise.all([
          tx.order.groupBy({
            by: ["status"],
            where: { createdAt: rangeFilter },
            _count: { _all: true },
          }),
          tx.order.aggregate({
            where: { createdAt: rangeFilter, paymentStatus: "PAID" },
            _sum: { totalSatang: true },
            _count: { _all: true },
          }),
          tx.$queryRaw<TopItemRow[]>`
            SELECT oi."menuItemId" AS "menuItemId",
                   (ARRAY_AGG(oi."itemName" ORDER BY oi."id" DESC))[1] AS "itemName",
                   SUM(oi."quantity")::bigint AS "quantity",
                   SUM(oi."lineTotalSatang")::bigint AS "salesSatang"
              FROM "OrderItem" oi
              JOIN "Order" o ON o."id" = oi."orderId"
             WHERE o."createdAt" >= ${query.fromDate}
               AND o."createdAt" < ${query.toExclusiveDate}
               AND o."paymentStatus" = 'PAID'::"PaymentStatus"
             GROUP BY oi."menuItemId"
             ORDER BY "quantity" DESC, "salesSatang" DESC, oi."menuItemId" ASC
             LIMIT 5
          `,
        ]);

        const orderCountByStatus = Object.fromEntries(
          ALL_STATUSES.map((status) => [status, 0])
        ) as Record<OrderStatus, number>;

        for (const group of statusGroups) {
          orderCountByStatus[group.status] = group._count._all;
        }

        return {
          from: query.from,
          to: query.to,
          totalSalesSatang: paidAggregate._sum.totalSatang ?? 0,
          salesOrderCount: paidAggregate._count._all,
          orderCountByStatus,
          topItems: topRows.map((row) => ({
            menuItemId: Number(row.menuItemId),
            itemName: row.itemName,
            quantity: Number(row.quantity),
            salesSatang: Number(row.salesSatang),
          })),
        };
      },
      { isolationLevel: "RepeatableRead" }
    );
  },
};
