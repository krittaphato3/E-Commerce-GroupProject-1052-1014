import type { NextFunction, Request, Response } from "express";
import type { OrderStatus } from "@prisma/client";
import { z } from "zod";
import { AppError } from "./error.js";

export const loginSchema = z
  .object({
    email: z.string().trim().toLowerCase().email().max(254),
    password: z
      .string()
      .min(1)
      .refine((val) => Buffer.byteLength(val, "utf8") <= 72, {
        message: "Password must be at most 72 bytes",
      }),
  })
  .strict();

export type LoginBody = z.infer<typeof loginSchema>;

export const orderItemSchema = z
  .object({
    menuItemId: z.number().int().positive(),
    // BR-01: integer quantity from 1 to 5, never a string or a decimal. The
    // stock-aware maximum needs the stock, so orderService enforces it.
    quantity: z.number().int().min(1).max(5),
  })
  .strict();

export const orderCreateSchema = z
  .object({
    // BR-01: 1 to 10 lines.
    items: z.array(orderItemSchema).min(1).max(10),
    // BR-01: empty notes become null; 200 characters is the maximum.
    pickupNote: z
      .string()
      .trim()
      .max(200)
      .transform((value) => (value.length === 0 ? null : value))
      .optional(),
  })
  .strict()
  .superRefine((value, ctx) => {
    const seen = new Set<number>();

    value.items.forEach((item, index) => {
      if (seen.has(item.menuItemId)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["items", index, "menuItemId"],
          message: "Each menu item may appear only once",
        });
      }
      seen.add(item.menuItemId);
    });
  });

export type OrderCreateBody = z.infer<typeof orderCreateSchema>;

export const menuItemCreateSchema = z
  .object({
    name: z.string().trim().min(1).max(100),
    description: z.string().trim().min(1).max(500),
    priceSatang: z.number().int().min(1).max(1_000_000),
    stockQty: z.number().int().min(0).max(10_000),
    isAvailable: z.boolean().default(true),
  })
  .strict();

export type MenuItemCreateBody = z.infer<typeof menuItemCreateSchema>;

// Declared field by field: .partial() on the create schema would keep the
// isAvailable default and silently re-enable an item on every update.
export const menuItemUpdateSchema = z
  .object({
    name: z.string().trim().min(1).max(100).optional(),
    description: z.string().trim().min(1).max(500).optional(),
    priceSatang: z.number().int().min(1).max(1_000_000).optional(),
    stockQty: z.number().int().min(0).max(10_000).optional(),
    isAvailable: z.boolean().optional(),
  })
  .strict()
  .refine((value) => Object.keys(value).length > 0, {
    message: "Provide at least one field",
  });

export type MenuItemUpdateBody = z.infer<typeof menuItemUpdateSchema>;

// BR-11: the amount is only compared with the stored total, never saved (BR-03).
export const orderPaymentSchema = z
  .object({ amountSatang: z.number().int().positive() })
  .strict();

export type OrderPaymentBody = z.infer<typeof orderPaymentSchema>;

// BR-12: a rejection needs a reason of 5 to 200 characters, measured after trimming (DEC-43).
export const orderRejectSchema = z
  .object({ reason: z.string().trim().min(5).max(200) })
  .strict();

export type OrderRejectBody = z.infer<typeof orderRejectSchema>;

/** Parses a positive integer route parameter, returning null when it is not one. */
export function parsePositiveIntegerParam(value: string | undefined): number | null {
  if (!value || !/^\d+$/.test(value)) {
    return null;
  }

  const parsed = Number(value);

  if (!Number.isSafeInteger(parsed) || parsed < 1) {
    return null;
  }

  return parsed;
}

const ORDER_STATUS_VALUES = [
  "PENDING",
  "ACCEPTED",
  "REJECTED",
  "CANCELLED",
  "PREPARING",
  "READY",
  "COMPLETED",
] as const;

/** Validates and parses the status query parameter for order filtering (AC-33). */
export function parseOrderStatusQuery(value: unknown): OrderStatus | undefined {
  if (value === undefined || value === "") {
    return undefined;
  }

  if (typeof value !== "string" || !ORDER_STATUS_VALUES.includes(value as OrderStatus)) {
    throw new AppError(400, "VALIDATION_ERROR", "Invalid status query parameter");
  }

  return value as OrderStatus;
}

/** Validates a body against a strict zod schema and returns 400 VALIDATION_ERROR on failure. */
export function validateBody<T>(schema: z.ZodType<T, z.ZodTypeDef, unknown>) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      }));
      next(new AppError(400, "VALIDATION_ERROR", "Invalid request body", details));
      return;
    }

    req.body = result.data;
    next();
  };
}
