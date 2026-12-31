export function applyCoupon(total, coupon) {
  if (!coupon || typeof coupon !== 'string') {
    return total;
  }
  const code = coupon.trim().toUpperCase();
  return applyPromoCode(total, code);
}
