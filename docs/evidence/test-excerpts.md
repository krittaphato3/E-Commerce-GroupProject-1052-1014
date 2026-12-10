# Omazon — Sprint 1 Test Excerpts

| Item | Value |
|---|---|
| Document | `docs/evidence/test-excerpts.md` |
| Sprint | 1 (Deliverable 1, Part F) |
| Date | 2026-11-07 |
| Related | `backend/tests/orders.create.test.ts`, `backend/tests/orders.access.test.ts`, `docs/sprints/sprint-1/features.md` §6 |

The Sprint 1 contract asks for two annotated excerpts: a domain rule (concurrent last unit) and an access restriction (cross-customer read). Both run against the real PostgreSQL test database; neither mocks the data access layer.

## 1. Domain rule — TEST-24, two customers ordering the last unit

Source: `backend/tests/orders.create.test.ts` (TEST-24), asserted against AC-24 and BR-05.

```ts
const lastUnitId = await menuItemId("Mango Sticky Rice");

for (let attempt = 0; attempt < 10; attempt += 1) {
  await testPrisma.orderStatusHistory.deleteMany();
  await testPrisma.orderItem.deleteMany();
  await testPrisma.order.deleteMany();
  await testPrisma.menuItem.update({
    where: { id: lastUnitId },
    data: { stockQty: 1, isAvailable: true },
  });

  const body = { items: [{ menuItemId: lastUnitId, quantity: 1 }] };
  const [first, second] = await Promise.all([
    postOrder(cookieOne, body),
    postOrder(cookieTwo, body),
  ]);

  const statuses = [first.status, second.status].sort((a, b) => a - b);
  expect(statuses, `attempt ${attempt + 1}`).toEqual([201, 409]);

  const rejected = first.status === 409 ? first : second;
  expect(rejected.body.error.code).toBe("ITEM_UNAVAILABLE");

  expect(
    (await testPrisma.menuItem.findUniqueOrThrow({ where: { id: lastUnitId } })).stockQty
  ).toBe(0);
  expect(
    await testPrisma.orderItem.count({ where: { menuItemId: lastUnitId } })
  ).toBe(1);
}
```

**What it proves.** Two requests race for the last unit and exactly one wins: the pair of statuses is always `201` and `409`, stock lands on `0` (never negative), and only one order line references the item. The loop runs ten times, so a lucky interleaving cannot make the test pass by accident. The guarantee comes from a conditional stock update inside the order transaction plus a `stockQty >= 0` CHECK constraint in the schema.

## 2. Access restriction — TEST-27, serving another customer's order

Source: `backend/tests/orders.access.test.ts` (TEST-27), asserted against AC-27, BR-07 and NFR-02.

```ts
const forbidden = await request(app)
  .get(`/api/orders/${order.id}`)
  .set("Cookie", otherCookie);

expect(forbidden.status).toBe(403);
expect(forbidden.body.error.code).toBe("FORBIDDEN");
expect(Object.keys(forbidden.body)).toEqual(["error"]);
expect(JSON.stringify(forbidden.body)).not.toContain("orderNumber");
expect(JSON.stringify(forbidden.body)).not.toContain("totalSatang");

const ownerView = await request(app)
  .get(`/api/orders/${order.id}`)
  .set("Cookie", ownerCookie);
expect(ownerView.status).toBe(200);
expect(ownerView.body.order.id).toBe(order.id);

const missing = await request(app)
  .get("/api/orders/99999")
  .set("Cookie", ownerCookie);
expect(missing.status).toBe(404);

const malformed = await request(app)
  .get("/api/orders/abc")
  .set("Cookie", ownerCookie);
expect(malformed.status).toBe(400);

const anonymous = await request(app).get(`/api/orders/${order.id}`);
expect(anonymous.status).toBe(401);
```

**What it proves.** Authorisation is checked against the session user, not a client-supplied id: a second customer gets `403 FORBIDDEN` with an error object and no order data at all, the owner gets `200`, and the boundary cases (`404`, `400`, `401`) stay distinct. The response-body assertions make a partial leak — a field such as `orderNumber` or `totalSatang` slipping into an error — fail the test.

## 3. Related evidence

- TEST-43 (`backend/tests/routes.access.test.ts`) repeats the 401/403 table over every registered route, so a new endpoint that forgets its guard fails the suite.
- TEST-40 (`backend/tests/orders.operator.test.ts`) applies the same concurrency idea to operator acceptance, with a synchronisation barrier across ten runs.
- Raw terminal output for both features is in `docs/evidence/` and indexed in `docs/evidence/README.md`.

## 4. Domain rule — TEST-80, an unpaid order cannot start preparation

Added 2026-12-10. Source: `backend/tests/orders.fulfilment.test.ts` (TEST-80), asserted against AC-80.

```ts
it("TEST-80: starting an ACCEPTED, UNPAID order is 409 and nothing changes", async () => {
  const { id: orderId } = await createAcceptedOrder();
  const orderBefore = await readOrder(orderId);
  expect(orderBefore).toMatchObject({ status: "ACCEPTED", paymentStatus: "UNPAID" });
  const stockBefore = await stockSnapshot();

  // A body claiming the order is paid is ignored.
  const res = await transition("start", orderId, operatorCookie).send({ paymentStatus: "PAID" });

  expect(res.status).toBe(409);
  expect(res.body).toEqual({
    error: {
      code: "INVALID_TRANSITION",
      message: UNPAID_MESSAGE,
      details: { from: "ACCEPTED", to: "PREPARING", paymentStatus: "UNPAID" },
    },
  });
  expect(await readOrder(orderId)).toEqual(orderBefore);
  expect(await stockSnapshot()).toEqual(stockBefore);
});
```

**What it proves.** Starting an `ACCEPTED`, `UNPAID` order answers `409 INVALID_TRANSITION` with the reason, even when the request body claims the order is paid. The order and the stock are read before and after and are unchanged.

Passing run: `docs/evidence/F-08-green-7571373.txt` (`orders.fulfilment.test.ts`, 7 tests); re-run in `docs/evidence/R-04-green-9a4550b.txt`.

## 5. Access restriction — TEST-92, every protected route is guarded

Added 2026-12-10. Source: `backend/tests/routes.access.test.ts` (TEST-92), asserted against AC-92. Two fragments of the test: the sweep over all protected routes, and the final check that no data changed.

```ts
let swept = 0;
for (const entry of protectedRoutes) {
  const key = formatRoute(entry);
  const path = concretePath(entry.path, targetOrderId(entry.path), menuItem1Id);
  const call = (cookie?: string) => {
    const pending = requestApp(entry.method, path, cookie);
    return validBodies[key] ? pending.send(validBodies[key]) : pending;
  };

  const anonymous = await call();
  expect(anonymous.status, `${key} anonymous`).toBe(401);
  expect(anonymous.body.error.code, `${key} anonymous`).toBe("UNAUTHENTICATED");
  assertNoPrivateData(anonymous, `${key} anonymous`);

  for (const role of ALL_ROLES.filter((candidate) => !entry.roles.includes(candidate))) {
    const forbidden = await call(cookies[role]);
    expect(forbidden.status, `${key} as ${role}`).toBe(403);
    expect(forbidden.body.error.code, `${key} as ${role}`).toBe("FORBIDDEN");
    assertNoPrivateData(forbidden, `${key} as ${role}`);
  }
  swept += 1;
}
expect(swept).toBe(16);
```

```ts
expect(await snapshot()).toEqual(before);
```

**What it proves.** Each of the 16 protected routes answers `401` to an anonymous caller and `403` to every role that is not allowed, with no private data in the response. The database snapshot after all these calls equals the one taken before them.

Passing run: `docs/evidence/R-04-green-9a4550b.txt` (`routes.access.test.ts`, 3 tests). The earlier run in `docs/evidence/R-05-green-c15965e.txt` predates the routes added in Sprint 3.
