"use client";

import { useState } from "react";
import Icon from "@/components/Icon";
import { useCart } from "./CartProvider";

// product: { id, name, price, image_url, stock }
export default function AddToCart({ product, qty = 1, className = "", label = "Add to cart", buyNow = false }) {
  const { add, items } = useCart();
  const [done, setDone] = useState(false);
  const inCart = items.find((i) => i.id === product.id)?.qty || 0;
  const out = product.stock <= 0;
  const maxed = inCart >= Math.min(product.stock, 20);

  function onClick() {
    if (out || maxed) return;
    add(product, qty, { openCart: !buyNow });
    if (buyNow) {
      window.location.href = "/checkout";
      return;
    }
    setDone(true);
    setTimeout(() => setDone(false), 1400);
  }

  return (
    <button type="button" className={`add-btn ${done ? "done" : ""} ${className}`} disabled={out || maxed} onClick={onClick}>
      {out ? "Out of stock" : maxed ? "Max in cart" : done ? <><Icon name="check" size={18} /> Added</> : <><Icon name="cart" size={18} /> {label}</>}
    </button>
  );
}
