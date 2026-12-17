import { getSql } from "./db";

const COLS = `id, customer_name, email, phone, address1, address2, city, state, pincode, notes,
  total::float AS total, currency, status, fulfillment, stripe_session_id, stripe_payment_intent, created_at, paid_at`;

export const orderNumber = (id) => `#${1000 + id}`;

export async function createOrder({ customer, items, total }) {
  const sql = await getSql();
  const c = customer;
  const [o] = await sql`INSERT INTO orders (customer_name, email, phone, address1, address2, city, state, pincode, notes, total)
    VALUES (${c.name}, ${c.email}, ${c.phone}, ${c.address1}, ${c.address2}, ${c.city}, ${c.state}, ${c.pincode}, ${c.notes}, ${total})
    RETURNING id`;
  for (const it of items) {
    await sql`INSERT INTO order_items (order_id, product_id, name, price, qty, image_url)
      VALUES (${o.id}, ${it.id}, ${it.name}, ${it.price}, ${it.qty}, ${it.image_url})`;
  }
  return o.id;
}

export async function attachSession(orderId, sessionId) {
  const sql = await getSql();
  await sql`UPDATE orders SET stripe_session_id = ${sessionId} WHERE id = ${orderId}`;
}

export async function getOrder(id) {
  const sql = await getSql();
  const [o] = await sql`SELECT id, customer_name, email, phone, address1, address2, city, state, pincode, notes,
    total::float AS total, currency, status, fulfillment, stripe_session_id, stripe_payment_intent, created_at, paid_at
    FROM orders WHERE id = ${id}`;
  if (!o) return null;
  const items = await sql`SELECT id, product_id, name, price::float AS price, qty, image_url FROM order_items WHERE order_id = ${id} ORDER BY id`;
  return { ...o, items };
}

export async function listOrders({ status = "all", page = 1, pageSize = 25 } = {}) {
  const sql = await getSql();
  const [{ total }] = await sql`SELECT count(*)::int AS total FROM orders WHERE (${status} = 'all' OR status = ${status})`;
  const rows = await sql`SELECT o.id, o.customer_name, o.email, o.total::float AS total, o.status, o.fulfillment, o.created_at,
      (SELECT COALESCE(SUM(qty), 0)::int FROM order_items WHERE order_id = o.id) AS item_count
    FROM orders o WHERE (${status} = 'all' OR o.status = ${status})
    ORDER BY o.id DESC LIMIT ${pageSize} OFFSET ${(page - 1) * pageSize}`;
  return { rows, total };
}

// Idempotent: returns true only the first time an order flips to paid (and then reduces stock)
export async function markOrderPaid(orderId, paymentIntent) {
  const sql = await getSql();
  const changed = await sql`UPDATE orders SET status = 'paid', paid_at = now(), stripe_payment_intent = ${paymentIntent || null}
    WHERE id = ${orderId} AND status <> 'paid' RETURNING id`;
  if (changed.length === 0) return false;
  await sql`UPDATE products p SET stock = GREATEST(p.stock - oi.qty, 0)
    FROM order_items oi WHERE oi.order_id = ${orderId} AND oi.product_id = p.id`;
  return true;
}

export async function markOrderStatus(orderId, status) {
  const sql = await getSql();
  await sql`UPDATE orders SET status = ${status} WHERE id = ${orderId} AND status = 'pending'`;
}

export async function setFulfillment(orderId, fulfillment) {
  const sql = await getSql();
  await sql`UPDATE orders SET fulfillment = ${fulfillment} WHERE id = ${orderId}`;
}

export async function orderStats() {
  const sql = await getSql();
  const [r] = await sql`SELECT
    count(*) FILTER (WHERE status = 'paid')::int AS paid_orders,
    COALESCE(SUM(total) FILTER (WHERE status = 'paid'), 0)::float AS revenue,
    count(*) FILTER (WHERE status = 'paid' AND fulfillment = 'unfulfilled')::int AS to_ship
    FROM orders`;
  return r;
}

export async function attachPaymentIntent(orderId, paymentIntentId) {
  const sql = await getSql();
  await sql`UPDATE orders SET stripe_payment_intent = ${paymentIntentId} WHERE id = ${orderId}`;
}
