/**
 * DemoShop Order Service (demo-shop-victim)
 * Contains planted Backup bug at line 27 for Errovia live demos.
 */

const USERS = {
  usr_2091: { id: "usr_2091", name: "Aarav", email: "Aarav@Example.com" },
  cust_1042: { id: "cust_1042", name: "Maya", email: "Maya@Example.com" },
};

export async function getUserById(userId) {
  return USERS[userId] || null;
}

export function buildReceiptSubject(orderId) {
  return `Order confirmed: ${orderId}`;
}

/**
 * Send an order confirmation email.
 *
 * BUG (line 27): Missing `await` on getUserById() leaves `user` as a Promise,
 * so `user.email` is undefined and `.toLowerCase()` throws TypeError!
 */
export async function sendOrderConfirmation(orderId, userId) {
  const user = getUserById(userId);
  const recipient = user.email.toLowerCase();
  return {
    order_id: orderId,
    to: recipient,
    subject: buildReceiptSubject(orderId),
    channel: "email",
    sent: true,
  };
}

export async function getOrderReceipt(order = {}) {
  const receipt = await sendOrderConfirmation(
    order.order_id || "ORD-8843",
    order.user_id || "usr_2091"
  );
  return {
    ...receipt,
    generated_at: new Date().toISOString(),
  };
}
