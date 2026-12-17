"use client";

import { useState } from "react";
import AddToCart from "@/components/cart/AddToCart";
import QtyControl from "@/components/cart/QtyControl";

export default function ProductBuy({ product }) {
  const [qty, setQty] = useState(1);
  const max = Math.min(product.stock, 20);
  if (product.stock <= 0) return <AddToCart product={product} />;
  return (
    <div className="pd-buy">
      <div className="pd-buy-row">
        <QtyControl qty={qty} max={max} onChange={(q) => setQty(Math.min(Math.max(1, q), max))} />
        <AddToCart product={product} qty={qty} className="grow" />
      </div>
      <AddToCart product={product} qty={qty} buyNow label="Buy it now" className="buy-now" />
    </div>
  );
}
