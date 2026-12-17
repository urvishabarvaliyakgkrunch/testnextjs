import { getStripe, getStripeConfig } from "@/lib/stripe";
import { markOrderPaid, markOrderStatus } from "@/lib/orders";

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

  const session = event.data.object;
  const orderId = Number(session?.metadata?.order_id);
  if (Number.isInteger(orderId)) {
    if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
      if (session.payment_status === "paid") await markOrderPaid(orderId, session.payment_intent);
    } else if (event.type === "checkout.session.expired" || event.type === "checkout.session.async_payment_failed") {
      await markOrderStatus(orderId, event.type.includes("failed") ? "failed" : "expired");
    }
  }
  return Response.json({ received: true });
}
