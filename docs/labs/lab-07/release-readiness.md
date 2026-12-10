# Omazon — Lab 7 Part D: Release Readiness, Debt and Retrospective

| Item | Value |
|---|---|
| Document | `docs/labs/lab-07/release-readiness.md` |
| Course / Lab | CPE 334, Lab 7 Part D (Issue #79) |
| Version | 1.0 |
| Date | 2026-11-29 |
| Snapshot | 2026-11-29 09:02:34 UTC = 16:02:34 Asia/Bangkok (same as [metrics](metrics.md)) |
| Evaluated release | `73dd8fe` (`main`), tag `sprint-3-rc2`, revision `toktickit-00014-vlm`, <https://toktickit-lchsspl3sa-as.a.run.app> |
| Earlier versions | Baseline `sprint-1-v1.0` (`858ef85`); before CR-01 `d85f1be` (`sprint-3-rc1`) |

## 1. Scope

This review covers the **maintained Sprint 1 scope only: F-01 to F-04 behaviour, including CR-01** (BR-01 and BR-02). The deployment also contains later-sprint features. They are **not** Sprint 1 maintenance evidence and this verdict says nothing about their readiness. The automated suites cover the whole product at `73dd8fe`, so their totals include later-sprint tests.

Nothing was run against the deployed system while writing this file. Deployment results come from `docs/evidence/POSTDEPLOY-CR-01-73dd8fe.txt` (**PD file**; PD-xx means EV-CR01-PD-xx) and from the Actions logs.

## 2. Readiness checklist

Status values: `PASS`, `PARTIAL`, `OPEN`, `NOT RUN`, `UNCONFIRMED`. Owners marked † are **proposed; [TEAM TO CONFIRM]**.

| Item | Status | Evidence | Owner | Action |
|---|---|---|---|---|
| **Submitted and deployed version:** `73dd8fe`, `sprint-3-rc2`, `toktickit-00014-vlm` at 100% traffic; `/api/health` returned `73dd8fe`. Image index `sha256:3c46406861f1b9e6421d0396c828d15f1d19fbfe8709fb03b5fd9e0906f26bc9`; serving `linux/amd64` manifest `sha256:95d08c928de4fa8f1555fb76d7584de6ba14b492cb708f646253b78a854f2677` | PASS (as of 2026-11-29 08:33 UTC; not re-read since) | PD-14; run 46242082917 | napatsun † | Re-read the revision and `/api/health` before the demonstration |
| **Defects by severity and status:** FND-02 (Minor) resolved. DEF-01 (severity not recorded) remaining; it concerns sign-in (F-01) on the deployed demo accounts. Enhancement FND-01 (low priority) remaining. Open observation: `customer2` HTTP 401, not resolved | OPEN | EV-C-04 | krittaphato3 † (DEF-01); both † (401) | Reconcile the demo passwords and confirm by sign-in; investigate or reproduce the 401 |
| **Automated results at `73dd8fe`:** backend 308 passed, 0 failed, 0 skipped; frontend 99 passed, 0 failed, 0 skipped; E2E 11 passed, 0 failed, 0 skipped. Service line coverage 97.85% (gate 85%) | PASS | EV-C-03 | napatsun † | Re-run on the final release commit |
| **Typecheck and build:** the production Docker build, with the frontend build, ran on release PR #83 and in the deploy run. `ci.yml` has neither step | PASS for the release; gap for staging PRs | runs 46239049561, 46240433449, 46242082917; EV-C-05 | krittaphato3 † | Add both steps to `ci.yml` (TD-03) |
| **CI run outcomes in window:** 46 of 46 success, 0 failure, 0 cancelled (all workflows, whole repository) | PASS | EV-C-05 | — | None |
| **C1** menu `maxOrderQuantity` matches the formula (9 of 9 items) | PASS | PD-04 | — | None |
| **C2** stock 10, quantity 5 → 201, stock 5 | PASS | PD-05 | — | None |
| **C3** stock 4: quantity 3 → 409 `QUANTITY_LIMIT_EXCEEDED` (`allowedMax` 2), stock unchanged; quantity 2 → 201 | PASS | PD-06 | — | None |
| **C4** quantity 6 → 400 `VALIDATION_ERROR`, nothing saved | PASS | PD-07 | — | None |
| **C5** multi-line order with one line over its cap → whole order rejected | PASS | PD-08 | — | None |
| **P1** ownership: `customer2` reads `customer1`'s order → 403; owner → 200 | PASS | PD-09 | — | None |
| **P2** operator creates an order → 403; anonymous → 401 | PASS | PD-10 | — | None |
| **P3** quantity above stock → 409 `ITEM_UNAVAILABLE` | PASS | PD-11 | — | None |
| **P4** operator accepts a `PENDING` order (F-04) | PASS | PD-12 | — | None |
| **Existing data:** the 9 orders with id ≤ 19 (list-view fields only) and menu items 1–7 identical before and after | PASS (limited comparison) | PD-02, PD-13 | — | None |
| **Sign-in during the post-deployment check:** 2 attempts stopped at SETUP (`customer2` 401) before the full run | OPEN | PD-15, PD-16 | both † | See OBS-401 |
| **Browser UI check** of the deployed menu page (CR-01 changed the quantity selector) | NOT RUN | PD file, summary; PR #84 review, note 3 | napatsun † | Check selector limits, the cart and the 409 message in a browser; save screenshots |
| **Concurrency on production** (TEST-154). It passed in CI and locally, not on the deployed system | NOT RUN | PD file, summary; EV-C-03 | team to decide † | Run with synthetic data, or accept and disclose |
| **Persistence across a further new revision** for `73dd8fe` (CHECK-01 passed earlier on `2f6cc46`) | NOT RUN | PD file, summary; `docs/traceability.md` §5.2 | krittaphato3 † | Repeat on the final release |
| **Smoke-test sign-in** in the deploy pipeline: `SKIP login: optional smoke credentials not configured` | NOT RUN | run 46242082917 log | krittaphato3 † | Configure the credentials (TD-04) |
| **Technical debt** recorded and prioritised | PASS (recorded; items open) | §4 | both † | Take TD-03 and TD-04 before Final Delivery |
| **Configuration and secrets:** the only tracked `.env` file found is `backend/.env.example` (placeholders). `ci.yml` generates random seed passwords per run and uses throw-away literals for its test database. The PD file states that the check credentials came from `CHECK_CUSTOMER_*`, `CHECK_CUSTOMER2_*` and `CHECK_OPERATOR_*` variables, never printed or saved. The `demo` environment lists the variables `GCP_PROJECT_ID`, `GCP_REGION`, `WIF_PROVIDER`, `WIF_SERVICE_ACCOUNT` and no secrets; no repository secret was listed. No smoke credentials exist, and `deploy.yml` passes neither `SMOKE_EMAIL` nor `SMOKE_PASSWORD` to the smoke step | PARTIAL: no secret in Git found by these checks; **a full-history secret scan was NOT RUN**; smoke credentials missing | `git ls-files`; `.github/workflows/`; `gh secret list`, `gh variable list --env demo`, environment secrets API (names only, 2026-11-29); PD file header | krittaphato3 † | Configure smoke credentials; keep values out of Git and logs |
| **Documentation and run instructions:** `README.md` has the quickstart and testing guide. It still gives the `dad286b` test totals (242 backend, 89 frontend) as the latest run and does not mention CR-01. The SRS, System SDS and Sprint 1 contracts still say CR-01 is *proposed, not implemented* (PR #81 review, follow-up 2); the change register §2 notes this. CHG-07 is not mirrored in `docs/traceability.md` §6. A fresh-clone run of the instructions (NFR-08) was **not repeated** at `73dd8fe`; `docs/traceability.md` §5.2 records the last manual run at `0b2f7d5` | PARTIAL; fresh clone NOT RUN | `README.md`; `docs/srs.md`; `docs/system-sds.md` §9; `docs/sprints/sprint-1/features.md`; `docs/traceability.md` §5.2 | napatsun † | Update the status lines, README totals and §6; repeat the fresh-clone check |
| **Deployment and smoke status:** Deploy demo succeeded; migration job `toktickit-migrate-tb8xd` completed; smoke `PASS` for `/api/health`, `/api/ready`, `/`, `/api/menu`; sign-in skipped | PARTIAL | PD-14; run 46242082917 | krittaphato3 † | Re-run the smoke test with sign-in configured |
| **Synthetic data left in production:** menu items 8 and 9 and orders 20 (`ACCEPTED`, `UNPAID`) and 21 (`PENDING`, `UNPAID`). The PD file records items 8 and 9 as orderable after the checks. Menu items 8 and 9 were then **disabled by the team on 2026-11-29, to be confirmed with a screenshot**; this document did not verify it. Nothing was deleted | UNCONFIRMED | PD file, "Data left behind"; team statement (screenshot **NOT AVAILABLE** yet) | napatsun † | Attach a screenshot of the operator list and public menu; decide whether orders 20 and 21 stay |

## 3. Verdict

> ## NOT READY
> for the maintained Sprint 1 scope (F-01 to F-04, including CR-01), as of the snapshot.

This is a judgement about declaring the scope release-ready. It does not mean a check of the CR-01 rule failed: **no executed automated test or selected post-deployment check (C1–C5, P1–P4) on `73dd8fe` is recorded as failed.** The two stopped sign-in attempts did fail.

**What supports the release:** 418 of 418 automated tests passed in CI run 46242082794 (308 + 99 + 11, none skipped); the release is deployed and identified by digest; C1–C5 and P1–P4 passed.

**Why it is not ready:**

1. **Sign-in on the deployment (F-01) is not dependable.** DEF-01 is still open, `customer2` returned 401 twice with no established cause, and the deploy smoke test does not test sign-in at all.
2. **The changed screen has not been checked on the deployed build.** CR-01 changed the menu and cart quantity behaviour. Component and E2E tests ran in CI, but the deployed page was not opened in a browser as part of the recorded checks.
3. **Checks not run on `73dd8fe`:** concurrency on production, persistence across a further revision, and a fresh-clone run of the instructions.
4. **Records are not final:** contract documents still say *proposed, not implemented*, and the disabling of the synthetic menu items is not yet shown by evidence.

**To reach READY** (owners as in §2, † proposed; target: Final Delivery, 13 Dec 2026):

| # | Exit condition |
|---|---|
| 1 | DEF-01 reconciled and confirmed by sign-in with every demo account; the 401 explained, or reproduced attempts recorded and the risk accepted in writing by the team |
| 2 | Smoke test passes with sign-in enabled |
| 3 | Browser check of the deployed menu and cart recorded with screenshots |
| 4 | Persistence and fresh-clone checks run and recorded; the team runs or explicitly accepts the production concurrency gap |
| 5 | Status lines, README and traceability §6 updated; screenshot for menu items 8 and 9 attached |

## 4. Technical debt

Debt is separate from the defects in EV-C-04. Priorities are proposed; **[TEAM TO CONFIRM]**.

| ID | Item (how it was verified) | Impact | Priority | Disposition / action |
|---|---|---|---|---|
| TD-01 | The cap rule exists twice: `maxLineQuantity` in `backend/src/services/menuRules.ts` and SQL in the reserving `UPDATE` in `orderService.ts` | A change to one copy only would make the menu limit and the enforced limit differ | Low | Accepted (DEC-59, DEC-61). Mitigated by TEST-160, which compares them for stock 0–30 and quantity 1–5. Keep TEST-160 and change both together |
| TD-02 | `OrderItem_quantity_check` allows 1..10 (initial migration), looser than the 1..5 stock-aware rule | A write that bypasses the service could store 6–10 | Low | Accepted so existing rows stay valid (DEC-64). The no-migration conclusion comes from code reading. Revisit only if another write path is added |
| TD-03 | `ci.yml` has no typecheck, lint or build step; `ci-docker.yml` does not run on PRs into `sprint-3-staging` (DEC-57) | A type or build error can merge into staging and show only at the release PR | High | Add `npm run typecheck` and `npm run build` to `ci.yml`; show both on a staging PR |
| TD-04 | Deploy smoke sign-in not configured: no secrets listed, and `deploy.yml` does not pass `SMOKE_EMAIL` / `SMOKE_PASSWORD` to the step | A deployment with broken sign-in would still pass the smoke test | High | Add a synthetic smoke account's credentials as secrets **and** map them in `deploy.yml` |
| TD-05 | The post-deployment check script is not tracked in the repository; only its log is | The same checks cannot be repeated from the repository alone | Medium | Commit a version without credentials, reading `CHECK_*` variables |
| TD-06 | `npm ci` reported 14 audit vulnerabilities (7 moderate, 5 high, 2 critical) at `a5c4957`, not triaged (`CR-01-PRE-RELEASE-a5c4957.txt`) | Impact unknown until triaged; the count is not an assessment of exposure | Medium | Triage runtime against development dependencies; record the decision |

## 5. Retrospective

**DRAFT: team to confirm.**

| Question | Draft |
|---|---|
| **What helped** | Test-first work with contract IDs: at `e3da047` the red run failed 52 backend and 10 frontend tests (criteria that describe unchanged behaviour, such as AC-148 and AC-152, were expected to pass), and the same test files passed at `f88014f`. This gave the reviewer a clear red-to-green comparison in PR #81. |
| **What hurt** | The instructor announcement of 24 Nov 2026 was noticed late, so the change request written on 28 Nov (v1.x, "10 → 5") had to be replaced the same day by v2.0. After deployment, two sign-in attempts failed before the full check could run, and the cause is still unknown. |
| **What will change for the final release** | Add typecheck and build to PR CI, and configure smoke-test sign-in credentials so sign-in problems show during deployment. |

**One concrete next action:** open a PR that adds `npm run typecheck` and `npm run build` to `ci.yml`, and show both passing on it. Owner: krittaphato3 † ; milestone: Final Delivery, 13 Dec 2026. **[TEAM TO CONFIRM]**

## 6. Known limitations

- **Several orders per customer are not limited.** The cap applies to one line of one order (DEC-65).
- **The no-migration conclusion comes from reading the code** (DEC-64). No test stores a quantity of 6–10 under the new rule, and deployed data was not queried for it.
- **NOT RUN:** browser UI check of the deployed menu page; concurrency on production; persistence across a further new revision; sign-in in the deploy smoke test; fresh-clone check at `73dd8fe`; full-history secret scan; local test run for these Lab 7 documents.
- **The `customer2` HTTP 401 (PD-15, PD-16) is unexplained.** It is an open observation.
- **Synthetic data remains in production:** menu items 8 and 9 (disabled by the team, to be confirmed with a screenshot) and orders 20 and 21. The PD file also records that stock on items 8 and 9 was set by `PATCH`, and that the check's login sessions were not logged out.
- **Live traffic was not captured before the deployment**, which started automatically on the merge. The previous revision is taken from earlier evidence and the revision list.
- **The change request was redone** after the 24 Nov 2026 announcement was noticed late (v1.x documents are dated 28 Nov).

## 7. Contribution evidence

Facts from Git and GitHub records only. This section does not judge or compare effort, and commit counts do not measure it. **[TEAM TO CONFIRM]**

### 7.1 Commits by author

| Range | Author name in Git | Non-merge commits | Merge commits |
|---|---|---|---|
| `d85f1be..a355ecc` (since the pre-change release, up to the post-deployment merge) | `napatsun` | 26 | 0 |
| same | `krittaphato3` | 0 | 5 (PRs #75, #80, #81, #82, #84) |

- The release merge `73dd8fe` (PR #83) is on `main` and is not in that range; GitHub records `krittaphato3` as the account that merged it.
- Of the 26 non-merge commits, one (`5ef72e6`, PR #75) is not CR-01.
- Commands: `git log --no-merges --format='%an' d85f1be..a355ecc | sort | uniq -c` and `git log --merges --format='%an %h %s' d85f1be..a355ecc`.

### 7.2 Pull requests

| PR | Content | Author | Reviewer and recorded review | Merged by | Merge commit |
|---|---|---|---|---|---|
| #80 | CR-01 record, impact analysis, contract | `napatsun` | `krittaphato3`: review comment, then `APPROVED` | `krittaphato3` | `ed33ac0` |
| #81 | CR-01 implementation and tests | `napatsun` | `krittaphato3`: `APPROVED` with technical review | `krittaphato3` | `a5c4957` |
| #82 | Pre-release check evidence | `napatsun` | `krittaphato3`: `APPROVED` | `krittaphato3` | `ee5562e` |
| #83 | Release to `main` | `napatsun` | `krittaphato3`: `APPROVED` | `krittaphato3` | `73dd8fe` |
| #84 | Post-deployment evidence, version table | `napatsun` | `krittaphato3`: `APPROVED` with three follow-up notes | `krittaphato3` | `a355ecc` |

### 7.3 Other records

- **Team approval of CR-01:** [comment on Issue #76](https://github.com/krittaphato3/E-Commerce-GroupProject-1052-1014/issues/76#issuecomment-7242584337) by `krittaphato3`, 2026-11-28.
- **Contract review sheet:** the reviewer did not edit it; `napatsun` transcribed it from the PR #80 record (stated in `CR-01-contract-review.md`).
- **Production check script:** the PD file states that "A team member ran the check script in a local terminal." **It does not name the member.** The name is NOT AVAILABLE from the record.
- **Pair work:** **NOT AVAILABLE.** The Git and GitHub records read for this file do not identify any CR-01 work as pair work. The team must state it if there was any.
