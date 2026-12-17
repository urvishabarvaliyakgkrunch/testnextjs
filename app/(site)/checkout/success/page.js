import Link from "next/link";
import { Suspense } from "react";
import { getStripe, stripeConfigured } from "@/lib/stripe";
import { getOrder, markOrderPaid, orderNumber } from "@/lib/orders";
import ClearCart from "@/components/cart/ClearCart";
import Icon from "@/components/Icon";
import { money } from "@/components/cart/format";

export const metadata = { title: "Order confirmation", robots: { index: false } };

async function Result({ searchParams }) {
  const sp = await searchParams;
  const piId = typeof sp.payment_intent === "string" ? sp.payment_intent : "";
  if (!/^pi_[A-Za-z0-9_]+$/.test(piId) || !(await stripeConfigured())) {
    return <div className="empty">We couldn&apos;t find your order. <Link href="/products">Continue shopping</Link></div>;
  }

  let pi;
  try {
    pi = await (await getStripe()).paymentIntents.retrieve(piId);
  } catch {
    return <div className="empty">We couldn&apos;t verify this payment. If you were charged, please contact us.</div>;
  }
  const orderId = Number(pi.metadata?.order_id);
  let order = Number.isInteger(orderId) ? await getOrder(orderId) : null;
  if (!order || order.stripe_payment_intent !== pi.id || pi.amount !== Math.round(order.total * 100)) {
    return <div className="empty">We couldn&apos;t match this payment to an order. Please contact us with your receipt.</div>;
  }

  if (pi.status === "succeeded" && order.status !== "paid") {
    await markOrderPaid(order.id, pi.id);
    order = await getOrder(order.id);
  }

  if (pi.status === "processing") {
    return (
      <div className="empty big-empty">
        <div className="empty-ico warn"><Icon name="orders" size={36} /></div>
        <h3>Payment is processing</h3>
        <p>Order {orderNumber(order.id)} is being confirmed by your bank. We&apos;ll email you once it goes through.</p>
        <Link href="/products" className="btn lg">Continue shopping</Link>
      </div>
    );
  }

  if (order.status !== "paid") {
    return (
      <div className="empty big-empty">
        <div className="empty-ico warn"><Icon name="orders" size={36} /></div>
        <h3>Payment not completed</h3>
        <p>Your order {orderNumber(order.id)} has not been paid. You have not been charged.</p>
        <Link href="/checkout" className="btn lg">Try again</Link>
      </div>
    );
  }

  return (
    <div className="success-card">
      <ClearCart />
      <div className="tick"><Icon name="check" size={40} /></div>
      <h2>Thank you, {order.customer_name.split(" ")[0]}!</h2>
      <p className="lead">Your payment was successful. Order <b>{orderNumber(order.id)}</b> is confirmed. A receipt has been sent to <b>{order.email}</b>.</p>

      <div className="success-grid">
        <div>
          <h4>Items</h4>
          <ul className="sum-items">
            {order.items.map((i) => (
              <li key={i.id}>
                <span className="si-img">{i.image_url ? <img src={i.image_url} alt="" /> : "🛍️"}<em>{i.qty}</em></span>
                <span className="si-name">{i.name}</span>
                <b>{money(i.price * i.qty)}</b>
              </li>
            ))}
          </ul>
          <div className="sum-row total"><span>Total paid</span><b>{money(order.total)}</b></div>
        </div>
        <div>
          <h4>Delivering to</h4>
          <address>
            {order.customer_name}<br />
            {order.address1}{order.address2 ? `, ${order.address2}` : ""}<br />
            {order.city}, {order.state} {order.pincode}<br />
            {order.phone}
          </address>
        </div>
      </div>
      <Link href="/products" className="btn lg">Continue shopping</Link>
    </div>
  );
}

export default function Page({ searchParams }) {
  return (
    <div className="container page">
      <Suspense fallback={<div className="skeleton" style={{ height: 240, borderRadius: 16 }} />}>
        <Result searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
