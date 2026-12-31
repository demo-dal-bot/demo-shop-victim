# demo-shop-victim

Simulated victim storefront repository used by **Errovia (On-Call Co-Pilot)** to test live crash triaging, commit diff inspection, and reviewable PR drafting.

## Planted Demo Bugs (`v1-broken-demo`)
- **`src/payment.js:42`** — `applyCoupon()` calls `coupon.trim().toUpperCase()` without checking for `null` / `undefined` (crashes checkout when no promo code is entered).
- **`src/orders.js:27`** — `sendOrderConfirmation()` calls async `getUserById(userId)` without `await`, leaving `user.email` `undefined`.

## Reset After Demo
```bash
git checkout main
git reset --hard v1-broken-demo
git push --force-with-lease origin main
```
