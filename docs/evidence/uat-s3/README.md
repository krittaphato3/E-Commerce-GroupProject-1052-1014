# Partner UAT re-test — Sprint 3, deployed release

| Item | Value |
|---|---|
| Tester | Alongkorn Kaewprom (อลงกรณ์ แก้วพรหม), student ID 67070501050 |
| Tester team | yark-non (partner team TH-021 of our team, TH-009) |
| Date and time | 2026-12-11, 16:51 to about 17:35 (UTC+7) |
| Build / version | `36f28c4` on the Cloud Run demo, shown by `GET /api/health` and the page footer |
| URL | <https://toktickit-lchsspl3sa-as.a.run.app/> |
| Accounts used | Customer 1 (Alice Customer) and Operator 1 (Staff Operator 1). F-13 used only the fake email `uat-throttle-test@campusbites.test` |
| Scope | FND-01, FND-02, CR-01, F-09, F-10, F-11, F-12, F-13 |
| Result | **8 of 8 cases PASS. No defect found** |
| Source | [`UAT-report-yark-non.docx`](UAT-report-yark-non.docx), the tester's report. This page is a summary of it |

**Caveat.** This UAT ran **before** the LOAD-02 run of 2026-12-12
([`../nfr05-s3/README.md`](../nfr05-s3/README.md)), which added about 5,830 synthetic orders to the
demo database. It therefore does not cover the data state after LOAD-02.

## 1. Results

| Case | Expected | Actual | Result | Screenshots |
|---|---|---|---|---|
| FND-01 (long text) | A 200-character unbroken pickup note wraps inside the container on desktop and at about 375 px, with no horizontal overflow | Order CB-000028. At 1280, 661 and 375 px the page scroll width equalled the window width and the note wrapped inside the container | PASS | [1280 px](uat-02-FND-01-1280px.jpg), [661 px](uat-03-FND-01-661px.jpg), [375 px](uat-04-FND-01-375px.jpg) |
| FND-02 (`409 ITEM_UNAVAILABLE`) | 409 shown; cart and note stay; menu availability refreshes in place | "Thai Iced Tea is not available." Cart and note "UAT FND-02 note must stay" kept; Thai Iced Tea changed to "Sold out" without a reload | PASS | [after Place order](uat-05-FND-02.jpg) |
| CR-01 (quantity cap) | Cap per item is floor(stock/2), at most 5. `409 QUANTITY_LIMIT_EXCEEDED` lowers only that item | With stock 28, 25, 28 and 45 the menu cap was 5 on all four. After the Operator set Fried Rice stock to 5: "You can order at most 2 of Fried Rice with Egg in one order."; Fried Rice went from 4 to 2, Thai Iced Tea stayed 1 | PASS | [menu cap](uat-06-CR-01-menu-cap.jpg), [409](uat-07-CR-01-409.jpg) |
| F-09 (reject with reason) | Customer sees `REJECTED` and the reason | CB-000029 shows Rejected and "UAT reject reason test"; history "Pending → Rejected" by OPERATOR | PASS | [customer view](uat-08-F-09.jpg) |
| F-10 (search and filter) | Filter by order number, status and date range | Number CB-000030: one row. Status Cancelled: 4 orders; Rejected: 4 orders. Date 2026-12-11 to 2026-12-11: CB-000028, 029, 030 | PASS | [order number filter](uat-12-F-10.jpg) |
| F-11 (sales report) | Totals match the orders | 2026-11-01 to 2026-12-11: Pending 8, Accepted 2, Completed 2, Cancelled 4, Rejected 4, equal to the order list (20 orders). 2 paid orders, ฿90.00 (CB-000017 ฿30 + CB-000026 ฿60). For 2026-12-11 only: total ฿0.00, because the only paid order that day was refunded | PASS | [report](uat-13-F-11.jpg) |
| F-12 (cancel and refund, incl. stock restore) | Order `CANCELLED`, payment `REFUNDED`, stock restored | Run 1, CB-000030: Accepted and Paid, then Cancelled and Refunded. Run 2, CB-000031 (Green Curry x1): stock 25 before ordering, 24 after ordering, 25 after the Operator cancelled the paid order; Cancelled and Refunded | PASS | [CB-000030](uat-09-F-12-CB-000030.jpg), [CB-000031 before cancel](uat-10-F-12-CB-000031-before-cancel.jpg), [stock 25](uat-11-F-12-stock-25.jpg) |
| F-13 (login throttle) | The 6th consecutive failed login returns 429 | Attempts 1 to 5: 401 `INVALID_CREDENTIALS`. Attempt 6: 429 `TOO_MANY_ATTEMPTS`, "Too many failed login attempts. Try again later." | PASS | [login page](uat-14-F-13.jpg) |

The version check is shown in [`uat-01-health.jpg`](uat-01-health.jpg) (text enlarged on screen by the
tester; content unchanged). The screenshots are the images embedded in the report.

## 2. Observations (not failures)

1. **Mango Sticky Rice with stock 1 can still be ordered.** floor(1/2) = 0, but Add is enabled and +
   is disabled. This is by design: the CR-01 cap is `min(5, max(1, floor(stockQty / 2)))`, so the
   minimum is 1 while the item is in stock. The tester did not place this order.
2. **Operator cancel needs a confirmation.** After "Cancel order" the Operator must also press
   "Yes, cancel"; the order is not cancelled before that.
3. **Role check.** A logged-in Operator who opened a Customer page (`/orders`) got the 403 page. This
   was noted in the tester's session notes and is not part of the report file.

## 3. Test data left in the demo system

| Order | State | From |
|---|---|---|
| CB-000028 | Pending (Basil Pork Rice x1 with the 200-character note) | FND-01 |
| CB-000029 | Rejected | F-09 |
| CB-000030 | Cancelled and Refunded | F-12 run 1 |
| CB-000031 | Cancelled and Refunded | F-12 run 2 |

Fried Rice stock (28) and Thai Iced Tea (Enabled) were put back. Stock used by CB-000028 and
CB-000029 was not adjusted by the tester.

## 4. Limits

Only the listed cases were tested. Other features and the Customer 2 and Operator 2 accounts were
not tested. Payment is the application's simulated payment.
