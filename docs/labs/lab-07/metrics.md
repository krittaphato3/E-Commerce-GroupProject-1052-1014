# Omazon — Lab 7 Part C: Engineering Metrics

| Item | Value |
|---|---|
| Document | `docs/labs/lab-07/metrics.md` |
| Course / Lab | CPE 334, Lab 7 Part C (Issue #79) |
| Version | 1.0 |
| Date | 2026-11-29 |
| Repository | `krittaphato3/E-Commerce-GroupProject-1052-1014` (product: Omazon) |
| **Snapshot time** | **2026-11-29 09:02:34 UTC = 2026-11-29 16:02:34 Asia/Bangkok** |
| **Observation window** (activity metrics) | **2026-11-28 00:00 Asia/Bangkok (2026-11-27 17:00:00 UTC) to the snapshot time** |
| Related | [release readiness](release-readiness.md), [CR-01 version table](CR-01-version-table.md), `docs/change-register.md` |

Metrics 1, 2 and 5 count the **whole repository**, not only CR-01 or Sprint 1. Table times are Asia/Bangkok. Pull request #79 does not exist: #79 is the Issue for this work. Anything created after the snapshot, including the pull request that adds this file and its CI run, is not counted.

## Summary

| Evidence ID | Metric | Value |
|---|---|---|
| EV-C-01 | Completed Issues in window | **11** (all `COMPLETED`; 0 not planned, 0 duplicate) |
| EV-C-02 | Merged PRs in window | **17** (CR-01: 5; other: 12) |
| EV-C-03 | Automated tests at `73dd8fe` (CI run 46242082794) | backend **308/0/0**, frontend **99/0/0**, E2E **11/0/0** (passed/failed/skipped) |
| EV-C-04 | Defect status at the snapshot | **2** defect records: **1** resolved, **1** remaining. Also 1 open enhancement from UAT and 1 open observation |
| EV-C-05 | CI run outcomes in window | **46 of 46** success (100%), 0 failure, 0 cancelled |

---

## EV-C-01: Completed Issues in window

- **Definition:** GitHub Issues (pull requests excluded) that are closed at the snapshot and whose `closedAt` is in the window. "Completed" means `state_reason` = `COMPLETED`; `NOT_PLANNED` and `DUPLICATE` closures would be listed but not counted. Open Issues are not counted.
- **Scope:** whole repository. **Window:** 2026-11-28 00:00 Asia/Bangkok to the snapshot.
- **Value:** **11** closed, 11 `COMPLETED`, 0 `NOT_PLANNED`, 0 `DUPLICATE`.
- **Source command:**

```bash
gh issue list --state closed --limit 500 --json number,title,closedAt,stateReason --jq '.[] | select(.closedAt >= "2026-11-27T17:00:00Z" and .closedAt <= "2026-11-29T09:02:34Z")'
```

<!-- table:m1 -->
| Issue | Title | Closed (Asia/Bangkok) | state_reason |
|---|---|---|---|
| #53 | [Sprint 2] Write Sprint 2 contracts (F-05, F-06, F-07, F-08, R-05) before implementation | 2026-11-28 08:02 | COMPLETED |
| #54 | [Sprint 2][F-05] Catalog management: operator creates and edits menu items, price and stock | 2026-11-28 13:34 | COMPLETED |
| #55 | [Sprint 2][F-06] Customer cancels own PENDING order (stock restored, history recorded) | 2026-11-28 14:08 | COMPLETED |
| #56 | [Sprint 2][F-07] Simulated payment: customer pays an ACCEPTED order exactly once | 2026-11-28 14:36 | COMPLETED |
| #57 | [Sprint 2][F-08] Fulfilment workflow: PREPARING → READY → COMPLETED for paid orders | 2026-11-28 14:54 | COMPLETED |
| #58 | [Sprint 2][R-05] Quality gates: service coverage >= 85%, persistence after redeploy, route-registry fixes | 2026-11-28 14:53 | COMPLETED |
| #59 | [Sprint 3][F-09] Operator rejects PENDING order with reason + Sprint 3 contracts (F-09 to F-13, R-04) | 2026-11-28 22:45 | COMPLETED |
| #60 | [Deliverable 2] Update SRS, feature inventory, System SDS, traceability matrix and change/defect register | 2026-11-28 22:45 | COMPLETED |
| #76 | [CR-01] Change request: stock-aware per-line quantity cap (BR-01 + BR-02) | 2026-11-29 00:03 | COMPLETED |
| #77 | [CR-01] Impact analysis and contract revision (Lab 7 Part A) | 2026-11-29 13:26 | COMPLETED |
| #78 | [CR-01] Test-first implementation, regression and release (Lab 7 Part B) | 2026-11-29 15:19 | COMPLETED |
<!-- end -->

## EV-C-02: Merged pull requests in window

- **Definition:** pull requests whose `mergedAt` is in the window.
- **Scope:** whole repository, all base branches. **Window:** 2026-11-28 00:00 Asia/Bangkok to the snapshot.
- **Value:** **17** merged: 5 for CR-01 and 12 others. By base branch: `sprint-3-staging` 8, `sprint-2-staging` 5, `main` 4.
- **Note:** PR #61 merged on 2026-11-27 23:36 Asia/Bangkok, before the window, so it is not counted.
- **Source command:**

```bash
gh pr list --state merged --limit 500 --json number,title,mergedAt,headRefName,baseRefName --jq '.[] | select(.mergedAt >= "2026-11-27T17:00:00Z" and .mergedAt <= "2026-11-29T09:02:34Z")'
```

### CR-01 pull requests (#80 to #84): 5

<!-- table:m2cr -->
| PR | Title | Merged (Asia/Bangkok) | Head | Base |
|---|---|---|---|---|
| #80 | docs(CR-01): impact analysis and contract revision for stock-aware quantity cap | 2026-11-29 13:25 | `docs/CR-01-contract` | `sprint-3-staging` |
| #81 | feat(CR-01): stock-aware per-line quantity cap (Part of #78) | 2026-11-29 14:19 | `maint/CR-01-quantity-cap` | `sprint-3-staging` |
| #82 | docs(CR-01): pre-release check at a5c4957 (Part of #78) | 2026-11-29 14:58 | `docs/CR-01-pre-release` | `sprint-3-staging` |
| #83 | Release: CR-01 stock-aware per-line quantity cap (Lab 7 maintenance) | 2026-11-29 15:19 | `sprint-3-staging` | `main` |
| #84 | docs(CR-01): post-deployment evidence for sprint-3-rc2 (Part of #78) | 2026-11-29 15:48 | `docs/CR-01-postdeploy` | `sprint-3-staging` |
<!-- end -->

### Other pull requests: 12

These are Sprint 2, Sprint 3 and Deliverable 2 work. PR #75 is also part of the release PR #83 but is not CR-01.

<!-- table:m2o -->
| PR | Title | Merged (Asia/Bangkok) | Head | Base |
|---|---|---|---|---|
| #62 | feat(F-05): operator catalog management (AC-47 to AC-57) | 2026-11-28 13:33 | `feature/F-05-catalog` | `sprint-2-staging` |
| #63 | feat(F-06): customer order cancellation (AC-58 to AC-67) | 2026-11-28 14:06 | `feature/F-06-customer-cancel` | `sprint-2-staging` |
| #64 | feat(F-07): simulated payment (AC-68 to AC-76) | 2026-11-28 14:24 | `feature/F-07-payment` | `sprint-2-staging` |
| #65 | feat(F-08): fulfilment workflow (AC-77 to AC-87) | 2026-11-28 14:37 | `feature/F-08-fulfilment` | `sprint-2-staging` |
| #66 | chore(R-05): coverage gate, route-registry fixes, CHECK-01 plan (AC-88 to AC-92) | 2026-11-28 14:51 | `chore/R-05-coverage-persistence` | `sprint-2-staging` |
| #67 | Release: Sprint 2 (F-05, F-06, F-07, F-08, R-05) | 2026-11-28 15:53 | `sprint-2-staging` | `main` |
| #70 | docs(R-05): CHECK-01 persistence record and credential finding (AC-89) | 2026-11-28 16:47 | `chore/R-05-check-01-evidence` | `main` |
| #71 | docs(sprint3): Sprint 3 engineering contracts F-09–F-13, R-04 | 2026-11-28 17:27 | `docs/sprint3-contracts` | `sprint-3-staging` |
| #72 | feat(F-09): order rejection with reason (AC-93 to AC-104) | 2026-11-28 17:42 | `feature/F-09-reject` | `sprint-3-staging` |
| #73 | docs(deliverable-2): updated requirements, traceability, change register and readiness (Part A, D, E) | 2026-11-28 18:05 | `docs/deliverable-2` | `sprint-3-staging` |
| #74 | Release: Sprint 3 release candidate (F-09 + Deliverable 2 documentation) | 2026-11-28 18:24 | `sprint-3-staging` | `main` |
| #75 | docs(deliverable-2): post-deployment check for d85f1be (Part of #60) | 2026-11-28 19:02 | `docs/postdeploy-rc1` | `sprint-3-staging` |
<!-- end -->

## EV-C-03: Automated test results on commit `73dd8fe`

- **Definition:** passed, failed and skipped tests of three named suites, as printed by one CI run on one commit.
- **Scope:** commit `73dd8fecb6e9225ab06d9a583484ea313cb4aa81` (`main`, tag `sprint-3-rc2`). The suites cover the whole product at that commit, including later-sprint features.
- **Snapshot:** [CI run 46242082794](https://github.com/krittaphato3/E-Commerce-GroupProject-1052-1014/actions/runs/46242082794) (`ci.yml`, push to `main`, job "Unit, integration and E2E", attempt 1, success), 2026-11-29 15:19 Asia/Bangkok. Node 22, PostgreSQL 16.

| Suite | Command in `ci.yml` | Passed | Failed | Skipped |
|---|---|---|---|---|
| Backend unit and integration, with coverage gate | `npm run coverage --workspace=backend` | 308 | 0 | 0 |
| Frontend unit | `npm test --workspace=frontend` | 99 | 0 | 0 |
| End-to-end (Playwright, Chromium) | `npm run e2e` | 11 | 0 | 0 |

**Summary lines quoted from the log** (colour codes removed):

```text
backend    Test Files  29 passed (29)
backend         Tests  308 passed (308)
backend    All files | 97.85 (stmts) | 93.86 (branch) | 100 (funcs) | 97.85 (lines)
frontend   Test Files  9 passed (9)
frontend        Tests  99 passed (99)
e2e        Running 11 tests using 1 worker
e2e          11 passed (23.1s)
```

Failed and skipped are 0 because each Vitest total in brackets equals the passed count and no failed or skipped count is printed; Playwright ran 11 and passed 11, with no failed, skipped or flaky line. Service line coverage 97.85% is above the 85% gate.

- **Source command:** `gh run view 46242082794 --log`
- **Local run for this document: NOT RUN.** All numbers above are CI numbers. The earlier local runs are in `docs/evidence/CR-01-*` and are not mixed in.
- This CI run has **no typecheck, lint or build step**.

### Backend files (29 files, 308 tests; paths relative to `backend/`)

<!-- table:be -->
| File | Passed |
|---|---|
| `src/middleware/menuItemSchema.test.ts` | 2 |
| `src/middleware/orderRejectSchema.test.ts` | 14 |
| `src/middleware/paymentSchema.test.ts` | 8 |
| `src/services/menuRules.test.ts` | 34 |
| `src/services/orderRules.test.ts` | 14 |
| `src/services/orderStateMachine.test.ts` | 67 |
| `src/services/password.test.ts` | 3 |
| `src/services/paymentRules.test.ts` | 8 |
| `tests/auth.test.ts` | 14 |
| `tests/constraints.test.ts` | 7 |
| `tests/env.test.ts` | 7 |
| `tests/error.test.ts` | 7 |
| `tests/health.test.ts` | 7 |
| `tests/menu.test.ts` | 5 |
| `tests/menuItems.test.ts` | 9 |
| `tests/orders.access.test.ts` | 3 |
| `tests/orders.cancel.test.ts` | 7 |
| `tests/orders.create.test.ts` | 12 |
| `tests/orders.fulfilment.test.ts` | 7 |
| `tests/orders.journey.test.ts` | 1 |
| `tests/orders.operator.test.ts` | 9 |
| `tests/orders.pay.test.ts` | 7 |
| `tests/orders.quantityCap.test.ts` | 32 |
| `tests/orders.reject.test.ts` | 7 |
| `tests/routes.access.test.ts` | 3 |
| `tests/routes.registry.test.ts` | 2 |
| `tests/seed.test.ts` | 9 |
| `tests/static.test.ts` | 2 |
| `tests/testDbGuardSync.test.ts` | 1 |
<!-- end -->

### Frontend files (9 files, 99 tests; paths relative to `frontend/`)

<!-- table:fe -->
| File | Passed |
|---|---|
| `src/App.test.tsx` | 2 |
| `src/auth/AuthContext.test.ts` | 3 |
| `src/auth/roles.test.ts` | 2 |
| `src/components/ProtectedRoute.test.tsx` | 6 |
| `src/pages/Menu.test.tsx` | 20 |
| `src/pages/MyOrders.test.tsx` | 4 |
| `src/pages/OperatorMenu.test.tsx` | 1 |
| `src/pages/OperatorOrders.test.tsx` | 34 |
| `src/pages/OrderDetail.test.tsx` | 27 |
<!-- end -->

### E2E tests (11)

<!-- table:e2e -->
| No. | File | Test | Result |
|---|---|---|---|
| 1 | `e2e/auth.spec.ts` | TEST-09: customer and operator login, logout and invalid credentials | passed |
| 2 | `e2e/cancel.spec.ts` | TEST-67: a customer cancels a pending order and the menu stock comes back | passed |
| 3 | `e2e/catalog.spec.ts` | TEST-57: operator creates an item, edits its price, and disables it; public menu shows each change | passed |
| 4 | `e2e/fulfilment.spec.ts` | TEST-87: an operator fulfils a paid order and the customer sees it Completed | passed |
| 5 | `e2e/menu.spec.ts` | TEST-12: anonymous menu shows formatted prices and sold-out items | passed |
| 6 | `e2e/operator.spec.ts` | TEST-41: an operator accepts a pending order and the customer sees Accepted and history | passed |
| 7 | `e2e/operator.spec.ts` | TEST-42: a customer navigating to /operator/orders sees in-place 403 Forbidden | passed |
| 8 | `e2e/order.spec.ts` | TEST-29: a customer places an order and sees the saved total | passed |
| 9 | `e2e/order.spec.ts` | AC-21 / AC-30: a stale cart gets 409 ITEM_UNAVAILABLE and keeps both lines | passed |
| 10 | `e2e/payment.spec.ts` | TEST-76: a customer pays an accepted order and still sees Paid after a reload | passed |
| 11 | `e2e/reject.spec.ts` | TEST-104: an operator rejects an order with a reason, the customer sees it and the stock comes back | passed |
<!-- end -->

## EV-C-04: UAT and defect status at the snapshot

- **Definitions:**
  - **Defect:** an item the change register records as a defect, or an Issue labelled `bug`. An item the team classed as an enhancement, and an observation with no established cause, are listed but not counted as defects.
  - **Resolved:** the fix is **in a release** and has a **recorded verification (re-test)**. This is the register's definition (`docs/change-register.md`, "Status values"). A closed Issue alone is not enough. Anything else is **remaining**.
- **Scope:** whole product. **Snapshot:** 2026-11-29 16:02:34 Asia/Bangkok (status as of this time, not a window count).
- **Value:** **2** defect records: **1 resolved** (FND-02), **1 remaining** (DEF-01). Listed separately: **1** open UAT enhancement (FND-01) and **1** open observation (OBS-401). The repository has **1** `bug`-labelled Issue (#48, closed; it is FND-02).
- **Source commands:** `git show a355ecc:docs/change-register.md` (v1.6, §1); `gh issue list --state all --label bug --json number,title,state,createdAt,closedAt`; `gh issue view 50`; `docs/evidence/CHECK-01-2f6cc46.txt` (Finding); `docs/evidence/POSTDEPLOY-CR-01-73dd8fe.txt`.

<!-- table:m4 -->
| ID | Class | Severity | Status | Opened | Resolved |
|---|---|---|---|---|---|
| FND-02 (#48) | defect | Minor | resolved | 2026-11-25 (Issue created) | 2026-11-25 (released by PR #52, `b1422f4`; Issue closed) |
| DEF-01 | defect | not recorded | remaining | 2026-11-28 (found during CHECK-01) | not resolved |
| FND-01 (#50) | enhancement | low priority (no severity recorded) | remaining | 2026-11-25 (Issue created) | not resolved |
| OBS-401 | observation | not recorded | open | 2026-11-29 15:29 (EV-CR01-PD-15) | not resolved |
<!-- end -->

- **FND-02** (Lab 6 partner UAT, case UAT-S1-07). After `409 ITEM_UNAVAILABLE` the menu was not refreshed. Verification: the register records that the PR #51 reviewer ran the red commit and approved the green one, and that the `AC-21 / AC-30` journey passed at `dad286b`. That journey also passed at `73dd8fe` (EV-C-03). **A re-test by the partner UAT team is not recorded.**
- **DEF-01.** On the deployed system, signing in with the then-current Secret Manager values returned `401 INVALID_CREDENTIALS` for **`operator1`, `customer1` and `customer2`**. The cause is unconfirmed. Only the documentation was corrected; password reconciliation and its re-test are NOT RUN. The CR-01 post-deployment check did not use `operator1` for this reason.
- **FND-01** (UAT-S1-06). An unbroken 200-character pickup note overflows on order detail. Deferred to Sprint 3 R-04.
- **OBS-401** (label used in this file only; not an entry in the change register). In the CR-01 post-deployment check, `customer2` sign-in returned HTTP 401 on two attempts: **PD-15** at 08:29:07 UTC and **PD-16** at 08:29:52 UTC. `customer1` signed in with HTTP 200 in both. In the third run, at 08:32 UTC, all three accounts signed in, `customer2` included. The script was the same and no data was changed by the two stopped runs. **The cause was not established.** A later successful sign-in does not resolve it, so it stays an open observation. The record does not show whether it is related to DEF-01.

## EV-C-05: CI run outcomes in window

- **Definition:** GitHub Actions runs of `ci.yml` (name "CI"), `ci-docker.yml` ("CI & Docker Build") and `deploy.yml` ("Deploy demo") whose `createdAt` is in the window, by conclusion at the snapshot. All listed runs are attempt 1. When `deploy.yml` calls `ci-docker.yml` as a reusable workflow, that is a job inside the deploy run and is not counted again. Dependabot's own "Dependabot Updates" runs are excluded; CI runs on Dependabot pull requests are included.
- **Scope:** whole repository. **Window:** 2026-11-28 00:00 Asia/Bangkok to the snapshot.
- **Value:**

| Workflow | Runs | Success | Failure | Cancelled | Success rate |
|---|---|---|---|---|---|
| `ci.yml` | 29 | 29 | 0 | 0 | 29/29 = 100% |
| `ci-docker.yml` | 12 | 12 | 0 | 0 | 12/12 = 100% |
| `deploy.yml` | 5 | 5 | 0 | 0 | 5/5 = 100% |
| **Total** | **46** | **46** | **0** | **0** | **46/46 = 100%** |

- **Source command** (run once for each of the three workflow files):

```bash
gh run list --workflow ci.yml --limit 500 --json databaseId,event,headBranch,headSha,status,conclusion,createdAt,attempt --jq '.[] | select(.createdAt >= "2026-11-27T17:00:00Z" and .createdAt <= "2026-11-29T09:02:34Z")'
```

For `pull_request` runs, "Branch" is the PR head branch and "Head SHA" is the PR head commit. Rows are ordered by creation time.

<!-- table:m5 -->
| Run ID | Workflow | Event | Branch | Head SHA | Conclusion |
|---|---|---|---|---|---|
| 46116799200 | ci.yml | pull_request | `feature/F-05-catalog` | `6d862c6` | success |
| 46118021076 | ci.yml | pull_request | `feature/F-06-customer-cancel` | `501584c` | success |
| 46120595903 | ci.yml | pull_request | `feature/F-07-payment` | `6e6e45d` | success |
| 46121868558 | ci.yml | pull_request | `feature/F-08-fulfilment` | `44a3b06` | success |
| 46122806231 | ci.yml | pull_request | `chore/R-05-coverage-persistence` | `d9546eb` | success |
| 46122806235 | ci-docker.yml | pull_request | `chore/R-05-coverage-persistence` | `d9546eb` | success |
| 46124903173 | ci-docker.yml | pull_request | `sprint-2-staging` | `eee1bc5` | success |
| 46124903288 | ci.yml | pull_request | `sprint-2-staging` | `eee1bc5` | success |
| 46127897626 | ci.yml | push | `main` | `2f6cc46` | success |
| 46127897627 | deploy.yml | push | `main` | `2f6cc46` | success |
| 46128044369 | ci.yml | pull_request | `dependabot/github_actions/actions/upload-artifact-7` | `308a1ae` | success |
| 46128044395 | ci-docker.yml | pull_request | `dependabot/github_actions/actions/upload-artifact-7` | `308a1ae` | success |
| 46128051183 | ci-docker.yml | pull_request | `dependabot/github_actions/actions/setup-node-7` | `e0a39c2` | success |
| 46128051184 | ci.yml | pull_request | `dependabot/github_actions/actions/setup-node-7` | `e0a39c2` | success |
| 46128053478 | ci-docker.yml | pull_request | `dependabot/github_actions/actions/checkout-7` | `3fe3495` | success |
| 46128053480 | ci.yml | pull_request | `dependabot/github_actions/actions/checkout-7` | `3fe3495` | success |
| 46130209648 | ci-docker.yml | pull_request | `dependabot/github_actions/google-github-actions/auth-3.0.0` | `970bea0` | success |
| 46130209649 | ci.yml | pull_request | `dependabot/github_actions/google-github-actions/auth-3.0.0` | `970bea0` | success |
| 46130217642 | ci-docker.yml | pull_request | `dependabot/github_actions/google-github-actions/setup-gcloud-3.0.1` | `2e015d3` | success |
| 46130217650 | ci.yml | pull_request | `dependabot/github_actions/google-github-actions/setup-gcloud-3.0.1` | `2e015d3` | success |
| 46130862230 | deploy.yml | workflow_dispatch | `main` | `2f6cc46` | success |
| 46131527343 | ci-docker.yml | pull_request | `chore/R-05-check-01-evidence` | `3983a05` | success |
| 46131527382 | ci.yml | pull_request | `chore/R-05-check-01-evidence` | `3983a05` | success |
| 46131767319 | ci-docker.yml | pull_request | `chore/R-05-check-01-evidence` | `3bb4b78` | success |
| 46131767373 | ci.yml | pull_request | `chore/R-05-check-01-evidence` | `3bb4b78` | success |
| 46132092689 | ci.yml | push | `main` | `c011787` | success |
| 46132092749 | deploy.yml | push | `main` | `c011787` | success |
| 46133271383 | ci.yml | pull_request | `docs/sprint3-contracts` | `74b6682` | success |
| 46136081854 | ci.yml | pull_request | `feature/F-09-reject` | `cd823c6` | success |
| 46137538411 | ci.yml | pull_request | `docs/deliverable-2` | `5fc70dc` | success |
| 46139546740 | ci-docker.yml | pull_request | `sprint-3-staging` | `09e3721` | success |
| 46139546844 | ci.yml | pull_request | `sprint-3-staging` | `09e3721` | success |
| 46139754639 | ci.yml | push | `main` | `d85f1be` | success |
| 46139754648 | deploy.yml | push | `main` | `d85f1be` | success |
| 46142271661 | ci.yml | pull_request | `docs/postdeploy-rc1` | `5ef72e6` | success |
| 46168009532 | ci.yml | pull_request | `docs/CR-01-contract` | `d8c3eea` | success |
| 46207872975 | ci.yml | pull_request | `docs/CR-01-contract` | `7877b5b` | success |
| 46235072246 | ci.yml | pull_request | `maint/CR-01-quantity-cap` | `936efc4` | success |
| 46238985648 | ci.yml | pull_request | `docs/CR-01-pre-release` | `c7039e6` | success |
| 46239049510 | ci.yml | pull_request | `sprint-3-staging` | `a5c4957` | success |
| 46239049561 | ci-docker.yml | pull_request | `sprint-3-staging` | `a5c4957` | success |
| 46240433438 | ci.yml | pull_request | `sprint-3-staging` | `ee5562e` | success |
| 46240433449 | ci-docker.yml | pull_request | `sprint-3-staging` | `ee5562e` | success |
| 46242082794 | ci.yml | push | `main` | `73dd8fe` | success |
| 46242082917 | deploy.yml | push | `main` | `73dd8fe` | success |
| 46243325179 | ci.yml | pull_request | `docs/CR-01-postdeploy` | `6da471d` | success |
<!-- end -->

**Reading the list for CR-01:** PRs #80, #81, #82 and #84 into `sprint-3-staging` have `ci.yml` runs only (head branches `docs/CR-01-contract`, `maint/CR-01-quantity-cap`, `docs/CR-01-pre-release`, `docs/CR-01-postdeploy`). The `ci-docker.yml` runs 46239049561 and 46240433449 belong to release PR #83 (head `sprint-3-staging`, base `main`). `ci-docker.yml` does not list `sprint-3-staging` in its `pull_request` branches (DEC-57).

---

## Interpretation (at most 100 words)

<!-- interpretation -->
Risk: a type or build error can pass CI into `sprint-3-staging`. `ci.yml` has no typecheck or build step. PRs #80–#82 and #84 got no `ci-docker.yml` run, which builds. For code PR #81, recorded build evidence was local; CI first built it under release PR #83. So 46/46 success does not show every staging merge built. Action: add `npm run typecheck` and `npm run build` to `ci.yml`, and show both passing on a staging PR. Owner: krittaphato3 (proposed, team to confirm). Milestone: Final Delivery, 13 Dec 2026.
<!-- end -->

**Word count: 86** (whitespace-separated tokens; command below).

---

## Recomputing the numbers

Run from the repository root. It recounts every value from the tables embedded in this file and prints the interpretation word count.

```bash
python3 - <<'PY'
import re, collections
d = open('docs/labs/lab-07/metrics.md', encoding='utf-8').read()
def rows(name):
    block = re.search(r'<!-- table:%s -->\n(.*?)<!-- end -->' % name, d, re.S).group(1)
    return [[c.strip() for c in l.strip('|').split('|')] for l in block.strip().split('\n')[2:]]
m1 = rows('m1'); print('EV-C-01', len(m1), dict(collections.Counter(r[-1] for r in m1)))
cr, other = rows('m2cr'), rows('m2o')
print('EV-C-02', len(cr + other), 'CR-01', len(cr), 'other', len(other), dict(collections.Counter(r[-1] for r in cr + other)))
for s in ('be', 'fe'):
    t = rows(s); print('EV-C-03', s, 'files', len(t), 'passed', sum(int(r[1]) for r in t))
print('EV-C-03 e2e passed', sum(r[-1] == 'passed' for r in rows('e2e')))
print('EV-C-04', dict(collections.Counter((r[1], r[3]) for r in rows('m4'))))
m5 = rows('m5')
for w in ('ci.yml', 'ci-docker.yml', 'deploy.yml', None):
    s = [r for r in m5 if w in (None, r[1])]; ok = sum(r[-1] == 'success' for r in s)
    print('EV-C-05', w or 'total', dict(collections.Counter(r[-1] for r in s)), '%d/%d = %.1f%%' % (ok, len(s), 100 * ok / len(s)))
text = re.search(r'<!-- interpretation -->\n(.*?)\n<!-- end -->', d, re.S).group(1)
print('interpretation words', len(text.split()))
PY
```
