import Link from "next/link";
import AddToCart from "@/components/cart/AddToCart";
import { money } from "@/components/cart/format";

export default function ProductCard({ p, i = 0 }) {
  const isNew = Date.now() - new Date(p.created_at).getTime() < 14 * 24 * 3600 * 1000;
  const out = p.stock <= 0;
  const low = !out && p.stock <= 5;
  const cartProduct = { id: p.id, name: p.name, price: p.price, image_url: p.image_url, stock: p.stock };
  return (
    <article className="pcard" data-reveal style={{ "--s": i % 4 }}>
      <Link href={`/products/${p.id}`} className="pcard-media" aria-label={p.name}>
        {out ? <span className="badge out">Sold out</span> : isNew ? <span className="badge">New</span> : null}
        {p.image_url ? <img src={p.image_url} alt={p.name} loading="lazy" /> : <span className="ph">🛍️</span>}
        <div className="pcard-price"><span className="price">{money(p.price)}</span></div>
      </Link>
      <div className="pcard-body">
        <h3><Link href={`/products/${p.id}`}>{p.name}</Link></h3>
        {p.description && <p>{p.description}</p>}
        <div className={`meter ${out ? "out" : low ? "low" : ""}`}>
          <div className="meter-top"><span>Availability</span><b>{out ? "Out of stock" : low ? `Only ${p.stock} left` : "In stock"}</b></div>
        </div>
        <div className="pcard-actions">
          <AddToCart product={cartProduct} className="grow" />
          <Link href={`/products/${p.id}`} className="view-btn" aria-label={`View ${p.name}`}>→</Link>
        </div>
      </div>
    </article>
  );
}
