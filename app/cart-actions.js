"use server";

import { getProductsByIds } from "@/lib/products";

// Re-validates a client-side cart against the database (prices, stock, availability).
export async function syncCart(items) {
  const wanted = Array.isArray(items) ? items.slice(0, 50) : [];
  const ids = [...new Set(wanted.map((i) => Number(i?.id)).filter((n) => Number.isInteger(n) && n > 0))];
  if (ids.length === 0) return [];
  const products = await getProductsByIds(ids);
  const byId = new Map(products.map((p) => [p.id, p]));
  const out = [];
  for (const it of wanted) {
    const p = byId.get(Number(it.id));
    if (!p || !p.active || p.stock <= 0) continue;
    const qty = Math.min(Math.max(1, Math.floor(Number(it.qty) || 1)), p.stock, 20);
    out.push({ id: p.id, name: p.name, price: p.price, image_url: p.image_url, stock: p.stock, qty });
  }
  return out;
}
