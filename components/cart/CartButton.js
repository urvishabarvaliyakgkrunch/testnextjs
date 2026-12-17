"use client";

import { useEffect, useState } from "react";
import Icon from "@/components/Icon";
import { useCart } from "./CartProvider";

export default function CartButton() {
  const { count, setOpen, bump } = useCart();
  const [pop, setPop] = useState(false);
  useEffect(() => {
    if (!bump) return;
    setPop(true);
    const t = setTimeout(() => setPop(false), 500);
    return () => clearTimeout(t);
  }, [bump]);

  return (
    <button type="button" className={`cart-btn ${pop ? "pop" : ""}`} aria-label={`Open cart, ${count} items`} onClick={() => setOpen(true)}>
      <Icon name="cart" size={22} />
      {count > 0 && <span className="cart-badge">{count > 99 ? "99+" : count}</span>}
    </button>
  );
}
