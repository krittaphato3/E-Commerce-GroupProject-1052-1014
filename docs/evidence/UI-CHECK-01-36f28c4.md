# UI-CHECK-01 — screen states on the deployed release

| Item | Value |
|---|---|
| Test | TEST-146 (UI-CHECK-01), AC-146, NFR-09 |
| Contract | `docs/sprints/sprint-3/features.md` §12, Part B (long text: Part C) |
| Deployed version | `36f28c4` (from `GET /api/health`) |
| Site | https://toktickit-723198115656.asia-southeast1.run.app |
| Checked by | Napat Kasemweerasan (GitHub: napatsun) |
| Date | 2026-12-10 |
| Browser and version | Results for rows 1-23, 25 and 27-28: Chrome 156 embedded in the desktop app. Results for rows 24 and 26: my own Chrome 158.0.8127.108. Screenshots for rows 1, 4, 24 and 26: Chrome 158.0.8127.108 |
| Overall result | PASS: 25 rows PASS, 3 not applicable (rows 9, 22, 25), 0 FAIL. Screenshots attached for rows 1, 4, 24 and 26; other rows recorded with notes |

## How to run

The methods below and in the "How to trigger" columns are the planned ones. The method actually used for each row is recorded under Notes.

Use Chrome with DevTools open. `<site>` is the deployed URL. Methods named in the table:

- **Slow:** Network tab, add a custom throttling profile with 5000 ms latency, select it, then reload. On protected pages the session check ("Loading…") appears first, then the screen's own loading text.
- **Block:** Network request blocking panel, add the pattern shown, then reload. If a pattern does not match, right-click the request in the Network tab and choose "Block request URL". For Retry, remove the pattern and press Retry **without** reloading.
- **Override:** in the Network tab, right-click the request, choose "Override content", replace the body with the one shown, then reload. Remove the override afterwards. This changes only what your browser receives.

Turn off throttling, blocking and overrides after each row.

Result values: `PASS`, `FAIL`, or `NOT PRODUCED` (give the reason under Notes). Screenshot files are in `docs/evidence/`.

## Part B — loading, empty and error states

| # | Screen | State | How to trigger | Expected | Result | Screenshot file |
|---|---|---|---|---|---|---|
| 1 | `/menu` | Loading | Slow; open `<site>/menu` | "Loading menu…" | PASS | `UI-CHECK-01-row-01.png` |
| 2 | `/menu` | Empty | Override `/api/menu` with `{"items":[]}` | "The menu is empty." | PASS | — |
| 3 | `/menu` | Error | Block `*/api/menu`; then unblock and press Retry | Alert "Could not load the menu. Please try again." with Retry; Retry shows the menu | PASS | — |
| 4 | `/orders` | Loading | Log in as customer; Slow; open `<site>/orders` | "Loading…" | PASS | `UI-CHECK-01-row-04.png` |
| 5 | `/orders` | Empty, no filter | Override `/api/orders/mine` with `{"orders":[],"page":1,"pageSize":20,"total":0}` (or use a customer with no orders) | "You have no orders yet." | PASS | — |
| 6 | `/orders` | Empty, filtered | Filter by a date range with no orders, e.g. 2020-01-01 to 2020-01-02 | "No orders match these filters." | PASS | — |
| 7 | `/orders` | Error | Block `*/api/orders/mine*`; then unblock and press Retry | Alert "Could not load your orders. Please try again." with Retry; Retry shows the list | PASS | — |
| 8 | `/orders/:id` | Loading | Slow; open one of your orders | "Loading order…" | PASS | — |
| 9 | `/orders/:id` | Empty | Not applicable (one record) | Not applicable | N/A | — |
| 10 | `/orders/:id` | Error | Block `*/api/orders/<id>`; open that order; then unblock and press Retry | Alert "Could not load this order. Please try again." with Retry; Retry shows the order | PASS | — |
| 11 | `/operator/orders` | Loading | Log in as operator; Slow; open `<site>/operator/orders` | "Loading orders…" | PASS | — |
| 12 | `/operator/orders` | Empty, no search filter | Pick a status tab that has no orders, or Override `/api/orders?status=PENDING` with `{"orders":[],"page":1,"pageSize":20,"total":0}` | "No orders to show." | PASS | — |
| 13 | `/operator/orders` | Empty, filtered | Search for a customer name that does not exist | "No orders match these filters." | PASS | — |
| 14 | `/operator/orders` | Error | Block `*/api/orders?*`; then unblock and press Retry | Alert "Could not load incoming orders. Please try again." with Retry; Retry shows the list | PASS | — |
| 15 | `/operator/menu` | Loading | Slow; open `<site>/operator/menu` | "Loading menu…" | PASS | — |
| 16 | `/operator/menu` | Empty | Override `/api/menu` with `{"items":[]}` | "No menu items yet." | PASS | — |
| 17 | `/operator/menu` | Error | Block `*/api/menu`; then unblock and press Retry | Alert "Could not load menu. Please try again." with Retry; Retry shows the items | PASS | — |
| 18 | `/operator/reports` | Loading | Slow; open `<site>/operator/reports` | "Loading report…" | PASS | — |
| 19 | `/operator/reports` | Empty | Run the report for 2020-01-01 to 2020-01-02 | "No orders in this period." | PASS | — |
| 20 | `/operator/reports` | Error | Block `*/api/reports/sales*`; then unblock and press Retry | Alert "Could not load sales report. Please try again." with Retry; Retry shows the report | PASS | — |
| 21 | `/login` | Loading | Log out; Slow; submit valid credentials | Button reads "Logging in…" while submitting | PASS | — |
| 22 | `/login` | Empty | Not applicable | Not applicable | N/A | — |
| 23 | `/login` | Error | Log out; Block `*/api/auth/login`; submit the form | Alert with a message ("Something went wrong. Please try again.") | PASS | — |
| 24 | Protected route session check | Loading | Logged in; Slow; reload `<site>/orders` | "Loading…" | PASS | `UI-CHECK-01-row-24.png` |
| 25 | Protected route session check | Empty | Not applicable | Not applicable | N/A | — |
| 26 | Protected route session check | Error | Block `*/api/auth/me`; reload `<site>/orders` | Alert "Failed to verify authentication status. Please refresh or try again later." | PASS | `UI-CHECK-01-row-26.png` |

## Part C — long text wrapping at 375 px

In DevTools device toolbar set the width to 375. Open an order detail page that has a pickup note and, for row 28, a rejection reason. To test 200 unbroken characters without writing data, edit that text in the Elements panel and paste the string below. To confirm there is no horizontal overflow, run this in the Console; it must print `true`:

```js
document.documentElement.scrollWidth <= document.documentElement.clientWidth
```

Test string (200 characters, no spaces):

```
AAAAAAAAAABBBBBBBBBBCCCCCCCCCCDDDDDDDDDDEEEEEEEEEEFFFFFFFFFFGGGGGGGGGGHHHHHHHHHHIIIIIIIIIIJJJJJJJJJJKKKKKKKKKKLLLLLLLLLLMMMMMMMMMMNNNNNNNNNNOOOOOOOOOOPPPPPPPPPPQQQQQQQQQQRRRRRRRRRRSSSSSSSSSSTTTTTTTTTT
```

| # | Screen | State | How to trigger | Expected | Result | Screenshot file |
|---|---|---|---|---|---|---|
| 27 | `/orders/:id` | Long pickup note at 375 px | As above, on the "Pickup note" text | Text wraps; console prints `true` | PASS | — |
| 28 | `/orders/:id` | Long rejection reason at 375 px | As above, on the "Reason for rejection" text of a rejected order | Text wraps; console prints `true` | PASS | — |

## Notes

| Rows | Method used |
|---|---|
| 1–5, 7–8, 10–12, 14–18, 20 | State simulated by overriding `window.fetch` in the page, not with DevTools. Results established with the desktop app's built-in browser (Chrome 156). |
| 6, 13, 19 | Real filter and date forms. |
| 21 | Login request delayed by 4 s; it was a real, successful login. |
| 23 | Login request blocked. |
| 24, 26 | Chrome DevTools: 5000 ms latency (row 24); `/api/auth/me` blocked (row 26). |
| 27 | Existing order CB-000014, which has a 200-character pickup note with no spaces. |
| 28 | Rejection reason of order CB-000019 replaced with the 200-character test string in the DOM only; stored data unchanged. |
| 27, 28 | Measured at 375 px in a same-origin iframe. Document width was 371 px after the scrollbar, with no horizontal overflow. |

Row 20: after Retry the report shows "No orders in this period." because the default range is today. A real range (2026-11-01 to 2026-12-10) shows data.

Screenshots for rows 1, 4, 24 and 26 were taken in Chrome 158.0.8127.108 with real DevTools throttling (profile `slow5s`, 5000 ms latency: rows 1, 4 and 24) or request blocking (row 26). The screenshots for rows 1 and 4 were retaken this way after their results were first established.

Row 24's first image showed the row 4 state (customer header visible, orders list loading) instead of the session check, and was replaced.

No state was left unproduced.
