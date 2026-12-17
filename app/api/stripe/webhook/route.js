import { getStripe, getStripeConfig } from "@/lib/stripe";
import { getOrder, markOrderPaid, markOrderStatus } from "@/lib/orders";

// Stripe calls this after a payment finishes. Add the endpoint in the Stripe dashboard and
// paste its signing secret in Admin > Settings > Payments.
export async function POST(request) {
  const { webhook: secret } = await getStripeConfig();
  const signature = request.headers.get("stripe-signature");
  if (!secret || !signature) return new Response("Webhook not configured", { status: 400 });

  let event;
  try {
    event = (await getStripe()).webhooks.constructEvent(await request.text(), signature, secret);
  } catch (e) {
    return new Response(`Invalid signature: ${e.message}`, { status: 400 });
  }

  const pi = event.data.object;
  const orderId = Number(pi?.metadata?.order_id);
  if (Number.isInteger(orderId)) {
    if (event.type === "payment_intent.succeeded") {
      const order = await getOrder(orderId);
      // only trust the payment if it matches this order and amount
      if (order && order.stripe_payment_intent === pi.id && pi.amount === Math.round(order.total * 100)) {
        await markOrderPaid(orderId, pi.id);
      }
    } else if (event.type === "payment_intent.payment_failed") {
      await markOrderStatus(orderId, "failed");
    } else if (event.type === "payment_intent.canceled") {
      await markOrderStatus(orderId, "expired");
    }
  }
  return Response.json({ received: true });
}
