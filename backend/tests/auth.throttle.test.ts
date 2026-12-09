import { describe, it, expect, beforeEach, afterEach, afterAll, vi } from "vitest";
import request from "supertest";
import type { Response as SupertestResponse } from "supertest";
import { app, createApp } from "../src/app.js";
import { testPrisma, clearTestDatabase } from "./helpers/testDb.js";
import { seedDatabase } from "../prisma/seed.js";

const CUSTOMER_EMAIL = "customer1@campusbites.test";
const OPERATOR_EMAIL = "operator1@campusbites.test";
const UNKNOWN_EMAIL = "nobody@campusbites.test";
const CUSTOMER_PASSWORD = process.env.SEED_CUSTOMER_PASSWORD ?? "";
const OPERATOR_PASSWORD = process.env.SEED_OPERATOR_PASSWORD ?? "";
const WRONG_PASSWORD = `${CUSTOMER_PASSWORD}-wrong`;

const MINUTE = 60_000;
const LOCK_MESSAGE = "Too many failed login attempts. Try again later.";

// The fake clock replaces `Date` only. Real timers keep running, so bcrypt, the
// database driver and supertest behave normally while the application clock is ours.
let baseTime = 0;

function setClock(offsetMs: number): void {
  vi.setSystemTime(baseTime + offsetMs);
}

function login(email: string, password: string, target = app) {
  return request(target).post("/api/auth/login").send({ email, password });
}

function setCookies(response: SupertestResponse): string[] {
  const raw = response.headers["set-cookie"];
  if (!raw) return [];
  return Array.isArray(raw) ? raw : [String(raw)];
}

async function failTimes(email: string, count: number, password = WRONG_PASSWORD) {
  const statuses: number[] = [];
  for (let attempt = 0; attempt < count; attempt += 1) {
    statuses.push((await login(email, password)).status);
  }
  return statuses;
}

function expectLocked(response: SupertestResponse): void {
  expect(response.status).toBe(429);
  expect(response.body).toEqual({
    error: { code: "TOO_MANY_ATTEMPTS", message: LOCK_MESSAGE },
  });
  expect(setCookies(response)).toHaveLength(0);
}

describe("F-13 Login throttling API (AC-136 to AC-142)", () => {
  beforeEach(async () => {
    await clearTestDatabase(testPrisma);
    await seedDatabase(testPrisma);
    baseTime = Date.now();
    vi.useFakeTimers({ toFake: ["Date"], now: baseTime });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  afterAll(async () => {
    await testPrisma.$disconnect();
  });

  it("TEST-136: after 5 wrong passwords the 6th attempt and a correct password both return 429 with no session or cookie", async () => {
    const statuses = await failTimes(CUSTOMER_EMAIL, 5);
    expect(statuses).toEqual([401, 401, 401, 401, 401]);

    const sixthWrong = await login(CUSTOMER_EMAIL, WRONG_PASSWORD);
    expectLocked(sixthWrong);

    const correct = await login(CUSTOMER_EMAIL, CUSTOMER_PASSWORD);
    expectLocked(correct);
    expect(JSON.stringify(correct.body)).not.toContain("details");

    const user = await testPrisma.user.findUniqueOrThrow({ where: { email: CUSTOMER_EMAIL } });
    expect(await testPrisma.session.count({ where: { userId: user.id } })).toBe(0);
  });

  it("TEST-136: 4 wrong passwords do not lock the account", async () => {
    expect(await failTimes(CUSTOMER_EMAIL, 4)).toEqual([401, 401, 401, 401]);

    const correct = await login(CUSTOMER_EMAIL, CUSTOMER_PASSWORD);

    expect(correct.status).toBe(200);
  });

  it("TEST-137: the lock lasts 15 minutes from the 5th failure, is not extended by attempts, and ends exactly then", async () => {
    setClock(0);
    expect(await failTimes(CUSTOMER_EMAIL, 5)).toEqual([401, 401, 401, 401, 401]);

    setClock(5 * MINUTE);
    expectLocked(await login(CUSTOMER_EMAIL, WRONG_PASSWORD));

    setClock(10 * MINUTE);
    expectLocked(await login(CUSTOMER_EMAIL, CUSTOMER_PASSWORD));

    setClock(15 * MINUTE - 1);
    expectLocked(await login(CUSTOMER_EMAIL, CUSTOMER_PASSWORD));

    setClock(15 * MINUTE);
    const afterLock = await login(CUSTOMER_EMAIL, CUSTOMER_PASSWORD);
    expect(afterLock.status).toBe(200);
    expect(afterLock.body.user.email).toBe(CUSTOMER_EMAIL);
  });

  it("TEST-138: failures spread so that no 5 fall within 15 minutes do not lock", async () => {
    for (const minute of [0, 4, 8, 12, 16, 20]) {
      setClock(minute * MINUTE);
      expect((await login(CUSTOMER_EMAIL, WRONG_PASSWORD)).status).toBe(401);
    }

    setClock(20 * MINUTE + 1);
    expect((await login(CUSTOMER_EMAIL, CUSTOMER_PASSWORD)).status).toBe(200);
  });

  it("TEST-138: a 5th failure within 15 minutes of the 4 before it locks", async () => {
    for (const minute of [0, 3, 6, 9, 12]) {
      setClock(minute * MINUTE);
      expect((await login(CUSTOMER_EMAIL, WRONG_PASSWORD)).status).toBe(401);
    }

    setClock(12 * MINUTE + 1);
    expectLocked(await login(CUSTOMER_EMAIL, CUSTOMER_PASSWORD));
  });

  it("TEST-138: the 15:00 boundary: the first failure stops counting at exactly 15 minutes, not 1 ms before", async () => {
    // Exactly 15:00 after the first failure: it no longer counts, so the 5th does not lock.
    for (const minute of [0, 4, 8, 12]) {
      setClock(minute * MINUTE);
      expect((await login(CUSTOMER_EMAIL, WRONG_PASSWORD)).status).toBe(401);
    }
    setClock(15 * MINUTE);
    expect((await login(CUSTOMER_EMAIL, WRONG_PASSWORD)).status).toBe(401);
    expect((await login(CUSTOMER_EMAIL, CUSTOMER_PASSWORD)).status).toBe(200);

    // 14:59.999 after the first failure: it still counts, so the 5th locks.
    for (const minute of [0, 4, 8, 12]) {
      setClock(30 * MINUTE + minute * MINUTE);
      expect((await login(OPERATOR_EMAIL, WRONG_PASSWORD)).status).toBe(401);
    }
    setClock(30 * MINUTE + 15 * MINUTE - 1);
    expect((await login(OPERATOR_EMAIL, WRONG_PASSWORD)).status).toBe(401);
    expectLocked(await login(OPERATOR_EMAIL, OPERATOR_PASSWORD));
  });

  it("TEST-139: a successful login resets the count: 4 wrong, correct, 4 wrong, correct", async () => {
    expect(await failTimes(CUSTOMER_EMAIL, 4)).toEqual([401, 401, 401, 401]);
    expect((await login(CUSTOMER_EMAIL, CUSTOMER_PASSWORD)).status).toBe(200);

    expect(await failTimes(CUSTOMER_EMAIL, 4)).toEqual([401, 401, 401, 401]);
    expect((await login(CUSTOMER_EMAIL, CUSTOMER_PASSWORD)).status).toBe(200);
  });

  it("TEST-140: the count is per normalized email: case and surrounding spaces share one count", async () => {
    const variants = [
      CUSTOMER_EMAIL.toUpperCase(),
      `  ${CUSTOMER_EMAIL}  `,
      "Customer1@CampusBites.test",
      CUSTOMER_EMAIL,
      ` ${CUSTOMER_EMAIL.toUpperCase()}`,
    ];
    for (const variant of variants) {
      expect((await login(variant, WRONG_PASSWORD)).status).toBe(401);
    }

    expectLocked(await login(CUSTOMER_EMAIL, CUSTOMER_PASSWORD));
    expectLocked(await login(` ${CUSTOMER_EMAIL.toUpperCase()} `, CUSTOMER_PASSWORD));
  });

  it("TEST-140: locking one email does not affect another email", async () => {
    await failTimes(CUSTOMER_EMAIL, 5);
    expectLocked(await login(CUSTOMER_EMAIL, CUSTOMER_PASSWORD));

    const operator = await login(OPERATOR_EMAIL, OPERATOR_PASSWORD);

    expect(operator.status).toBe(200);
    expect(operator.body.user.email).toBe(OPERATOR_EMAIL);
  });

  it("TEST-140: an unknown email is counted and locked exactly like a known one, with identical bodies", async () => {
    const knownFailure = await login(CUSTOMER_EMAIL, WRONG_PASSWORD);
    const unknownFailure = await login(UNKNOWN_EMAIL, WRONG_PASSWORD);
    expect(unknownFailure.status).toBe(401);
    expect(unknownFailure.body).toEqual(knownFailure.body);

    await failTimes(CUSTOMER_EMAIL, 4);
    expect(await failTimes(UNKNOWN_EMAIL, 4)).toEqual([401, 401, 401, 401]);

    const knownLocked = await login(CUSTOMER_EMAIL, WRONG_PASSWORD);
    const unknownLocked = await login(UNKNOWN_EMAIL, WRONG_PASSWORD);

    expectLocked(knownLocked);
    expectLocked(unknownLocked);
    expect(unknownLocked.body).toEqual(knownLocked.body);
    expect(JSON.stringify(unknownLocked.body)).not.toContain(UNKNOWN_EMAIL);
  });

  it("TEST-141: 20 simultaneous wrong-password requests give exactly five 401 and fifteen 429", async () => {
    const responses = await Promise.all(
      Array.from({ length: 20 }, () => login(CUSTOMER_EMAIL, WRONG_PASSWORD))
    );

    const statuses = responses.map((response) => response.status);
    expect(statuses.filter((status) => status === 401)).toHaveLength(5);
    expect(statuses.filter((status) => status === 429)).toHaveLength(15);
    expect(statuses.filter((status) => status !== 401 && status !== 429)).toHaveLength(0);

    for (const response of responses.filter((candidate) => candidate.status === 429)) {
      expectLocked(response);
    }

    const user = await testPrisma.user.findUniqueOrThrow({ where: { email: CUSTOMER_EMAIL } });
    expect(await testPrisma.session.count({ where: { userId: user.id } })).toBe(0);
  });

  it("TEST-142: a new application instance still applies the lock, because the state is in the database", async () => {
    await failTimes(CUSTOMER_EMAIL, 5);

    const secondInstance = createApp();

    expectLocked(await login(CUSTOMER_EMAIL, CUSTOMER_PASSWORD, secondInstance));
    expectLocked(await login(CUSTOMER_EMAIL, WRONG_PASSWORD, secondInstance));
  });

  it("TEST-142: requests rejected with 400 are not counted", async () => {
    const freshEmail = "fresh.user@campusbites.test";
    const invalidBodies: unknown[] = [
      { email: freshEmail },
      { email: freshEmail, password: "" },
      { email: freshEmail, password: "x".repeat(73) },
      { email: freshEmail, password: WRONG_PASSWORD, extra: true },
      { email: "not-an-email", password: WRONG_PASSWORD },
      { password: WRONG_PASSWORD },
      { email: freshEmail, password: 12345 },
      { email: freshEmail, password: null },
      {},
      { email: `${"a".repeat(250)}@campusbites.test`, password: WRONG_PASSWORD },
    ];
    expect(invalidBodies).toHaveLength(10);

    for (const body of invalidBodies) {
      const response = await request(app).post("/api/auth/login").send(body as object);
      expect(response.status).toBe(400);
    }

    // If any invalid body had counted, the account would lock before the 5th wrong password.
    expect(await failTimes(freshEmail, 5)).toEqual([401, 401, 401, 401, 401]);
    expectLocked(await login(freshEmail, WRONG_PASSWORD));
  });
});
