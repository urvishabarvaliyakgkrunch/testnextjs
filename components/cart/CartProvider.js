"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { syncCart } from "@/app/cart-actions";

const CartContext = createContext(null);
const KEY = "cart_v1";

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}

export default function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [bump, setBump] = useState(0);
  const loaded = useRef(false);

  // Load from localStorage, then re-validate prices and stock with the server
  useEffect(() => {
    let saved = [];
    try {
      saved = JSON.parse(localStorage.getItem(KEY) || "[]");
    } catch {}
    if (Array.isArray(saved) && saved.length) {
      setItems(saved);
      syncCart(saved.map((i) => ({ id: i.id, qty: i.qty })))
        .then((fresh) => setItems(fresh))
        .catch(() => {})
        .finally(() => setReady(true));
    } else {
      setReady(true);
    }
    loaded.current = true;
  }, []);

  useEffect(() => {
    if (!loaded.current) return;
    localStorage.setItem(KEY, JSON.stringify(items));
  }, [items]);

  // keep carts in other tabs in sync
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === KEY) {
        try { setItems(JSON.parse(e.newValue || "[]")); } catch {}
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const add = useCallback((p, qty = 1, { openCart = true } = {}) => {
    setItems((cur) => {
      const found = cur.find((i) => i.id === p.id);
      const max = Math.min(p.stock ?? 20, 20);
      if (found) return cur.map((i) => (i.id === p.id ? { ...i, qty: Math.min(i.qty + qty, max), stock: p.stock } : i));
      return [...cur, { id: p.id, name: p.name, price: p.price, image_url: p.image_url, stock: p.stock, qty: Math.min(qty, max) }];
    });
    setBump((b) => b + 1);
    if (openCart) setOpen(true);
  }, []);

  const setQty = useCallback((id, qty) => {
    setItems((cur) =>
      cur
        .map((i) => (i.id === id ? { ...i, qty: Math.min(Math.max(0, qty), i.stock, 20) } : i))
        .filter((i) => i.qty > 0)
    );
  }, []);
  const remove = useCallback((id) => setItems((cur) => cur.filter((i) => i.id !== id)), []);
  const clear = useCallback(() => setItems([]), []);

  const value = useMemo(() => {
    const count = items.reduce((s, i) => s + i.qty, 0);
    const subtotal = Math.round(items.reduce((s, i) => s + i.price * i.qty, 0) * 100) / 100;
    return { items, count, subtotal, open, setOpen, add, setQty, remove, clear, ready, bump };
  }, [items, open, add, setQty, remove, clear, ready, bump]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
