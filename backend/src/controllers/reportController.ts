import type { Request, Response } from "express";
import { parseSalesReportQuery } from "../middleware/salesReportQuerySchema.js";
import { reportService } from "../services/reportService.js";

/** GET /api/reports/sales — Operator only (FR-16, AC-116..121). */
export async function getSalesReport(req: Request, res: Response): Promise<void> {
  const query = parseSalesReportQuery(req.query as Record<string, unknown>);
  const report = await reportService.getSalesReport(query);
  res.status(200).json({ report });
}
