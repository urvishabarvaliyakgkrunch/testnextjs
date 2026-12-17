"use client";

import Link from "next/link";
import { useActionState } from "react";
import Icon from "@/components/Icon";
import { useCart } from "@/components/cart/CartProvider";
import { money } from "@/components/cart/format";
import { createCheckout } from "@/app/checkout-actions";

export default function CheckoutView() {
  const { items, subtotal, count, ready } = useCart();
  const [state, action, pending] = useActionState(createCheckout, null);
  const v = state?.values ?? {};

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

  return (
    <form action={action} className="cart-layout checkout">
      <input type="hidden" name="items" value={JSON.stringify(items.map((i) => ({ id: i.id, qty: i.qty })))} />

      <div className="co-form">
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

        <section className="co-card">
          <h3><span>3</span> Payment</h3>
          <p className="pay-note"><Icon name="lock" size={18} /> You&apos;ll be redirected to Stripe&apos;s secure page to pay by card or UPI. We never see or store your card details.</p>
        </section>
      </div>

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
        <button className="btn lg block" disabled={pending}>{pending ? "Redirecting to Stripe…" : <><Icon name="lock" size={18} /> Pay {money(subtotal)}</>}</button>
        {state?.error && <p className="err">{state.error}</p>}
        <Link href="/cart" className="more-link center">← Back to cart</Link>
      </aside>
    </form>
  );
}
