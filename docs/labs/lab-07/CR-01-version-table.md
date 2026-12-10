# Omazon — CR-01 Version Table

| Item | Value |
|---|---|
| Document | `docs/labs/lab-07/CR-01-version-table.md` |
| Course / Lab | CPE 334, Lab 7 |
| Change request | CR-01, register ID CHG-07 |
| Version | 1.0 |
| Date | 2026-11-29 |
| Related | [CR-01 record](CR-01-change-request.md), `docs/change-register.md`, `docs/traceability.md` §4.5, `docs/evidence/POSTDEPLOY-CR-01-73dd8fe.txt` |

### Revision history
| Version | Date | Change |
|---|---|---|
| 1.0 | 2026-11-29 | Versions from the accepted Sprint 1 baseline to the `sprint-3-rc2` deployment (Issue #78) |

## 1. Versions

| Stage | Commit / tag | What it is |
|---|---|---|
| Accepted Sprint 1 baseline | `sprint-1-v1.0` = `858ef85` | Release PR #21. Baseline evidence for the old BR-01 rule |
| Actual pre-change version | `d85f1be` = `sprint-3-rc1` | Release PR #74 on `main`. Served by `toktickit-00012-tmr`, then by `toktickit-00013-dtl` (same image, new revision from the persistence check). `00013-dtl` was the revision replaced by CR-01 |
| CR record (Issue #76) | `ecbf517` to `d5bf5d9` | Baseline evidence, change request (v2.0 is the stock-aware cap) and CHG-07. These reached `sprint-3-staging` through PR #80 |
| Contract (Issue #77) | `80d61f0` to `7877b5b`; merge `ed33ac0` (PR #80) | Impact analysis, SRS, System SDS, acceptance criteria and review sheet |
| Approval record | `6047bea` | PR #80 review and team approval recorded; first commit after `ed33ac0`, delivered by PR #81 |
| Test stub | `b31b5bd` | `maxLineQuantity` stubbed with the pre-change rule so the new tests can run and fail |
| Tests (red) | `68d360e`, `15dec07`, `5b1df76`, `0fa11de`, `e3da047` | New AC-148 to AC-160 tests, revised TEST-10 and TEST-18, fixtures and the E2E journey. Red output was taken at `e3da047` |
| Red evidence | `3cadc9b` | `CR-01-RED-e3da047.txt` |
| Implementation (green) | `f88014f` | Stock-aware per-line cap in API and UI |
| Green evidence | `936efc4` | Green, regression and TEST-154 mutation evidence, traceability |
| Implementation merge | `a5c4957` (PR #81) | Into `sprint-3-staging` |
| Pre-release check | `c7039e6`; merge `ee5562e` (PR #82) | `CR-01-PRE-RELEASE-a5c4957.txt` |
| Release | `73dd8fe` (PR #83), merged 2026-11-29 08:19:50Z | Merge of `sprint-3-staging` into `main` |
| Release tag | `sprint-3-rc2` on `73dd8fe` | Annotated tag |

## 2. Deployment

| Item | Before CR-01 | After CR-01 |
|---|---|---|
| Commit | `d85f1be` | `73dd8fe` |
| Cloud Run revision | `toktickit-00013-dtl` | `toktickit-00014-vlm` (100% traffic) |
| Image index digest (commit tag) | `sha256:b30c92a5e52d7498630d8d1cf4e6100f68a2761697eda926b98a7c43042a5e56` | `sha256:3c46406861f1b9e6421d0396c828d15f1d19fbfe8709fb03b5fd9e0906f26bc9` |
| Serving `linux/amd64` manifest | `sha256:14d7b09eb5977318496825a2c414bb46e27b50309a080bedb5374a7d4c769185` | `sha256:95d08c928de4fa8f1555fb76d7584de6ba14b492cb708f646253b78a854f2677` |
| `GET /api/health` version | `d85f1be` | `73dd8fe` |

The index digest of the commit tag differs from the revision's digest because Cloud Run pins the `linux/amd64` manifest that the index references. Sources: `POSTDEPLOY-d85f1be.txt` (before) and `POSTDEPLOY-CR-01-73dd8fe.txt` (after). Runs for `73dd8fe`: [CI](https://github.com/krittaphato3/E-Commerce-GroupProject-1052-1014/actions/runs/46242082794) and [Deploy demo](https://github.com/krittaphato3/E-Commerce-GroupProject-1052-1014/actions/runs/46242082917), both successful. Post-deployment checks C1 to C5 and P1 to P4: PASS.

## 3. Merge-commit differences

The tested commits and the released commit have different hashes. File content was compared with `git diff` and tree IDs.

| Compared | Difference |
|---|---|
| `f88014f` → `936efc4` | Three evidence files and `docs/traceability.md`. No source or test file |
| `936efc4` → `a5c4957` | None (same tree) |
| `a5c4957` → `73dd8fe` | Only `docs/evidence/CR-01-PRE-RELEASE-a5c4957.txt` |
| `c7039e6` → `ee5562e` → `73dd8fe` | None (same tree) |

So the source and test files deployed at `73dd8fe` are the ones at `f88014f`.

`73dd8fe` has parents `d85f1be` and `ee5562e`. `d85f1be` is itself a merge commit made on `main`, so it is not an ancestor of `sprint-3-staging`. Its tree equals that of its second parent `09e3721`, which is the merge base of the two release parents. A diff `d85f1be..73dd8fe` therefore shows only what staging added after that point.

## 4. Changes that are not CR-01

| Change | Where it entered | Note |
|---|---|---|
| `docs/evidence/POSTDEPLOY-d85f1be.txt` (PR #75, `5ef72e6`, merge `36a04b3`) | In `d85f1be..73dd8fe` | Deliverable 2 evidence, documentation only. It is the only change in this range that does not belong to CR-01 (Issues #76 to #78) |
| FND-02 and Issue #49 (PR #52, `b1422f4`) | In `858ef85..d85f1be` | Already released before CR-01 |
| Sprint 2: F-05 to F-08 and R-05 (`sprint-2-v2.0`, `2f6cc46`) | In `858ef85..d85f1be` | Already present at `d85f1be` |
| Sprint 3: F-09 (`sprint-3-rc1`, `d85f1be`) | In `858ef85..d85f1be` | Already present at `d85f1be` |
| Other Lab 5 deployment and Sprint 2/3 documentation changes | In `858ef85..d85f1be` | Already present at `d85f1be` |

A comparison of `73dd8fe` with `sprint-1-v1.0` includes all the rows above. To isolate CR-01, compare with `d85f1be`.
