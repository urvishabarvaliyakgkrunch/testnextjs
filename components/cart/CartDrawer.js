"use client";

import Link from "next/link";
import Icon from "@/components/Icon";
import { useCart } from "./CartProvider";
import QtyControl from "./QtyControl";
import { money } from "./format";

const FREE_SHIPPING_NOTE = "Shipping and taxes are calculated at checkout.";

export default function CartDrawer() {
  const { items, count, subtotal, open, setOpen, setQty, remove, ready } = useCart();
  return (
    <div className={`drawer-root ${open ? "open" : ""}`} aria-hidden={!open}>
      <div className="drawer-overlay" onClick={() => setOpen(false)} />
      <aside className="drawer" role="dialog" aria-label="Shopping cart">
        <div className="drawer-head">
          <h3>Your cart <span>({count})</span></h3>
          <button type="button" className="icon-btn" aria-label="Close cart" onClick={() => setOpen(false)}><Icon name="x" size={20} /></button>
        </div>

        {items.length === 0 ? (
          <div className="drawer-empty">
            <div className="empty-ico"><Icon name="cart" size={34} /></div>
            <h4>{ready ? "Your cart is empty" : "Loading your cart…"}</h4>
            <p>Add something you like and it will show up here.</p>
            <Link href="/products" className="btn" onClick={() => setOpen(false)}>Browse products</Link>
          </div>
        ) : (
          <>
            <ul className="drawer-items">
              {items.map((i) => (
                <li key={i.id}>
                  <Link href={`/products/${i.id}`} className="di-img" onClick={() => setOpen(false)}>
                    {i.image_url ? <img src={i.image_url} alt="" /> : <span>🛍️</span>}
                  </Link>
                  <div className="di-body">
                    <Link href={`/products/${i.id}`} className="di-name" onClick={() => setOpen(false)}>{i.name}</Link>
                    <span className="di-price">{money(i.price)}</span>
                    <QtyControl small qty={i.qty} max={Math.min(i.stock, 20)} onChange={(q) => setQty(i.id, q)} />
                  </div>
                  <div className="di-side">
                    <b>{money(i.price * i.qty)}</b>
                    <button type="button" className="icon-btn danger-ico" aria-label={`Remove ${i.name}`} onClick={() => remove(i.id)}><Icon name="trash" size={17} /></button>
                  </div>
                </li>
              ))}
            </ul>
            <div className="drawer-foot">
              <div className="sub-row"><span>Subtotal</span><b>{money(subtotal)}</b></div>
              <p className="note">{FREE_SHIPPING_NOTE}</p>
              <Link href="/checkout" className="btn lg block" onClick={() => setOpen(false)}><Icon name="lock" size={18} /> Checkout</Link>
              <Link href="/cart" className="btn ghost block" onClick={() => setOpen(false)}>View cart</Link>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
