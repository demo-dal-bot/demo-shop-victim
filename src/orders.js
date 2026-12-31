export async function sendOrderConfirmation(userId) {
  const user = await getUserById(userId);
  if (!user?.email) throw new Error('User email not found');
  return user.email.toLowerCase();
}
