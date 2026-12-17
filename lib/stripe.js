import "server-only";
import Stripe from "stripe";
import { getSettings } from "./settings";
import { decryptSecret } from "./secret";

let client;
let clientKey;

// Keys come from Admin > Settings > Payments (stored encrypted). Environment variables still work as a fallback.
export async function getStripeConfig() {
  let s = {};
  try {
    s = await getSettings();
  } catch {}
  const dbSecret = decryptSecret(s.stripe_secret_key);
  const dbWebhook = decryptSecret(s.stripe_webhook_secret);
  const secret = dbSecret || process.env.STRIPE_SECRET_KEY || "";
  const publishable = s.stripe_publishable_key || process.env.STRIPE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || "";
  const webhook = dbWebhook || process.env.STRIPE_WEBHOOK_SECRET || "";
  return {
    secret,
    publishable,
    publishableMode: publishable.startsWith("pk_live_") ? "live" : publishable ? "test" : null,
    webhook,
    secretSource: dbSecret ? "admin" : secret ? "env" : "none",
    webhookSource: dbWebhook ? "admin" : webhook ? "env" : "none",
    mode: secret.startsWith("sk_live_") || secret.startsWith("rk_live_") ? "live" : secret ? "test" : null,
  };
}

export async function stripeConfigured() {
  return Boolean((await getStripeConfig()).secret);
}

export async function getStripe() {
  const { secret } = await getStripeConfig();
  if (!secret) throw new Error("Payments are not configured yet. Add your Stripe key in Admin > Settings > Payments.");
  if (!client || clientKey !== secret) {
    client = new Stripe(secret);
    clientKey = secret;
  }
  return client;
}
