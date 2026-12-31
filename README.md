# demo-shop-victim

Simulated victim storefront repository used by **Errovia** and **Demo-Dull-Bot** to test live crash triaging, code scanning, issue generation, commit diff inspection, and reviewable PR drafting.

## DropMart Demo Shop (`shop/`)
A standalone, runnable shopping UI (`shop/index.html`, `shop/styles.css`, `shop/shop.js`) with intentional bugs, XSS/state hazards, validation gaps, and accessibility inconsistencies for **Demo-Dull-Bot** to analyze.

Open `shop/index.html` locally in a browser or deploy `shop/` separately to run it as its own demo website.

## Planted Demo Bugs (`v1-broken-demo`)
- **`src/payment.js:42`** — `applyCoupon()` calls `coupon.trim().toUpperCase()` without checking for `null` / `undefined` (crashes checkout when no promo code is entered).
- **`src/orders.js:27`** — `sendOrderConfirmation()` calls async `getUserById(userId)` without `await`, leaving `user.email` `undefined`.

## Reset After Demo
```bash
git checkout main
git reset --hard v1-broken-demo
git push --force-with-lease origin main
```
