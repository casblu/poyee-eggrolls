# Po Yee's Eggrolls — sample site

Static site (HTML, CSS, vanilla JS) published with GitHub Pages.

## Updating an order's status (Track your order)

Order statuses live in `orders.json`. To update one:

1. Open `orders.json` on GitHub and click the pencil (Edit).
2. Find the order by its `"order"` number. To add a new order, copy one of the entries and change the number.
3. Set `"status"` to one of: `received`, `preparing`, `frying`, `out_for_delivery` (delivery only), `ready_for_pickup` (pickup only), `delivered` (delivery only), `picked_up` (pickup only).
4. Set `"type"` to `delivery` or `pickup`, and update `"updated"` to the current time (for example `2026-12-14T12:30:00-05:00` for Eastern time).
5. Optionally set `"eta"` and `"note"` (short text), or leave them out / use `""`.
6. Commit the change. Customers see it within about a minute; the track section refreshes every 60 seconds.

**Privacy:** `orders.json` is public. Never put customer names, phone numbers, addresses, or any other personal details in it. Only the order number, type, status, times, and a short note.

`DEMO-1` (delivery) and `DEMO-2` (pickup) are demo orders for trying the tracker.

Order numbers are generated in the customer's browser when they build an order (format `PY-XXXX`). They are not stored anywhere automatically, so add the number from the customer's text or email to `orders.json` when the order comes in.
