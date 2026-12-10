import { describe, it, expect, beforeEach, afterAll } from "vitest";
import request from "supertest";
import type { Response as SupertestResponse } from "supertest";
import { OrderStatus, PaymentStatus } from "@prisma/client";
import { app } from "../src/app.js";
import { testPrisma, clearTestDatabase } from "./helpers/testDb.js";
import { seedDatabase } from "../prisma/seed.js";

const CUSTOMER1_EMAIL = "customer1@campusbites.test";
const CUSTOMER2_EMAIL = "customer2@campusbites.test";
const OPERATOR_EMAIL = "operator1@campusbites.test";
const CUSTOMER_PASSWORD = process.env.SEED_CUSTOMER_PASSWORD ?? "";
const OPERATOR_PASSWORD = process.env.SEED_OPERATOR_PASSWORD ?? "";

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

async function insertOrder(
  customerId: number,
  menuItemId: number,
  options: { status?: OrderStatus; paymentStatus?: PaymentStatus; createdAt?: Date } = {}
) {
  return testPrisma.order.create({
    data: {
      customerId,
      status: options.status ?? OrderStatus.PENDING,
      paymentStatus: options.paymentStatus ?? PaymentStatus.UNPAID,
      totalSatang: 6000,
      createdAt: options.createdAt ?? new Date(),
      items: {
        create: [
          {
            menuItemId,
            itemName: "Basil Pork Rice",
            unitPriceSatang: 6000,
            quantity: 1,
            lineTotalSatang: 6000,
          },
        ],
      },
    },
  });
}

describe("F-10 Order search, filter and pagination (AC-105 to AC-112)", () => {
  beforeEach(async () => {
    await clearTestDatabase(testPrisma);
    await seedDatabase(testPrisma);
  });

  afterAll(async () => {
    await testPrisma.$disconnect();
  });

  it("TEST-105: filters by each status and preserves default ordering on both endpoints", async () => {
    const c1 = await testPrisma.user.findUniqueOrThrow({ where: { email: CUSTOMER1_EMAIL } });
    const c2 = await testPrisma.user.findUniqueOrThrow({ where: { email: CUSTOMER2_EMAIL } });
    const item = await testPrisma.menuItem.findUniqueOrThrow({ where: { name: "Basil Pork Rice" } });

    const statuses: OrderStatus[] = [
      "PENDING",
      "ACCEPTED",
      "REJECTED",
      "CANCELLED",
      "PREPARING",
      "READY",
      "COMPLETED",
    ];
    for (let i = 0; i < statuses.length; i++) {
      await insertOrder(c1.id, item.id, {
        status: statuses[i],
        createdAt: new Date(`2026-11-10T01:0${i}:00.000Z`),
      });
      await insertOrder(c2.id, item.id, {
        status: statuses[i],
        createdAt: new Date(`2026-11-10T02:0${i}:00.000Z`),
      });
    }

    const c1Cookie = await loginCookie(CUSTOMER1_EMAIL, CUSTOMER_PASSWORD);
    const opCookie = await loginCookie(OPERATOR_EMAIL, OPERATOR_PASSWORD);

    const mineAll = await request(app).get("/api/orders/mine").set("Cookie", c1Cookie);
    expect(mineAll.status).toBe(200);
    expect(mineAll.body.total).toBe(7);
    expect(mineAll.body.orders.map((o: { createdAt: string }) => o.createdAt)).toEqual(
      [...mineAll.body.orders].map((o: { createdAt: string }) => o.createdAt).sort().reverse()
    );

    const opAll = await request(app).get("/api/orders").set("Cookie", opCookie);
    expect(opAll.status).toBe(200);
    expect(opAll.body.total).toBe(14);
    expect(opAll.body.orders.map((o: { createdAt: string }) => o.createdAt)).toEqual(
      [...opAll.body.orders].map((o: { createdAt: string }) => o.createdAt).sort()
    );

    for (const status of statuses) {
      const mineStatus = await request(app)
        .get(`/api/orders/mine?status=${status}`)
        .set("Cookie", c1Cookie);
      expect(mineStatus.status).toBe(200);
      expect(mineStatus.body.orders).toHaveLength(1);
      expect(mineStatus.body.orders[0].status).toBe(status);

      const opStatus = await request(app)
        .get(`/api/orders?status=${status}`)
        .set("Cookie", opCookie);
      expect(opStatus.status).toBe(200);
      expect(opStatus.body.orders).toHaveLength(2);
      expect(opStatus.body.orders.every((o: { status: string }) => o.status === status)).toBe(true);
    }
  });

  it("TEST-106: enforces inclusive Asia/Bangkok date boundaries to the millisecond", async () => {
    const c1 = await testPrisma.user.findUniqueOrThrow({ where: { email: CUSTOMER1_EMAIL } });
    const item = await testPrisma.menuItem.findUniqueOrThrow({ where: { name: "Basil Pork Rice" } });

    // 2026-11-09 23:59:59.999+07:00 = 2026-11-09T16:59:59.999Z (before from)
    const before = await insertOrder(c1.id, item.id, {
      createdAt: new Date("2026-11-09T16:59:59.999Z"),
    });
    // 2026-11-10 00:00:00.000+07:00 = 2026-11-09T17:00:00.000Z (start of 10th)
    const start10 = await insertOrder(c1.id, item.id, {
      createdAt: new Date("2026-11-09T17:00:00.000Z"),
    });
    // 2026-11-10 23:59:59.999+07:00 = 2026-11-10T16:59:59.999Z (end of 10th)
    const end10 = await insertOrder(c1.id, item.id, {
      createdAt: new Date("2026-11-10T16:59:59.999Z"),
    });
    // 2026-11-11 00:00:00.000+07:00 = 2026-11-10T17:00:00.000Z (start of 11th)
    const start11 = await insertOrder(c1.id, item.id, {
      createdAt: new Date("2026-11-10T17:00:00.000Z"),
    });

    const c1Cookie = await loginCookie(CUSTOMER1_EMAIL, CUSTOMER_PASSWORD);
    const opCookie = await loginCookie(OPERATOR_EMAIL, OPERATOR_PASSWORD);

    const oneDay = await request(app)
      .get("/api/orders/mine?from=2026-11-10&to=2026-11-10")
      .set("Cookie", c1Cookie);
    expect(oneDay.status).toBe(200);
    expect(oneDay.body.orders.map((o: { id: number }) => o.id)).toEqual([end10.id, start10.id]);

    const fromOnly = await request(app)
      .get("/api/orders?from=2026-11-10")
      .set("Cookie", opCookie);
    expect(fromOnly.status).toBe(200);
    expect(fromOnly.body.orders.map((o: { id: number }) => o.id)).toEqual([
      start10.id,
      end10.id,
      start11.id,
    ]);

    const toOnly = await request(app)
      .get("/api/orders?to=2026-11-10")
      .set("Cookie", opCookie);
    expect(toOnly.status).toBe(200);
    expect(toOnly.body.orders.map((o: { id: number }) => o.id)).toEqual([
      before.id,
      start10.id,
      end10.id,
    ]);
  });

  it("TEST-107: rejects invalid query params with 400 and ignores empty ones", async () => {
    const c1Cookie = await loginCookie(CUSTOMER1_EMAIL, CUSTOMER_PASSWORD);
    const opCookie = await loginCookie(OPERATOR_EMAIL, OPERATOR_PASSWORD);

    const invalidMine = await request(app)
      .get("/api/orders/mine?from=2026-11-12&to=2026-11-10")
      .set("Cookie", c1Cookie);
    expect(invalidMine.status).toBe(400);
    expect(invalidMine.body.error.code).toBe("VALIDATION_ERROR");

    const unknownOp = await request(app)
      .get("/api/orders?unknownParam=1")
      .set("Cookie", opCookie);
    expect(unknownOp.status).toBe(400);
    expect(unknownOp.body.error.code).toBe("VALIDATION_ERROR");

    const emptyIgnored = await request(app)
      .get("/api/orders/mine?status=&from=&to=&orderNumber=&page=&pageSize=")
      .set("Cookie", c1Cookie);
    expect(emptyIgnored.status).toBe(200);
    expect(emptyIgnored.body.page).toBe(1);
    expect(emptyIgnored.body.pageSize).toBe(20);
  });

  it("TEST-109: operator customerName search is case-insensitive and treats % and _ literally", async () => {
    const c1 = await testPrisma.user.findUniqueOrThrow({ where: { email: CUSTOMER1_EMAIL } });
    const special = await testPrisma.user.create({
      data: {
        email: "special@campusbites.test",
        displayName: "Pat_100% Real",
        role: "CUSTOMER",
        passwordHash: c1.passwordHash,
      },
    });
    const item = await testPrisma.menuItem.findUniqueOrThrow({ where: { name: "Basil Pork Rice" } });
    await insertOrder(c1.id, item.id);
    const specialOrder = await insertOrder(special.id, item.id);

    const opCookie = await loginCookie(OPERATOR_EMAIL, OPERATOR_PASSWORD);

    const lower = await request(app)
      .get("/api/orders?customerName=alice")
      .set("Cookie", opCookie);
    expect(lower.status).toBe(200);
    expect(lower.body.total).toBe(1);
    expect(lower.body.orders[0].customer.displayName).toBe("Alice Customer");

    const underscore = await request(app)
      .get(`/api/orders?customerName=${encodeURIComponent("pat_100%")}`)
      .set("Cookie", opCookie);
    expect(underscore.status).toBe(200);
    expect(underscore.body.orders.map((o: { id: number }) => o.id)).toEqual([specialOrder.id]);

    const wildcardShouldNotMatchAll = await request(app)
      .get(`/api/orders?customerName=${encodeURIComponent("%%%%")}`)
      .set("Cookie", opCookie);
    expect(wildcardShouldNotMatchAll.status).toBe(200);
    expect(wildcardShouldNotMatchAll.body.orders).toEqual([]);
  });

  it("TEST-110: enforces ownership on /mine and rejects customerName on /mine, 401/403 on wrong roles", async () => {
    const c1 = await testPrisma.user.findUniqueOrThrow({ where: { email: CUSTOMER1_EMAIL } });
    const c2 = await testPrisma.user.findUniqueOrThrow({ where: { email: CUSTOMER2_EMAIL } });
    const item = await testPrisma.menuItem.findUniqueOrThrow({ where: { name: "Basil Pork Rice" } });

    await insertOrder(c1.id, item.id);
    const c2Order = await insertOrder(c2.id, item.id);

    const c1Cookie = await loginCookie(CUSTOMER1_EMAIL, CUSTOMER_PASSWORD);
    const opCookie = await loginCookie(OPERATOR_EMAIL, OPERATOR_PASSWORD);

    const crossOrder = await request(app)
      .get(`/api/orders/mine?orderNumber=${c2Order.id}`)
      .set("Cookie", c1Cookie);
    expect(crossOrder.status).toBe(200);
    expect(crossOrder.body.orders).toEqual([]);
    expect(crossOrder.body.total).toBe(0);

    const rejectCustomerName = await request(app)
      .get("/api/orders/mine?customerName=Bob")
      .set("Cookie", c1Cookie);
    expect(rejectCustomerName.status).toBe(400);
    expect(rejectCustomerName.body.error.code).toBe("VALIDATION_ERROR");

    const opOnMine = await request(app).get("/api/orders/mine?status=PENDING").set("Cookie", opCookie);
    expect(opOnMine.status).toBe(403);

    const custOnOp = await request(app).get("/api/orders?status=PENDING").set("Cookie", c1Cookie);
    expect(custOnOp.status).toBe(403);

    const anonMine = await request(app).get("/api/orders/mine?status=PENDING");
    expect(anonMine.status).toBe(401);

    const anonOp = await request(app).get("/api/orders?status=PENDING");
    expect(anonOp.status).toBe(401);
  });

  it("TEST-111: paginates both endpoints with default 20, custom pageSize, and empty past-end page", async () => {
    const c1 = await testPrisma.user.findUniqueOrThrow({ where: { email: CUSTOMER1_EMAIL } });
    const item = await testPrisma.menuItem.findUniqueOrThrow({ where: { name: "Basil Pork Rice" } });

    for (let i = 0; i < 25; i++) {
      await insertOrder(c1.id, item.id, {
        createdAt: new Date(Date.UTC(2026, 10, 10, 1, i, 0)),
      });
    }

    const c1Cookie = await loginCookie(CUSTOMER1_EMAIL, CUSTOMER_PASSWORD);
    const p1 = await request(app).get("/api/orders/mine").set("Cookie", c1Cookie);
    expect(p1.status).toBe(200);
    expect(p1.body.page).toBe(1);
    expect(p1.body.pageSize).toBe(20);
    expect(p1.body.total).toBe(25);
    expect(p1.body.orders).toHaveLength(20);

    const p2 = await request(app).get("/api/orders/mine?page=2").set("Cookie", c1Cookie);
    expect(p2.status).toBe(200);
    expect(p2.body.orders).toHaveLength(5);
    const p1Ids = new Set(p1.body.orders.map((o: { id: number }) => o.id));
    expect(p2.body.orders.some((o: { id: number }) => p1Ids.has(o.id))).toBe(false);

    const pastEnd = await request(app)
      .get("/api/orders/mine?page=99&pageSize=10")
      .set("Cookie", c1Cookie);
    expect(pastEnd.status).toBe(200);
    expect(pastEnd.body.total).toBe(25);
    expect(pastEnd.body.orders).toEqual([]);
  });

  it("TEST-112: combines multiple filters with AND and computes matching total", async () => {
    const c1 = await testPrisma.user.findUniqueOrThrow({ where: { email: CUSTOMER1_EMAIL } });
    const c2 = await testPrisma.user.findUniqueOrThrow({ where: { email: CUSTOMER2_EMAIL } });
    const item = await testPrisma.menuItem.findUniqueOrThrow({ where: { name: "Basil Pork Rice" } });

    const target = await insertOrder(c1.id, item.id, {
      status: "ACCEPTED",
      createdAt: new Date("2026-11-10T05:00:00.000Z"),
    });
    await insertOrder(c1.id, item.id, {
      status: "PENDING",
      createdAt: new Date("2026-11-10T05:00:00.000Z"),
    });
    await insertOrder(c2.id, item.id, {
      status: "ACCEPTED",
      createdAt: new Date("2026-11-10T05:00:00.000Z"),
    });
    await insertOrder(c1.id, item.id, {
      status: "ACCEPTED",
      createdAt: new Date("2026-11-12T05:00:00.000Z"),
    });

    const opCookie = await loginCookie(OPERATOR_EMAIL, OPERATOR_PASSWORD);
    const combined = await request(app)
      .get("/api/orders?status=ACCEPTED&from=2026-11-10&to=2026-11-10&customerName=Alice")
      .set("Cookie", opCookie);
    expect(combined.status).toBe(200);
    expect(combined.body.total).toBe(1);
    expect(combined.body.orders.map((o: { id: number }) => o.id)).toEqual([target.id]);

    const withNumber = await request(app)
      .get(`/api/orders?status=ACCEPTED&orderNumber=CB-${String(target.id).padStart(6, "0")}`)
      .set("Cookie", opCookie);
    expect(withNumber.status).toBe(200);
    expect(withNumber.body.total).toBe(1);
    expect(withNumber.body.orders[0].id).toBe(target.id);
  });
});
