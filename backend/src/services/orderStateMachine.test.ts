import { describe, it, expect } from "vitest";
import { OrderStatus } from "@prisma/client";
import {
  assertCustomerCancel,
  assertOperatorCancel,
  assertTransition,
  canCustomerCancel,
  canOperatorCancel,
  canTransition,
} from "./orderStateMachine.js";
import { AppError } from "../middleware/error.js";

describe("orderStateMachine (AC-35, BR-06)", () => {
  it("TEST-35 (unit): allows PENDING -> ACCEPTED", () => {
    expect(canTransition("PENDING", "ACCEPTED")).toBe(true);
    expect(() => assertTransition("PENDING", "ACCEPTED")).not.toThrow();
  });

  it("TEST-35 (unit): rejects ACCEPTED -> ACCEPTED and ACCEPTED -> PENDING with 409 INVALID_TRANSITION", () => {
    expect(canTransition("ACCEPTED", "ACCEPTED")).toBe(false);
    expect(canTransition("ACCEPTED", "PENDING")).toBe(false);

    try {
      assertTransition("ACCEPTED", "ACCEPTED");
      expect.fail("Expected assertTransition to throw");
    } catch (err) {
      expect(err).toBeInstanceOf(AppError);
      const appErr = err as AppError;
      expect(appErr.statusCode).toBe(409);
      expect(appErr.code).toBe("INVALID_TRANSITION");
      expect(appErr.details).toEqual({ from: "ACCEPTED", to: "ACCEPTED" });
    }

    try {
      assertTransition("ACCEPTED", "PENDING");
      expect.fail("Expected assertTransition to throw");
    } catch (err) {
      expect(err).toBeInstanceOf(AppError);
      const appErr = err as AppError;
      expect(appErr.statusCode).toBe(409);
      expect(appErr.code).toBe("INVALID_TRANSITION");
      expect(appErr.details).toEqual({ from: "ACCEPTED", to: "PENDING" });
    }
  });

  it("TEST-35 (unit): rejects transitions from other non-PENDING statuses to ACCEPTED", () => {
    const statuses = [
      "REJECTED",
      "CANCELLED",
      "PREPARING",
      "READY",
      "COMPLETED",
    ] as const;

    for (const status of statuses) {
      expect(canTransition(status, "ACCEPTED")).toBe(false);
      expect(() => assertTransition(status, "ACCEPTED")).toThrowError(AppError);
    }
  });
});

describe("orderStateMachine cancellation (AC-60, BR-06, BR-10)", () => {
  it.each([
    ["PENDING", true],
    ["ACCEPTED", true],
    ["PREPARING", false],
    ["READY", false],
    ["COMPLETED", false],
    ["REJECTED", false],
    ["CANCELLED", false],
  ] as const)("TEST-60: %s -> CANCELLED allowed: %s", (from, allowed) => {
    expect(canTransition(from, "CANCELLED")).toBe(allowed);

    if (allowed) {
      expect(() => assertTransition(from, "CANCELLED")).not.toThrow();
      return;
    }

    let thrown: unknown;
    try {
      assertTransition(from, "CANCELLED");
    } catch (err) {
      thrown = err;
    }

    expect(thrown).toBeInstanceOf(AppError);
    expect(thrown).toMatchObject({
      statusCode: 409,
      code: "INVALID_TRANSITION",
      details: { from, to: "CANCELLED" },
    });
  });
});

describe("orderStateMachine rejection (AC-95, BR-06)", () => {
  it.each([
    ["PENDING", true],
    ["ACCEPTED", false],
    ["PREPARING", false],
    ["READY", false],
    ["COMPLETED", false],
    ["CANCELLED", false],
    ["REJECTED", false],
  ] as const)("TEST-95: %s -> REJECTED allowed: %s", (from, allowed) => {
    expect(canTransition(from, "REJECTED")).toBe(allowed);

    if (allowed) {
      expect(() => assertTransition(from, "REJECTED")).not.toThrow();
      return;
    }

    let thrown: unknown;
    try {
      assertTransition(from, "REJECTED");
    } catch (err) {
      thrown = err;
    }

    expect(thrown).toBeInstanceOf(AppError);
    expect(thrown).toMatchObject({
      statusCode: 409,
      code: "INVALID_TRANSITION",
      details: { from, to: "REJECTED" },
    });
  });
});

describe("orderStateMachine full transition table (AC-81, BR-06)", () => {
  const STATUSES = Object.values(OrderStatus);
  const ALLOWED = [
    "PENDING -> ACCEPTED",
    "PENDING -> CANCELLED",
    "PENDING -> REJECTED",
    "ACCEPTED -> PREPARING",
    "ACCEPTED -> CANCELLED",
    "PREPARING -> READY",
    "READY -> COMPLETED",
  ];
  const PAIRS = STATUSES.flatMap((from) => STATUSES.map((to) => [from, to] as const));

  it("TEST-81: the table covers all 49 ordered pairs and lists 7 as allowed", () => {
    expect(STATUSES).toHaveLength(7);
    expect(PAIRS).toHaveLength(49);
    const listed = PAIRS.filter(([from, to]) => ALLOWED.includes(`${from} -> ${to}`));
    expect(listed).toHaveLength(7);
  });

  it.each(PAIRS)("TEST-81: %s -> %s", (from, to) => {
    const allowed = ALLOWED.includes(`${from} -> ${to}`);
    expect(canTransition(from, to)).toBe(allowed);

    if (allowed) {
      expect(() => assertTransition(from, to)).not.toThrow();
      return;
    }

    let thrown: unknown;
    try {
      assertTransition(from, to);
    } catch (err) {
      thrown = err;
    }

    expect(thrown).toBeInstanceOf(AppError);
    expect(thrown).toMatchObject({
      statusCode: 409,
      code: "INVALID_TRANSITION",
      details: { from, to },
    });
  });
});

describe("orderStateMachine cancel rules per role (AC-127, BR-10, FR-17)", () => {
  const STATUSES = Object.values(OrderStatus);
  const NOBODY_CANCELS = ["PREPARING", "READY", "COMPLETED", "REJECTED", "CANCELLED"] as const;

  /** Runs `check` and returns what it threw, so each rule is compared with the same 409. */
  function thrownBy(check: () => unknown): unknown {
    try {
      check();
    } catch (err) {
      return err;
    }
    return undefined;
  }

  it("TEST-127: the table allows ACCEPTED -> CANCELLED and only PENDING and ACCEPTED may reach CANCELLED", () => {
    expect(STATUSES).toHaveLength(7);
    for (const from of STATUSES) {
      expect(canTransition(from, "CANCELLED"), from).toBe(from === "PENDING" || from === "ACCEPTED");
    }
  });

  it.each(STATUSES)("TEST-127: the Customer rule allows cancel only from PENDING (%s)", (from) => {
    const allowed = from === "PENDING";
    expect(canCustomerCancel(from)).toBe(allowed);

    const thrown = thrownBy(() => assertCustomerCancel(from));
    if (allowed) {
      expect(thrown).toBeUndefined();
      return;
    }
    expect(thrown).toBeInstanceOf(AppError);
    expect(thrown).toMatchObject({
      statusCode: 409,
      code: "INVALID_TRANSITION",
      details: { from, to: "CANCELLED" },
    });
  });

  it.each(STATUSES)("TEST-127: the Operator rule allows cancel only from ACCEPTED (%s)", (from) => {
    const allowed = from === "ACCEPTED";
    expect(canOperatorCancel(from)).toBe(allowed);

    const thrown = thrownBy(() => assertOperatorCancel(from));
    if (allowed) {
      expect(thrown).toBeUndefined();
      return;
    }
    expect(thrown).toBeInstanceOf(AppError);
    expect(thrown).toMatchObject({
      statusCode: 409,
      code: "INVALID_TRANSITION",
      details: { from, to: "CANCELLED" },
    });
  });

  it.each(NOBODY_CANCELS)("TEST-127: nobody can cancel from %s", (from) => {
    expect(canTransition(from, "CANCELLED")).toBe(false);
    expect(canCustomerCancel(from)).toBe(false);
    expect(canOperatorCancel(from)).toBe(false);
  });

  it("TEST-127: no status is cancellable by both roles, so the two rules never overlap", () => {
    expect(STATUSES.filter((from) => canCustomerCancel(from) && canOperatorCancel(from))).toEqual([]);
  });
});
