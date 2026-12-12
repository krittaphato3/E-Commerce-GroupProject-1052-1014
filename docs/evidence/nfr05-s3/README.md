# LOAD-02 — Load Test on the Deployed Release

| Item | Value |
|---|---|
| Requirement | NFR-05 (Performance), AC-144 |
| Test | TEST-144 (LOAD-02), contract `docs/sprints/sprint-3/features.md` §12, Part A |
| Tested commit | `36f28c4` (from `GET /api/health`) |
| Date | 2026-12-12, benchmark 07:20:37Z to 07:25:54Z (UTC) |
| Result | **FAIL**: `GET /api/menu` meets the target; `POST /api/orders` exceeds p95 500 ms in all 5 runs and returned six 500s in run 5 |

The benchmark was run once. No code, index or setting was changed, and it was not repeated.

## 1. Pass rule

For each of `GET /api/menu` and `POST /api/orders`: p95 ≤ 500 ms in **every** run and zero 5xx, at
20 connections for 30 s per run, 5 runs. The successful responses must all be `200` (GET) and `201`
(POST). The verdict printed by the script uses the median of the run p95 values; this record applies
the stricter per-run rule (DEC-54). Both give `FAIL`.

## 2. Environment

| Item | Value |
|---|---|
| Service URL | <https://toktickit-lchsspl3sa-as.a.run.app> (the same service also answers on `https://toktickit-723198115656.asia-southeast1.run.app`) |
| Region | `asia-southeast1` |
| Cloud Run revision | `toktickit-00018-ntq`, 100% of traffic |
| Image digest | `sha256:4eab0a82caba4ee6e8a7acf4088dd876db556b55ccc91ae0c873b52afb5d1a34` |
| Cloud Run settings | 1 CPU, 512 MiB, concurrency 80, at most 3 instances, no minimum instances |
| Database | Cloud SQL for PostgreSQL 16, tier `db-f1-micro` |
| Load generator | MacBook Air (Mac16,12), Apple M4, 16 GB, macOS 15.7.4; Node.js v24.14.0; autocannon 9.0.0 |
| Network | Wi-Fi to a mobile phone hotspot |
| Health check latency before the run | 10 requests, median 0.166 s (limit set for the run: 0.40 s); values 0.155 to 0.231 s |

## 3. Procedure

1. Took an on-demand Cloud SQL backup (`1797059232701`, `SUCCESSFUL`, ended 07:08:13Z).
2. Confirmed the service settings and `version` `36f28c4` on both service URLs.
3. Connected to the database through the Cloud SQL Auth Proxy. Connection settings and account
   credentials were held in environment variables of one shell process and were not saved.
4. Recorded row counts, then checked that the expected operator, customer and starter menu items
   existed, that the public menu matched the database, and that the health latency was within limit.
5. Seeded with `SEED_DEMO_DATA=false npm run db:seed --workspace=backend -- --with-perf-orders`
   (DEC-55).
6. Ran `npm run bench:nfr05` once, unchanged (`backend/benchmarks/nfr05-load.js`, 5 s warm-up per
   endpoint, then 5 runs of 30 s at 20 connections). The order request was one line of quantity 1 of
   "Order Test Item (NFR-05)", signed in as `customer1`.
7. Moved `summary.json` and `raw/` to this folder and restored `docs/evidence/nfr05/` with git. The
   Sprint 1 evidence is unchanged.
8. Disabled "Order Test Item (NFR-05)" in the catalog screen and confirmed it on `GET /api/menu`.
   Generated orders were kept (DEC-55, OQ-08 option A).

## 4. Results

Measured by the load generator (includes the network between it and Cloud Run):

| Endpoint | Run | p50 (ms) | p95 (ms) | p99 (ms) | Max (ms) | req/s | Responses | 5xx |
|---|---|---|---|---|---|---|---|---|
| `GET /api/menu` | 1 | 89 | 219 | 374 | 1493 | 186.1 | 5,588 × `200` | 0 |
| `GET /api/menu` | 2 | 71 | 133 | 205 | 1441 | 244.1 | 7,329 × `200` | 0 |
| `GET /api/menu` | 3 | 86 | 160 | 253 | 545 | 208.8 | 6,271 × `200` | 0 |
| `GET /api/menu` | 4 | 91 | 173 | 308 | 1277 | 191.9 | 5,763 × `200` | 0 |
| `GET /api/menu` | 5 | 87 | 140 | 204 | 543 | 212.6 | 6,383 × `200` | 0 |
| `POST /api/orders` | 1 | 529 | **820** | 926 | 1043 | 39.3 | 1,181 × `201` | 0 |
| `POST /api/orders` | 2 | 510 | **843** | 927 | 1168 | 39.0 | 1,170 × `201` | 0 |
| `POST /api/orders` | 3 | 503 | **773** | 896 | 1181 | 40.1 | 1,206 × `201` | 0 |
| `POST /api/orders` | 4 | 505 | **866** | 981 | 1135 | 39.9 | 1,198 × `201` | 0 |
| `POST /api/orders` | 5 | 1704 | **2979** | 3937 | 5770 | 10.9 | 322 × `201`, 6 × `500` | **6** |

Errors, timeouts, mismatches and resets were 0 in all ten runs.

| Endpoint | p95 median | p95 worst | Verdict |
|---|---|---|---|
| `GET /api/menu` | 160 ms | 219 ms | meets the target |
| `POST /api/orders` | 843 ms | 2979 ms | **does not meet the target** |

## 5. Analysis of the failure

**Observed**

- The latency is already over the target on the server. Cloud Run request logs for the same run
  windows (`server-side-latency.txt`) give a `POST /api/orders` p95 of 747, 769, 705, 783 and
  2904 ms. The load generator's network is therefore not the cause of the failure.
- `GET /api/menu` took at most 41 ms (p95) on the server.
- The six 500s are all Prisma `P2028`, "Unable to start a transaction in the given time". They came
  from one instance in run 5.
- In runs 1 to 4 the order rate stayed at about 39 to 40 per second. With 20 connections, that rate
  means each request waits about 0.5 s, which matches the measured p50.
- A second instance started by autoscaling at 07:21:44Z, during the `GET` runs.

**Likely cause (not isolated by a separate experiment)**

Every order in this test updates the stock of the same menu item inside a database transaction
(BR-01, BR-05), so those transactions wait for each other on one row. The database is the smallest
tier and each instance has a limit of 3 database connections. When a request cannot start its
transaction within the Prisma default wait of 2 s, it fails with `P2028`.

**Not explained**

The drop in run 5 (about 40 to 11 orders per second) has no identified cause. The database logs for
the window show only routine vacuum, analyze and checkpoint entries. Database CPU and I/O metrics
were not collected.

No change was made. Under the contract, a code or index change needs a contract revision first, with
this measurement as the reason.

## 6. Data written

| Table | Before | After seed | After benchmark and disabling the item |
|---|---|---|---|
| `User` | 4 | 4 | 4 |
| `MenuItem` | 9 | 10 | 10 |
| `Order` | 51 | 504 | 5,884 |
| `OrderItem` | 65 | 518 | 5,898 |

- The seed added "Order Test Item (NFR-05)" and 453 orders (`ACCEPTED`, `PAID`, ฿50 each, ฿22,650 in
  total) for `customer1`, bringing that account to 500 orders.
- The benchmark added 5,380 orders (`PENDING`, `UNPAID`): 5,077 successful responses in the measured
  runs, and 303 from the warm-up and from requests still in flight when a run ended.
- `summary.json` field `seededRowsBeforeRun` is the state after the seed.

## 7. Limitations

- Latency in section 4 includes the network between the load generator, on a mobile hotspot, and
  Cloud Run.
- This is a single benchmark run on one day.
- The synthetic orders are kept in the demo database. All orders containing "Order Test Item
  (NFR-05)" are test data. The seeded ones count in sales totals; the benchmark ones count only in
  status totals.
- The operator list shows the oldest `PENDING` orders first and there are now 5,382, so a new order
  is on the last page. To find it: Orders, then All, then enter its order number and Search.
- The test ran on the deployed commit `36f28c4`. On sprint-3-staging at the time of writing,
  `backend/src`, `backend/prisma` and `frontend/src` are identical to `36f28c4` (empty diff); this is
  confirmed again in the release evidence.

## 8. Files

| File | Contents |
|---|---|
| `summary.json` | Configuration, row counts, per-run metrics and the script's verdict |
| `raw/get-run1.json` to `raw/get-run5.json`, `raw/post-run1.json` to `raw/post-run5.json` | Raw autocannon result and decoded summary for each run |
| `console-log.txt` | Seed and benchmark console output, with local folder paths replaced |
| `server-side-latency.txt` | Per-run server latency and error summary taken from the Cloud Run logs |
