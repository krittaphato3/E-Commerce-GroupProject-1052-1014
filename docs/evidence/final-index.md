# Omazon — Final Evidence Index (Sprint 2, Sprint 3, CR-01)

| Item | Value |
|---|---|
| Document | `docs/evidence/final-index.md` |
| Date | 2026-12-12 |
| Scope | F-05 to F-13, R-04, CR-01. Sprint 1 evidence stays in `README.md` and `manifest.json` |
| Related | `docs/traceability.md`, `docs/evidence/test-excerpts.md` |

## 1. Environment of the new screenshots

The screenshots marked **new** come from a **local build**: Playwright against the local `campusbites_test` database, app code at `15bc5ed` (`sprint-3-staging`), capture steps in commit `d9b4b99`. They are not screenshots of the deployed system.

The app code equals the deployed `36f28c4`: `git diff --stat 36f28c4..origin/sprint-3-staging -- backend/src backend/prisma frontend/src` printed nothing (run 2026-12-10).

Test run on the same branch, local, 2026-12-10, without capture: typecheck exit 0; backend 398 passed; frontend 142 passed; Playwright 25 passed (15 existing and 10 new journeys); 0 failed, 0 skipped.

How two kinds of image were prepared:

- **Dates.** For `F-10-*-status-date-filter.png` and `F-11-sales-report-with-orders.png`, the test creates orders through the API and then moves their `createdAt` to earlier days with a direct write to the `_test` database (`frontend/e2e/viewHelpers.ts`), because the API always stamps the current time.
- **Side by side.** `F-11-sales-report-with-orders.png` shows two live app pages (sales report and order list, same date range) placed next to each other by the test. The app has no single screen with both.

## 2. Evidence by feature

All files are in `docs/evidence/`. "Commit" is the green commit of the feature. Screenshots without **new** were already in the repository.

| Feature | ACs | Screenshots | Red / green / e2e / post-deploy logs | Commit | Environment |
|---|---|---|---|---|---|
| F-05 Catalog management | AC-47 to AC-57 | **new:** `F-05-catalog-list.png`, `F-05-item-created.png`, `F-05-edit-form-new-price.png`, `F-05-disabled-item-on-menu.png`, `F-05-field-validation-error.png`, `F-05-menu-new-price.png`, `F-05-old-order-keeps-price.png` | `F-05-red-retroactive-56fe6f6.txt` (retroactive), `F-05-green-0a339a1.txt` | `0a339a1` | Screenshots: local Playwright at `15bc5ed` |
| F-06 Customer cancel | AC-58 to AC-67 | `F-06-cancel-confirm.png`, `F-06-order-cancelled.png`, `F-06-stock-before.png`, `F-06-stock-reserved.png`, `F-06-stock-after.png` | `F-06-red-ae84e79.txt`, `F-06-green-2998b71.txt`, `F-06-green-build-2998b71.txt`, `F-06-green-e2e-2998b71.txt`, `F-06-e2e-fail-3f1fedf.txt`, `F-06-api-403-non-owner-2998b71.txt` | `2998b71` | Local |
| F-07 Simulated payment | AC-68 to AC-76 | `F-07-pay-confirm.png`, `F-07-order-paid.png`, `F-07-pay-rejected.png` | `F-07-red-a221cba.txt`, `F-07-green-c46b3bb.txt`, `F-07-green-build-c46b3bb.txt`, `F-07-green-e2e-c46b3bb.txt`, `F-07-api-403-non-owner-c46b3bb.txt`; post-deploy journey in `POSTDEPLOY-d85f1be.txt` | `c46b3bb` | Local; deployed `d85f1be` (log) |
| F-08 Fulfilment | AC-77 to AC-87 | `F-08-operator-actions.png`, `F-08-operator-completed.png`, `F-08-customer-timeline.png` | `F-08-red-fc72fd4.txt`, `F-08-green-7571373.txt`, `F-08-green-build-7571373.txt`, `F-08-green-e2e-7571373.txt`, `F-08-api-unpaid-409-customer-403-7571373.txt`; post-deploy journey in `POSTDEPLOY-d85f1be.txt` | `7571373` | Local; deployed `d85f1be` (log) |
| F-09 Rejection with reason | AC-93 to AC-104 | `F-09-reject-dialog-validation.png`, `F-09-operator-rejected.png`, `F-09-operator-rejected-row.png`, `F-09-customer-reason.png` | `F-09-red-70096cd.txt`, `F-09-green-15ea606.txt`, `F-09-green-build-15ea606.txt`, `F-09-green-e2e-15ea606.txt`, `F-09-api-customer-403-short-reason-400-15ea606.txt`; `POSTDEPLOY-d85f1be.txt` | `15ea606` | Local; deployed `d85f1be` (log) |
| F-10 Search and filter | AC-105 to AC-115 | `F-10-customer-search.png`, `F-10-operator-search.png`; **new:** `F-10-operator-pagination.png`, `F-10-operator-status-date-filter.png`, `F-10-customer-status-date-filter.png` | `F-10-red-c3b43ed.txt`, `F-10-green-efe7767.txt` | `efe7767` | Screenshots: local (new ones at `15bc5ed`) |
| F-11 Sales summary | AC-116 to AC-123 | `F-11-sales-report.png`; **new:** `F-11-sales-report-with-orders.png`, `F-11-empty-range.png` | `F-11-red-e7d8814.txt`, `F-11-green-f086136.txt` | `f086136` | Screenshots: local (new ones at `15bc5ed`) |
| F-12 Operator cancel and refund | AC-124 to AC-135 | `F-12-cancel-confirm.png`, `F-12-operator-cancelled.png`, `F-12-operator-cancelled-row.png`, `F-12-operator-detail-refunded.png`, `F-12-customer-refunded.png`, `F-12-stock-before.png`, `F-12-stock-after.png`; **new:** `F-12-stock-reserved.png` | `F-12-red-e98d7fc.txt`, `F-12-green-f7c11f6.txt`, `F-12-postmerge-a9799c0.txt` | `f7c11f6` | Screenshots: local (new one at `15bc5ed`) |
| F-13 Login throttling | AC-136 to AC-143 | `F-13-login-429.png` | `F-13-red-f7810e2.txt`, `F-13-green-e3edaf9.txt`, `F-13-postmerge-f651b7f.txt` | `e3edaf9` | Local |
| R-04 Performance and usability | AC-144 to AC-147 (144 `FAIL`; 145 to 147 pass) | `R-04-wrap-375px.png`, `UI-CHECK-01-row-01.png`, `-04`, `-24`, `-26` | `R-04-red-6058ef2.txt`, `R-04-green-9a4550b.txt`, `UI-CHECK-01-36f28c4.md`, `nfr05-s3/README.md` | `9a4550b`; checks at `36f28c4` | Local; deployed `36f28c4` (UI-CHECK-01, LOAD-02) |
| CR-01 Stock-aware quantity cap | AC-148 to AC-160, revised AC-10 and AC-18 | `CR-01-instructor-announcement-2026-11-24.png`; **new:** `F-03-cr01-selector-at-maximum.png`, `F-03-cr01-limit-exceeded-alert.png`, `F-02-cr01-unavailable-items.png` | `CR-01-BASELINE-858ef85-d85f1be.txt`, `CR-01-BASELINE-STOCKAWARE-858ef85-d85f1be.txt`, `CR-01-RED-e3da047.txt`, `CR-01-GREEN-f88014f.txt`, `CR-01-REGRESSION-f88014f.txt`, `CR-01-TEST-154-mutation-f88014f.txt`, `CR-01-PRE-RELEASE-a5c4957.txt`, `POSTDEPLOY-CR-01-73dd8fe.txt` | `f88014f`; released `73dd8fe` | Screenshots: local at `15bc5ed`; post-deploy log: deployed `73dd8fe` |

`CR-01-instructor-announcement-2026-11-24.png` is the instructor announcement of 24 Nov, not a screenshot of the app. Converted from the original WebP screenshot to PNG without changing pixels.

## 3. Known gaps

- **LOAD-02 (AC-144)** is `FAIL`: `POST /api/orders` exceeds p95 500 ms on the deployed build (`nfr05-s3/README.md`).
- **DEF-02 (Medium, open, accepted as a known defect; Issue not yet opened):** `POST /api/orders` misses NFR-05 on the deployed `36f28c4` (see [`../change-register.md`](../change-register.md)).
- **Demo data limitation:** the demo database still holds 5,382 `PENDING` orders (5,380 added by LOAD-02 as `customer1`), 453 `ACCEPTED`/`PAID` seeded orders (฿22,650 in sales totals) and the leftover menu item "CR01 PostDeploy Item B 083226" (Sold out).
- Load-test data on the deployed system: all orders containing "Order Test Item (NFR-05)" are synthetic and are kept.
- The synthetic load-test data is kept in the demo database (DEC-55, OQ-08 option A). The independent UAT re-test by team yark-non on 2026-12-11 (version 36f28c4) was recorded before this data existed (LOAD-02 wrote it on 2026-12-12 from 07:20 UTC); its record is in [`uat-s3/README.md`](uat-s3/README.md) (8 of 8 cases PASS). It does not cover the data state after LOAD-02.
- **Disabled items on the deployed system** have no screenshot. The new CR-01 image shows the disabled and sold-out states on a local build with seeded data.
- **Logs redacted (Krittaphat, #92).** Throwaway local database credentials in `CR-01-RED-e3da047.txt`, `CR-01-GREEN-f88014f.txt`, `CR-01-REGRESSION-f88014f.txt`, `CR-01-TEST-154-mutation-f88014f.txt`, and `CR-01-PRE-RELEASE-a5c4957.txt`, as well as local machine paths across Sprint 1–3 evidence logs, were redacted to `<user>:<redacted>` / `<repo>`.
- Final regression and CI at the commit to be tagged `sprint-3-v3.0` are not recorded yet (Krittaphat, #92). The regression files above are for `15bc5ed`.
- Synthetic data on the deployed system: orders CB-000023 to CB-000027 were created by CHECK-01 and the post-deployment journey. CB-000023 is still PENDING and holds stock of items 3 and 4. The sales report for 2026-12-10 includes test orders.
- ANSI colour codes remain in FINAL-REGRESSION-15bc5ed.txt and NFR-08-fresh-clone-15bc5ed.txt (terminal colours, no content effect).

## 4. QA evidence recorded in PR #105

| File | What it shows | Commit | Environment | Recorded (UTC) |
|---|---|---|---|---|
| `FINAL-REGRESSION-15bc5ed.txt` | Full backend, frontend, typecheck, build and Playwright regression. Run before PR #106, so Playwright has 15 journeys; the tagged commit will have 25 | `15bc5ed` | Local | 2026-12-10 15:13:58 |
| `NFR-08-fresh-clone-15bc5ed.txt` | Fresh clone: install, test and build. Migrate, seed and live server start are covered by CI `test-and-docker`, not by this file | `15bc5ed` | Local | 2026-12-10 15:15:33 |
| `CHECK-01-36f28c4.txt` | Persistence after Cloud Run restart and redeploy | `36f28c4` | Deployed | 2026-12-10 15:17:16 |
| `POSTDEPLOY-36f28c4.txt` | Post-deployment journey F-07 to F-13, including F-12 operator cancel: UNPAID to CANCELLED, and PAID to REFUNDED | `36f28c4` | Deployed | 2026-12-10 15:25:00 |
