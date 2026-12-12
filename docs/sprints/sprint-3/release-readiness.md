# Omazon — Sprint 3 Release Readiness, Setup and Remaining Work

| Item | Value |
|---|---|
| Document | `docs/sprints/sprint-3/release-readiness.md` |
| Version | 1.5 |
| Date | 2026-12-12 |
| Evaluated commit | `dad286b` (head of `sprint-3-staging` after PR #72) |
| Related | `docs/traceability.md`, `docs/change-register.md`, `docs/features.md`, `docs/sprints/sprint-3/features.md`, `docs/labs/lab-05/deployment.md` |

### Revision history
| Version | Date | Change | Reason |
|---|---|---|---|
| 1.0 | 2026-11-28 | Initial readiness review, setup summary and remaining-work plan | Deliverable 2, Part E (Issue #60) |
| 1.1 | 2026-12-10 | Status text for F-10 to F-13 and the R-04 code part updated: implemented, tested and on `main` (`36f28c4`). Other content still describes the review at `dad286b` | Align with `docs/srs.md` 1.16 and `docs/system-sds.md` 1.15 |
| 1.2 | 2026-12-10 | F-09 status updated to released on `main` (`36f28c4`, PR #103); §4.4 lists all three migrations | Align with `docs/srs.md` 1.16 and `docs/system-sds.md` 1.15 |
| 1.3 | 2026-12-12 | LOAD-02 recorded as `FAIL` and UI-CHECK-01 as `PASS`; OQ-08 answered. Other content still describes the review at `dad286b` | Post-deployment checks (Issue #91) |
| 1.3 | 2026-12-10 | §2 verdict dated and a current status line added; FND-01 marked closed; the Deliverable 2 release recorded as done | Align with the released state and `docs/change-register.md` 1.9 |
| 1.4 | 2026-12-10 | §2 smaller limits: team decision to defer recorded | Record the Issue #101 decision |
| 1.5 | 2026-12-12 | Partner UAT of 2026-12-11 recorded; DEF-02 added to known defects with the load-test data limitation | Partner UAT record and LOAD-02 follow-up (Issues #91, #92) |

## 1. Release candidate scope

| Item | Status | Verified at |
|---|---|---|
| F-01 to F-04 (Sprint 1) | accepted (`sprint-1-v1.0`) | Re-run at `dad286b` |
| F-05 to F-08, R-05 (Sprint 2) | accepted (`sprint-2-v2.0`, `2f6cc46`) | Re-run at `dad286b`; CHECK-01 on `2f6cc46` only |
| F-09 Order rejection with reason | tested; released on `main` (`36f28c4`, PR #103) | `15ea606`; re-run at `dad286b` |
| F-10 Search and filter | implemented and tested; on `main` (`36f28c4`) | `efe7767` |
| F-11 Sales summary | implemented and tested; on `main` (`36f28c4`) | `f086136` |
| F-12 Operator cancel and refund | implemented and tested; on `main` (`36f28c4`) | `f7c11f6` |
| F-13 Login throttling | implemented and tested; on `main` (`36f28c4`) | `e3edaf9` |
| R-04 Performance and final usability | implemented; AC-145 to AC-147 pass; AC-144 `FAIL` on the deployed build | `9a4550b`; checks at `36f28c4` |

So the candidate evaluated at `dad286b` contained F-01 to F-09 and R-05. F-10 to F-13 and the code part of R-04 were implemented after this review and are on `main` (`36f28c4`). At the time of the review the tag `sprint-3-rc1` did not exist, and the candidate had not been merged to `main` or deployed.

Acceptance criteria (status 2026-12-12): 159 implemented, run and passed; 1 run and `FAIL` (AC-144). See `docs/traceability.md` §7.

### Regression at `dad286b` (local, 2026-11-28)

| Check | Result | Evidence (`docs/evidence/`) |
|---|---|---|
| `npm run typecheck` | exit 0 | `RC-pre-release-dad286b.txt` |
| `npm run build` | exit 0 | `RC-pre-release-build-dad286b.txt` |
| `npm run test`, backend | 242 passed, 0 failed, 0 skipped (28 files) | `RC-pre-release-dad286b.txt` |
| `npm run test`, frontend | 89 passed, 0 failed, 0 skipped (9 files) | `RC-pre-release-dad286b.txt` |
| `npm run coverage --workspace=backend` | 242 passed; `src/services` lines 97.79% (gate 85%) | `RC-pre-release-dad286b.txt` |
| `npm run e2e` | 11 passed, 0 failed, 0 skipped, 0 flaky | `RC-pre-release-e2e-dad286b.txt` |
| Sprint 1 continuity | API 45 passed; Playwright 6 passed; 0 failed, 0 skipped | `A-sprint1-continuity-dad286b.txt` |

Environment: macOS, Node.js v24.14.0, npm 11.9.0, PostgreSQL 16 in Docker. CI uses Node 22. The deployment-script tests that `test-and-docker` runs were not part of this local run.

CI: commit `cd823c6` (PR #72 head) has the same Git tree as `dad286b`; its `CI` run [46136081854](https://github.com/krittaphato3/E-Commerce-GroupProject-1052-1014/actions/runs/46136081854) succeeded (coverage 97.79%, 11 Playwright journeys passed). `test-and-docker` did not run on that PR, because `ci-docker.yml` does not list `sprint-3-staging` (DEC-57).

## 2. Readiness review

**Verdict.** As of 2026-11-28: F-09 on top of the accepted Sprint 2 release passes every automated check that was run. It is a candidate for the Deliverable 2 release, not a complete Sprint 3. It is not yet ready to be called released: the release PR, `test-and-docker` on it, deployment and the post-deployment journey are outstanding.

**Current status (2026-12-12).** F-09 to F-13, the R-04 code part and CR-01 are released on `main` at `36f28c4` (F-09: PR #103). UI-CHECK-01 (TEST-146) passed (`docs/evidence/UI-CHECK-01-36f28c4.md`). LOAD-02 (TEST-144) was run and is `FAIL` for `POST /api/orders` (`docs/evidence/nfr05-s3/README.md`). Partner UAT on 2026-12-11 at `36f28c4` passed 8 of 8 cases ([`../../evidence/uat-s3/README.md`](../../evidence/uat-s3/README.md)). Still open: the deployed NFR-05 target (DEF-02, accepted into the release as a known defect); the final release PR and tag `sprint-3-v3.0`.

### Known defects and open items

| ID | Summary | Effect | State |
|---|---|---|---|
| FND-01 (#50) | An unbroken 200-character pickup note overflows on order detail | Cosmetic. The rejection reason added by F-09 already wraps | closed (#50), **resolved**: R-04 (PR #100, `9a4550b`) adds `text-break` to `pickupNote` and line-item names, deployed in `36f28c4` |
| DEF-01 (#87) | Current Secret Manager values previously returned 401 for `operator1`, `customer1`, `customer2` (and `operator2` on 2026-12-08); original cause unconfirmed | Reconciled in Cloud SQL on 2026-12-09; all four accounts confirmed `HTTP 200` (`docs/evidence/DEF-01-73dd8fe.txt`) | resolved (2026-12-09) |
| DEF-02 (Issue not yet opened) | `POST /api/orders` p95 is above 500 ms on the deployed `36f28c4` in all 5 LOAD-02 runs, with six HTTP 500 in run 5 (cause not confirmed) | NFR-05 / AC-144 not met for order creation at 20 concurrent connections (`docs/evidence/nfr05-s3/README.md`) | Medium; remaining, accepted into the release as a known defect (`docs/change-register.md`) |

**Demo data limitation.** The demo database still holds synthetic LOAD-02 data: 5,382 `PENDING` orders in total (5,380 added by the benchmark as `customer1`); 453 `ACCEPTED`/`PAID` orders (฿22,650) that count in sales totals; and the leftover menu item "CR01 PostDeploy Item B 083226", shown as Sold out.

Smaller limits found while reading the code, not covered by tests: an oversized request body would be answered 500 and an unknown `/api` path gets the framework's 404 page (System SDS §4). Team decision (2026-12-10, Issue #101): deferred, not fixed in Sprint 3; both behaviours are listed as Known Limitations in the final delivery document.

**Skipped and failed tests:** 0 skipped and 0 failed in the runs listed in §1. F-10 to F-13 and the code part of R-04 had no tests at `dad286b`; they have since been implemented and tested. AC-146 has since passed; AC-144 has since been run and is `FAIL`.

### Risks

| Risk | Impact | Mitigation |
|---|---|---|
| Final exams, 1–11 Dec (`docs/sprints/plan.md` §6). Most proposed target dates below fall inside them | Remaining Sprint 3 work slips | Contracts already written; one feature per target date; no main workflow in the last two days; confirm owners and dates now |
| Cloud SQL is the main cost and may be paused | A merge to `main` while paused fails: the migration job and smoke test need the database; the demo is down | Resume before any release or demo (`deployment.md` §11); do not merge while paused |
| Demo password mismatch (DEF-01) | A demo, UAT re-test or CHECK repeat can fail at login | Reconciled on 2026-12-09 (`docs/evidence/DEF-01-73dd8fe.txt`); re-verify if Secret Manager values are rotated |
| Load-test data volume (OQ-08, answered: keep) | LOAD-02 left synthetic orders in the demo database. The operator list shows the oldest pending orders first, so new orders are on the last page; the seeded paid orders count in sales | Test item disabled; find a new order by its order number with the All filter |
| F-12 and F-11 change pinned route and transition tests | An unlisted test change could hide a regression | Contract §2.1 lists each change (CHG-04) |
| `sprint-3-staging` PRs do not run `test-and-docker` | A Docker or deploy-script failure shows only at the release PR | Resolved in Issue #87 (`sprint-3-staging` added to `ci-docker.yml`, DEC-57) |

### Cross-feature checks that cover older behaviour

All passed at `dad286b`.

| Check | What it protects |
|---|---|
| TEST-85 (`backend/tests/orders.journey.test.ts`) | Create → accept → pay → start → ready → complete through the API, across F-03, F-04, F-07, F-08 |
| TEST-92 with TEST-43 (`backend/tests/routes.access.test.ts`) | 401 and 403 on all 14 protected routes; registry matches the mounted routes; negative calls change no data |
| TEST-43 route-registry check | A new unregistered route fails the suite |
| F-06 races: TEST-62, TEST-63 | Double cancel; cancel against accept |
| F-07 race: TEST-73 | Double payment |
| F-08 race: TEST-83 | Two operators making the same fulfilment step |
| F-09 races: TEST-98, TEST-99 | Reject against customer cancel; reject against accept |
| Sprint 1 races: TEST-24, TEST-40 | Last unit of stock; double accept |

## 3. Remaining-work plan to 13 Dec 2026

**Owners and target dates are proposed, to be confirmed by the team** (answers OQ-10 once confirmed).

| Feature / defect ID | Current status (achieved AC, tested commit) | Remaining action (missing AC, verification or fix) | Owner and target date (proposed, to be confirmed by the team) |
|---|---|---|---|
| F-12 Operator cancel and refund | implemented and tested; AC-124 to AC-135 pass (`f7c11f6`) | Done: AC-124 to AC-135 (TEST-124 to TEST-135); apply the §2.1 test updates | Napat, 2 Dec |
| F-10 Search and filter | implemented and tested; AC-105 to AC-115 pass (`efe7767`) | Done: AC-105 to AC-115 (TEST-105 to TEST-115); pagination (CHG-06) | Krittaphat, 3 Dec |
| F-13 Login throttling | implemented and tested; AC-136 to AC-143 pass (`e3edaf9`) | Done: AC-136 to AC-143 (TEST-136 to TEST-143); migration `0003_login_throttle` | Napat, 4 Dec |
| F-11 Sales summary | implemented and tested; AC-116 to AC-123 pass (`f086136`) | Done: AC-116 to AC-123 (TEST-116 to TEST-123) | Krittaphat, 5 Dec |
| FND-01 pickup-note wrap and NFR-09 all-screens states (R-04) | code part implemented and tested: AC-145 and AC-147 pass (`9a4550b`); AC-146 passes on the deployed `36f28c4` | AC-145 to AC-147 (TEST-145, TEST-146 UI-CHECK-01, TEST-147 red then green); close #50. UI-CHECK-01 needs the deployed final build, so it is repeated there | Napat, 6 Dec |
| DEF-01 password reconciliation, and `ci-docker.yml` for `sprint-3-staging` (DEC-57) | Reconciled in Cloud SQL and confirmed `HTTP 200` (`docs/evidence/DEF-01-73dd8fe.txt`); `sprint-3-staging` added to `ci-docker.yml` (Issue #87) | Done (2026-12-09) | Krittaphat, 6 Dec (done 9 Dec) |
| NFR-05 deployed re-measurement (R-04) | `PASS (S1 baseline)` (`5c3f984`); deployed `FAIL` (`36f28c4`, AC-144) | A fix needs a contract revision first, with this measurement as the reason, then a new recorded run | Krittaphat, 8 Dec |
| UAT re-tests | Recorded on 2026-12-11 at `36f28c4` by team yark-non: FND-01 and FND-02 `PASS`, 8 of 8 cases (`docs/evidence/uat-s3/README.md`) | Done | Both (done 11 Dec) |
| Final regression, demo video, final release and PDF | Pre-release regression at `dad286b` only | Full suite and CI on the final commit; fresh-clone check; persistence check; deploy; post-deployment journey; tag `sprint-3-v3.0`; video; PDF | Both, 11–13 Dec |

No main workflow is left for the last two days. R-04's contract orders it after F-09 to F-13, because its screen checks and load test cover the final build.

Not in the table: the Deliverable 2 release itself (release PR from `sprint-3-staging` to `main`, deployment, post-deployment journey and the `sprint-3-rc1` tag), which has happened (`sprint-3-rc1`, `d85f1be`; Issue #59).

## 4. Setup summary

### 4.1 Dependencies and versions

| Tool or library | Version |
|---|---|
| Node.js | `>=20.12` (`package.json`); CI and images use 22 |
| Docker with Compose | needed for PostgreSQL and the image build |
| PostgreSQL | 16 (`postgres:16-alpine`) |
| Backend | Express `^5.1.0`, Prisma `^6.4.1` (6.19.3 installed in this run), zod `^3.24.2`, bcryptjs `^3.0.2`, TypeScript `^5.7.3` |
| Frontend | React `^18.3.1`, React Router `^6.30.6`, Vite `^6.2.0`, Bootstrap `^5.3.3` |
| Tests | Vitest `^3.0.7` (3.2.7 in this run), Supertest `^7.0.0`, Testing Library, Playwright `^1.65.0` |

Exact installed versions are fixed by `package-lock.json`.

### 4.2 Environment variables

Local values go in `backend/.env`, copied from `backend/.env.example`. The values below are the placeholders or obviously fake examples.

| Name | Example | Needed |
|---|---|---|
| `PORT` | `3000` | optional |
| `NODE_ENV` | `development` | optional |
| `CLIENT_ORIGIN` | `http://localhost:5173` | optional in production |
| `DATABASE_URL` | `postgresql://postgres:postgres@localhost:5432/campusbites?schema=public` (local Docker default) | required |
| `TEST_DATABASE_URL` | `postgresql://postgres:postgres@localhost:5432/campusbites_test?schema=public` (name must end `_test`) | tests and E2E |
| `SESSION_TTL_HOURS` | `8` | optional |
| `COOKIE_SECURE` | `false` locally | optional; defaults to `true` in production |
| `BCRYPT_ROUNDS` | `10` | optional |
| `SEED_CUSTOMER_PASSWORD` | `change-me-local` (placeholder, refused in production) | required for demo seed |
| `SEED_OPERATOR_PASSWORD` | `change-me-local` (placeholder, refused in production) | required for seed |
| `SEED_DEMO_DATA` | `false` | optional |
| `RUN_MIGRATIONS` | `true` | container entrypoint only |
| `SERVE_STATIC`, `CLIENT_DIST_PATH` | `../frontend/dist` | optional |
| `E2E_*`, `CAPTURE_EVIDENCE`, `BASE_URL` | see `.env.example` | optional |
| `API_PROXY_TARGET` | `http://localhost:8080` (shell only) | optional |
| `APP_VERSION`, `GIT_SHA`, `VITE_GIT_SHA` | `abc1234` | set by the image build and release |

GitHub environment `demo` variables (names only): `GCP_PROJECT_ID`, `GCP_REGION`, `WIF_PROVIDER`, `WIF_SERVICE_ACCOUNT`. Secret Manager secret names: `toktickit-database-url`, `toktickit-admin-password`, `toktickit-demo-password`.

### 4.3 Build, run and test

```bash
cp backend/.env.example backend/.env     # then set your own local seed passwords
docker compose up -d postgres            # database only
npm install                              # also runs prisma generate
npm run db:migrate
npm run db:seed
npm run dev:backend                      # http://localhost:3000
npm run dev:frontend                     # http://localhost:5173 (second terminal)
```

```bash
npm run typecheck
npm run build
npm test
npm run coverage --workspace=backend
npm run e2e:install --workspace=frontend  # once
npm run e2e
```

Do not run `npm test` or the coverage command at the same time as `npm run e2e`; they share the test database.

Full stack in containers: `docker compose up --build -d`, then open `http://localhost:5173`; `docker compose down` stops it. Production image: `docker build -t omazon:local .` (root `Dockerfile`).

### 4.4 Migration and seed

- `npm run db:migrate` runs `prisma migrate deploy`. There are three Prisma migrations: `0001_init`, `0002_index_hygiene`, `20261209120000_0003_login_throttle`.
- `npm run db:seed` is **create-only**: it never changes an existing user (including the password) or menu item. Changing a seed password in `.env` and re-seeding does **not** change an account that already exists. For a local database only, `npm run db:reset` drops, migrates and seeds again.
- In the cloud, the job `toktickit-migrate` runs migration and seed on every normal release.

### 4.5 Deployment

1. Merge a reviewed release PR into `main` (requires `test-and-docker` and one approval). The push runs the `Deploy demo` workflow: tests, image build and push, migration job, service update, smoke test, run summary.
2. Verify: `GET /api/health` shows the short SHA of the release; check the run summary and the serving Cloud Run revision (`deployment.md` §7).
3. Rollback: run `Deploy demo` on `main` with `rollback` = `true` and `image_tag` = the full 40-character SHA of an earlier successful release. Only the application image changes; the database is not rolled back and no migration or seed runs.

### 4.6 Safe test accounts

- **Local:** the seed creates synthetic accounts `customer1@campusbites.test`, `customer2@campusbites.test`, `operator1@campusbites.test`, `operator2@campusbites.test` (demo data on). Their passwords are whatever you put in your own `backend/.env` before the first seed.
- **Deployed system:** demo account hashes were reconciled with Secret Manager on 2026-12-09 (`docs/evidence/DEF-01-73dd8fe.txt`). Supply passwords to scripts through environment variables only; never in a command line, file or commit.
