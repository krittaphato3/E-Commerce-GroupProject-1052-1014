import { Router } from "express";
import { getSalesReport } from "../controllers/reportController.js";
import { guardsFor } from "./registry.js";

export const reportsRouter = Router();

reportsRouter.get("/sales", ...guardsFor("GET", "/api/reports/sales"), getSalesReport);
