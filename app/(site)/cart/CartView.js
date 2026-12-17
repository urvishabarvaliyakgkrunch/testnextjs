"use client";

import Link from "next/link";
import Icon from "@/components/Icon";
import { useCart } from "@/components/cart/CartProvider";
import QtyControl from "@/components/cart/QtyControl";
import { money } from "@/components/cart/format";

export default function CartView() {
  const { items, subtotal, count, setQty, remove, ready } = useCart();

  if (!ready) return <div className="skeleton" style={{ height: 200, borderRadius: 16 }} />;
  if (items.length === 0) {
    return (
      <div className="empty big-empty">
        <div className="empty-ico"><Icon name="cart" size={38} /></div>
        <h3>Your cart is empty</h3>
        <p>Looks like you haven&apos;t added anything yet.</p>
        <Link href="/products" className="btn lg">Start shopping</Link>
      </div>
    );
  }

  return (
    <div className="cart-layout">
      <div className="cart-list">
        {items.map((i) => (
          <article key={i.id} className="cart-row">
            <Link href={`/products/${i.id}`} className="cr-img">{i.image_url ? <img src={i.image_url} alt="" /> : <span>🛍️</span>}</Link>
            <div className="cr-main">
              <Link href={`/products/${i.id}`} className="cr-name">{i.name}</Link>
              <span className="cr-unit">{money(i.price)} each</span>
              <div className="cr-controls">
                <QtyControl qty={i.qty} max={Math.min(i.stock, 20)} onChange={(q) => setQty(i.id, q)} />
                <button type="button" className="link-btn" onClick={() => remove(i.id)}><Icon name="trash" size={16} /> Remove</button>
              </div>
            </div>
            <b className="cr-total">{money(i.price * i.qty)}</b>
          </article>
        ))}
      </div>

      <aside className="summary">
        <h3>Order summary</h3>
        <div className="sum-row"><span>Items ({count})</span><span>{money(subtotal)}</span></div>
        <div className="sum-row"><span>Shipping</span><span>Free</span></div>
        <div className="sum-row total"><span>Total</span><b>{money(subtotal)}</b></div>
        <Link href="/checkout" className="btn lg block"><Icon name="lock" size={18} /> Proceed to checkout</Link>
        <Link href="/products" className="more-link center">← Continue shopping</Link>
        <p className="secure-note"><Icon name="shield" size={16} /> Secure checkout with Stripe</p>
      </aside>
    </div>
  );
}
