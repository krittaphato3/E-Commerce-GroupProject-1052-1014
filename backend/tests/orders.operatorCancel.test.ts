import { describe, it, expect, beforeEach, afterAll, vi } from "vitest";
import request from "supertest";
import type { Response as SupertestResponse } from "supertest";
import type { OrderStatus, PaymentStatus } from "@prisma/client";
import { app } from "../src/app.js";
import { testPrisma, clearTestDatabase } from "./helpers/testDb.js";
import { seedDatabase } from "../prisma/seed.js";
import * as orderStateMachine from "../src/services/orderStateMachine.js";

const CUSTOMER1_EMAIL = "customer1@campusbites.test";
const OPERATOR1_EMAIL = "operator1@campusbites.test";
const OPERATOR2_EMAIL = "operator2@campusbites.test";
const CUSTOMER_PASSWORD = process.env.SEED_CUSTOMER_PASSWORD ?? "";
const OPERATOR_PASSWORD = process.env.SEED_OPERATOR_PASSWORD ?? "";
const ITERATIONS = 10;

function sessionCookie(response: SupertestResponse): string | undefined {
  const raw = response.headers["set-cookie"];
  const cookies = raw ? (Array.isArray(raw) ? raw : [String(raw)]) : [];
  return cookies.find((value) => value.startsWith("cb_session="))?.split(";")[0];
}

async function loginCookie(email: string, password: string): Promise<string> {
  const response = await request(app).post("/api/auth/login").send({ email, password });
  expect(response.status).toBe(200);
  const cookie = sessionCookie(response);
  expect(cookie).toBeDefined();
  return cookie as string;
}

function itemByName(name: string) {
  return testPrisma.menuItem.findUniqueOrThrow({ where: { name } });
}

function userByEmail(email: string) {
  return testPrisma.user.findUniqueOrThrow({ where: { email } });
}

/** Places an order as customer1 and returns its id and total. */
async function createOrder(cookie: string, lines: Array<[name: string, quantity: number]>) {
  const items = [];
  for (const [name, quantity] of lines) {
    items.push({ menuItemId: (await itemByName(name)).id, quantity });
  }

  const response = await request(app).post("/api/orders").set("Cookie", cookie).send({ items });
  expect(response.status).toBe(201);
  return response.body.order as { id: number; totalSatang: number };
}

function post(path: string, cookie?: string) {
  const call = request(app).post(path);
  return cookie ? call.set("Cookie", cookie) : call;
}

function operatorCancel(orderId: number | string, cookie?: string) {
  return post(`/api/orders/${orderId}/operator-cancel`, cookie);
}

function pay(orderId: number, totalSatang: number, cookie: string) {
  return post(`/api/orders/${orderId}/pay`, cookie).send({ amountSatang: totalSatang });
}

/** Every item's stock and availability, keyed by id, read straight from the database. */
async function stockSnapshot() {
  const items = await testPrisma.menuItem.findMany({
    orderBy: { id: "asc" },
    select: { id: true, stockQty: true, isAvailable: true },
  });
  return new Map(items.map(({ id, ...rest }) => [id, rest]));
}

function readOrder(orderId: number) {
  return testPrisma.order.findUniqueOrThrow({
    where: { id: orderId },
    include: { items: { orderBy: { id: "asc" } }, history: { orderBy: { id: "asc" } } },
  });
}

/** The TEST-40 synchronization barrier: releases once `expectedCount` callers arrive. */
function createBarrier(expectedCount = 2, timeoutMs = 4000) {
  let count = 0;
  let release!: () => void;
  let rejectTimeout!: (err: Error) => void;

  const promise = new Promise<void>((resolve, reject) => {
    release = resolve;
    rejectTimeout = reject;
  });

  const timer = setTimeout(() => {
    rejectTimeout(
      new Error(`Barrier timed out after ${timeoutMs}ms waiting for ${expectedCount} callers (reached ${count})`)
    );
  }, timeoutMs);
  // A test that fails before both callers arrive must not leave an unhandled rejection.
  promise.catch(() => {});

  return async function wait() {
    count += 1;
    if (count >= expectedCount) {
      clearTimeout(timer);
      release();
    }
    await promise;
  };
}

describe("F-12 Operator Cancellation and Refund (AC-124 to AC-126, AC-128 to AC-133)", () => {
  let customer1Cookie: string;
  let operator1Cookie: string;

  /** An ACCEPTED order of customer1, paid through the real payment endpoint when `paid`. */
  async function acceptedOrder(lines: Array<[string, number]>, paid: boolean) {
    const order = await createOrder(customer1Cookie, lines);
    const accepted = await post(`/api/orders/${order.id}/accept`, operator1Cookie);
    expect(accepted.status).toBe(200);

    if (paid) {
      const payment = await pay(order.id, order.totalSatang, customer1Cookie);
      expect(payment.status).toBe(200);
    }

    return order;
  }

  beforeEach(async () => {
    await clearTestDatabase(testPrisma);
    await seedDatabase(testPrisma);
    customer1Cookie = await loginCookie(CUSTOMER1_EMAIL, CUSTOMER_PASSWORD);
    operator1Cookie = await loginCookie(OPERATOR1_EMAIL, OPERATOR_PASSWORD);
  });

  afterAll(async () => {
    await testPrisma.$disconnect();
  });

  it("TEST-124: an operator cancels an ACCEPTED, UNPAID order: 200, CANCELLED and UNPAID, one new OPERATOR history row", async () => {
    const operator = await userByEmail(OPERATOR1_EMAIL);
    const order = await acceptedOrder([["Basil Pork Rice", 2]], false);
    const historyBefore = (await readOrder(order.id)).history.length;
    expect(historyBefore).toBe(2);

    // FR-17 asks for no reason; anything sent in a body is ignored, as for accept.
    const res = await operatorCancel(order.id, operator1Cookie).send({
      status: "COMPLETED",
      paymentStatus: "PAID",
      reason: "ignored",
    });

    expect(res.status).toBe(200);
    expect(res.body.order).toMatchObject({ id: order.id, status: "CANCELLED", paymentStatus: "UNPAID" });
    expect(res.body.order.customer).toMatchObject({ displayName: "Alice Customer" });

    const dbOrder = await readOrder(order.id);
    expect(dbOrder.status).toBe("CANCELLED");
    expect(dbOrder.paymentStatus).toBe("UNPAID");
    expect(dbOrder.history).toHaveLength(historyBefore + 1);
    expect(dbOrder.history[historyBefore]).toMatchObject({
      fromStatus: "ACCEPTED",
      toStatus: "CANCELLED",
      actorId: operator.id,
      actorRole: "OPERATOR",
      note: null,
    });

    for (const [label, cookie] of [
      ["owner", customer1Cookie],
      ["operator", operator1Cookie],
    ] as const) {
      const view = await request(app).get(`/api/orders/${order.id}`).set("Cookie", cookie);
      expect(view.status, label).toBe(200);
      expect(view.body.order, label).toMatchObject({ status: "CANCELLED", paymentStatus: "UNPAID" });
      expect(view.body.order.history, label).toHaveLength(historyBefore + 1);
      expect(view.body.order.history[historyBefore], label).toMatchObject({
        fromStatus: "ACCEPTED",
        toStatus: "CANCELLED",
        actorRole: "OPERATOR",
        note: null,
      });
    }
  });

  it("TEST-125: cancelling an ACCEPTED, PAID order sets CANCELLED and REFUNDED together and keeps the amounts", async () => {
    const order = await acceptedOrder(
      [
        ["Basil Pork Rice", 2],
        ["Thai Iced Tea", 3],
      ],
      true
    );
    const before = await readOrder(order.id);
    expect(before.paymentStatus).toBe("PAID");

    const res = await operatorCancel(order.id, operator1Cookie);

    expect(res.status).toBe(200);
    expect(res.body.order).toMatchObject({ id: order.id, status: "CANCELLED", paymentStatus: "REFUNDED" });

    const after = await readOrder(order.id);
    expect(after.status).toBe("CANCELLED");
    expect(after.paymentStatus).toBe("REFUNDED");
    expect(after.totalSatang).toBe(before.totalSatang);
    expect(after.items).toEqual(before.items);
    expect(res.body.order.totalSatang).toBe(before.totalSatang);
    expect(res.body.order.items).toHaveLength(2);

    const view = await request(app).get(`/api/orders/${order.id}`).set("Cookie", customer1Cookie);
    expect(view.status).toBe(200);
    expect(view.body.order).toMatchObject({ status: "CANCELLED", paymentStatus: "REFUNDED" });
  });

  it("TEST-126: stock rises by exactly the ordered quantities, and a disabled item stays disabled", async () => {
    const basil = await itemByName("Basil Pork Rice");
    const tea = await itemByName("Thai Iced Tea");
    expect([basil.id, tea.id]).toEqual([1, 4]);

    const stockBeforeOrder = await stockSnapshot();
    const order = await acceptedOrder(
      [
        ["Basil Pork Rice", 2],
        ["Thai Iced Tea", 3],
      ],
      true
    );
    const reserved = await stockSnapshot();
    expect(reserved.get(basil.id)!.stockQty).toBe(stockBeforeOrder.get(basil.id)!.stockQty - 2);
    expect(reserved.get(tea.id)!.stockQty).toBe(stockBeforeOrder.get(tea.id)!.stockQty - 3);
    await testPrisma.menuItem.update({ where: { id: tea.id }, data: { isAvailable: false } });

    const res = await operatorCancel(order.id, operator1Cookie);
    expect(res.status).toBe(200);

    const expected = new Map(reserved);
    expected.set(basil.id, { stockQty: reserved.get(basil.id)!.stockQty + 2, isAvailable: true });
    expected.set(tea.id, { stockQty: reserved.get(tea.id)!.stockQty + 3, isAvailable: false });
    expect(await stockSnapshot()).toEqual(expected);
  });

  it("TEST-128: operator cancel from any status other than ACCEPTED returns 409 and changes nothing", async () => {
    const cases: Array<[OrderStatus, PaymentStatus]> = [
      ["PENDING", "UNPAID"],
      ["PREPARING", "PAID"],
      ["READY", "PAID"],
      ["COMPLETED", "PAID"],
      ["REJECTED", "UNPAID"],
      ["CANCELLED", "REFUNDED"],
    ];

    for (const [status, paymentStatus] of cases) {
      let order: { id: number };

      if (status === "PENDING") {
        order = await createOrder(customer1Cookie, [["Basil Pork Rice", 1]]);
      } else if (status === "REJECTED") {
        // Reached through a real reject, so the stock was restored once already.
        order = await createOrder(customer1Cookie, [["Basil Pork Rice", 1]]);
        const rejected = await post(`/api/orders/${order.id}/reject`, operator1Cookie).send({
          reason: "Sold out of basil today",
        });
        expect(rejected.status).toBe(200);
      } else if (status === "CANCELLED") {
        // Reached through a first real cancel, so the second one proves no double restore.
        order = await acceptedOrder([["Basil Pork Rice", 1]], true);
        expect((await operatorCancel(order.id, operator1Cookie)).status).toBe(200);
      } else {
        order = await createOrder(customer1Cookie, [["Basil Pork Rice", 1]]);
        await testPrisma.order.update({ where: { id: order.id }, data: { status, paymentStatus } });
      }

      const stockBefore = await stockSnapshot();
      const orderBefore = await readOrder(order.id);
      expect(orderBefore.status, status).toBe(status);
      expect(orderBefore.paymentStatus, status).toBe(paymentStatus);

      const res = await operatorCancel(order.id, operator1Cookie);

      expect(res.status, status).toBe(409);
      expect(res.body.error.code, status).toBe("INVALID_TRANSITION");
      expect(res.body.error.details, status).toEqual({ from: status, to: "CANCELLED" });
      expect(await readOrder(order.id), status).toEqual(orderBefore);
      expect(await stockSnapshot(), status).toEqual(stockBefore);
    }
  });

  it("TEST-129: the Customer endpoint still returns 409 for the owner's ACCEPTED order, paid or unpaid, and changes nothing", async () => {
    for (const paid of [false, true]) {
      const order = await acceptedOrder([["Basil Pork Rice", 1]], paid);
      const stockBefore = await stockSnapshot();
      const orderBefore = await readOrder(order.id);

      const res = await post(`/api/orders/${order.id}/cancel`, customer1Cookie);

      expect(res.status, `paid=${paid}`).toBe(409);
      expect(res.body.error.code, `paid=${paid}`).toBe("INVALID_TRANSITION");
      expect(res.body.error.details, `paid=${paid}`).toEqual({ from: "ACCEPTED", to: "CANCELLED" });
      expect(await readOrder(order.id), `paid=${paid}`).toEqual(orderBefore);
      expect(await stockSnapshot(), `paid=${paid}`).toEqual(stockBefore);
    }
  });

  it("TEST-130: operator cancel against start preparing on a paid order has exactly one winner, 10 times", async () => {
    const operator2Cookie = await loginCookie(OPERATOR2_EMAIL, OPERATOR_PASSWORD);
    const operator1 = await userByEmail(OPERATOR1_EMAIL);
    const operator2 = await userByEmail(OPERATOR2_EMAIL);
    const basil = await itemByName("Basil Pork Rice");
    const originalAssertTransition = orderStateMachine.assertTransition;

    for (let attempt = 1; attempt <= ITERATIONS; attempt += 1) {
      const stockBeforeOrder = (await stockSnapshot()).get(basil.id)!.stockQty;
      const order = await acceptedOrder([["Basil Pork Rice", 2]], true);
      const barrier = createBarrier();

      // Both requests have read ACCEPTED before either one is allowed to write.
      const spy = vi
        .spyOn(orderStateMachine, "assertTransition")
        .mockImplementation(async (from, to) => {
          originalAssertTransition(from, to);
          await barrier();
        });

      try {
        const [cancelRes, startRes] = await Promise.all([
          operatorCancel(order.id, operator1Cookie),
          post(`/api/orders/${order.id}/start`, operator2Cookie),
        ]);

        expect([cancelRes.status, startRes.status].sort(), `attempt ${attempt}`).toEqual([200, 409]);
        expect(spy, `attempt ${attempt}`).toHaveBeenCalledTimes(2);

        const cancelWon = cancelRes.status === 200;
        const loser = cancelWon ? startRes : cancelRes;
        expect(loser.body.error.code).toBe("INVALID_TRANSITION");
        expect(loser.body.error.details).toEqual({
          from: cancelWon ? "CANCELLED" : "PREPARING",
          to: cancelWon ? "PREPARING" : "CANCELLED",
        });

        const dbOrder = await readOrder(order.id);
        expect(dbOrder.status).toBe(cancelWon ? "CANCELLED" : "PREPARING");
        expect(dbOrder.paymentStatus).toBe(cancelWon ? "REFUNDED" : "PAID");
        expect(dbOrder.history).toHaveLength(3);
        expect(dbOrder.history[2]).toMatchObject({
          fromStatus: "ACCEPTED",
          toStatus: cancelWon ? "CANCELLED" : "PREPARING",
          actorId: cancelWon ? operator1.id : operator2.id,
          actorRole: "OPERATOR",
        });

        // Restored exactly once when cancel won, still reserved when start won.
        const stockAfter = (await stockSnapshot()).get(basil.id)!.stockQty;
        expect(stockAfter, `attempt ${attempt}`).toBe(cancelWon ? stockBeforeOrder : stockBeforeOrder - 2);
      } finally {
        spy.mockRestore();
      }
    }
  });

  it("TEST-131: operator cancel against the owner's payment never ends CANCELLED and PAID, and stock is restored once", async () => {
    const basil = await itemByName("Basil Pork Rice");
    const outcomes = new Set<string>();

    for (let attempt = 1; attempt <= ITERATIONS; attempt += 1) {
      const stockBeforeOrder = (await stockSnapshot()).get(basil.id)!.stockQty;
      const order = await acceptedOrder([["Basil Pork Rice", 2]], false);

      const [cancelRes, payRes] = await Promise.all([
        operatorCancel(order.id, operator1Cookie),
        pay(order.id, order.totalSatang, customer1Cookie),
      ]);

      // Cancel always wins the order status; only the payment decides REFUNDED or UNPAID.
      expect(cancelRes.status, `attempt ${attempt}`).toBe(200);
      expect([200, 409], `attempt ${attempt}`).toContain(payRes.status);

      const dbOrder = await readOrder(order.id);
      expect(dbOrder.status, `attempt ${attempt}`).toBe("CANCELLED");
      expect(dbOrder.paymentStatus, `attempt ${attempt}`).toBe(payRes.status === 200 ? "REFUNDED" : "UNPAID");
      expect(cancelRes.body.order.status).toBe("CANCELLED");
      expect(dbOrder.history.filter((row) => row.toStatus === "CANCELLED")).toHaveLength(1);
      expect((await stockSnapshot()).get(basil.id)!.stockQty, `attempt ${attempt}`).toBe(stockBeforeOrder);
      outcomes.add(dbOrder.paymentStatus);
    }

    expect([...outcomes].every((value) => value === "REFUNDED" || value === "UNPAID")).toBe(true);
  });

  it("TEST-131: a payment that commits after the cancel's read still ends REFUNDED", async () => {
    const basil = await itemByName("Basil Pork Rice");
    const stockBeforeOrder = (await stockSnapshot()).get(basil.id)!.stockQty;
    const order = await acceptedOrder([["Basil Pork Rice", 2]], false);
    const originalAssertTransition = orderStateMachine.assertTransition;

    let cancelHasRead!: () => void;
    const reached = new Promise<void>((resolve) => {
      cancelHasRead = resolve;
    });
    let letCancelWrite!: () => void;
    const hold = new Promise<void>((resolve) => {
      letCancelWrite = resolve;
    });

    // The cancel has read ACCEPTED and UNPAID, then waits while the payment commits.
    const spy = vi
      .spyOn(orderStateMachine, "assertTransition")
      .mockImplementation(async (from, to) => {
        originalAssertTransition(from, to);
        cancelHasRead();
        await hold;
      });

    try {
      const cancelPromise = operatorCancel(order.id, operator1Cookie).then((response) => response);
      const first = await Promise.race([reached.then(() => null), cancelPromise]);
      // A cancel that never reaches the transition check answered early; show its status.
      expect(first === null ? null : first.status, "cancel must reach the transition check").toBeNull();

      const payRes = await pay(order.id, order.totalSatang, customer1Cookie);
      expect(payRes.status).toBe(200);
      expect((await readOrder(order.id)).paymentStatus).toBe("PAID");

      letCancelWrite();
      const cancelRes = await cancelPromise;

      expect(cancelRes.status).toBe(200);
      expect(cancelRes.body.order).toMatchObject({ status: "CANCELLED", paymentStatus: "REFUNDED" });

      const dbOrder = await readOrder(order.id);
      expect(dbOrder.status).toBe("CANCELLED");
      expect(dbOrder.paymentStatus).toBe("REFUNDED");
      expect(dbOrder.history.filter((row) => row.toStatus === "CANCELLED")).toHaveLength(1);
      expect((await stockSnapshot()).get(basil.id)!.stockQty).toBe(stockBeforeOrder);
    } finally {
      letCancelWrite();
      spy.mockRestore();
    }
  });

  it("TEST-132: a customer gets 403, anonymous 401, a missing order 404 and a bad id 400; nothing changes", async () => {
    const order = await acceptedOrder([["Basil Pork Rice", 1]], true);
    const stockBefore = await stockSnapshot();
    const orderBefore = await readOrder(order.id);

    const cases = [
      { label: "owner customer", res: await operatorCancel(order.id, customer1Cookie), status: 403, code: "FORBIDDEN" },
      { label: "anonymous", res: await operatorCancel(order.id), status: 401, code: "UNAUTHENTICATED" },
      { label: "missing id", res: await operatorCancel(99999, operator1Cookie), status: 404, code: "NOT_FOUND" },
      { label: "non-numeric id", res: await operatorCancel("abc", operator1Cookie), status: 400, code: "VALIDATION_ERROR" },
    ];

    for (const { label, res, status, code } of cases) {
      expect(res.status, label).toBe(status);
      expect(res.body.error.code, label).toBe(code);
      expect(Object.keys(res.body), label).toEqual(["error"]);
    }

    // Generic error only: no order data in the 403 and 401 bodies.
    for (const { label, res } of cases.slice(0, 2)) {
      expect(Object.keys(res.body.error).sort(), label).toEqual(["code", "message"]);
      expect(JSON.stringify(res.body), label).not.toMatch(/CB-\d{6}|ACCEPTED|PAID|totalSatang|items/);
    }

    expect(await readOrder(order.id)).toEqual(orderBefore);
    expect(await stockSnapshot()).toEqual(stockBefore);
  });

  it("TEST-133: if writing the history row fails, the response is 500 and nothing changes", async () => {
    const order = await acceptedOrder(
      [
        ["Basil Pork Rice", 2],
        ["Thai Iced Tea", 3],
      ],
      true
    );
    const stockBefore = await stockSnapshot();
    const orderBefore = await readOrder(order.id);
    expect(orderBefore.status).toBe("ACCEPTED");
    expect(orderBefore.paymentStatus).toBe("PAID");

    await testPrisma.$executeRawUnsafe(`
      CREATE OR REPLACE FUNCTION test133_reject_cancel_history() RETURNS trigger AS $$
      BEGIN
        IF NEW."toStatus" = 'CANCELLED' THEN
          RAISE EXCEPTION 'TEST-133 forced history failure';
        END IF;
        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql
    `);

    try {
      await testPrisma.$executeRawUnsafe(`
        CREATE TRIGGER test133_reject_cancel_history
        BEFORE INSERT ON "OrderStatusHistory"
        FOR EACH ROW EXECUTE FUNCTION test133_reject_cancel_history()
      `);

      const res = await operatorCancel(order.id, operator1Cookie);

      expect(res.status).toBe(500);
      expect(res.body).toEqual({
        error: { code: "INTERNAL_ERROR", message: "Something went wrong." },
      });

      // Status, payment status, stock and history are all rolled back together.
      expect(await readOrder(order.id)).toEqual(orderBefore);
      expect(await stockSnapshot()).toEqual(stockBefore);
    } finally {
      await testPrisma.$executeRawUnsafe(
        `DROP TRIGGER IF EXISTS test133_reject_cancel_history ON "OrderStatusHistory"`
      );
      await testPrisma.$executeRawUnsafe(`DROP FUNCTION IF EXISTS test133_reject_cancel_history()`);
    }
  });
});
