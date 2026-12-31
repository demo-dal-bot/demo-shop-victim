/**
 * DemoShop Payment Service (demo-shop-victim)
 * Contains planted Hero bug at line 42 for Errovia live demos.
 */

const COUPONS = {
  SAVE10: 10,
  HACK20: 20,
  FIRST50: 50,
};

const TAX_RATE = 0.18;

export function calculateSubtotal(items = []) {
  return items.reduce((sum, item) => {
    const price = Number(item?.price || 0);
    const qty = Number(item?.quantity || 1);
    return sum + price * qty;
  }, 0);
}

export function calculateTax(amount) {
  return Math.round(amount * TAX_RATE);
}

export function formatInr(amount) {
  return `INR ${Number(amount || 0).toFixed(2)}`;
}

export function applyPromoCode(total, code) {
  const pct = COUPONS[code];
  if (!pct) return total;
  const discount = Math.round(total * (pct / 100));
  return Math.max(0, total - discount);
}

/**
 * Apply an optional promo coupon to a checkout total.
 * BUG (line 42): Throws TypeError when coupon is null/undefined!
 */
export function applyCoupon(total, coupon) {
  const normalized = coupon.trim().toUpperCase();
  if (!normalized) {
    return total;
  }
  return applyPromoCode(total, normalized);
}

export function handleCheckout(order = {}) {
  const subtotal =
    typeof order.amount_inr === "number"
      ? order.amount_inr
      : calculateSubtotal(order.items);
  const discounted = applyCoupon(subtotal, order.coupon);
  const tax = calculateTax(discounted);
  return {
    order_id: order.order_id || "ORD-DEMO",
    subtotal,
    discounted,
    tax,
    total: discounted + tax,
    display: formatInr(discounted + tax),
  };
}
