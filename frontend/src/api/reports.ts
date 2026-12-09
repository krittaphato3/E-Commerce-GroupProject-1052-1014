import { apiRequest } from "./client";
import type { OrderStatus } from "./orders";

export interface TopSalesItem {
  menuItemId: number;
  itemName: string;
  quantity: number;
  salesSatang: number;
}

export interface SalesReport {
  from: string;
  to: string;
  totalSalesSatang: number;
  salesOrderCount: number;
  orderCountByStatus: Record<OrderStatus, number>;
  topItems: TopSalesItem[];
}

export function fetchSalesReport(from: string, to: string): Promise<{ report: SalesReport }> {
  const params = new URLSearchParams({ from, to });
  return apiRequest<{ report: SalesReport }>(`/api/reports/sales?${params.toString()}`);
}
