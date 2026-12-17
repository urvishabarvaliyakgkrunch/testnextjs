"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { getProductsByIds } from "@/lib/products";
import { createOrder, attachSession, markOrderStatus } from "@/lib/orders";
import { getStripe, stripeConfigured } from "@/lib/stripe";

const str = (fd, k, max) => String(fd.get(k) || "").trim().slice(0, max);

async function siteOrigin() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  const h = await headers();
  const host = h.get("x-forwarded-host") || h.get("host");
  const proto = h.get("x-forwarded-proto") || (host?.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

export async function createCheckout(prevState, formData) {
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
  if (!(await stripeConfigured())) return { error: "Online payment is not set up yet. Please try again later.", values };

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

  const origin = await siteOrigin();
  const orderId = await createOrder({ customer, items: lines, total });

  let url;
  try {
    const stripe = await getStripe();
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: customer.email,
      client_reference_id: String(orderId),
      metadata: { order_id: String(orderId) },
      payment_intent_data: { metadata: { order_id: String(orderId) } },
      line_items: lines.map((l) => ({
        quantity: l.qty,
        price_data: {
          currency: "inr",
          unit_amount: Math.round(l.price * 100),
          product_data: {
            name: l.name,
            ...(l.image_url && /^https:\/\//.test(l.image_url) ? { images: [l.image_url] } : {}),
          },
        },
      })),
      success_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/cart`,
    });
    await attachSession(orderId, session.id);
    url = session.url;
  } catch (e) {
    console.error("Stripe error:", e.message);
    await markOrderStatus(orderId, "failed");
    return { error: "We could not start the payment. Please try again in a moment.", values };
  }
  redirect(url);
}
