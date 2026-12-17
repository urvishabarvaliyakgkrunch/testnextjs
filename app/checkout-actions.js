"use server";

import { getProductsByIds } from "@/lib/products";
import { createOrder, attachPaymentIntent, getOrder, markOrderStatus } from "@/lib/orders";
import { getStripe, getStripeConfig } from "@/lib/stripe";

const str = (fd, k, max) => String(fd.get(k) || "").trim().slice(0, max);

// Step 1 of checkout: validate details + cart, create the order and a Stripe PaymentIntent.
// The card itself is typed into Stripe's secure fields in the browser, never sent to this server.
export async function createPaymentIntent(prevState, formData) {
  const customer = {
    name: str(formData, "name", 120),
    email: str(formData, "email", 200),
    phone: str(formData, "phone", 30),
    address1: str(formData, "address1", 200),
    address2: str(formData, "address2", 200),
    city: str(formData, "city", 100),
    state: str(formData, "state", 100),
    pincode: str(formData, "pincode", 12),
    notes: str(formData, "notes", 500),
  };
  const values = { ...customer };

  if (!customer.name) return { error: "Please enter your name.", values };
  if (!/^\S+@\S+\.\S+$/.test(customer.email)) return { error: "Please enter a valid email.", values };
  if (!/^[0-9+\-\s()]{8,20}$/.test(customer.phone)) return { error: "Please enter a valid phone number.", values };
  if (!customer.address1 || !customer.city || !customer.state) return { error: "Please complete your delivery address.", values };
  if (!/^[0-9]{6}$/.test(customer.pincode)) return { error: "Pincode must be 6 digits.", values };

  const cfg = await getStripeConfig();
  if (!cfg.secret || !cfg.publishable) return { error: "Online payment is not set up yet. Please try again later.", values };
  if (cfg.mode && cfg.publishableMode && cfg.mode !== cfg.publishableMode) {
    return { error: "Payment keys are misconfigured (test and live keys are mixed). Please contact the store.", values };
  }

  // Cart comes from the browser, so prices and stock are always re-read from the database
  let raw = [];
  try {
    raw = JSON.parse(String(formData.get("items") || "[]"));
  } catch {}
  const wanted = (Array.isArray(raw) ? raw : []).slice(0, 50);
  const ids = [...new Set(wanted.map((i) => Number(i?.id)).filter((n) => Number.isInteger(n) && n > 0))];
  if (ids.length === 0) return { error: "Your cart is empty.", values };

  const products = await getProductsByIds(ids);
  const byId = new Map(products.map((p) => [p.id, p]));
  const lines = [];
  for (const it of wanted) {
    const p = byId.get(Number(it.id));
    const qty = Math.floor(Number(it.qty));
    if (!p || !p.active) return { error: "An item in your cart is no longer available. Please review your cart.", values };
    if (!(qty >= 1 && qty <= 20)) return { error: "Invalid quantity in cart.", values };
    if (qty > p.stock) return { error: `Only ${p.stock} of "${p.name}" left in stock. Please update your cart.`, values };
    lines.push({ id: p.id, name: p.name, price: p.price, image_url: p.image_url, qty });
  }
  const total = Math.round(lines.reduce((s, l) => s + l.price * l.qty, 0) * 100) / 100;
  if (total < 1) return { error: "Order total is too low.", values };

  const orderId = await createOrder({ customer, items: lines, total });
  try {
    const stripe = await getStripe();
    const pi = await stripe.paymentIntents.create({
      amount: Math.round(total * 100),
      currency: "inr",
      automatic_payment_methods: { enabled: true },
      receipt_email: customer.email,
      description: `Order #${1000 + orderId}`,
      metadata: { order_id: String(orderId) },
      shipping: {
        name: customer.name,
        phone: customer.phone,
        address: { line1: customer.address1, line2: customer.address2 || undefined, city: customer.city, state: customer.state, postal_code: customer.pincode, country: "IN" },
      },
    });
    await attachPaymentIntent(orderId, pi.id);
    return { clientSecret: pi.client_secret, paymentIntentId: pi.id, orderId, total, values };
  } catch (e) {
    console.error("Stripe error:", e.message);
    await markOrderStatus(orderId, "failed");
    return { error: "We could not start the payment. Please try again in a moment.", values };
  }
}

// "Edit details" after step 1: drop the unpaid order and its PaymentIntent
export async function cancelPaymentAttempt(orderId, paymentIntentId) {
  const id = Number(orderId);
  if (!Number.isInteger(id) || typeof paymentIntentId !== "string") return;
  const order = await getOrder(id);
  if (!order || order.status !== "pending" || order.stripe_payment_intent !== paymentIntentId) return;
  try {
    await (await getStripe()).paymentIntents.cancel(paymentIntentId);
  } catch {}
  await markOrderStatus(id, "expired");
}
