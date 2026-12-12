# Omazon — Requirements Traceability Matrix

| Item | Value |
|---|---|
| Document | `docs/traceability.md` |
| Version | 1.40 |
| Date | 2026-12-12 |
| Related | `docs/srs.md`, `docs/features.md`, `docs/sprints/sprint-1/features.md`, `docs/sprints/sprint-2/features.md`, `docs/sprints/sprint-3/features.md`, `docs/change-register.md` |

### Revision history
| Version | Date | Change | Reason |
|---|---|---|---|
| 1.0 | 2026-11-03 | Initial matrix. Sprint 1 AC and tests defined; Sprint 2 and 3 allocated only. | Deliverable 1 |
| 1.1 | 2026-11-05 | FR-09 row adds AC-42 and TEST-42; BR-02 mapped to F-02 (defines) and F-03 (enforces); NFR-05 row carries the full target including the order-test item with enough stock | Audit corrections: close the AC-42 traceability gap and align requirement ownership |
| 1.2 | 2026-11-05 | BR-04 adds F-05; BR-06 adds F-06, F-08, F-09 and F-12 with the sprint split; BR-07 adds R-01; BR-13 stays F-05 and R-03 | Align the feature column with the inventory in `docs/features.md` |
| 1.3 | 2026-11-05 | BR-04 AC cell updated with S1/S2 split; BR-06 sprint cell explicitly lists features per sprint (1 (F-04); 2 (F-06, F-08); 3 (F-09, F-12)) | Align BR-04 AC scope and BR-06 sprint allocations with srs.md |
| 1.4 | 2026-11-05 | BR-10 AC cell updated to note verifying AC definition in Sprint 2 contract (F-06) | Align BR-10 traceability note with Sprint 2 contract |
| 1.5 | 2026-11-05 | Record test results for TEST-45 and TEST-46 | Verification of Issue 2 (R-03, NFR-08, BR-13, AC-45, AC-46) |
| 1.6 | 2026-11-06 | NFR-08 quickstart repaired: `.env` co-located with the backend workspace, `prisma generate` runs on install, Express 5 async error propagation, FK indexes added. Re-verified fresh-clone quickstart before keeping NFR-08 PASS | Review fix for PR #9 |
| 1.7 | 2026-11-06 | Record F-01 results: FR-01 to FR-03 and NFR-03/NFR-04 PASS at f222daa (backend) and 097da41 (TEST-09); NFR-07 INCOMPLETE because TEST-44 has no recorded result | Verification of Issue #3 (F-01, AC-01 to AC-09) |
| 1.8 | 2026-11-06 | Record PR #10 Tier 1 review fixes for F-01 (`bb0acb4`, `f45ba47`, `2022899`, `6e68bee`, `83f0337`, and retroactive `TEST-09` red run at `60b5e57` in `9ec70cb`) and mark NFR-07 PASS with `TEST-44` added in `9de7923` | PR #10 review fixes for Issue #3 (F-01) |
| 1.9 | 2026-11-06 | Record F-02 and F-03 results for TEST-10 to TEST-31 at `0f3c649`; BR-07, BR-08 and BR-15 stay `INCOMPLETE` because their TEST-39, TEST-37/38/43 and TEST-34 rows belong to F-04 and ISSUE-3 | Verification of Issue #4 (F-02, F-03, AC-10 to AC-31) |
| 1.10 | 2026-11-07 | Record F-04 verification results: red (failing) test evidence at c04ca45; FR-08, FR-09, BR-06, BR-07, BR-15 PASS at 6d1d2f7 (backend green) and 984ddb9 (UI green); BR-08 and NFR-02 record TEST-37 and TEST-38 while remaining INCOMPLETE pending ISSUE-3 (TEST-43) | Verification of Issue #6 (F-04, AC-32 to AC-42) |
| 1.11 | 2026-11-07 | Update F-04 verification results: red test evidence at a614473; follow-up review fixes PASS at c680623 (UI fix green), 8fe7793 (TEST-40 race barrier & mutation check), 162b413 (types), with updated green evidence files | Review fixes for Issue #6 (F-04) |
| 1.12 | 2026-11-07 | TEST-40 restored to 10 iterations with barrier synchronization and verified PASS against real PostgreSQL at 37cf31f | Verification of TEST-40 contract compliance |
| 1.13 | 2026-11-07 | Record R-01 verification results: TEST-43 red at d7792c8 and green at 8f42cbd; mark BR-08, NFR-01 and NFR-02 PASS; add CHG-02 for the Omazon display brand rename | Verification of Issue #3 (R-01, AC-43/TEST-43) and the display brand rename |
| 1.14 | 2026-11-07 | Deliverable 1 finalisation: TEST-20 is named explicitly in the FR-05 actual-test cell; the TEST-45 and TEST-46 version cells cite the commit that introduced the tests (`c215549`) instead of a branch name | Evidence pack and document assembly (Issue #7) |
| 1.15 | 2026-11-10 | A LOAD-01 baseline was recorded for NFR-05 with 5 runs × 30 s per endpoint at 20 connections on the 500-order seed, citing a commit hash that does not exist in the repository | Early Sprint 1 baseline for NFR-05 (Issue #15); R-04 hardening and the deployed-build measurement stay in Sprint 3 |
| 1.16 | 2026-11-11 | LOAD-01 re-measured at `5c3f984` because the hash cited in 1.15 does not exist in the repository: `GET /api/menu` p95 1 ms at 16,640.3 req/s, `POST /api/orders` p95 40 ms (p90 45 ms, worst 47 ms) at 1,255.1 req/s, zero 5xx — NFR-05 stays `PASS` and `docs/evidence/nfr05/` now carries the run transcript `run-log-5c3f984.txt` | Pre-submission audit: a result that cannot be tied to a revision is not evidence (Issue #18) |
| 1.17 | 2026-11-11 | §5 states the Sprint 1 local baseline for NFR-05 (p95 1 ms and p95 40 ms, zero 5xx at `5c3f984`) and that re-verification on the deployed system is planned for Sprint 3, replacing the statement that NFR-05 was not measurable; the revision rows now read 1.14, 1.15, 1.16, 1.17 in order | §3 marked NFR-05 `PASS` while §5 said it was not measurable, which contradicted the evidence (pre-submission audit, Issue #18) |
| 1.18 | 2026-11-11 | Full suite re-run on `5c3f984` from a clean working tree: backend 85 passed in 16 files, frontend 36 passed in 8 files, 6 Playwright journeys passed, build and typecheck exit 0, no failures and no skipped tests; the logs are `docs/evidence/R-01-green-tests-5c3f984.txt`, `R-01-green-e2e-5c3f984.txt` and `R-01-green-build-5c3f984.txt` | The recorded suite results were tied to `4a37e95`, which is not the revision being submitted (pre-submission audit, Issue #18) |
| 1.19 | 2026-11-12 | FR-04 also cites the TEST-12 component test; FR-05 no longer cites TEST-17 (that test verifies AC-17, which is FR-06); FR-09 marks `OperatorOrders.test.tsx` as supporting component tests because the file has no TEST-nn names; BR-13 and NFR-08 explain why their version cells cite `c215549` only; NFR-05 and NFR-09 carry footnotes; NFR-08 cites the fresh-clone check recorded at `0b2f7d5` | PR #20 review: remove cross-references that do not match the tests, and attach the missing manual evidence for TEST-45 |
| 1.20 | 2026-11-12 | NFR-05 records `PASS (S1 baseline)` with p95 40 ms as the run median and 37–47 ms as the run range, matching `docs/evidence/nfr05/summary.json`; the Result vocabulary now allows a scope qualifier so a Sprint 1 baseline is not read as a completed Sprint 3 requirement; FR-04 cites the AC-12 component test as a case without a TEST-nn ID | PR #20 review round 2: a Sprint 3 requirement showed an unqualified `PASS`, the p95 figures in §3 and §5 differed in form, and `TEST-12-ish` is not a real test ID |
| 1.21 | 2026-11-12 | New §4.1 separates the five red-then-green pairs the Definition of Done actually requires from the feature-level red suites, and states that TEST-09's red run is retroactive; new §4.2 records that AC-42 / TEST-42 is a UI-navigation check and that access control is proven by AC-37 / AC-38 (TEST-37, TEST-38) | Review round 3: the Version cells implied every row had a first-failure pair, and the AC-42 row did not say where the security is actually proven (PR #20 review) |
| 1.22 | 2026-11-27 | Sprint 2 contracts added: FR-10 to FR-13, BR-04 (S2 part), BR-06 (S2 part), BR-09, BR-10, BR-11, BR-13 (S2 part), NFR-06 and NFR-10 now name their AC and test IDs; new §4.3 maps AC-47 to AC-92; BR-04, BR-06 and BR-13 read `PASS (S1 only)` because their new Sprint 2 tests are `NOT RUN`; §5 updated | Sprint 2 contracts written before implementation (Issue #53) |
| 1.23 | 2026-11-28 | F-05 implemented and verified (TEST-47 to TEST-57): FR-10, BR-04 and BR-13 updated to `PASS` with test files and red/green evidence (`56fe6f6` retroactive red, `0a339a1` green); §4.3 F-05 row updated to `PASS` | F-05 Catalog management completed (Issue #54, PR #62) |
| 1.24 | 2026-11-28 | F-06 implemented and verified (TEST-58 to TEST-67): FR-11 and BR-10 updated to `PASS`, BR-06 to `PASS (S1 and F-06 only)`; §4.3 records AC-58 to AC-67 with test files; red at `ae84e79`, implementation at `3f1fedf`, full green run at `2998b71`. The first full E2E run, at `3f1fedf`, failed (7 passed, 1 failed: TEST-41) because `cancel.spec.ts` left an order in the shared E2E database; `cancel.spec.ts` now re-seeds after itself and TEST-41 is unchanged | F-06 Customer order cancellation (Issue #55) |
| 1.25 | 2026-11-28 | F-07 implemented and verified (TEST-68 to TEST-76) against contract 1.0 with no contract change: FR-13 and BR-11 updated to `PASS`; the BR-07 row adds F-07 with AC-74 / TEST-74; §4.3 records AC-68 to AC-76 with test files; red at `a221cba`, implementation and full green run at `c46b3bb` | F-07 Simulated payment (Issue #56) |
| 1.26 | 2026-11-28 | F-08 implemented and verified (TEST-77 to TEST-87) against contract 1.0 with no contract change: FR-12 and BR-09 updated to `PASS`; BR-06 updated to `PASS (S1 and S2)`; the BR-08 row adds F-08 with AC-84 / TEST-84 and the BR-15 row adds F-08 with AC-77, AC-78, AC-79 and AC-85; §4.3 records AC-77 to AC-87 with test files; red at `fc72fd4`, implementation and full green run at `7571373` | F-08 Fulfilment workflow (Issue #57) |
| 1.27 | 2026-11-28 | R-05 pre-release work (TEST-88, TEST-90 to TEST-92) against contract 1.0 with no contract change: NFR-10 updated to `PASS (pre-release)` with COV-01 at 97.9% line coverage of `backend/src/services` (560/572, measured at `b1d3f33`, gate-proof run exits non-zero); NFR-01 and NFR-02 add the Sprint 2 extension (TEST-90 to TEST-92; registry red at `6d6f86e`, green at `156eb4d`); §4.3 and §5 updated. NFR-06 (CHECK-01 / TEST-89) stays `NOT RUN` until the release is deployed | R-05 Delivery and quality gates (Issue #58) |
| 1.28 | 2026-11-28 | CHECK-01 (TEST-89) passed on the deployed release `2f6cc46`: NFR-06 and AC-89 updated to `PASS`; the order, its stock effect and the customer1 login were the same after a restart and after a redeploy, each of which created a new revision (`docs/evidence/CHECK-01-2f6cc46.txt`); §3, §4.3 and §5 updated | R-05 post-deployment persistence check (Issue #58) |
| 1.29 | 2026-11-28 | Sprint 3 contracts added: FR-14 to FR-17, BR-06 (S3 part), BR-10 (S3 operator path), BR-12, NFR-05 (S3 part), NFR-09 (S3 part) and NFR-11 now name their AC and test IDs; new §4.4 maps AC-93 to AC-147; every Sprint 3 test is `NOT RUN`; BR-10 reads `PASS (S2 only)` because its new Sprint 3 tests are `NOT RUN`; BR-06, NFR-05 and NFR-09 keep their earlier results for the earlier scope; §5 updated | Sprint 3 contracts written before implementation (Issue #59) |
| 1.30 | 2026-11-28 | F-09 implemented and verified (TEST-93 to TEST-104) against contract 1.2: FR-14 and BR-12 updated to `PASS`; BR-06 updated to `PASS (S1, S2 and F-09)`, with the F-12 tests still `NOT RUN`; NFR-01 and NFR-02 note that TEST-43 and TEST-92 now sweep 14 protected routes; §4.4 records AC-93 to AC-104 with test files; red at `70096cd`, implementation and full green run at `15ea606` | F-09 Order rejection with reason (Issue #59) |
| 1.31 | 2026-11-28 | Pre-release regression at `dad286b` recorded (backend 242, frontend 89, Playwright 11 passed; 0 failed, 0 skipped). BR-05, BR-07, BR-08 and BR-15 rows now cite the later-sprint AC that the contracts already allocate to them (AC-55, 58, 59, 65, 94 `PASS`; AC-110, 121, 124, 126, 132 `NOT RUN`). NFR-10 and AC-88 change from `PASS (pre-release)` to `PASS` on the CI run for release `2f6cc46`. §5 rewritten to list every open verification; §6 adds CHG-03 to CHG-06; new §7 gives the status of AC-01 to AC-147. No AC, test or requirement wording changed | Deliverable 2 traceability update (Issue #60) |
| 1.32 | 2026-11-28 | CR-01 contract revision (proposed, not implemented): BR-01 and BR-02 marked revision in progress; BR-05 names the planned AC-154; new §4.5 maps AC-148 to AC-160; §5.1 and §7 list them, all `NOT RUN`; AC-10 and AC-18 notes that their passes are for the earlier wording. No test was run | CR-01 contract revision (Issue #77) |
| 1.33 | 2026-11-29 | CR-01 implemented and verified on `maint/CR-01-quantity-cap` (not merged or released): AC-148 to AC-160 and the revised AC-10 and AC-18 `PASS`; BR-01 and BR-02 `PASS` for the revised wording; BR-05 adds TEST-154; red at `e3da047`, implementation and full green run at `f88014f` (backend 308, frontend 99, Playwright 11 passed; 0 failed, 0 skipped); §4.5, §5 and §7 updated | CR-01 implementation (Issue #78) |
| 1.34 | 2026-11-29 | CR-01 released in `sprint-3-rc2` at `73dd8fe` (PR #83) and deployed as `toktickit-00014-vlm`; post-deployment checks C1 to C5 and P1 to P4 `PASS`; footnote, §4.5, §5.2 and the §7 introduction updated. No AC, test or requirement wording changed, and no AC result changed | CR-01 release and post-deployment check (Issue #78) |
| 1.35 | 2026-12-09 | F-12 implemented and verified (TEST-124 to TEST-135) against contract 1.2 (revision 1.1 is PR #95): FR-17 `PASS`; BR-05, BR-06, BR-10 and BR-15 add their F-12 tests and read `PASS` for it; BR-08 adds TEST-132 (TEST-121 of F-11 stays `NOT RUN`); NFR-01 and NFR-02 note 15 protected routes (F-11 is not merged, so the contract's 16 is not reached); §4.4 and §7 record AC-124 to AC-135; red at `e98d7fc`, implementation and full green run at `f7c11f6` (backend 339, frontend 112, Playwright 12 passed; 0 failed, 0 skipped); CHG-04 adds TEST-87 | F-12 Operator cancellation and refund (Issue #86) |
| 1.36 | 2026-12-09 | F-13 implemented and verified (TEST-136 to TEST-143) against contract 1.1: NFR-11 `PASS`; §4.4, §5.1 and §7 record AC-136 to AC-143; the F-13 route count is unchanged (F-13 adds no route); red at `f7810e2`, implementation and full green run at `e3edaf9` (backend 390, frontend 115, Playwright 13 passed; 0 failed, 0 skipped); TEST-139 and TEST-143 have no red run (see §4.4) | F-13 Login throttling (Issue #89) |
| 1.37 | 2026-12-10 | R-04 code part verified against contract 1.1: TEST-145 and TEST-147 `PASS` (AC-145, AC-147), closing FND-01; NFR-09 stays `INCOMPLETE` because TEST-146 (UI-CHECK-01) is `NOT RUN (post-deployment)`; TEST-144 (LOAD-02) is `NOT RUN (post-deployment)` and the NFR-05 Sprint 1 baseline is unchanged; §4.4, §5.1 and §7 updated; R-04 adds no route; red at `6058ef2`, green at `9a4550b` (backend 398, frontend 142, Playwright 15 passed; 0 failed, 0 skipped); 22 of the 26 TEST-145 cases have no red run (see §4.4) | R-04 Performance and final usability, code part (Issue #91) |
| 1.38 | 2026-12-10 | Update §7 totals table (158 implemented, run and passed; 2 post-deployment checks `NOT RUN`: AC-144 and AC-146) to match the §7 rows | Status refresh after Sprint 3 implementation (Issue #102) |
| 1.39 | 2026-12-12 | Post-deployment results recorded at `36f28c4`: TEST-146 (UI-CHECK-01) `PASS`, NFR-09 `PASS`; TEST-144 (LOAD-02) `FAIL` for `POST /api/orders`, NFR-05 records the deployed `FAIL` beside the Sprint 1 baseline; §4.4, §5 and §7 updated. No AC, test or requirement wording changed | R-04 post-deployment checks (Issue #91) |
| 1.40 | 2026-12-12 | §5.2: partner UAT re-test of 2026-12-11 at `36f28c4` recorded (UAT row) and the FR-14 / F-09 row updated to released and deployed. No AC, test or requirement wording changed | Partner UAT record (Issues #91, #92) |

### How to use this file
- Sprint 1 test IDs follow the rule **TEST-nn verifies AC-nn** (for example TEST-24 verifies AC-24).
- Fill the **Actual test** and **Result** columns only after running the tests. Record the commit hash in **Version**.
- Result values: `PASS`, `FAIL`, `SKIPPED`, `NOT RUN`, `INCOMPLETE`. Never mark `PASS` for a test that has not been executed. A `PASS` may carry a scope qualifier in parentheses when the recorded run is narrower than the requirement it verifies — for example `PASS (S1 baseline)` for a Sprint 1 local baseline of a requirement allocated to a later sprint — but the qualifier never replaces the five values above.
- Sprint 2 and 3 rows are allocated now. Their AC and tests are written in the sprint contract before implementation.
- §1 to §3 together are the requirements matrix: every baseline FR (FR-01 to FR-17), BR (BR-01 to BR-15) and NFR (NFR-01 to NFR-11). §7 lists every AC.
- The **Version** column keeps the commits where each result was first established. All automated tests behind a `PASS` were run again on the staging head `dad286b` on 2026-11-28 and passed (`docs/evidence/RC-pre-release-dad286b.txt`, `RC-pre-release-e2e-dad286b.txt`). Manual and post-deployment checks (the NFR-08 fresh clone, LOAD-01, CHECK-01) were **not** repeated at `dad286b`. The final candidate run on `main` (CI run URL and deployed version) will be added after the release merge.

## 1. Functional requirements

| Requirement | Feature | Sprint | AC / verification target | Planned test | Actual test (file::name) | Result | Version |
|---|---|---|---|---|---|---|---|
| FR-01 | F-01 | 1 | AC-01, AC-02, AC-03, AC-04, AC-09 | TEST-01, 02, 03, 04, 09 | backend/tests/auth.test.ts::TEST-01, ::TEST-02, ::TEST-03, ::TEST-04; frontend/e2e/auth.spec.ts::TEST-09 | PASS | 8398fe2 (red), f222daa (green), bb0acb4 (TEST-03 rounds fix), 83f0337 (TEST-04 72-byte cap), 097da41 (E2E green), 9ec70cb (retroactive red, created after 097da41) |
| FR-02 | F-01 | 1 | AC-06, AC-09 | TEST-06, 09 | backend/tests/auth.test.ts::TEST-06 (seeded session plus supporting login-to-logout test); frontend/e2e/auth.spec.ts::TEST-09 | PASS | 8398fe2 (red; TEST-06 reworked in 05a4f08), f222daa (green), 097da41 (E2E green), 9ec70cb (retroactive red, created after 097da41) |
| FR-03 | F-01 | 1 | AC-05 | TEST-05 | backend/tests/auth.test.ts::TEST-05 | PASS | 8398fe2 (red), f222daa (green), 2022899 (explicit user field projection) |
| FR-04 | F-02 | 1 | AC-10, AC-11, AC-12, AC-13 | TEST-10, 11, 12, 13 | backend/tests/menu.test.ts::TEST-10; backend/src/services/menuRules.test.ts::TEST-11; frontend/e2e/menu.spec.ts::TEST-12 (E2E); frontend/src/pages/Menu.test.tsx::TEST-13, plus a supporting component test for AC-12 that carries no TEST-nn ID | PASS | 140c030 (red), 0f3c649 (green) |
| FR-05 | F-03 | 1 | AC-14, AC-15, AC-16, AC-18, AC-19, AC-20, AC-21, AC-22, AC-23, AC-26, AC-29, AC-30 | TEST-14, 15, 16, 18–23, 26, 29, 30 | backend/tests/orders.create.test.ts::TEST-14, ::TEST-15, ::TEST-16, ::TEST-18, ::TEST-19, ::TEST-20, ::TEST-21, ::TEST-22, ::TEST-23; backend/tests/orders.access.test.ts::TEST-26; frontend/e2e/order.spec.ts::TEST-29; frontend/src/pages/Menu.test.tsx::TEST-30 | PASS | 140c030 (red), 0f3c649 (green) |
| FR-06 | F-03 | 1 | AC-14, AC-17, AC-25, AC-27 | TEST-14, 17, 25, 27 | backend/tests/orders.create.test.ts::TEST-14, ::TEST-17, ::TEST-25; backend/tests/orders.access.test.ts::TEST-27 | PASS | 140c030 (red), 0f3c649 (green) |
| FR-07 | F-03 | 1 | AC-28, AC-31 | TEST-28, 31 | backend/tests/orders.access.test.ts::TEST-28; frontend/src/pages/MyOrders.test.tsx::TEST-31 | PASS | 140c030 (red), 0f3c649 (green) |
| FR-08 | F-04 | 1 | AC-32, AC-33, AC-38, AC-39 | TEST-32, 33, 38, 39 | backend/tests/orders.operator.test.ts::TEST-32, ::TEST-33, ::TEST-38, ::TEST-39 | PASS | c04ca45 (red), 6d1d2f7 (green) |
| FR-09 | F-04 | 1 | AC-34, AC-35, AC-36, AC-37, AC-40, AC-41, AC-42 | TEST-34, TEST-35, TEST-36, TEST-37, TEST-40, TEST-41, TEST-42 | backend/tests/orders.operator.test.ts::TEST-34, ::TEST-35, ::TEST-36, ::TEST-37, ::TEST-40; backend/src/services/orderStateMachine.test.ts::TEST-35; frontend/e2e/operator.spec.ts::TEST-41, ::TEST-42; frontend/src/pages/OperatorOrders.test.tsx (supporting component tests for AC-32/33/34/35/41; the file has no TEST-nn names) | PASS | c04ca45, a614473 (red); 6d1d2f7 (backend green), 984ddb9, c680623, 8fe7793, 162b413, 37cf31f (green) |
| FR-10 | F-05 | 2 | AC-47, AC-48, AC-49, AC-50, AC-51, AC-52, AC-53, AC-54, AC-55, AC-56, AC-57 | TEST-47 to TEST-57 | backend/tests/menuItems.test.ts::TEST-47, ::TEST-48, ::TEST-49, ::TEST-50, ::TEST-51, ::TEST-52, ::TEST-53, ::TEST-54, ::TEST-55; backend/src/middleware/menuItemSchema.test.ts::TEST-51, ::TEST-52; frontend/src/pages/OperatorMenu.test.tsx::TEST-56; frontend/e2e/catalog.spec.ts::TEST-57 | PASS | 56fe6f6 (retroactive red), 2639138 (green), 0a339a1 (review fix & full green) |
| FR-11 | F-06 | 2 | AC-58, AC-59, AC-60, AC-61, AC-62, AC-63, AC-64, AC-65, AC-66, AC-67 | TEST-58 to TEST-67 | backend/tests/orders.cancel.test.ts::TEST-58, ::TEST-59; backend/src/services/orderStateMachine.test.ts::TEST-60; backend/tests/orders.cancel.test.ts::TEST-61, ::TEST-62, ::TEST-63, ::TEST-64, ::TEST-65; frontend/src/pages/OrderDetail.test.tsx::TEST-66; frontend/e2e/cancel.spec.ts::TEST-67 | PASS | ae84e79 (red); 3f1fedf (green), 2998b71 (full green) |
| FR-12 | F-08 | 2 | AC-77, AC-78, AC-79, AC-80, AC-81, AC-82, AC-83, AC-84, AC-85, AC-86, AC-87 | TEST-77 to TEST-87 | backend/tests/orders.fulfilment.test.ts::TEST-77, ::TEST-78, ::TEST-79, ::TEST-80; backend/src/services/orderStateMachine.test.ts::TEST-81; backend/tests/orders.fulfilment.test.ts::TEST-82, ::TEST-83, ::TEST-84; backend/tests/orders.journey.test.ts::TEST-85; frontend/src/pages/OperatorOrders.test.tsx::TEST-86; frontend/src/pages/OrderDetail.test.tsx::TEST-86; frontend/e2e/fulfilment.spec.ts::TEST-87 | PASS | fc72fd4 (red); 7571373 (green) |
| FR-13 | F-07 | 2 | AC-68, AC-69, AC-70, AC-71, AC-72, AC-73, AC-74, AC-75, AC-76 | TEST-68 to TEST-76 | backend/tests/orders.pay.test.ts::TEST-68, ::TEST-69, ::TEST-70, ::TEST-71, ::TEST-72, ::TEST-73, ::TEST-74; backend/src/services/paymentRules.test.ts::TEST-69; backend/src/middleware/paymentSchema.test.ts::TEST-70; frontend/src/pages/OrderDetail.test.tsx::TEST-75; frontend/e2e/payment.spec.ts::TEST-76 | PASS | a221cba (red); c46b3bb (green) |
| FR-14 | F-09 | 3 | AC-93, AC-94, AC-95, AC-96, AC-97, AC-98, AC-99, AC-100, AC-101, AC-102, AC-103, AC-104 | TEST-93 to TEST-104 | backend/tests/orders.reject.test.ts::TEST-93, ::TEST-94; backend/src/services/orderStateMachine.test.ts::TEST-95; backend/src/middleware/orderRejectSchema.test.ts::TEST-96; backend/tests/orders.reject.test.ts::TEST-97, ::TEST-98, ::TEST-99, ::TEST-100, ::TEST-101; frontend/src/pages/OperatorOrders.test.tsx::TEST-102; frontend/src/pages/OrderDetail.test.tsx::TEST-103; frontend/e2e/reject.spec.ts::TEST-104 | PASS | 70096cd (red); 15ea606 (green) |
| FR-15 | F-10 | 3 | AC-105, AC-106, AC-107, AC-108, AC-109, AC-110, AC-111, AC-112, AC-113, AC-114, AC-115 | TEST-105 to TEST-115 | `backend/tests/orders.search.test.ts`, `orderListQuerySchema.test.ts`, `orderRules.test.ts`, `OperatorOrders.test.tsx`, `MyOrders.test.tsx`, `frontend/e2e/search.spec.ts` | PASS | `c3b43ed` (red), `efe7767` (green); `docs/evidence/F-10-red-c3b43ed.txt`, `docs/evidence/F-10-green-efe7767.txt`, `F-10-customer-search.png`, `F-10-operator-search.png` (Issue #88) |
| FR-16 | F-11 | 3 | AC-116, AC-117, AC-118, AC-119, AC-120, AC-121, AC-122, AC-123 | TEST-116 to TEST-123 | `backend/tests/reports.sales.test.ts`, `salesReportQuerySchema.test.ts`, `frontend/src/pages/OperatorReports.test.tsx`, `frontend/e2e/report.spec.ts` | PASS | `e7d8814` (red, verified before implementation; 42s before `f086136`), `f086136` (green); `docs/evidence/F-11-red-e7d8814.txt`, `docs/evidence/F-11-green-f086136.txt`, `F-11-sales-report.png` (Issue #90) |
| FR-17 | F-12 | 3 | AC-124, AC-125, AC-126, AC-127, AC-128, AC-129, AC-130, AC-131, AC-132, AC-133, AC-134, AC-135 | TEST-124 to TEST-135 | backend/tests/orders.operatorCancel.test.ts::TEST-124, ::TEST-125, ::TEST-126; backend/src/services/orderStateMachine.test.ts::TEST-127; backend/tests/orders.operatorCancel.test.ts::TEST-128, ::TEST-129, ::TEST-130, ::TEST-131, ::TEST-132, ::TEST-133; frontend/src/pages/OperatorOrders.test.tsx::TEST-134; frontend/src/pages/OrderDetail.test.tsx::TEST-134; frontend/e2e/operator-cancel.spec.ts::TEST-135 | PASS | e98d7fc (red); f7c11f6 (green) |

## 2. Business rules

| Requirement | Feature | Sprint | AC / verification target | Planned test | Actual test (file::name) | Result | Version |
|---|---|---|---|---|---|---|---|
| BR-01 | F-03 | 1 | AC-18, AC-19; CR-01: AC-18 (revised), AC-148 to AC-151, AC-155, AC-156, AC-160 | TEST-18, 19; CR-01: TEST-18 (revised), TEST-148 to 151, 155, 156, 160 | backend/src/services/orderRules.test.ts::TEST-18; backend/tests/orders.create.test.ts::TEST-18, ::TEST-19; CR-01: backend/tests/orders.quantityCap.test.ts::TEST-148 to TEST-151, ::TEST-156, ::TEST-160; backend/src/services/orderRules.test.ts::TEST-149; backend/src/services/menuRules.test.ts::TEST-160; frontend/src/pages/Menu.test.tsx::TEST-155 | PASS (revised, CR-01)[^cr01] | 140c030 (red), 0f3c649 (green) (wording before CR-01); e3da047 (CR-01 red), f88014f (CR-01 green) |
| BR-02 | F-02 (defines), F-03 (enforces) | 1 | AC-11, AC-21, AC-22; CR-01: AC-10 (revised), AC-152, AC-153, AC-157 to AC-159 | TEST-11, 21, 22; CR-01: TEST-10 (revised), TEST-152, 153, 157 to 159 | backend/src/services/menuRules.test.ts::TEST-11; backend/tests/orders.create.test.ts::TEST-21, ::TEST-22; CR-01: backend/tests/menu.test.ts::TEST-10, ::TEST-158; backend/tests/orders.quantityCap.test.ts::TEST-152, ::TEST-153, ::TEST-157; frontend/src/pages/Menu.test.tsx::TEST-159 | PASS (revised, CR-01)[^cr01] | 140c030 (red), 0f3c649 (green) (wording before CR-01); e3da047 (CR-01 red), f88014f (CR-01 green) |
| BR-03 | F-03 | 1 | AC-15, AC-16 | TEST-15, 16 | backend/src/services/orderRules.test.ts::TEST-15; backend/tests/orders.create.test.ts::TEST-15, ::TEST-16 | PASS | 140c030 (red), 0f3c649 (green) |
| BR-04 | F-03, F-05 | 1 (F-03), 2 (F-05) | AC-17 (S1); AC-50 (S2 catalog edits) | TEST-17; TEST-50 (S2) | backend/tests/orders.create.test.ts::TEST-17; backend/tests/menuItems.test.ts::TEST-50 | PASS | 140c030 (S1 red), 0f3c649 (S1 green); 56fe6f6 (S2 retroactive red), 2639138 (S2 green), 0a339a1 (full green) |
| BR-05 | F-03, F-06, F-09, F-12 | 1; 2 (F-06); 3 (F-09, F-12) | AC-23, AC-24, AC-46; S2 (F-06): AC-59; S3: AC-94 (F-09); AC-126 (F-12); CR-01: AC-154 | TEST-23, 24, 46; TEST-59 (S2); TEST-94 (S3 F-09); TEST-126 (S3 F-12); TEST-154 (CR-01) | backend/tests/orders.create.test.ts::TEST-23, ::TEST-24; backend/tests/constraints.test.ts::TEST-46; backend/tests/orders.cancel.test.ts::TEST-59; backend/tests/orders.reject.test.ts::TEST-94; backend/tests/orders.operatorCancel.test.ts::TEST-126; backend/tests/orders.quantityCap.test.ts::TEST-154 | PASS (S1, F-06, F-09, F-12 and CR-01) | 140c030 (red), 0f3c649 (green); ae84e79 (F-06 red), 2998b71 (green); 70096cd (F-09 red), 15ea606 (green); e98d7fc (F-12 red), f7c11f6 (F-12 green); e3da047 (CR-01 red), f88014f (CR-01 green) |
| BR-06 | F-04, F-06, F-08, F-09, F-12 | 1 (F-04); 2 (F-06, F-08); 3 (F-09, F-12) | AC-35 (S1 transitions); S2: AC-60, AC-61, AC-63, AC-77, AC-78, AC-79, AC-81, AC-82, AC-83; S3: AC-95, AC-97, AC-98, AC-99 (F-09); AC-127, AC-128, AC-129, AC-130, AC-131 (F-12) | TEST-35; TEST-60, 61, 63 (S2 F-06); TEST-77–79, 81–83 (S2 F-08); TEST-95, 97, 98, 99 (S3 F-09); TEST-127–131 (S3 F-12) | backend/src/services/orderStateMachine.test.ts::TEST-35; backend/tests/orders.operator.test.ts::TEST-35; backend/src/services/orderStateMachine.test.ts::TEST-60; backend/tests/orders.cancel.test.ts::TEST-61, ::TEST-63; backend/tests/orders.fulfilment.test.ts::TEST-77, ::TEST-78, ::TEST-79; backend/src/services/orderStateMachine.test.ts::TEST-81; backend/tests/orders.fulfilment.test.ts::TEST-82, ::TEST-83; backend/src/services/orderStateMachine.test.ts::TEST-95; backend/tests/orders.reject.test.ts::TEST-97, ::TEST-98, ::TEST-99; backend/src/services/orderStateMachine.test.ts::TEST-127; backend/tests/orders.operatorCancel.test.ts::TEST-128, ::TEST-129, ::TEST-130, ::TEST-131 | PASS (S1, S2, F-09 and F-12) | c04ca45, a614473 (red); 6d1d2f7, c680623, 8fe7793, 37cf31f (S1 green); ae84e79 (F-06 red); 3f1fedf (F-06 green), 2998b71 (full green); fc72fd4 (F-08 red); 7571373 (F-08 green); 70096cd (F-09 red); 15ea606 (F-09 green); e98d7fc (F-12 red); f7c11f6 (F-12 green) |
| BR-07 | F-03, F-04, R-01, F-06, F-07, F-10 | 1; 2 (F-06, F-07); 3 (F-10) | AC-27, AC-28, AC-39; S2: AC-65 (F-06), AC-74 (F-07); S3: AC-110 (F-10) | TEST-27, 28, 39; TEST-65, 74 (S2); TEST-110 (S3 F-10): PASS | backend/tests/orders.access.test.ts::TEST-27, ::TEST-28; backend/tests/orders.operator.test.ts::TEST-39; backend/tests/orders.pay.test.ts::TEST-74; backend/tests/orders.cancel.test.ts::TEST-65; backend/tests/orders.search.test.ts::TEST-110 | PASS (S1, S2, S3 F-10) | 140c030 (red), 0f3c649 (F-03 green), 6d1d2f7 (F-04 green); a221cba (F-07 red), c46b3bb (F-07 green); ae84e79 (F-06 red), 2998b71 (F-06 green); c3b43ed (F-10 red), efe7767 (F-10 green) |
| BR-08 | F-04, R-01, F-05, F-08, F-11, F-12 | 1; 2 (F-05, F-08); 3 (F-11, F-12) | AC-26, AC-37, AC-38, AC-43; S2 (F-08): AC-84; S2 (F-05): AC-55; S3: AC-121 (F-11), AC-132 (F-12) | TEST-26, 37, 38, 43; TEST-84 (S2 F-08); TEST-55 (S2 F-05); TEST-121 (S3 F-11); TEST-132 (S3 F-12) | backend/tests/orders.access.test.ts::TEST-26; backend/tests/orders.operator.test.ts::TEST-37, ::TEST-38; backend/tests/routes.access.test.ts::TEST-43; backend/tests/orders.fulfilment.test.ts::TEST-84; backend/tests/menuItems.test.ts::TEST-55; backend/tests/reports.sales.test.ts::TEST-121; backend/tests/orders.operatorCancel.test.ts::TEST-132 | PASS | 140c030, c04ca45, d7792c8 (red); 0f3c649, 6d1d2f7, 8f42cbd (green); fc72fd4 (F-08 red), 7571373 (F-08 green); 56fe6f6 (F-05 retroactive red), 0a339a1 (F-05 green); e98d7fc (F-12 red), f7c11f6 (F-12 green); e7d8814 (F-11 red), f086136 (F-11 green) |
| BR-09 | F-08 | 2 | AC-80, AC-86 | TEST-80, 86 | backend/tests/orders.fulfilment.test.ts::TEST-80; frontend/src/pages/OperatorOrders.test.tsx::TEST-86 | PASS | fc72fd4 (red); 7571373 (green) |
| BR-10 | F-06, F-12 | 2 (F-06); 3 (F-12) | AC-58, AC-59, AC-60, AC-61, AC-62, AC-63; S3 operator path: AC-127, AC-128, AC-129 | TEST-58 to TEST-63; TEST-127, 128, 129 (S3 F-12) | backend/tests/orders.cancel.test.ts::TEST-58, ::TEST-59; backend/src/services/orderStateMachine.test.ts::TEST-60; backend/tests/orders.cancel.test.ts::TEST-61, ::TEST-62, ::TEST-63; backend/src/services/orderStateMachine.test.ts::TEST-127; backend/tests/orders.operatorCancel.test.ts::TEST-128, ::TEST-129 | PASS (S2 and F-12) | ae84e79 (red); 3f1fedf (green), 2998b71 (full green); e98d7fc (F-12 red), f7c11f6 (F-12 green) |
| BR-11 | F-07 | 2 | AC-68, AC-69, AC-70, AC-71, AC-72, AC-73, AC-74 | TEST-68 to TEST-74 | backend/tests/orders.pay.test.ts::TEST-68, ::TEST-69; backend/src/services/paymentRules.test.ts::TEST-69; backend/src/middleware/paymentSchema.test.ts::TEST-70; backend/tests/orders.pay.test.ts::TEST-70, ::TEST-71, ::TEST-72, ::TEST-73, ::TEST-74 | PASS | a221cba (red); c46b3bb (green) |
| BR-12 | F-09 | 3 | AC-93, AC-96, AC-100, AC-102 | TEST-93, 96, 100, 102 | backend/tests/orders.reject.test.ts::TEST-93, ::TEST-100; backend/src/middleware/orderRejectSchema.test.ts::TEST-96; frontend/src/pages/OperatorOrders.test.tsx::TEST-102 | PASS | 70096cd (red); 15ea606 (green) |
| BR-13 | F-05, R-03 | 1 (DB), 2 (API) | S1: AC-46 (DB constraints). S2: AC-51, AC-52 (API validation) | TEST-46; TEST-51, 52 (S2) | backend/tests/constraints.test.ts::TEST-46; backend/src/middleware/menuItemSchema.test.ts::TEST-51, ::TEST-52; backend/tests/menuItems.test.ts::TEST-51, ::TEST-52 | PASS | c215549 (S1 CHECK + TEST-46); 56fe6f6 (S2 retroactive red), 2639138 (S2 green), 0a339a1 (full green) |
| BR-14 | F-03 | 1 | AC-14 (order number format) | TEST-14 | backend/tests/orders.create.test.ts::TEST-14; backend/src/services/orderRules.test.ts::TEST-15 | PASS | 140c030 (red), 0f3c649 (green) |
| BR-15 | F-03, F-04, F-06, F-08, F-09, F-12 | 1; 2 (F-06, F-08); 3 (F-09, F-12) | AC-25, AC-34; S2 (F-08): AC-77, AC-78, AC-79, AC-85; S2 (F-06): AC-58; S3: AC-93 (F-09), AC-124 (F-12) | TEST-25, 34; TEST-77, 78, 79, 85 (S2 F-08); TEST-58 (S2 F-06); TEST-93 (S3 F-09); TEST-124 (S3 F-12) | backend/tests/orders.create.test.ts::TEST-25; backend/tests/orders.operator.test.ts::TEST-34; backend/tests/orders.fulfilment.test.ts::TEST-77, ::TEST-78, ::TEST-79; backend/tests/orders.journey.test.ts::TEST-85; backend/tests/orders.cancel.test.ts::TEST-58; backend/tests/orders.reject.test.ts::TEST-93; backend/tests/orders.operatorCancel.test.ts::TEST-124 | PASS (S1, S2, F-09 and F-12) | 140c030 (red), 0f3c649 (F-03 green), 6d1d2f7 (F-04 green); fc72fd4 (F-08 red), 7571373 (F-08 green); ae84e79, 2998b71 (F-06); 70096cd, 15ea606 (F-09); e98d7fc, f7c11f6 (F-12) |

[^cr01]: CR-01 (CHG-07) revises BR-01 and BR-02 (`docs/srs.md` §11.1). The revised wording passed at `f88014f` on `maint/CR-01-quantity-cap`. It is released in `sprint-3-rc2` at `73dd8fe` and deployed as `toktickit-00014-vlm`; the post-deployment checks passed (§4.5.1, `docs/evidence/POSTDEPLOY-CR-01-73dd8fe.txt`). Evidence: `docs/evidence/CR-01-RED-e3da047.txt`, `CR-01-GREEN-f88014f.txt`, `CR-01-REGRESSION-f88014f.txt` and `CR-01-TEST-154-mutation-f88014f.txt` (§4.5). The results for the earlier wording stay in the same rows.

## 3. Non-functional requirements

| Requirement | Feature / responsibility | Sprint | Target and verification | Planned test | Actual test / measurement | Result | Version |
|---|---|---|---|---|---|---|---|
| NFR-01 | R-01 | 1, extended 2 and 3 | 401 without session on every protected route (AC-43; Sprint 2: AC-90 to AC-92) | TEST-43, 90, 91, 92 | backend/tests/routes.access.test.ts::TEST-43, ::TEST-92; backend/tests/routes.registry.test.ts::TEST-90, ::TEST-91; F-09: TEST-43 and TEST-92 sweep 14 protected routes, including reject; F-12: they sweep 15, including operator-cancel (F-11 is not merged) | PASS | d7792c8 (red), 8f42cbd (green); 6d6f86e (R-05 red: TEST-90, TEST-91), 156eb4d (green), c15965e (full run); 70096cd (F-09 red), 15ea606 (F-09 green); e98d7fc (F-12 red), f7c11f6 (F-12 green) |
| NFR-02 | R-01 | 1, extended 2 and 3 | 403 for wrong role or non-owner on every protected route (AC-43, AC-27, AC-37, AC-38; Sprint 2: AC-90 to AC-92) | TEST-43, 27, 37, 38, 90, 91, 92 | backend/tests/orders.access.test.ts::TEST-27; backend/tests/orders.operator.test.ts::TEST-37, ::TEST-38; backend/tests/routes.access.test.ts::TEST-43, ::TEST-92; backend/tests/routes.registry.test.ts::TEST-90, ::TEST-91; F-09: TEST-43 and TEST-92 sweep 14 protected routes, including reject; F-12: they sweep 15, including operator-cancel (F-11 is not merged) | PASS | 140c030, c04ca45, d7792c8 (red); 0f3c649, 6d1d2f7, 8f42cbd (green); 6d6f86e (R-05 red: TEST-90, TEST-91), 156eb4d (green), c15965e (full run); 70096cd (F-09 red), 15ea606 (F-09 green); e98d7fc (F-12 red), f7c11f6 (F-12 green) |
| NFR-03 | F-01 | 1 | bcrypt hash stored; hash never returned (AC-08) | TEST-08 | backend/tests/auth.test.ts::TEST-08; backend/src/services/password.test.ts::TEST-08 | PASS | 8398fe2 (red), f222daa (green), 2022899 (explicit `/me` field projection) |
| NFR-04 | F-01 | 1 | 8-hour expiry (AC-07); logout invalidates at once (AC-06) | TEST-06, 07 | backend/tests/auth.test.ts::TEST-06, ::TEST-07 | PASS | 8398fe2 (red; TEST-06 reworked in 05a4f08), f222daa (green), 6e68bee (expired session deletion on lookup & startup) |
| NFR-05 | R-04 | 3 | p95 ≤ 500 ms and zero 5xx responses for `GET /api/menu` and `POST /api/orders`, measured at 20 concurrent connections for 30 s per endpoint, database seeded with 500 orders plus an order-test item with enough stock for the whole run (NFR-05). Sprint 3: deployed re-measurement (AC-144) | LOAD-01: autocannon script, raw output and tested commit saved (Sprint 3 baseline recorded in Sprint 1); S3: TEST-144 (LOAD-02), AC-144: FAIL on the deployed build `36f28c4` (2026-12-12): `GET /api/menu` p95 133–219 ms, `POST /api/orders` p95 773–2979 ms, six 500s in run 5; `docs/evidence/nfr05-s3/README.md` | LOAD-01: `backend/benchmarks/nfr05-load.js` — 5 runs × 30 s per endpoint at 20 connections; `docs/evidence/nfr05/summary.json`, `raw/` and `run-log-5c3f984.txt`. `GET /api/menu` p50 1 ms / p95 1 ms / p99 3-4 ms at 16,640.3 req/s; `POST /api/orders` p50 10-13 ms / p95 40 ms (run range 37–47 ms) / p99 56-72 ms at 1,255.1 req/s; zero 5xx in both | PASS (S1 baseline); FAIL (deployed, AC-144)[^nfr05] | 5c3f984 (measured 2026-11-11); 36f28c4 (deployed, 2026-12-12) |
| NFR-06 | R-05 | 2 | Order survives restart and redeploy (AC-89) | TEST-89 (CHECK-01) | CHECK-01: `docs/evidence/CHECK-01-2f6cc46.txt` (post-deployment check on release `2f6cc46`) | PASS | 2f6cc46 (release) |
| NFR-07 | R-02 | 1 | Standard error shape; no stack trace (AC-04, AC-44) | TEST-04, 44 | backend/tests/auth.test.ts::TEST-04; backend/tests/error.test.ts::TEST-44 | PASS | f222daa, 83f0337 (TEST-04); 9de7923 (TEST-44) |
| NFR-08 | R-03 | 1 | Fresh clone in 8 commands or fewer; seed repeatable (AC-45) | TEST-45 | backend/tests/seed.test.ts::TEST-45; manual fresh-clone check at `0b2f7d5` (`docs/evidence/NFR-08-fresh-clone-0b2f7d5.txt` and `.png`) | PASS | c215549 (seed test); 0b2f7d5 (manual fresh-clone check, 2026-11-12) |
| NFR-09 | F-02, F-03, R-04 | 1 partial, 3 complete | Loading, empty and error states (AC-13, AC-30, AC-31 in S1; AC-145, AC-146, AC-147 in S3) | TEST-13, 30, 31; S3: TEST-145, TEST-147; TEST-146 (UI-CHECK-01): PASS | frontend/src/pages/Menu.test.tsx::TEST-13, ::TEST-30; frontend/src/pages/MyOrders.test.tsx::TEST-31 PASS; frontend/src/pages/screenStates.test.tsx::TEST-145 PASS (AC-145); frontend/e2e/usability.spec.ts::TEST-147 PASS (AC-147); AC-146 / TEST-146: PASS on the deployed build `36f28c4` (2026-12-10), `docs/evidence/UI-CHECK-01-36f28c4.md`. Limitation: UI-CHECK-01 was done mostly with `window.fetch` overrides, not DevTools (16 of the 25 passed rows: 1–5, 7–8, 10–12, 14–18, 20) | PASS[^nfr09] | 140c030 (red), 0f3c649 (green); S3: 6058ef2 (red), 9a4550b (green); `R-04-red-6058ef2.txt`, `R-04-green-9a4550b.txt`; 36f28c4 (UI-CHECK-01) |
| NFR-10 | R-05 | 2 | At least 85% service-layer line coverage, enforced in CI (AC-88) | TEST-88 (COV-01) | COV-01: `npm run coverage --workspace=backend` in `.github/workflows/ci.yml` and `ci-docker.yml` (`test-and-docker`). Release commit `2f6cc46`: 97.9% lines, gate passed in `test-and-docker` of run 46130862230 (`docs/evidence/COV-01-release-2f6cc46.txt`). Staging head `dad286b`, local: 97.79% (`RC-pre-release-dad286b.txt`). Earlier pre-release measurement 97.9% (560/572) at `b1d3f33` over all 8 files; gate proof with threshold 99 exits 1 (`COV-01-b1d3f33.txt`, `COV-01-gate-proof-b1d3f33.txt`) | PASS | b1d3f33 (gate and gate proof), 2f6cc46 (release), dad286b (local re-run) |
| NFR-11 | F-13 | 3 | 429 after 5 failed logins in 15 minutes (AC-136 to AC-143) | TEST-136 to TEST-143 | backend/tests/auth.throttle.test.ts::TEST-136, ::TEST-137, ::TEST-138, ::TEST-139, ::TEST-140, ::TEST-141, ::TEST-142; backend/src/services/loginThrottleRules.test.ts::TEST-138; frontend/src/pages/Login.test.tsx::TEST-143 | PASS | f7810e2 (red); e3edaf9 (green). TEST-139 and TEST-143 have no red run |

[^nfr05]: The result is a Sprint 1 local baseline, not a deployed measurement: one host, with the API and the load generator on the same machine (Apple M4, macOS) and PostgreSQL 16 in a local Docker container. `docs/evidence/nfr05/README.md` §2 and §5 record the environment and state the single-host limitation. The deployed re-measurement (LOAD-02, 2026-12-12) is `FAIL` for `POST /api/orders`; see `docs/evidence/nfr05-s3/README.md`. The Sprint 1 baseline does not satisfy AC-144.

[^nfr09]: The three Sprint 1 screens (menu, cart/409, my orders) have their loading, empty and error states verified by TEST-13, TEST-30 and TEST-31. R-04 verifies the states of all screens in its contract table with mocked API calls (TEST-145) and long-text wrapping in a browser (TEST-147). The hand check on the deployed release, TEST-146 (UI-CHECK-01), passed on 2026-12-10: 25 rows `PASS`, 3 not applicable, 0 `FAIL`.

## 4. Sprint 1 reverse view: AC to test to feature

| AC / TEST | Feature | AC / TEST | Feature | AC / TEST | Feature |
|---|---|---|---|---|---|
| 01–09 | F-01 | 14–31 | F-03 | 43–46 | R-01, R-02, R-03 |
| 10–13 | F-02 | 32–42 | F-04 | | |

Total Sprint 1 AC and tests: 46 each (one test per AC; some tests contain several assertions).

### 4.1 Which rows have a genuine red-then-green pair
The Definition of Done (item 4 in `docs/sprints/sprint-1/features.md` §2) requires a seen-failing-then-passing pair for **five** tests only, as listed in the feature DoDs (§7, §9, §10, §11):

| Test | Red | Green | Where the DoD requires it |
|---|---|---|---|
| TEST-06 (logout invalidates the session) | `8398fe2` (also `05a4f08`) | `f222daa` | F-01 DoD |
| TEST-24 (concurrent last unit) | `140c030` | `0f3c649` | F-03 DoD |
| TEST-35 (invalid transition) | `c04ca45`, `a614473` | `6d1d2f7` | F-04 DoD |
| TEST-40 (double accept) | `c04ca45`, `a614473` | `37cf31f` | F-04 DoD |
| TEST-43 (route access sweep) | `d7792c8` | `8f42cbd` | R-01 DoD (`§11`) |

Where a Version cell also shows a red commit for another test (for example `140c030` on FR-04, or `c04ca45` on FR-08), that is the feature-level red suite: the test failed on the unfixed code, but the DoD does not require a separate red commit for it.

**TEST-09 is retroactive.** Its red run at `60b5e57` (kept in `9ec70cb`) was created after TEST-09 had already passed at `097da41`, so it is not a genuine first failure and it is not counted as TDD evidence. F-01's DoD evidence rests on TEST-06; TEST-09's own proof is the passing E2E log at `097da41`.

### 4.2 AC-42 / TEST-42 is a UI-navigation check
TEST-42 asserts that a Customer opening `/operator/orders` sees the in-place 403 alert and no operator table. That is a rendering requirement (CHG-01 / DEC-23 Option A), not a security control: the actual access control is enforced by the API and proven by AC-37 and AC-38 (`TEST-37` in `backend/tests/orders.operator.test.ts`, `TEST-38` in `backend/tests/orders.access.test.ts`), and every protected route is swept by AC-43 (`TEST-43`).

### 4.3 Sprint 2 reverse view
Defined in `docs/sprints/sprint-2/features.md`. TEST-nn verifies AC-nn.

| AC / TEST | Feature | Requirements | Result |
|---|---|---|---|
| 47–57 | F-05 | FR-10, BR-04, BR-13 | PASS |
| 58–67 | F-06 | FR-11, BR-06, BR-10 | PASS |
| 68–76 | F-07 | FR-13, BR-11 | PASS |
| 77–87 | F-08 | FR-12, BR-06, BR-09 | PASS |
| 88 (COV-01) | R-05 | NFR-10 | PASS |
| 89 (CHECK-01) | R-05 | NFR-06 | PASS |
| 90–92 | R-05, R-01 extension | NFR-01, NFR-02 | PASS |

Total Sprint 2 AC and test IDs: 46 each. The `PASS` on the NFR-01 and NFR-02 rows in §3 covers the Sprint 1 routes and the Sprint 2 extension (AC-90 to AC-92). For BR-08, the F-05 (AC-55) and F-08 (AC-84) access checks are `PASS`. The Sprint 2 access checks of BR-07 are `PASS` for cancel (AC-65, F-06) and pay (AC-74, F-07).

#### F-06 results by test

Red is the tests-only commit `ae84e79`. Green is the implementation commit `3f1fedf`, with the full run recorded at `2998b71`. Evidence: `F-06-red-ae84e79.txt` and `F-06-green-2998b71.txt`, `F-06-green-build-2998b71.txt`, `F-06-green-e2e-2998b71.txt` in `docs/evidence/`.

| AC | Actual test | Result | Red | Green |
|---|---|---|---|---|
| AC-58 | `backend/tests/orders.cancel.test.ts::TEST-58` | PASS | `ae84e79` | `3f1fedf`, `2998b71` |
| AC-59 | `backend/tests/orders.cancel.test.ts::TEST-59` | PASS | `ae84e79` | `3f1fedf`, `2998b71` |
| AC-60 | `backend/src/services/orderStateMachine.test.ts::TEST-60` | PASS | `ae84e79` (only the `PENDING` case failed; the 6 rejection cases already passed) | `3f1fedf`, `2998b71` |
| AC-61 | `backend/tests/orders.cancel.test.ts::TEST-61` | PASS | `ae84e79` | `3f1fedf`, `2998b71` |
| AC-62 | `backend/tests/orders.cancel.test.ts::TEST-62` | PASS | `ae84e79` | `3f1fedf`, `2998b71` |
| AC-63 | `backend/tests/orders.cancel.test.ts::TEST-63` | PASS | `ae84e79` | `3f1fedf`, `2998b71` |
| AC-64 | `backend/tests/orders.cancel.test.ts::TEST-64` | PASS | `ae84e79` | `3f1fedf`, `2998b71` |
| AC-65 | `backend/tests/orders.cancel.test.ts::TEST-65` | PASS | `ae84e79` | `3f1fedf`, `2998b71` |
| AC-66 | `frontend/src/pages/OrderDetail.test.tsx::TEST-66` | PASS | `ae84e79` | `3f1fedf`, `2998b71` |
| AC-67 | `frontend/e2e/cancel.spec.ts::TEST-67` | PASS | `ae84e79` | `3f1fedf`, `2998b71` |

#### F-07 results by test

Red is the tests-only commit `a221cba`. Green is the implementation commit `c46b3bb`, with the full run recorded at the same commit. Evidence: `F-07-red-a221cba.txt` and `F-07-green-c46b3bb.txt`, `F-07-green-build-c46b3bb.txt`, `F-07-green-e2e-c46b3bb.txt` in `docs/evidence/`. At red, the unit cases of TEST-69 failed because `paymentRules.ts` did not exist; TEST-73 failed with `[404, 404]` instead of `[200, 409]`.

| AC | Actual test | Result | Red | Green |
|---|---|---|---|---|
| AC-68 | `backend/tests/orders.pay.test.ts::TEST-68` | PASS | `a221cba` | `c46b3bb` |
| AC-69 | `backend/src/services/paymentRules.test.ts::TEST-69`; `backend/tests/orders.pay.test.ts::TEST-69` | PASS | `a221cba` | `c46b3bb` |
| AC-70 | `backend/src/middleware/paymentSchema.test.ts::TEST-70`; `backend/tests/orders.pay.test.ts::TEST-70` | PASS | `a221cba` | `c46b3bb` |
| AC-71 | `backend/tests/orders.pay.test.ts::TEST-71` | PASS | `a221cba` | `c46b3bb` |
| AC-72 | `backend/tests/orders.pay.test.ts::TEST-72` | PASS | `a221cba` | `c46b3bb` |
| AC-73 | `backend/tests/orders.pay.test.ts::TEST-73` | PASS | `a221cba` | `c46b3bb` |
| AC-74 | `backend/tests/orders.pay.test.ts::TEST-74` | PASS | `a221cba` | `c46b3bb` |
| AC-75 | `frontend/src/pages/OrderDetail.test.tsx::TEST-75` | PASS | `a221cba` | `c46b3bb` |
| AC-76 | `frontend/e2e/payment.spec.ts::TEST-76` | PASS | `a221cba` | `c46b3bb` |

#### F-08 results by test

Red is the tests-only commit `fc72fd4`. Green is the implementation commit `7571373`, with the full run recorded at the same commit: backend 211 passed, frontend 71 passed, 10 Playwright journeys passed, no failures and no skipped tests. Evidence: `F-08-red-fc72fd4.txt` and `F-08-green-7571373.txt`, `F-08-green-build-7571373.txt`, `F-08-green-e2e-7571373.txt`, `F-08-api-unpaid-409-customer-403-7571373.txt` in `docs/evidence/`. TEST-43 covers the three new routes (13 protected, 18 mounted). TEST-35 and TEST-60 pass unchanged. The backend coverage gate does not exist yet (R-05), so coverage was not measured.

| AC | Actual test | Result | Red | Green |
|---|---|---|---|---|
| AC-77 | `backend/tests/orders.fulfilment.test.ts::TEST-77` | PASS | `fc72fd4` | `7571373` |
| AC-78 | `backend/tests/orders.fulfilment.test.ts::TEST-78` | PASS | `fc72fd4` | `7571373` |
| AC-79 | `backend/tests/orders.fulfilment.test.ts::TEST-79` | PASS | `fc72fd4` | `7571373` |
| AC-80 | `backend/tests/orders.fulfilment.test.ts::TEST-80` | PASS | `fc72fd4` | `7571373` |
| AC-81 | `backend/src/services/orderStateMachine.test.ts::TEST-81` | PASS | `fc72fd4` (the 3 new pairs failed; the other 46 pairs and the table-shape case already passed) | `7571373` |
| AC-82 | `backend/tests/orders.fulfilment.test.ts::TEST-82` | PASS | `fc72fd4` | `7571373` |
| AC-83 | `backend/tests/orders.fulfilment.test.ts::TEST-83` | PASS | `fc72fd4` | `7571373` |
| AC-84 | `backend/tests/orders.fulfilment.test.ts::TEST-84` | PASS | `fc72fd4` | `7571373` |
| AC-85 | `backend/tests/orders.journey.test.ts::TEST-85` | PASS | `fc72fd4` | `7571373` |
| AC-86 | `frontend/src/pages/OperatorOrders.test.tsx::TEST-86`; `frontend/src/pages/OrderDetail.test.tsx::TEST-86` | PASS | `fc72fd4` (the 12 operator cases failed; the 5 order detail cases already passed because that page already showed status and history) | `7571373` |
| AC-87 | `frontend/e2e/fulfilment.spec.ts::TEST-87` | PASS | `fc72fd4` | `7571373` |

#### R-05 results by test

Evidence: `R-05-red-6d6f86e.txt`, `R-05-green-c15965e.txt`, `R-05-green-e2e-c15965e.txt`, `COV-01-b1d3f33.txt` and `COV-01-gate-proof-b1d3f33.txt` in `docs/evidence/`. Full run at `c15965e`: backend 214 passed, frontend 71 passed, 10 Playwright journeys passed, no failures and no skipped tests. TEST-92 has no red run: it verifies guards that F-05 to F-08 had already shipped, so it passed on its first run at `6d6f86e`.

| AC | Actual test | Result | Red | Green |
|---|---|---|---|---|
| AC-88 | `.github/workflows/ci.yml` and `ci-docker.yml` coverage step::COV-01 | PASS | Gate proof: non-zero exit at threshold 99 (`b1d3f33`) | `b1d3f33`; release `2f6cc46` (run 46130862230, 97.9%) |
| AC-89 | `docs/evidence/CHECK-01-2f6cc46.txt`::CHECK-01 | PASS | None (post-deployment check) | `2f6cc46` (release) |
| AC-90 | `backend/tests/routes.registry.test.ts::TEST-90` | PASS | `6d6f86e` | `156eb4d`, `c15965e` |
| AC-91 | `backend/tests/routes.registry.test.ts::TEST-91` | PASS | `6d6f86e` | `156eb4d`, `c15965e` |
| AC-92 | `backend/tests/routes.access.test.ts::TEST-92` (runs with `::TEST-43`) | PASS | None (see above) | `156eb4d`, `c15965e` |

### 4.4 Sprint 3 reverse view
Defined in `docs/sprints/sprint-3/features.md`. TEST-nn verifies AC-nn.

| AC / TEST | Feature | Requirements | Result |
|---|---|---|---|
| 93–104 | F-09 | FR-14, BR-06, BR-12 | PASS |
| 105–115 | F-10 | FR-15 | PASS |
| 116–123 | F-11 | FR-16 | PASS |
| 124–135 | F-12 | FR-17, BR-06, BR-10 | PASS |
| 136–143 | F-13 | NFR-11 | PASS |
| 144–147 (TEST-144 is LOAD-02, TEST-146 is UI-CHECK-01) | R-04 | NFR-05, NFR-09 | 145, 146, 147 PASS; 144 FAIL (deployed, `36f28c4`) |

Total Sprint 3 AC and test IDs: 55 each.

#### F-09 results by test

Red is the tests-only commit `70096cd`. Green is the implementation commit `15ea606`, with the full run recorded at the same commit: backend 242 passed, frontend 89 passed, 11 Playwright journeys passed, no failures and no skipped tests. Service line coverage is 97.79% (COV-01 gate 85%). At red: backend 26 failed and 216 passed, frontend 18 failed and 71 passed, and TEST-104 failed. The pinned Sprint 2 and Sprint 1 tests listed in contract §2.1 (TEST-43, TEST-92, TEST-81, TEST-86) also failed at red and pass at green. Evidence: `F-09-red-70096cd.txt` and `F-09-green-15ea606.txt`, `F-09-green-build-15ea606.txt`, `F-09-green-e2e-15ea606.txt`, `F-09-api-customer-403-short-reason-400-15ea606.txt` and the `F-09-*.png` screenshots in `docs/evidence/`.

| AC | Actual test | Result | Red | Green |
|---|---|---|---|---|
| AC-93 | `backend/tests/orders.reject.test.ts::TEST-93` | PASS | `70096cd` | `15ea606` |
| AC-94 | `backend/tests/orders.reject.test.ts::TEST-94` | PASS | `70096cd` | `15ea606` |
| AC-95 | `backend/src/services/orderStateMachine.test.ts::TEST-95` | PASS | `70096cd` (only the `PENDING` case failed; the 6 rejection cases already passed) | `15ea606` |
| AC-96 | `backend/src/middleware/orderRejectSchema.test.ts::TEST-96` | PASS | `70096cd` | `15ea606` |
| AC-97 | `backend/tests/orders.reject.test.ts::TEST-97` | PASS | `70096cd` | `15ea606` |
| AC-98 | `backend/tests/orders.reject.test.ts::TEST-98` | PASS | `70096cd` | `15ea606` |
| AC-99 | `backend/tests/orders.reject.test.ts::TEST-99` | PASS | `70096cd` | `15ea606` |
| AC-100 | `backend/tests/orders.reject.test.ts::TEST-100` | PASS | `70096cd` | `15ea606` |
| AC-101 | `backend/tests/orders.reject.test.ts::TEST-101` | PASS | `70096cd` | `15ea606` |
| AC-102 | `frontend/src/pages/OperatorOrders.test.tsx::TEST-102` | PASS | `70096cd` | `15ea606` |
| AC-103 | `frontend/src/pages/OrderDetail.test.tsx::TEST-103` | PASS | `70096cd` (the 2 rejected-order cases failed; the "no reason line" case already passed) | `15ea606` |
| AC-104 | `frontend/e2e/reject.spec.ts::TEST-104` | PASS | `70096cd` | `15ea606` |

#### F-12 results by test

Red is the tests-only commit `e98d7fc`. Green is the implementation commit `f7c11f6`, with the full run recorded at the same commit: backend 339 passed (30 files), frontend 112 passed (9 files), 12 Playwright journeys passed, typecheck and build exit 0, no failures and no skipped tests. Service line coverage is 96.18% (COV-01 gate 85%). At red: backend 35 failed and 304 passed, frontend 12 failed and 100 passed, and 2 Playwright tests failed (TEST-87 and TEST-135). The pinned earlier tests listed in contract §2.1 (TEST-43, TEST-92, TEST-60, TEST-81, TEST-86, TEST-87) also failed at red and pass at green. Contract revision 1.1 (PR #95) added TEST-87 to §2.1 before this work was rebased. Evidence: `F-12-red-e98d7fc.txt` and `F-12-green-f7c11f6.txt` in `docs/evidence/`. Screenshots from the TEST-135 run (`CAPTURE_EVIDENCE=1`, local): `F-12-stock-before.png`, `F-12-cancel-confirm.png`, `F-12-operator-cancelled.png`, `F-12-operator-cancelled-row.png`, `F-12-operator-detail-refunded.png`, `F-12-customer-refunded.png`, `F-12-stock-after.png` in `docs/evidence/`. Not verified: nothing was run on a deployed system.

| AC | Actual test | Result | Red | Green |
|---|---|---|---|---|
| AC-124 | `backend/tests/orders.operatorCancel.test.ts::TEST-124` | PASS | `e98d7fc` | `f7c11f6` |
| AC-125 | `backend/tests/orders.operatorCancel.test.ts::TEST-125` | PASS | `e98d7fc` | `f7c11f6` |
| AC-126 | `backend/tests/orders.operatorCancel.test.ts::TEST-126` | PASS | `e98d7fc` | `f7c11f6` |
| AC-127 | `backend/src/services/orderStateMachine.test.ts::TEST-127` | PASS | `e98d7fc` | `f7c11f6` |
| AC-128 | `backend/tests/orders.operatorCancel.test.ts::TEST-128` | PASS | `e98d7fc` | `f7c11f6` |
| AC-129 | `backend/tests/orders.operatorCancel.test.ts::TEST-129` | PASS | `e98d7fc` (passed at red on purpose: it guards the existing Customer 409; TEST-61 covers the same rule) | `f7c11f6` |
| AC-130 | `backend/tests/orders.operatorCancel.test.ts::TEST-130` | PASS | `e98d7fc` | `f7c11f6` |
| AC-131 | `backend/tests/orders.operatorCancel.test.ts::TEST-131` | PASS | `e98d7fc` | `f7c11f6` |
| AC-132 | `backend/tests/orders.operatorCancel.test.ts::TEST-132` | PASS | `e98d7fc` | `f7c11f6` |
| AC-133 | `backend/tests/orders.operatorCancel.test.ts::TEST-133` | PASS | `e98d7fc` | `f7c11f6` |
| AC-134 | `frontend/src/pages/OperatorOrders.test.tsx::TEST-134`; `frontend/src/pages/OrderDetail.test.tsx::TEST-134` | PASS | `e98d7fc` (the operator cases failed; the order detail case already passed because that page already shows the Cancelled and Refunded badges and the history entry) | `f7c11f6` |
| AC-135 | `frontend/e2e/operator-cancel.spec.ts::TEST-135` | PASS | `e98d7fc` | `f7c11f6` |

#### F-13 results by test

Red is the tests-only commit `f7810e2`. Green is the implementation commit `e3edaf9`, with the full run recorded at the same commit: backend 390 passed (34 files), frontend 115 passed (10 files), 13 Playwright journeys passed, typecheck and build exit 0, no failures and no skipped tests. Service line coverage is 97.97% (COV-01 gate 85%). Baseline before the work was backend 365, frontend 114 and Playwright 13 passed. At red: backend 10 failed and 368 passed, with `loginThrottleRules.test.ts` unable to load because the module did not exist, and frontend 115 passed. The migration `0003_login_throttle` was applied with `prisma migrate deploy` to a fresh database and to a database at migration 0002 with seeded data; row counts were the same before and after. No route was added, so the TEST-43 and TEST-92 counts are unchanged. Evidence: `F-13-red-f7810e2.txt` and `F-13-green-e3edaf9.txt` in `docs/evidence/`, and the screenshot `F-13-login-429.png` (captured by running the app against the test database; synthetic demo email, masked password). Honest notes: TEST-139 (a success resets the count) and TEST-143 (the screen already shows API messages) passed at red, so they have no red run; the guard cases "4 wrong passwords do not lock" (TEST-136) and "failures spread over time do not lock" (TEST-138) also passed at red on purpose. TEST-136, TEST-137 and TEST-141, the three the contract names for TDD evidence, failed at red and pass at green. Not verified: nothing was run on a deployed system, and the E2E run does not include a throttling journey (the contract plans none).

| AC | Actual test | Result | Red | Green |
|---|---|---|---|---|
| AC-136 | `backend/tests/auth.throttle.test.ts::TEST-136` | PASS | `f7810e2` (the lock case failed; the "4 wrong passwords" guard already passed) | `e3edaf9` |
| AC-137 | `backend/tests/auth.throttle.test.ts::TEST-137` | PASS | `f7810e2` | `e3edaf9` |
| AC-138 | `backend/src/services/loginThrottleRules.test.ts::TEST-138`; `backend/tests/auth.throttle.test.ts::TEST-138` | PASS | `f7810e2` (the rules file could not load; 2 API cases failed, the "spread" case already passed) | `e3edaf9` |
| AC-139 | `backend/tests/auth.throttle.test.ts::TEST-139` | PASS | No red run: passes without throttling, and guards the reset | `e3edaf9` |
| AC-140 | `backend/tests/auth.throttle.test.ts::TEST-140` | PASS | `f7810e2` | `e3edaf9` |
| AC-141 | `backend/tests/auth.throttle.test.ts::TEST-141` | PASS | `f7810e2` | `e3edaf9` |
| AC-142 | `backend/tests/auth.throttle.test.ts::TEST-142` | PASS | `f7810e2` | `e3edaf9` |
| AC-143 | `frontend/src/pages/Login.test.tsx::TEST-143` | PASS | No red run: the screen already shows API error messages (contract §6) | `e3edaf9` |

#### R-04 results by test

Red is the tests-only commit `6058ef2`. Green is the implementation commit `9a4550b`, with the full run recorded at the same commit: backend 398 passed (36 files), frontend 142 passed (12 files), 15 Playwright journeys passed, typecheck, lint and build exit 0, no failures and no skipped tests. Service line coverage is 98.1% (COV-01 gate 85%). Baseline before the work was backend 398, frontend 116 and Playwright 14 passed. At red: backend 398 passed, frontend 4 failed and 138 passed, Playwright 1 failed and 14 passed. No route, API, schema, migration or seed change. Evidence: `R-04-red-6058ef2.txt` and `R-04-green-9a4550b.txt` in `docs/evidence/`, and the screenshot `R-04-wrap-375px.png` (captured by the E2E run against the test database; synthetic data). Honest notes: 22 of the 26 TEST-145 cases passed on their first run because those states already met the contract table, so they have no red run; the 4 that failed at red are the three `/operator/menu` errors and the reject reason length error on `/operator/orders`, which had no `role="alert"`. The rejection reason already wrapped since F-09; TEST-147 failed at red on the pickup note. Not verified: nothing was run on a deployed system.

| AC | Actual test | Result | Red | Green |
|---|---|---|---|---|
| AC-144 | TEST-144 (LOAD-02) | FAIL (deployed, 2026-12-12) | — | — |
| AC-145 | `frontend/src/pages/screenStates.test.tsx::TEST-145` | PASS | `6058ef2` (4 cases failed; the other 22 already passed, so they have no red run) | `9a4550b` |
| AC-146 | TEST-146 (UI-CHECK-01) | PASS (deployed, 2026-12-10) | — | `36f28c4` |
| AC-147 | `frontend/e2e/usability.spec.ts::TEST-147` | PASS | `6058ef2` | `9a4550b` |

### 4.5 CR-01 reverse view (implemented and released in `sprint-3-rc2`)
Defined in `docs/sprints/sprint-1/features.md`, F-02 and F-03 "Revision 1.4 (CR-01)". TEST-nn verifies AC-nn.

| AC / TEST | Draft ID | Feature | Requirements | Test file | Result | Red | Green |
|---|---|---|---|---|---|---|---|
| 148 | D-1 | F-03 | BR-01 | `backend/tests/orders.quantityCap.test.ts` | PASS | none: passes on the old code | `f88014f` |
| 149 | D-2 | F-03 | BR-01 | `orders.quantityCap.test.ts`; `backend/src/services/orderRules.test.ts` | PASS | `e3da047` | `f88014f` |
| 150 | D-3 | F-03 | BR-01 | `orders.quantityCap.test.ts` | PASS | `e3da047` | `f88014f` |
| 151 | D-4 | F-03 | BR-01 | `orders.quantityCap.test.ts` | PASS | `e3da047` | `f88014f` |
| 152 | D-5 | F-03 | BR-02 | `orders.quantityCap.test.ts` | PASS | none: passes on the old code | `f88014f` |
| 153 | D-6 | F-03 | BR-02 | `orders.quantityCap.test.ts` | PASS | `e3da047` | `f88014f` |
| 154 | D-7 | F-03 | BR-05, BR-01 | `orders.quantityCap.test.ts` | PASS | `e3da047` | `f88014f` |
| 155 | D-8 | F-03 | BR-01 | `frontend/src/pages/Menu.test.tsx` | PASS | `e3da047` | `f88014f` |
| 156 | D-9 | F-03 | BR-01 | `orders.quantityCap.test.ts` | PASS | none: passes on the old code | `f88014f` |
| 157 | — | F-03 | BR-02 | `orders.quantityCap.test.ts` | PASS | none: passes on the old code | `f88014f` |
| 158 | — | F-02 | BR-02, FR-04 | `backend/tests/menu.test.ts` | PASS | `e3da047` | `f88014f` |
| 159 | — | F-03 | BR-02, FR-05 | `frontend/src/pages/Menu.test.tsx` | PASS | `e3da047` | `f88014f` |
| 160 | — | F-03 | BR-01 | `backend/src/services/menuRules.test.ts`; `orders.quantityCap.test.ts` | PASS | `e3da047` | `f88014f` |

Total CR-01 new AC and test IDs: 13 each (AC-148 to AC-160), all `PASS` at `f88014f`. TEST-148, 152, 156 and 157 describe behaviour the old code already had, so they are regression protection and not red evidence; some cases of TEST-150, 151, 154, 155 and 160 also passed on the old code (listed in `CR-01-RED-e3da047.txt`). TEST-154 also fails against a read-then-update variant (`CR-01-TEST-154-mutation-f88014f.txt`). Revised: AC-10 / TEST-10 and AC-18 / TEST-18, red at `e3da047` and `PASS` at `f88014f`. AC-19 / TEST-19 is unchanged. The revised `AC-21 / AC-30` E2E journey (DEC-66, starting at stock 30; no TEST ID) passed at `f88014f`; it also passed on the old code.

#### 4.5.1 CR-01 post-deployment result

Release `73dd8fe` (`sprint-3-rc2`), revision `toktickit-00014-vlm`, 2026-11-29 08:32Z. Source: `docs/evidence/POSTDEPLOY-CR-01-73dd8fe.txt`. These checks sample the behaviour on the deployed system; they are not a re-run of TEST-148 to TEST-160, and the AC results above stay tied to `f88014f`.

| Check | Deployed behaviour checked | Requirements | Result |
|---|---|---|---|
| C1 | `maxOrderQuantity` on all 9 menu items matches the formula | BR-01, BR-02 | PASS |
| C2 | Stock 10, quantity 5: 201, stock 5 | BR-01 | PASS |
| C3 | Stock 4: quantity 3 gives 409 `QUANTITY_LIMIT_EXCEEDED` (`allowedMax` 2), stock unchanged; quantity 2 gives 201 | BR-01 | PASS |
| C4 | Quantity 6: 400 `VALIDATION_ERROR`, nothing saved | BR-01 | PASS |
| C5 | Two lines, one over its maximum: whole order rejected, stocks unchanged | BR-02, BR-05 | PASS |
| P1 | Another customer reading the order: 403 | BR-07 | PASS |
| P2 | Operator creating an order: 403; anonymous: 401 | BR-08 | PASS |
| P3 | Quantity above stock: 409 `ITEM_UNAVAILABLE` | BR-02 (TEST-22 precedence) | PASS |
| P4 | Operator accepts a `PENDING` order | FR-09 | PASS |

Two earlier attempts stopped at sign-in (`customer2`, HTTP 401) before any data change; the cause was not established. Not run on the deployed system: the menu page in a browser and the concurrency case (TEST-154).

## 5. Coverage gaps

Every baseline requirement has a feature or responsibility and at least one acceptance check. The items below are **not verified**, or verified only in part, as of `dad286b`.

### 5.1 Requirements not covered by a passing test

| Requirement | What is not verified | Planned test (NOT RUN unless a result is given) |
|---|---|---|
| FR-15 | All of it: search, filter, pagination (F-10) | TEST-105 to TEST-115, AC-105 to AC-115 |
| FR-16 | All of it: sales summary (F-11) | TEST-116 to TEST-123, AC-116 to AC-123 |
| BR-07 | Ownership under search filters | TEST-110 (F-10) |
| BR-08 | Operator-only report | TEST-121 (F-11) |
| NFR-01, NFR-02 | The route F-11 will add. With F-12 applied, TEST-43 and TEST-92 count 15 protected and 20 mounted routes; F-11 will take them to 16 and 21 | TEST-43 and TEST-92 count updates (Sprint 3 contract §2.1) |
| NFR-05 | **Deployed target not met.** The deployed measurement at `36f28c4` fails for `POST /api/orders` (`GET /api/menu` p95 133–219 ms, `POST /api/orders` p95 773–2979 ms, six 500s in run 5). `GET /api/menu` meets the target. The Sprint 1 local baseline stays `PASS (S1 baseline)` (`5c3f984`) | TEST-144 (LOAD-02), AC-144: FAIL (2026-12-12); `docs/evidence/nfr05-s3/README.md` |

### 5.2 Limits of existing verification

| Item | Limit | Plan |
|---|---|---|
| FR-14 / F-09 | Released on `main` and deployed (`36f28c4`). Partner UAT `PASS` on 2026-12-11 ([`evidence/uat-s3/README.md`](evidence/uat-s3/README.md)) | Done |
| NFR-06 | CHECK-01 passed on release `2f6cc46`, before F-09 | Repeat the persistence check on the final release |
| NFR-08 | Manual fresh-clone check last run at `0b2f7d5` (Sprint 1); only the automated TEST-45 was re-run | Repeat in final regression |
| NFR-10 | Backend services only; frontend coverage is not measured or gated | Disclosed; no change planned |
| F-05 (TEST-50, TEST-51) | Red evidence is retroactive (`56fe6f6`), produced after the implementation commit | Disclosed |
| TEST-09, TEST-92 | TEST-09's red run is retroactive (§4.1); TEST-92 has no red run (§4.3) | Disclosed |
| CR-01 | Released in `sprint-3-rc2` and deployed (`toktickit-00014-vlm`); post-deployment API checks passed (§4.5.1). The deployed menu page was not checked in a browser, and concurrency was verified only locally (TEST-154 at `f88014f`). The no-migration conclusion (DEC-64) comes from reading the code: no test stores a quantity of 6 to 10 under the new rule, and deployed data was not queried for it. Several orders in a row are not limited (DEC-65) | Disclosed |
| CI on `sprint-3-staging` | Resolved in Issue #87: `sprint-3-staging` added to `ci-docker.yml` (DEC-57) | Verified on PR #94 |
| UAT | Re-test of FND-01 and FND-02 recorded on 2026-12-11 at `36f28c4` by team yark-non: `PASS` ([`evidence/uat-s3/README.md`](evidence/uat-s3/README.md)). It ran before LOAD-02 added synthetic data | Done (2026-12-11) |
| API error handling | No test covers an oversized body or an unknown `/api` path (System SDS §4) | Team decision |

## 6. Approved changes log

| Change ID | Date | Affected requirement / feature | Description | Rationale | Approved by |
|---|---|---|---|---|---|
| CHG-01 | 2026-11-07 | FR-09 / AC-42 / TEST-42 | In-place 403 Forbidden alert rather than redirect on wrong-role navigation (DEC-23, Option A) | Matches ProtectedRoute behavior established in d7ec1c2 | Team decision |
| CHG-02 | 2026-11-07 | Cross-cutting display brand | Rename user-facing brand display name and document titles to Omazon while preserving technical identifiers (DEC-25) | Align user-facing branding with team product name | Team decision |
| CHG-03 | 2026-11-27, 2026-11-28 | BR-10 / F-06, F-12 | Verification split: customer path in Sprint 2 (AC-58 to AC-63, `PASS`), operator path in Sprint 3 (AC-127 to AC-129, `PASS` at `f7c11f6`). Requirement wording unchanged | Operator cancellation is FR-17, Sprint 3 (DEC-33) | PR #61 and PR #71 approvals |
| CHG-04 | 2026-11-28 | BR-06 / AC-60, AC-81; TEST-43, 60, 81, 86, 87, 92 | Sprint 3 extends facts pinned by earlier tests, each listed with its new value (Sprint 3 contract §2.1) | New transitions, routes and buttons change those facts (DEC-45) | PR #71 and PR #72 approvals; F-12 addition of TEST-87 (contract revision 1.1) in PR #95 |
| CHG-05 | 2026-11-28 | F-03, F-04 order detail; FR-14 | Every history entry gains `note` (string or null) | The customer must see the rejection reason (DEC-43) | PR #71 and PR #72 approvals |
| CHG-06 | 2026-11-28 | FR-07, FR-08 lists | Pagination replaces the 200-row limit with F-10 (implemented in Issue #88) | System SDS already tied pagination to F-10 (DEC-46) | PR #71 approval |

Rationale, release and re-test status for each change are in `docs/change-register.md`.

## 7. AC status

Status of AC-01 to AC-160 on 2026-12-12. **Implemented** = the behaviour exists in the code. **Run** = the verification has been executed. **Passed** = its latest recorded execution passed. **Commit** = the commit where the pass was established, then the latest re-run. "re-run `dad286b`" means the named tests passed again on the staging head (every case whose title carries the TEST ID). AC-01 to AC-143, AC-145, AC-147 and AC-148 to AC-160 pass on `sprint-3-staging` (deployed on `main` at `36f28c4`); AC-146 (`UI-CHECK-01`) passed on the deployed release; AC-144 (`LOAD-02`) was run there and is `FAIL`.

| AC | Feature | Implemented | Verification run | Passed | Actual test or record | Commit |
|---|---|---|---|---|---|---|

| AC-01 | F-01 | yes | yes | yes | `backend/tests/auth.test.ts::TEST-01` | `f222daa`; re-run `dad286b` |
| AC-02 | F-01 | yes | yes | yes | `backend/tests/auth.test.ts::TEST-02` | `f222daa`; re-run `dad286b` |
| AC-03 | F-01 | yes | yes | yes | `backend/tests/auth.test.ts::TEST-03` | `f222daa`; re-run `dad286b` |
| AC-04 | F-01 | yes | yes | yes | `backend/tests/auth.test.ts::TEST-04` | `f222daa`; re-run `dad286b` |
| AC-05 | F-01 | yes | yes | yes | `backend/tests/auth.test.ts::TEST-05` | `f222daa`; re-run `dad286b` |
| AC-06 | F-01 | yes | yes | yes | `backend/tests/auth.test.ts::TEST-06` | `f222daa`; re-run `dad286b` |
| AC-07 | F-01 | yes | yes | yes | `backend/tests/auth.test.ts::TEST-07` | `f222daa`; re-run `dad286b` |
| AC-08 | F-01 | yes | yes | yes | `backend/src/services/password.test.ts::TEST-08`; `backend/tests/auth.test.ts::TEST-08` | `f222daa`; re-run `dad286b` |
| AC-09 | F-01 | yes | yes | yes | `frontend/e2e/auth.spec.ts::TEST-09` | `097da41`; re-run `dad286b` |
| AC-10 | F-02 | yes | yes | yes | `backend/tests/menu.test.ts::TEST-10` (revised CR-01 wording) | `0f3c649`; re-run `dad286b` (wording before CR-01); `f88014f` (revised) |
| AC-11 | F-02 | yes | yes | yes | `backend/src/services/menuRules.test.ts::TEST-11` | `0f3c649`; re-run `dad286b` |
| AC-12 | F-02 | yes | yes | yes | `frontend/e2e/menu.spec.ts::TEST-12`; `frontend/src/pages/Menu.test.tsx::TEST-12` | `0f3c649`; re-run `dad286b` |
| AC-13 | F-02 | yes | yes | yes | `frontend/src/pages/Menu.test.tsx::TEST-13` | `0f3c649`; re-run `dad286b` |
| AC-14 | F-03 | yes | yes | yes | `backend/tests/orders.create.test.ts::TEST-14` | `0f3c649`; re-run `dad286b` |
| AC-15 | F-03 | yes | yes | yes | `backend/src/services/orderRules.test.ts::TEST-15`; `backend/tests/orders.create.test.ts::TEST-15` | `0f3c649`; re-run `dad286b` |
| AC-16 | F-03 | yes | yes | yes | `backend/tests/orders.create.test.ts::TEST-16` | `0f3c649`; re-run `dad286b` |
| AC-17 | F-03 | yes | yes | yes | `backend/tests/orders.create.test.ts::TEST-17` | `0f3c649`; re-run `dad286b` |
| AC-18 | F-03 | yes | yes | yes | `backend/src/services/orderRules.test.ts::TEST-18`; `backend/tests/orders.create.test.ts::TEST-18` (revised CR-01 wording) | `0f3c649`; re-run `dad286b` (wording before CR-01); `f88014f` (revised) |
| AC-19 | F-03 | yes | yes | yes | `backend/tests/orders.create.test.ts::TEST-19` | `0f3c649`; re-run `dad286b` |
| AC-20 | F-03 | yes | yes | yes | `backend/tests/orders.create.test.ts::TEST-20` | `0f3c649`; re-run `dad286b` |
| AC-21 | F-03 | yes | yes | yes | `backend/tests/orders.create.test.ts::TEST-21` | `0f3c649`; re-run `dad286b` |
| AC-22 | F-03 | yes | yes | yes | `backend/tests/orders.create.test.ts::TEST-22` | `0f3c649`; re-run `dad286b` |
| AC-23 | F-03 | yes | yes | yes | `backend/tests/orders.create.test.ts::TEST-23` | `0f3c649`; re-run `dad286b` |
| AC-24 | F-03 | yes | yes | yes | `backend/tests/orders.create.test.ts::TEST-24` | `0f3c649`; re-run `dad286b` |
| AC-25 | F-03 | yes | yes | yes | `backend/tests/orders.create.test.ts::TEST-25` | `0f3c649`; re-run `dad286b` |
| AC-26 | F-03 | yes | yes | yes | `backend/tests/orders.access.test.ts::TEST-26` | `0f3c649`; re-run `dad286b` |
| AC-27 | F-03 | yes | yes | yes | `backend/tests/orders.access.test.ts::TEST-27` | `0f3c649`; re-run `dad286b` |
| AC-28 | F-03 | yes | yes | yes | `backend/tests/orders.access.test.ts::TEST-28` | `0f3c649`; re-run `dad286b` |
| AC-29 | F-03 | yes | yes | yes | `frontend/e2e/order.spec.ts::TEST-29` | `0f3c649`; re-run `dad286b` |
| AC-30 | F-03 | yes | yes | yes | `frontend/src/pages/Menu.test.tsx::TEST-30` | `0f3c649`; re-run `dad286b` |
| AC-31 | F-03 | yes | yes | yes | `frontend/src/pages/MyOrders.test.tsx::TEST-31` | `0f3c649`; re-run `dad286b` |
| AC-32 | F-04 | yes | yes | yes | `backend/tests/orders.operator.test.ts::TEST-32` | `37cf31f`; re-run `dad286b` |
| AC-33 | F-04 | yes | yes | yes | `backend/tests/orders.operator.test.ts::TEST-33` | `37cf31f`; re-run `dad286b` |
| AC-34 | F-04 | yes | yes | yes | `backend/tests/orders.operator.test.ts::TEST-34` | `37cf31f`; re-run `dad286b` |
| AC-35 | F-04 | yes | yes | yes | `backend/src/services/orderStateMachine.test.ts::TEST-35`; `backend/tests/orders.operator.test.ts::TEST-35` | `37cf31f`; re-run `dad286b` |
| AC-36 | F-04 | yes | yes | yes | `backend/tests/orders.operator.test.ts::TEST-36` | `37cf31f`; re-run `dad286b` |
| AC-37 | F-04 | yes | yes | yes | `backend/tests/orders.operator.test.ts::TEST-37` | `37cf31f`; re-run `dad286b` |
| AC-38 | F-04 | yes | yes | yes | `backend/tests/orders.operator.test.ts::TEST-38` | `37cf31f`; re-run `dad286b` |
| AC-39 | F-04 | yes | yes | yes | `backend/tests/orders.operator.test.ts::TEST-39` | `37cf31f`; re-run `dad286b` |
| AC-40 | F-04 | yes | yes | yes | `backend/tests/orders.operator.test.ts::TEST-40` | `37cf31f`; re-run `dad286b` |
| AC-41 | F-04 | yes | yes | yes | `frontend/e2e/operator.spec.ts::TEST-41` | `37cf31f`; re-run `dad286b` |
| AC-42 | F-04 | yes | yes | yes | `frontend/e2e/operator.spec.ts::TEST-42` | `37cf31f`; re-run `dad286b` |
| AC-43 | R-01 | yes | yes | yes | `backend/tests/routes.access.test.ts::TEST-43` | `8f42cbd`; re-run `dad286b` |
| AC-44 | R-02 | yes | yes | yes | `backend/tests/error.test.ts::TEST-44` | `9de7923`; re-run `dad286b` |
| AC-45 | R-03 | yes | yes | yes | `backend/tests/seed.test.ts::TEST-45` (manual fresh clone at `0b2f7d5` only) | `c215549`; re-run `dad286b` |
| AC-46 | R-03 | yes | yes | yes | `backend/tests/constraints.test.ts::TEST-46` | `c215549`; re-run `dad286b` |
| AC-47 | F-05 | yes | yes | yes | `backend/tests/menuItems.test.ts::TEST-47` | `0a339a1`; re-run `dad286b` |
| AC-48 | F-05 | yes | yes | yes | `backend/tests/menuItems.test.ts::TEST-48` | `0a339a1`; re-run `dad286b` |
| AC-49 | F-05 | yes | yes | yes | `backend/tests/menuItems.test.ts::TEST-49` | `0a339a1`; re-run `dad286b` |
| AC-50 | F-05 | yes | yes | yes | `backend/tests/menuItems.test.ts::TEST-50` | `0a339a1`; re-run `dad286b` |
| AC-51 | F-05 | yes | yes | yes | `backend/src/middleware/menuItemSchema.test.ts::TEST-51`; `backend/tests/menuItems.test.ts::TEST-51` | `0a339a1`; re-run `dad286b` |
| AC-52 | F-05 | yes | yes | yes | `backend/src/middleware/menuItemSchema.test.ts::TEST-52`; `backend/tests/menuItems.test.ts::TEST-52` | `0a339a1`; re-run `dad286b` |
| AC-53 | F-05 | yes | yes | yes | `backend/tests/menuItems.test.ts::TEST-53` | `0a339a1`; re-run `dad286b` |
| AC-54 | F-05 | yes | yes | yes | `backend/tests/menuItems.test.ts::TEST-54` | `0a339a1`; re-run `dad286b` |
| AC-55 | F-05 | yes | yes | yes | `backend/tests/menuItems.test.ts::TEST-55` | `0a339a1`; re-run `dad286b` |
| AC-56 | F-05 | yes | yes | yes | `frontend/src/pages/OperatorMenu.test.tsx::TEST-56` | `0a339a1`; re-run `dad286b` |
| AC-57 | F-05 | yes | yes | yes | `frontend/e2e/catalog.spec.ts::TEST-57` | `0a339a1`; re-run `dad286b` |
| AC-58 | F-06 | yes | yes | yes | `backend/tests/orders.cancel.test.ts::TEST-58` | `2998b71`; re-run `dad286b` |
| AC-59 | F-06 | yes | yes | yes | `backend/tests/orders.cancel.test.ts::TEST-59` | `2998b71`; re-run `dad286b` |
| AC-60 | F-06 | yes | yes | yes | `backend/src/services/orderStateMachine.test.ts::TEST-60` | `2998b71`; re-run `dad286b` |
| AC-61 | F-06 | yes | yes | yes | `backend/tests/orders.cancel.test.ts::TEST-61` | `2998b71`; re-run `dad286b` |
| AC-62 | F-06 | yes | yes | yes | `backend/tests/orders.cancel.test.ts::TEST-62` | `2998b71`; re-run `dad286b` |
| AC-63 | F-06 | yes | yes | yes | `backend/tests/orders.cancel.test.ts::TEST-63` | `2998b71`; re-run `dad286b` |
| AC-64 | F-06 | yes | yes | yes | `backend/tests/orders.cancel.test.ts::TEST-64` | `2998b71`; re-run `dad286b` |
| AC-65 | F-06 | yes | yes | yes | `backend/tests/orders.cancel.test.ts::TEST-65` | `2998b71`; re-run `dad286b` |
| AC-66 | F-06 | yes | yes | yes | `frontend/src/pages/OrderDetail.test.tsx::TEST-66` | `2998b71`; re-run `dad286b` |
| AC-67 | F-06 | yes | yes | yes | `frontend/e2e/cancel.spec.ts::TEST-67` | `2998b71`; re-run `dad286b` |
| AC-68 | F-07 | yes | yes | yes | `backend/tests/orders.pay.test.ts::TEST-68` | `c46b3bb`; re-run `dad286b` |
| AC-69 | F-07 | yes | yes | yes | `backend/src/services/paymentRules.test.ts::TEST-69`; `backend/tests/orders.pay.test.ts::TEST-69` | `c46b3bb`; re-run `dad286b` |
| AC-70 | F-07 | yes | yes | yes | `backend/src/middleware/paymentSchema.test.ts::TEST-70`; `backend/tests/orders.pay.test.ts::TEST-70` | `c46b3bb`; re-run `dad286b` |
| AC-71 | F-07 | yes | yes | yes | `backend/tests/orders.pay.test.ts::TEST-71` | `c46b3bb`; re-run `dad286b` |
| AC-72 | F-07 | yes | yes | yes | `backend/tests/orders.pay.test.ts::TEST-72` | `c46b3bb`; re-run `dad286b` |
| AC-73 | F-07 | yes | yes | yes | `backend/tests/orders.pay.test.ts::TEST-73` | `c46b3bb`; re-run `dad286b` |
| AC-74 | F-07 | yes | yes | yes | `backend/tests/orders.pay.test.ts::TEST-74` | `c46b3bb`; re-run `dad286b` |
| AC-75 | F-07 | yes | yes | yes | `frontend/src/pages/OrderDetail.test.tsx::TEST-75` | `c46b3bb`; re-run `dad286b` |
| AC-76 | F-07 | yes | yes | yes | `frontend/e2e/payment.spec.ts::TEST-76` | `c46b3bb`; re-run `dad286b` |
| AC-77 | F-08 | yes | yes | yes | `backend/tests/orders.fulfilment.test.ts::TEST-77` | `7571373`; re-run `dad286b` |
| AC-78 | F-08 | yes | yes | yes | `backend/tests/orders.fulfilment.test.ts::TEST-78` | `7571373`; re-run `dad286b` |
| AC-79 | F-08 | yes | yes | yes | `backend/tests/orders.fulfilment.test.ts::TEST-79` | `7571373`; re-run `dad286b` |
| AC-80 | F-08 | yes | yes | yes | `backend/tests/orders.fulfilment.test.ts::TEST-80` | `7571373`; re-run `dad286b` |
| AC-81 | F-08 | yes | yes | yes | `backend/src/services/orderStateMachine.test.ts::TEST-81` | `7571373`; re-run `dad286b` |
| AC-82 | F-08 | yes | yes | yes | `backend/tests/orders.fulfilment.test.ts::TEST-82` | `7571373`; re-run `dad286b` |
| AC-83 | F-08 | yes | yes | yes | `backend/tests/orders.fulfilment.test.ts::TEST-83` | `7571373`; re-run `dad286b` |
| AC-84 | F-08 | yes | yes | yes | `backend/tests/orders.fulfilment.test.ts::TEST-84` | `7571373`; re-run `dad286b` |
| AC-85 | F-08 | yes | yes | yes | `backend/tests/orders.journey.test.ts::TEST-85` | `7571373`; re-run `dad286b` |
| AC-86 | F-08 | yes | yes | yes | `frontend/src/pages/OperatorOrders.test.tsx::TEST-86`; `frontend/src/pages/OrderDetail.test.tsx::TEST-86` | `7571373`; re-run `dad286b` |
| AC-87 | F-08 | yes | yes | yes | `frontend/e2e/fulfilment.spec.ts::TEST-87` | `7571373`; re-run `dad286b` |
| AC-88 | R-05 | yes | yes | yes | COV-01 (TEST-88): CI coverage step; `COV-01-release-2f6cc46.txt` | `b1d3f33`; release `2f6cc46`; re-run `dad286b` (local) |
| AC-89 | R-05 | yes | yes | yes | CHECK-01 (TEST-89): `docs/evidence/CHECK-01-2f6cc46.txt` | release `2f6cc46`; not repeated at `dad286b` |
| AC-90 | R-05, R-01 | yes | yes | yes | `backend/tests/routes.registry.test.ts::TEST-90` | `c15965e`; re-run `dad286b` |
| AC-91 | R-05, R-01 | yes | yes | yes | `backend/tests/routes.registry.test.ts::TEST-91` | `c15965e`; re-run `dad286b` |
| AC-92 | R-05, R-01 | yes | yes | yes | `backend/tests/routes.access.test.ts::TEST-92` | `c15965e`; re-run `dad286b` |
| AC-93 | F-09 | yes | yes | yes | `backend/tests/orders.reject.test.ts::TEST-93` | `15ea606`; re-run `dad286b` |
| AC-94 | F-09 | yes | yes | yes | `backend/tests/orders.reject.test.ts::TEST-94` | `15ea606`; re-run `dad286b` |
| AC-95 | F-09 | yes | yes | yes | `backend/src/services/orderStateMachine.test.ts::TEST-95` | `15ea606`; re-run `dad286b` |
| AC-96 | F-09 | yes | yes | yes | `backend/src/middleware/orderRejectSchema.test.ts::TEST-96` | `15ea606`; re-run `dad286b` |
| AC-97 | F-09 | yes | yes | yes | `backend/tests/orders.reject.test.ts::TEST-97` | `15ea606`; re-run `dad286b` |
| AC-98 | F-09 | yes | yes | yes | `backend/tests/orders.reject.test.ts::TEST-98` | `15ea606`; re-run `dad286b` |
| AC-99 | F-09 | yes | yes | yes | `backend/tests/orders.reject.test.ts::TEST-99` | `15ea606`; re-run `dad286b` |
| AC-100 | F-09 | yes | yes | yes | `backend/tests/orders.reject.test.ts::TEST-100` | `15ea606`; re-run `dad286b` |
| AC-101 | F-09 | yes | yes | yes | `backend/tests/orders.reject.test.ts::TEST-101` | `15ea606`; re-run `dad286b` |
| AC-102 | F-09 | yes | yes | yes | `frontend/src/pages/OperatorOrders.test.tsx::TEST-102` | `15ea606`; re-run `dad286b` |
| AC-103 | F-09 | yes | yes | yes | `frontend/src/pages/OrderDetail.test.tsx::TEST-103` | `15ea606`; re-run `dad286b` |
| AC-104 | F-09 | yes | yes | yes | `frontend/e2e/reject.spec.ts::TEST-104` | `15ea606`; re-run `dad286b` |
| AC-105 | F-10 | yes | yes | yes | `backend/tests/orders.search.test.ts::TEST-105` | `c3b43ed` (red), `efe7767` (green) |
| AC-106 | F-10 | yes | yes | yes | `backend/tests/orders.search.test.ts::TEST-106` | `c3b43ed` (red), `efe7767` (green) |
| AC-107 | F-10 | yes | yes | yes | `backend/src/middleware/orderListQuerySchema.test.ts::TEST-107`; `backend/tests/orders.search.test.ts::TEST-107` | `c3b43ed` (red), `efe7767` (green) |
| AC-108 | F-10 | yes | yes | yes | `backend/src/services/orderRules.test.ts::TEST-108` | `c3b43ed` (red), `efe7767` (green) |
| AC-109 | F-10 | yes | yes | yes | `backend/tests/orders.search.test.ts::TEST-109` | `c3b43ed` (red), `efe7767` (green) |
| AC-110 | F-10 | yes | yes | yes | `backend/tests/orders.search.test.ts::TEST-110` | `c3b43ed` (red), `efe7767` (green) |
| AC-111 | F-10 | yes | yes | yes | `backend/tests/orders.search.test.ts::TEST-111` | `c3b43ed` (red), `efe7767` (green) |
| AC-112 | F-10 | yes | yes | yes | `backend/tests/orders.search.test.ts::TEST-112` | `c3b43ed` (red), `efe7767` (green) |
| AC-113 | F-10 | yes | yes | yes | `frontend/src/pages/OperatorOrders.test.tsx::TEST-113` | `c3b43ed` (red), `efe7767` (green) |
| AC-114 | F-10 | yes | yes | yes | `frontend/src/pages/MyOrders.test.tsx::TEST-114` | `c3b43ed` (red), `efe7767` (green) |
| AC-115 | F-10 | yes | yes | yes | `frontend/e2e/search.spec.ts::TEST-115` | `c3b43ed` (red), `efe7767` (green) |
| AC-116 | F-11 | yes | yes | yes | `backend/tests/reports.sales.test.ts::TEST-116` | `e7d8814` (red), `f086136` (green) |
| AC-117 | F-11 | yes | yes | yes | `backend/tests/reports.sales.test.ts::TEST-117` | `e7d8814` (red), `f086136` (green) |
| AC-118 | F-11 | yes | yes | yes | `backend/tests/reports.sales.test.ts::TEST-118` | `e7d8814` (red), `f086136` (green) |
| AC-119 | F-11 | yes | yes | yes | `backend/src/middleware/salesReportQuerySchema.test.ts::TEST-119`; `backend/tests/reports.sales.test.ts::TEST-119` | `e7d8814` (red), `f086136` (green) |
| AC-120 | F-11 | yes | yes | yes | `backend/tests/reports.sales.test.ts::TEST-120` | `e7d8814` (red), `f086136` (green) |
| AC-121 | F-11 | yes | yes | yes | `backend/tests/reports.sales.test.ts::TEST-121` | `e7d8814` (red), `f086136` (green) |
| AC-122 | F-11 | yes | yes | yes | `frontend/src/pages/OperatorReports.test.tsx::TEST-122` | `e7d8814` (red), `f086136` (green) |
| AC-123 | F-11 | yes | yes | yes | `frontend/e2e/report.spec.ts::TEST-123` | `e7d8814` (red), `f086136` (green) |
| AC-124 | F-12 | yes | yes | yes | `backend/tests/orders.operatorCancel.test.ts::TEST-124` | `f7c11f6` |
| AC-125 | F-12 | yes | yes | yes | `backend/tests/orders.operatorCancel.test.ts::TEST-125` | `f7c11f6` |
| AC-126 | F-12 | yes | yes | yes | `backend/tests/orders.operatorCancel.test.ts::TEST-126` | `f7c11f6` |
| AC-127 | F-12 | yes | yes | yes | `backend/src/services/orderStateMachine.test.ts::TEST-127` | `f7c11f6` |
| AC-128 | F-12 | yes | yes | yes | `backend/tests/orders.operatorCancel.test.ts::TEST-128` | `f7c11f6` |
| AC-129 | F-12 | yes | yes | yes | `backend/tests/orders.operatorCancel.test.ts::TEST-129` | `f7c11f6` |
| AC-130 | F-12 | yes | yes | yes | `backend/tests/orders.operatorCancel.test.ts::TEST-130` | `f7c11f6` |
| AC-131 | F-12 | yes | yes | yes | `backend/tests/orders.operatorCancel.test.ts::TEST-131` | `f7c11f6` |
| AC-132 | F-12 | yes | yes | yes | `backend/tests/orders.operatorCancel.test.ts::TEST-132` | `f7c11f6` |
| AC-133 | F-12 | yes | yes | yes | `backend/tests/orders.operatorCancel.test.ts::TEST-133` | `f7c11f6` |
| AC-134 | F-12 | yes | yes | yes | `frontend/src/pages/OperatorOrders.test.tsx::TEST-134`; `frontend/src/pages/OrderDetail.test.tsx::TEST-134` | `f7c11f6` |
| AC-135 | F-12 | yes | yes | yes | `frontend/e2e/operator-cancel.spec.ts::TEST-135` | `f7c11f6` |
| AC-136 | F-13 | yes | yes | yes | `backend/tests/auth.throttle.test.ts::TEST-136` | `e3edaf9` |
| AC-137 | F-13 | yes | yes | yes | `backend/tests/auth.throttle.test.ts::TEST-137` | `e3edaf9` |
| AC-138 | F-13 | yes | yes | yes | `backend/src/services/loginThrottleRules.test.ts::TEST-138`; `backend/tests/auth.throttle.test.ts::TEST-138` | `e3edaf9` |
| AC-139 | F-13 | yes | no | yes | `backend/tests/auth.throttle.test.ts::TEST-139` | `e3edaf9` |
| AC-140 | F-13 | yes | yes | yes | `backend/tests/auth.throttle.test.ts::TEST-140` | `e3edaf9` |
| AC-141 | F-13 | yes | yes | yes | `backend/tests/auth.throttle.test.ts::TEST-141` | `e3edaf9` |
| AC-142 | F-13 | yes | yes | yes | `backend/tests/auth.throttle.test.ts::TEST-142` | `e3edaf9` |
| AC-143 | F-13 | yes | no | yes | `frontend/src/pages/Login.test.tsx::TEST-143` | `e3edaf9` |
| AC-144 | R-04 | no | yes | no | TEST-144 (LOAD-02): FAIL on the deployed release (2026-12-12), `docs/evidence/nfr05-s3/README.md` | — |
| AC-145 | R-04 | yes | yes | yes | `frontend/src/pages/screenStates.test.tsx::TEST-145` | `9a4550b` |
| AC-146 | R-04 | yes | yes | yes | TEST-146 (UI-CHECK-01): PASS on the deployed release (2026-12-10), `docs/evidence/UI-CHECK-01-36f28c4.md` | `36f28c4` |
| AC-147 | R-04 | yes | yes | yes | `frontend/e2e/usability.spec.ts::TEST-147` | `9a4550b` |
| AC-148 | F-03 (CR-01) | yes | yes | yes | `backend/tests/orders.quantityCap.test.ts::TEST-148` | `f88014f` |
| AC-149 | F-03 (CR-01) | yes | yes | yes | `backend/tests/orders.quantityCap.test.ts::TEST-149`; `backend/src/services/orderRules.test.ts::TEST-149` | `f88014f` |
| AC-150 | F-03 (CR-01) | yes | yes | yes | `backend/tests/orders.quantityCap.test.ts::TEST-150` | `f88014f` |
| AC-151 | F-03 (CR-01) | yes | yes | yes | `backend/tests/orders.quantityCap.test.ts::TEST-151` | `f88014f` |
| AC-152 | F-03 (CR-01) | yes | yes | yes | `backend/tests/orders.quantityCap.test.ts::TEST-152` | `f88014f` |
| AC-153 | F-03 (CR-01) | yes | yes | yes | `backend/tests/orders.quantityCap.test.ts::TEST-153` | `f88014f` |
| AC-154 | F-03 (CR-01) | yes | yes | yes | `backend/tests/orders.quantityCap.test.ts::TEST-154` | `f88014f` |
| AC-155 | F-03 (CR-01) | yes | yes | yes | `frontend/src/pages/Menu.test.tsx::TEST-155` | `f88014f` |
| AC-156 | F-03 (CR-01) | yes | yes | yes | `backend/tests/orders.quantityCap.test.ts::TEST-156` | `f88014f` |
| AC-157 | F-03 (CR-01) | yes | yes | yes | `backend/tests/orders.quantityCap.test.ts::TEST-157` | `f88014f` |
| AC-158 | F-02 (CR-01) | yes | yes | yes | `backend/tests/menu.test.ts::TEST-158` | `f88014f` |
| AC-159 | F-03 (CR-01) | yes | yes | yes | `frontend/src/pages/Menu.test.tsx::TEST-159` | `f88014f` |
| AC-160 | F-03 (CR-01) | yes | yes | yes | `backend/src/services/menuRules.test.ts::TEST-160`; `backend/tests/orders.quantityCap.test.ts::TEST-160` | `f88014f` |

| Total | Count |
|---|---|
| Acceptance criteria | 160 |
| Implemented, run and passed | 159 (AC-01 to AC-143, AC-145 to AC-160) |
| Run, `FAIL` | 1 (AC-144) |

R-04 note: AC-145 and AC-147 pass at `9a4550b`. AC-146 passed on the deployed release. AC-144 is `FAIL`: the deployed target was not met; the Sprint 1 NFR-05 baseline does not satisfy AC-144.
