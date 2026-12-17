"use client";

import Link from "next/link";
import { useActionState, useEffect, useState, useTransition } from "react";
import Icon from "@/components/Icon";
import { useCart } from "@/components/cart/CartProvider";
import { money } from "@/components/cart/format";
import { createPaymentIntent, cancelPaymentAttempt } from "@/app/checkout-actions";
import PaymentStep from "./PaymentStep";

export default function CheckoutView({ publishableKey }) {
  const { items, subtotal, count, ready } = useCart();
  const [state, action, pending] = useActionState(createPaymentIntent, null);
  const [editing, setEditing] = useState(false);
  const [cancelling, startCancel] = useTransition();
  const v = state?.values ?? {};

  // a fresh PaymentIntent means we are back on the payment step
  useEffect(() => setEditing(false), [state?.clientSecret]);

  if (!ready) return <div className="skeleton" style={{ height: 240, borderRadius: 16 }} />;
  if (items.length === 0) {
    return (
      <div className="empty big-empty">
        <div className="empty-ico"><Icon name="cart" size={38} /></div>
        <h3>Your cart is empty</h3>
        <p>Add a product to continue to checkout.</p>
        <Link href="/products" className="btn lg">Browse products</Link>
      </div>
    );
  }

  const paying = Boolean(state?.clientSecret) && !editing;

  const summary = (
    <aside className="summary">
      <h3>Order summary</h3>
      <ul className="sum-items">
        {items.map((i) => (
          <li key={i.id}>
            <span className="si-img">{i.image_url ? <img src={i.image_url} alt="" /> : "🛍️"}<em>{i.qty}</em></span>
            <span className="si-name">{i.name}</span>
            <b>{money(i.price * i.qty)}</b>
          </li>
        ))}
      </ul>
      <div className="sum-row"><span>Items ({count})</span><span>{money(subtotal)}</span></div>
      <div className="sum-row"><span>Shipping</span><span>Free</span></div>
      <div className="sum-row total"><span>Total</span><b>{money(subtotal)}</b></div>
      {!paying && (
        <>
          <button form="details-form" className="btn lg block" disabled={pending || !publishableKey}>
            {pending ? "Preparing payment…" : <>Continue to payment <span aria-hidden>→</span></>}
          </button>
          {!publishableKey && <p className="err">Online payment is not set up yet.</p>}
          {state?.error && <p className="err">{state.error}</p>}
        </>
      )}
      <Link href="/cart" className="more-link center">← Back to cart</Link>
    </aside>
  );

  if (paying) {
    return (
      <div className="cart-layout checkout">
        <div className="co-form">
          <section className="co-card done-card">
            <h3><span><Icon name="check" size={16} /></span> Details</h3>
            <div className="done-grid">
              <div><small>Contact</small><p>{v.name}<br />{v.email}<br />{v.phone}</p></div>
              <div><small>Delivering to</small><p>{v.address1}{v.address2 ? `, ${v.address2}` : ""}<br />{v.city}, {v.state} {v.pincode}</p></div>
            </div>
            <button
              type="button"
              className="link-btn"
              disabled={cancelling}
              onClick={() => startCancel(async () => { await cancelPaymentAttempt(state.orderId, state.paymentIntentId); setEditing(true); })}
            >
              Edit details
            </button>
          </section>

          <section className="co-card">
            <h3><span>3</span> Payment</h3>
            <PaymentStep publishableKey={publishableKey} clientSecret={state.clientSecret} total={state.total} />
          </section>
        </div>
        {summary}
      </div>
    );
  }

  return (
    <div className="cart-layout checkout">
      <form id="details-form" action={action} className="co-form">
        <input type="hidden" name="items" value={JSON.stringify(items.map((i) => ({ id: i.id, qty: i.qty })))} />

        <section className="co-card">
          <h3><span>1</span> Contact</h3>
          <div className="two">
            <label>Full name<input name="name" required maxLength={120} autoComplete="name" defaultValue={v.name || ""} /></label>
            <label>Phone<input name="phone" type="tel" required maxLength={20} autoComplete="tel" defaultValue={v.phone || ""} /></label>
          </div>
          <label>Email<input name="email" type="email" required maxLength={200} autoComplete="email" defaultValue={v.email || ""} /></label>
        </section>

        <section className="co-card">
          <h3><span>2</span> Delivery address</h3>
          <label>Address line 1<input name="address1" required maxLength={200} autoComplete="address-line1" defaultValue={v.address1 || ""} /></label>
          <label>Address line 2 (optional)<input name="address2" maxLength={200} autoComplete="address-line2" defaultValue={v.address2 || ""} /></label>
          <div className="three">
            <label>City<input name="city" required maxLength={100} autoComplete="address-level2" defaultValue={v.city || ""} /></label>
            <label>State<input name="state" required maxLength={100} autoComplete="address-level1" defaultValue={v.state || ""} /></label>
            <label>Pincode<input name="pincode" required inputMode="numeric" pattern="[0-9]{6}" maxLength={6} autoComplete="postal-code" defaultValue={v.pincode || ""} /></label>
          </div>
          <label>Order notes (optional)<textarea name="notes" rows={3} maxLength={500} defaultValue={v.notes || ""} /></label>
        </section>

        <section className="co-card muted-card">
          <h3><span>3</span> Payment</h3>
          <p className="pay-note"><Icon name="lock" size={18} /> Next you&apos;ll enter your card details right here on this page, in secure Stripe fields. We never see or store your card number.</p>
        </section>
      </form>
      {summary}
    </div>
  );
}
