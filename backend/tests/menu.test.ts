import { describe, it, expect, beforeEach, afterAll, vi } from "vitest";
import request from "supertest";
import { app } from "../src/app.js";
import { testPrisma, clearTestDatabase } from "./helpers/testDb.js";
import { seedDatabase } from "../prisma/seed.js";
import { menuRepository } from "../src/repositories/menuRepository.js";

describe("F-02 Menu API (AC-10, AC-11, AC-12)", () => {
  beforeEach(async () => {
    await clearTestDatabase(testPrisma);
    await seedDatabase(testPrisma);
  });

  afterAll(async () => {
    await testPrisma.$disconnect();
  });

  it("TEST-10: an anonymous GET /api/menu returns every seeded item in id order with the public fields", async () => {
    const response = await request(app).get("/api/menu");

    expect(response.status).toBe(200);
    expect(Array.isArray(response.body.items)).toBe(true);
    expect(response.body.items).toHaveLength(7);

    const ids = response.body.items.map((item: { id: number }) => item.id);
    expect(ids).toEqual([...ids].sort((a, b) => a - b));

    for (const item of response.body.items) {
      expect(Object.keys(item).sort()).toEqual(
        [
          "available",
          "description",
          "id",
          "isAvailable",
          "maxOrderQuantity",
          "name",
          "priceSatang",
          "stockQty",
        ].sort()
      );
      expect(Number.isInteger(item.priceSatang)).toBe(true);
      expect(item.priceSatang).toBeGreaterThan(0);
      expect(typeof item.name).toBe("string");
      expect(typeof item.description).toBe("string");
      expect(typeof item.stockQty).toBe("number");
      expect(typeof item.available).toBe("boolean");
    }

    const body = JSON.stringify(response.body);
    expect(body).not.toContain("createdAt");
    expect(body).not.toContain("updatedAt");
    expect(body).not.toContain("passwordHash");
    expect(response.body).not.toHaveProperty("user");
    expect(response.body).not.toHaveProperty("orders");
  });

  it("TEST-10: the menu works with a session cookie and still returns no private data", async () => {
    const login = await request(app)
      .post("/api/auth/login")
      .send({
        email: "customer1@campusbites.test",
        password: process.env.SEED_CUSTOMER_PASSWORD,
      });
    expect(login.status).toBe(200);

    const raw = login.headers["set-cookie"];
    const cookies = raw ? (Array.isArray(raw) ? raw : [String(raw)]) : [];
    const cookie = cookies
      .find((value) => value.startsWith("cb_session="))
      ?.split(";")[0] as string;

    const response = await request(app).get("/api/menu").set("Cookie", cookie);

    expect(response.status).toBe(200);
    expect(response.body.items).toHaveLength(7);
    expect(JSON.stringify(response.body)).not.toContain("customer1@campusbites.test");
  });

  it("TEST-10 (AC-11): available is false exactly when the item is disabled or has no stock", async () => {
    const response = await request(app).get("/api/menu");
    const items = response.body.items as Array<{
      name: string;
      stockQty: number;
      isAvailable: boolean;
      available: boolean;
    }>;

    const basil = items.find((item) => item.name === "Basil Pork Rice");
    expect(basil).toMatchObject({ stockQty: 30, isAvailable: true, available: true });

    const sandwich = items.find((item) => item.name === "Chicken Sandwich");
    expect(sandwich).toMatchObject({ stockQty: 0, isAvailable: true, available: false });

    const padThai = items.find((item) => item.name === "Pad Thai");
    expect(padThai).toMatchObject({ isAvailable: false, available: false });

    for (const item of items) {
      expect(item.available).toBe(item.isAvailable && item.stockQty > 0);
    }
  });

  it("TEST-158: maxOrderQuantity follows stock and availability in the menu and Operator responses", async () => {
    const stocks = [12, 10, 8, 4, 3, 2, 1, 0];
    for (const stockQty of stocks) {
      await testPrisma.menuItem.create({
        data: {
          name: `Cap Menu Item ${stockQty}`,
          description: "Item used to check maxOrderQuantity",
          priceSatang: 1000,
          stockQty,
          isAvailable: true,
        },
      });
    }
    await testPrisma.menuItem.create({
      data: {
        name: "Cap Menu Item disabled",
        description: "Disabled item with stock",
        priceSatang: 1000,
        stockQty: 20,
        isAvailable: false,
      },
    });

    const menu = await request(app).get("/api/menu");
    expect(menu.status).toBe(200);
    const listed = menu.body.items as Array<{ name: string; maxOrderQuantity?: number }>;
    const maxOf = (name: string) => listed.find((item) => item.name === name)?.maxOrderQuantity;
    expect(stocks.map((stock) => maxOf(`Cap Menu Item ${stock}`))).toEqual([
      5, 5, 4, 2, 1, 1, 1, 0,
    ]);
    expect(maxOf("Cap Menu Item disabled")).toBe(0);

    const login = await request(app).post("/api/auth/login").send({
      email: "operator1@campusbites.test",
      password: process.env.SEED_OPERATOR_PASSWORD,
    });
    expect(login.status).toBe(200);
    const raw = login.headers["set-cookie"];
    const cookies = raw ? (Array.isArray(raw) ? raw : [String(raw)]) : [];
    const operator = cookies
      .find((value) => value.startsWith("cb_session="))
      ?.split(";")[0] as string;

    const newItem = {
      name: "Cap Operator Item",
      description: "Created by the operator",
      priceSatang: 2000,
      stockQty: 8,
    };
    const created = await request(app)
      .post("/api/menu-items")
      .set("Cookie", operator)
      .send(newItem);
    expect(created.status).toBe(201);
    expect(created.body.item.maxOrderQuantity).toBe(4);

    const patch = (body: object) =>
      request(app)
        .patch(`/api/menu-items/${created.body.item.id}`)
        .set("Cookie", operator)
        .send(body);

    const restocked = await patch({ stockQty: 3 });
    expect(restocked.status).toBe(200);
    expect(restocked.body.item.maxOrderQuantity).toBe(1);

    const disabled = await patch({ isAvailable: false });
    expect(disabled.status).toBe(200);
    expect(disabled.body.item.maxOrderQuantity).toBe(0);

    const catalog = () => testPrisma.menuItem.findMany({ orderBy: { id: "asc" } });
    const before = await catalog();
    const forged = [
      await request(app)
        .post("/api/menu-items")
        .set("Cookie", operator)
        .send({ ...newItem, name: "Cap Forged Item", maxOrderQuantity: 5 }),
      await patch({ stockQty: 9, maxOrderQuantity: 5 }),
    ];
    for (const response of forged) {
      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe("VALIDATION_ERROR");
    }
    expect(await catalog()).toEqual(before);
  });

  it("TEST-10 (500 path): GET /api/menu returns 500 INTERNAL_ERROR with a generic message when the repository fails", async () => {
    const spy = vi
      .spyOn(menuRepository, "findAll")
      .mockRejectedValueOnce(new Error("PrismaClientInitializationError: connection refused"));

    try {
      const response = await request(app).get("/api/menu");

      expect(response.status).toBe(500);
      expect(response.body).toEqual({
        error: {
          code: "INTERNAL_ERROR",
          message: "Something went wrong.",
        },
      });

      const bodyStr = JSON.stringify(response.body);
      expect(bodyStr).not.toContain("Prisma");
      expect(bodyStr).not.toContain("stack");
      expect(bodyStr).not.toContain("connection refused");
    } finally {
      spy.mockRestore();
    }
  });
});
