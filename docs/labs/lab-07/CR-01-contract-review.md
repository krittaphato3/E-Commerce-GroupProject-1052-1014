# Omazon — CR-01 Contract Review (teammate)

| Item | Value |
|---|---|
| Document | `docs/labs/lab-07/CR-01-contract-review.md` |
| Change request | CR-01, CHG-07, Issues [#76](https://github.com/krittaphato3/E-Commerce-GroupProject-1052-1014/issues/76), [#77](https://github.com/krittaphato3/E-Commerce-GroupProject-1052-1014/issues/77) |
| Branch | `docs/CR-01-contract` → `sprint-3-staging` |
| Status | **Reviewed: Approve.** PR [#80](https://github.com/krittaphato3/E-Commerce-GroupProject-1052-1014/pull/80) approved and merged into `sprint-3-staging` (`ed33ac0`) on 2026-11-29 |

The teammate who did not write the revision reviews it **before implementation (#78) starts**, through the contract pull request, with substantive comments and not only an approval.

**How this sheet was filled.** The reviewer did not edit this file. The author (napatsun) transcribed it on 2026-11-29 from the GitHub record of PR #80, before the first #78 test or code commit. A row is marked `OK` only where the reviewer's PR comment discusses it; anything else says *not commented on in PR #80*. The linked GitHub text is the source and wins over this summary. Times are Asia/Bangkok.

## Reviewer record

| Field | Value |
|---|---|
| Reviewer name | GitHub `krittaphato3` (profile name `krittaphato3`); signs the Issue #76 approval comment as กฤตภาส |
| Review date | 2026-11-29: review comment 00:14:40; approving review 13:25:29 |
| Reviewed commit | Approving review: `7877b5b`. The earlier review comment names no commit; the branch head when it was posted was `d8c3eea` (`7877b5b` was committed later, at 07:44, to record resolution 5) |
| Pull request | [#80](https://github.com/krittaphato3/E-Commerce-GroupProject-1052-1014/pull/80), merged as `ed33ac0` at 13:25:36 |
| Review comment (findings) | [comment, 2026-11-29 00:14](https://github.com/krittaphato3/E-Commerce-GroupProject-1052-1014/pull/80#issuecomment-7242865513) |
| Author's recorded resolutions | [comment by `napatsun`, 2026-11-29 07:45](https://github.com/krittaphato3/E-Commerce-GroupProject-1052-1014/pull/80#issuecomment-7248325081) |
| Approving review | [review `APPROVED`](https://github.com/krittaphato3/E-Commerce-GroupProject-1052-1014/pull/80#pullrequestreview-6101743406): "LGTM nice work and answer" |
| Team approval of CR-01 | [Issue #76 comment, 2026-11-28 23:52](https://github.com/krittaphato3/E-Commerce-GroupProject-1052-1014/issues/76#issuecomment-7242584337) |

## Checklist

Results are `OK`, `Change needed` or `N/A`. `—` means the row was not commented on in PR #80, so no result is claimed for it.

| # | Question | Result | Comment |
|---|---|---|---|
| 1 | Is the rule right, including the table for stock 12, 10, 8, 4, 3, 2, 1 and 0 (DEC-58)? | OK | Reviewer verified the formula and boundaries for stock 12, 10, 8, 4, 3, 2, 1 and 0 |
| 2 | Is putting the cap inside the single `UPDATE` race-free under the stated assumptions, with the lock order kept (DEC-59, System SDS §9.2)? | OK | Reviewer: the cap in the single reserving `UPDATE` under Read Committed keeps the lock order and prevents race conditions. This is a review judgement; no concurrency test had run |
| 3 | Is the error precedence right, including TEST-22, 400 for 6 or more on a sold-out item, and the case where stock rises before the error read (DEC-60)? | OK | 400 for a quantity outside 1 to 5 before any 409 check; resolution 2 (stock 3, quantity 4) and resolution 3 (restock before the error read) agreed; TEST-22 listed as preserved. A sold-out item with 6 or more is not named separately |
| 4 | Are the error shape acceptable (`itemId` here, `menuItemId` in `ITEM_UNAVAILABLE`) and the message wording? | OK | Resolution 1 (keep `itemId`) and resolution 4 (message wording) |
| 5 | Is one pure function plus a SQL copy, compared through behaviour, enough (DEC-61, TEST-160)? | — | Not commented on in PR #80 |
| 6 | Is `maxOrderQuantity` right for sold-out and disabled items and for Operator responses (DEC-62)? | — | Not commented on in PR #80 |
| 7 | Is the UI behavior right, including the fallback of 5 and clamping only the named line (DEC-63)? | OK | Resolution 4 (fallback 5) and resolution 5 (clamp the card selection on reload). Clamping only the named cart line: not commented on in PR #80 |
| 8 | Is it acceptable to keep the `CHECK` 1..10, with no database enforcement of the new limit and an untested no-migration conclusion (DEC-64)? | OK | Reviewer: keeping `CHECK` 1..10 without a migration is acceptable because the SQL condition and request validation enforce the stricter limit. The untested status of the no-migration conclusion: not commented on in PR #80 |
| 9 | Is the several-orders limitation acceptable (DEC-65)? | — | Not commented on in PR #80 |
| 10 | Is the E2E chunk arithmetic correct, and is it acceptable that the journey may not exercise it (DEC-66)? | OK | Reviewer confirmed the stock-30 chunks 5, 5, 5, 5, 5, 2, 1, 1, 1; resolution 6 asks the journey to start at stock 30 |
| 11 | Do AC-10 (revised), AC-18 (revised) and AC-148 to AC-160 have clear inputs and results, and does each have a test? | — | Not commented on in PR #80 |
| 12 | Is every listed old test change a real requirement change, with no assertion removed or loosened? Is any affected test missing? | OK | Reviewer: TEST-10 and TEST-18 are not weakened; TEST-19, TEST-22 and TEST-24 are preserved. Other listed test changes and whether any affected test is missing: not commented on in PR #80 |
| 13 | Are AC-19, TEST-19, BR-03, BR-05, BR-07 and R-01 preserved (impact analysis §3)? | OK | Reviewer: AC-19, BR-03, BR-05, BR-07 and R-01 are preserved |
| 14 | Is the original Sprint 1 text still readable, with old and new values named? | — | Not commented on in PR #80 |
| 15 | Do status labels say proposed, not implemented and `NOT RUN`, with no new `PASS`? | OK | Reviewer: the new ACs are left unmarked for PASS until implementation in #78 |
| 16 | Are the open questions in the pull request description answered? | OK | The reviewer answered all six open questions; the author recorded the resolutions |

## Findings

The review comment requests no change to the rule and raises no defect. The rows below are its answers to the six open questions. PR #80 assigns no severity.

| # | Reviewer's answer (summary) | Severity | Resolution (commit or reply) |
|---|---|---|---|
| 1 | Keep `itemId` in `QUANTITY_LIMIT_EXCEEDED` (`{ itemId, allowedMax }`); the frontend maps the field | Not stated | Agreed in the [resolution comment](https://github.com/krittaphato3/E-Commerce-GroupProject-1052-1014/pull/80#issuecomment-7248325081); contract unchanged |
| 2 | Stock 3, order 4 answering "only 3 left" is acceptable because insufficient stock takes precedence when the quantity exceeds the stock; the UI refresh and clamp then limit the selector | Not stated | Agreed in the resolution comment; contract unchanged |
| 3 | A restock between the failed `UPDATE` and the read returns `ITEM_UNAVAILABLE` | Not stated | Agreed in the resolution comment; contract unchanged |
| 4 | UI fallback maximum 5 and the message "You can order at most {allowedMax} of {name} in one order." | Not stated | Agreed in the resolution comment; contract unchanged |
| 5 | Clamp the in-card selected quantity to the new `maxOrderQuantity` (minimum 1 while in stock) whenever the menu data reloads | Not stated | Commit `7877b5b` (impact analysis, item 5); implementation in #78 |
| 6 | The E2E buy-out starts from stock 30 so that the shrinking chunks are exercised | Not stated | Agreed in the resolution comment; implementation in #78. No contract file was edited for this answer before the merge: F-03 Revision 1.4 still describes the journey picking the smallest positive stock |

## Verdict

| Field | Value |
|---|---|
| Verdict (`Approve` / `Changes required`) | **Approve** ([approving review](https://github.com/krittaphato3/E-Commerce-GroupProject-1052-1014/pull/80#pullrequestreview-6101743406), 2026-11-29 13:25) |
| Conditions before #78 starts | The review comment says: record any final open-question resolutions, then move to #78. Recorded in the [resolution comment](https://github.com/krittaphato3/E-Commerce-GroupProject-1052-1014/pull/80#issuecomment-7248325081) and `7877b5b`; PR merged as `ed33ac0` |
