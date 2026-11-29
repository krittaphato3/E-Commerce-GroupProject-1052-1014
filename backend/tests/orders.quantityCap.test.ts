import { describe, it, expect, beforeEach, afterAll } from "vitest";
import request from "supertest";
import type { Response as SupertestResponse } from "supertest";
import { app } from "../src/app.js";
import { testPrisma, clearTestDatabase } from "./helpers/testDb.js";
import { seedDatabase } from "../prisma/seed.js";
import { AppError } from "../src/middleware/error.js";
import { orderService } from "../src/services/orderService.js";
import { maxLineQuantity } from "../src/services/menuRules.js";

const CUSTOMER1_EMAIL = "customer1@campusbites.test";
const CUSTOMER2_EMAIL = "customer2@campusbites.test";
const CUSTOMER_PASSWORD = process.env.SEED_CUSTOMER_PASSWORD ?? "";
const ITERATIONS = 10;

function sessionCookie(response: SupertestResponse): string | undefined {
  const raw = response.headers["set-cookie"];
  const cookies = raw ? (Array.isArray(raw) ? raw : [String(raw)]) : [];
  return cookies.find((value) => value.startsWith("cb_session="))?.split(";")[0];
}

async function loginCookie(email: string): Promise<string> {
  const response = await request(app)
    .post("/api/auth/login")
    .send({ email, password: CUSTOMER_PASSWORD });
  expect(response.status).toBe(200);
  const cookie = sessionCookie(response);
  expect(cookie).toBeDefined();
  return cookie as string;
}

function itemByName(name: string) {
  return testPrisma.menuItem.findUniqueOrThrow({ where: { name } });
}

async function setStock(id: number, stockQty: number) {
  await testPrisma.menuItem.update({ where: { id }, data: { stockQty, isAvailable: true } });
}

async function stockOf(id: number): Promise<number> {
  return (await testPrisma.menuItem.findUniqueOrThrow({ where: { id } })).stockQty;
}

function postOrder(cookie: string, items: Array<{ menuItemId: number; quantity: unknown }>) {
  return request(app).post("/api/orders").set("Cookie", cookie).send({ items });
}

async function clearOrders() {
  await testPrisma.orderStatusHistory.deleteMany();
  await testPrisma.orderItem.deleteMany();
  await testPrisma.order.deleteMany();
}

async function savedState() {
  return {
    orders: await testPrisma.order.count(),
    orderItems: await testPrisma.orderItem.count(),
    history: await testPrisma.orderStatusHistory.count(),
    stock: await testPrisma.menuItem.findMany({
      orderBy: { id: "asc" },
      select: { id: true, stockQty: true },
    }),
  };
}

/** Sends the order and asserts that no order row was written and no stock changed. */
async function expectRefused(
  cookie: string,
  items: Array<{ menuItemId: number; quantity: unknown }>,
  status: number,
  code: string,
  label: string
) {
  const before = await savedState();
  const response = await postOrder(cookie, items);
  expect(response.status, label).toBe(status);
  expect(response.body.error.code, label).toBe(code);
  expect(await savedState(), `${label}: nothing is saved`).toEqual(before);
  return response;
}

/**
 * Makes two order transactions overlap. The test holds the item's row lock, starts
 * both requests, waits until PostgreSQL reports two backends waiting for a lock,
 * and only then releases the row. A design that reads the stock before it locks
 * the row has already read the old stock in both transactions at that point.
 */
async function raceOnLockedItem(
  itemId: number,
  requests: Array<() => PromiseLike<SupertestResponse>>
): Promise<SupertestResponse[]> {
  let pending: Array<Promise<SupertestResponse>> = [];

  await testPrisma.$transaction(
    async (tx) => {
      await tx.$queryRaw`SELECT "id" FROM "MenuItem" WHERE "id" = ${itemId}::int FOR UPDATE`;
      pending = requests.map((send) => Promise.resolve(send()));
      pending.forEach((promise) => promise.catch(() => {}));

      const deadline = Date.now() + 3000;
      for (;;) {
        // Read outside `tx`: pg_stat_activity is frozen within a transaction.
        const [row] = await testPrisma.$queryRaw<Array<{ waiting: number }>>`
          SELECT count(*)::int AS waiting
            FROM pg_stat_activity
           WHERE datname = current_database() AND wait_event_type = 'Lock'`;
        if (row.waiting >= requests.length) return;
        if (Date.now() > deadline) {
          throw new Error(`Only ${row.waiting} of ${requests.length} orders reached the row lock`);
        }
        await new Promise((resolve) => setTimeout(resolve, 10));
      }
    },
    { timeout: 4500 }
  );

  return Promise.all(pending);
}

describe("CR-01 stock-aware per-line quantity cap (AC-148 to AC-154, AC-156, AC-157, AC-160)", () => {
  let cookie: string;

  beforeEach(async () => {
    await clearTestDatabase(testPrisma);
    await seedDatabase(testPrisma);
    cookie = await loginCookie(CUSTOMER1_EMAIL);
  });

  afterAll(async () => {
    await testPrisma.$disconnect();
  });

  it("TEST-148: quantity 5 is accepted at stock 10 and 12, with the server total", async () => {
    const basil = await itemByName("Basil Pork Rice");

    for (const [stock, after] of [
      [10, 5],
      [12, 7],
    ]) {
      await setStock(basil.id, stock);
      const response = await postOrder(cookie, [{ menuItemId: basil.id, quantity: 5 }]);

      expect(response.status, `stock ${stock}`).toBe(201);
      expect(await stockOf(basil.id)).toBe(after);
      expect(response.body.order.items[0].quantity).toBe(5);
      expect(response.body.order.totalSatang).toBe(basil.priceSatang * 5);
      const line = await testPrisma.orderItem.findFirstOrThrow({
        where: { orderId: response.body.order.id },
      });
      expect(line.quantity).toBe(5);
    }
  });

  it.each([10, 12])(
    "TEST-149: quantity 6 at stock %i returns 400 VALIDATION_ERROR and saves nothing",
    async (stock) => {
      const basil = await itemByName("Basil Pork Rice");
      await setStock(basil.id, stock);

      await expectRefused(
        cookie,
        [{ menuItemId: basil.id, quantity: 6 }],
        400,
        "VALIDATION_ERROR",
        `stock ${stock}, quantity 6`
      );
    }
  );

  it.each([
    ["sold-out", "Chicken Sandwich", 6],
    ["sold-out", "Chicken Sandwich", 10],
    ["disabled", "Pad Thai", 6],
    ["disabled", "Pad Thai", 10],
  ])(
    "TEST-149: a %s item (%s) with quantity %i returns 400 before stock is looked at",
    async (_state, name, quantity) => {
      const item = await itemByName(name);

      await expectRefused(
        cookie,
        [{ menuItemId: item.id, quantity }],
        400,
        "VALIDATION_ERROR",
        `${name}, quantity ${quantity}`
      );
    }
  );

  it.each([
    [4, 2, 2],
    [8, 4, 4],
  ])(
    "TEST-150: at stock %i quantity %i is accepted",
    async (stock, quantity, after) => {
      const basil = await itemByName("Basil Pork Rice");
      await setStock(basil.id, stock);

      const response = await postOrder(cookie, [{ menuItemId: basil.id, quantity }]);

      expect(response.status).toBe(201);
      expect(await stockOf(basil.id)).toBe(after);
    }
  );

  it.each([
    ["TEST-150", 4, 3, 2],
    ["TEST-150", 8, 5, 4],
    ["TEST-151", 3, 2, 1],
    ["TEST-151", 2, 2, 1],
  ])(
    "%s: at stock %i quantity %i returns 409 QUANTITY_LIMIT_EXCEEDED with allowedMax %i",
    async (_id, stock, quantity, allowedMax) => {
      const basil = await itemByName("Basil Pork Rice");
      await setStock(basil.id, stock);

      const response = await expectRefused(
        cookie,
        [{ menuItemId: basil.id, quantity }],
        409,
        "QUANTITY_LIMIT_EXCEEDED",
        `stock ${stock}, quantity ${quantity}`
      );

      expect(response.body.error.details).toEqual({ itemId: basil.id, allowedMax });
      expect(response.body.error.message).toBe(
        `You can order at most ${allowedMax} of Basil Pork Rice in one order.`
      );
    }
  );

  it.each([
    [3, 2],
    [2, 1],
  ])("TEST-151: at stock %i quantity 1 is accepted", async (stock, after) => {
    const basil = await itemByName("Basil Pork Rice");
    await setStock(basil.id, stock);

    const response = await postOrder(cookie, [{ menuItemId: basil.id, quantity: 1 }]);

    expect(response.status).toBe(201);
    expect(await stockOf(basil.id)).toBe(after);
  });

  it("TEST-152: the last unit can be bought; at stock 0 the answer is 409 ITEM_UNAVAILABLE", async () => {
    const basil = await itemByName("Basil Pork Rice");
    await setStock(basil.id, 1);

    const last = await postOrder(cookie, [{ menuItemId: basil.id, quantity: 1 }]);
    expect(last.status).toBe(201);
    expect(await stockOf(basil.id)).toBe(0);

    const soldOut = await expectRefused(
      cookie,
      [{ menuItemId: basil.id, quantity: 1 }],
      409,
      "ITEM_UNAVAILABLE",
      "stock 0"
    );
    expect(soldOut.body.error.details).toEqual({
      menuItemId: basil.id,
      requested: 1,
      available: 0,
    });
  });

  it.each([
    ["a", 10, 2, 4, 3, "B"],
    ["b", 4, 3, 10, 2, "A"],
    ["c", 4, 3, 3, 2, "A"],
    ["d", 4, 3, 0, 1, "A"],
  ])(
    "TEST-153 (%s): a two-line order with a line over its maximum is refused as a whole",
    async (_case, stockA, quantityA, stockB, quantityB, named) => {
      const a = await itemByName("Basil Pork Rice");
      const b = await itemByName("Green Curry with Rice");
      expect(a.id).toBeLessThan(b.id);
      await setStock(a.id, stockA);
      await setStock(b.id, stockB);

      const response = await expectRefused(
        cookie,
        [
          { menuItemId: a.id, quantity: quantityA },
          { menuItemId: b.id, quantity: quantityB },
        ],
        409,
        "QUANTITY_LIMIT_EXCEEDED",
        "two-line order"
      );

      expect(response.body.error.details).toEqual({
        itemId: named === "A" ? a.id : b.id,
        allowedMax: 2,
      });
      expect(await testPrisma.order.count()).toBe(0);
      expect(await testPrisma.orderItem.count()).toBe(0);
      expect(await testPrisma.orderStatusHistory.count()).toBe(0);
    }
  );

  it.each([
    [4, 2, 2, 1],
    [10, 5, 5, 2],
  ])(
    "TEST-154: at stock %i two overlapping orders of %i give one 201 and one 409, 10 times",
    async (stock, quantity, finalStock, allowedMax) => {
      const cookieTwo = await loginCookie(CUSTOMER2_EMAIL);
      const basil = await itemByName("Basil Pork Rice");

      for (let attempt = 1; attempt <= ITERATIONS; attempt += 1) {
        await clearOrders();
        await setStock(basil.id, stock);
        const items = [{ menuItemId: basil.id, quantity }];

        const responses = await raceOnLockedItem(basil.id, [
          () => postOrder(cookie, items),
          () => postOrder(cookieTwo, items),
        ]);

        const statuses = responses.map((r) => r.status).sort((x, y) => x - y);
        expect(statuses, `attempt ${attempt}`).toEqual([201, 409]);
        const refused = responses.find((r) => r.status === 409)!;
        expect(refused.body.error.code, `attempt ${attempt}`).toBe("QUANTITY_LIMIT_EXCEEDED");
        expect(refused.body.error.details).toEqual({ itemId: basil.id, allowedMax });
        expect(await stockOf(basil.id), `attempt ${attempt}`).toBe(finalStock);
        expect(await testPrisma.orderItem.count({ where: { menuItemId: basil.id } })).toBe(1);
      }
    }
  );

  it("TEST-154: at stock 2 two overlapping orders of 1 both succeed and stock ends at 0, 10 times", async () => {
    const cookieTwo = await loginCookie(CUSTOMER2_EMAIL);
    const basil = await itemByName("Basil Pork Rice");

    for (let attempt = 1; attempt <= ITERATIONS; attempt += 1) {
      await clearOrders();
      await setStock(basil.id, 2);
      const items = [{ menuItemId: basil.id, quantity: 1 }];

      const responses = await raceOnLockedItem(basil.id, [
        () => postOrder(cookie, items),
        () => postOrder(cookieTwo, items),
      ]);

      expect(
        responses.map((r) => r.status),
        `attempt ${attempt}`
      ).toEqual([201, 201]);
      expect(await stockOf(basil.id), `attempt ${attempt}`).toBe(0);
      const lines = await testPrisma.orderItem.findMany({ where: { menuItemId: basil.id } });
      expect(lines.map((line) => line.quantity)).toEqual([1, 1]);
    }
  });

  it("TEST-156: invalid quantities return 400 and a ten-line order of 5 each is accepted", async () => {
    const basil = await itemByName("Basil Pork Rice");
    await setStock(basil.id, 10);

    for (const quantity of [0, -1, 1.5, "2"]) {
      await expectRefused(
        cookie,
        [{ menuItemId: basil.id, quantity }],
        400,
        "VALIDATION_ERROR",
        `quantity ${JSON.stringify(quantity)}`
      );
    }

    const ids: number[] = [];
    for (let index = 0; index < 10; index += 1) {
      const created = await testPrisma.menuItem.create({
        data: {
          name: `Cap Test Item ${index + 1}`,
          description: "Item used to build a ten-line order",
          priceSatang: 1000,
          stockQty: 10,
          isAvailable: true,
        },
      });
      ids.push(created.id);
    }

    const response = await postOrder(
      cookie,
      ids.map((menuItemId) => ({ menuItemId, quantity: 5 }))
    );

    expect(response.status).toBe(201);
    expect(await testPrisma.orderItem.count()).toBe(10);
    for (const id of ids) {
      expect(await stockOf(id)).toBe(5);
    }
  });

  it.each([
    [4, 5],
    [3, 4],
    [2, 3],
    [1, 2],
    [0, 2],
  ])(
    "TEST-157: at stock %i quantity %i stays 409 ITEM_UNAVAILABLE with its existing details",
    async (stock, quantity) => {
      const basil = await itemByName("Basil Pork Rice");
      await setStock(basil.id, stock);

      const response = await expectRefused(
        cookie,
        [{ menuItemId: basil.id, quantity }],
        409,
        "ITEM_UNAVAILABLE",
        `stock ${stock}, quantity ${quantity}`
      );

      expect(response.body.error.details).toEqual({
        menuItemId: basil.id,
        requested: quantity,
        available: stock,
      });
    }
  );

  it.each([1, 5])(
    "TEST-157: a disabled item with stock 10 and quantity %i stays 409 ITEM_UNAVAILABLE",
    async (quantity) => {
      const item = await itemByName("Pad Thai");
      await testPrisma.menuItem.update({ where: { id: item.id }, data: { stockQty: 10 } });

      const response = await expectRefused(
        cookie,
        [{ menuItemId: item.id, quantity }],
        409,
        "ITEM_UNAVAILABLE",
        `disabled, quantity ${quantity}`
      );

      expect(response.body.error.details).toEqual({
        menuItemId: item.id,
        requested: quantity,
        available: 0,
      });
    }
  );

  it(
    "TEST-160: the real reservation agrees with maxLineQuantity for stock 0 to 30 and quantity 1 to 5",
    async () => {
      const customer = await testPrisma.user.findUniqueOrThrow({
        where: { email: CUSTOMER1_EMAIL },
      });
      const basil = await itemByName("Basil Pork Rice");
      // The contract table (DEC-58) for stock 0 to 30; the formula alone gives 1 at 0.
      const contractMax = [1, 1, 1, 1, 2, 2, 3, 3, 4, 4, ...Array<number>(21).fill(5)];
      const actual: string[] = [];
      const fromContract: string[] = [];
      const fromFunction: string[] = [];

      const expected = (stock: number, quantity: number, max: number) => {
        if (stock >= 1 && quantity <= stock && quantity <= max) return "accepted";
        if (quantity > stock) return "ITEM_UNAVAILABLE";
        return `QUANTITY_LIMIT_EXCEEDED allowedMax ${max}`;
      };

      for (let stock = 0; stock <= 30; stock += 1) {
        for (let quantity = 1; quantity <= 5; quantity += 1) {
          await setStock(basil.id, stock);
          let outcome = "accepted";
          try {
            await orderService.create(customer.id, {
              items: [{ menuItemId: basil.id, quantity }],
            });
          } catch (error) {
            if (!(error instanceof AppError)) throw error;
            const details = error.details as { allowedMax?: number };
            outcome =
              error.code === "QUANTITY_LIMIT_EXCEEDED"
                ? `${error.code} allowedMax ${details.allowedMax}`
                : error.code;
          }
          const pair = `stock ${stock} quantity ${quantity}: `;
          actual.push(pair + outcome);
          fromContract.push(pair + expected(stock, quantity, contractMax[stock]));
          fromFunction.push(pair + expected(stock, quantity, maxLineQuantity(stock)));
        }
      }

      expect(actual).toHaveLength(155);
      expect(actual).toEqual(fromContract);
      expect(actual).toEqual(fromFunction);
    },
    60_000
  );
});
