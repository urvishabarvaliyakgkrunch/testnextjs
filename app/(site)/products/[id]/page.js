import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getProduct, listProducts } from "@/lib/products";
import ProductCard from "@/components/ProductCard";
import Icon from "@/components/Icon";
import { money } from "@/components/cart/format";
import ProductBuy from "./ProductBuy";

export async function generateMetadata({ params }) {
  const id = Number((await params).id);
  const p = Number.isInteger(id) ? await getProduct(id) : null;
  return { title: p && p.active ? p.name : "Product", description: p?.description?.slice(0, 150) || undefined };
}

async function Detail({ params }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const p = await getProduct(id);
  if (!p || !p.active) notFound();
  const related = (await listProducts({ activeOnly: true })).filter((x) => x.id !== p.id).slice(0, 4);
  const out = p.stock <= 0;
  const low = !out && p.stock <= 5;
  const cartProduct = { id: p.id, name: p.name, price: p.price, image_url: p.image_url, stock: p.stock };

  return (
    <>
      <div className="pd">
        <div className="pd-media">
          {out && <span className="badge out">Sold out</span>}
          {p.image_url ? <img src={p.image_url} alt={p.name} /> : <span className="ph big">🛍️</span>}
        </div>
        <div className="pd-info">
          <div className="eyebrow">Product</div>
          <h1>{p.name}</h1>
          <div className="pd-price">{money(p.price)}</div>
          <span className={`stock ${out ? "out" : low ? "low" : ""}`}>{out ? "Out of stock" : low ? `Only ${p.stock} left` : `In stock (${p.stock} available)`}</span>
          {p.description && <p className="pd-desc">{p.description}</p>}
          <ProductBuy product={cartProduct} />
          <ul className="perks">
            <li><Icon name="truck" size={20} /> <span><b>Delivery</b> to your address across India</span></li>
            <li><Icon name="shield" size={20} /> <span><b>Secure payment</b> powered by Stripe</span></li>
          </ul>
        </div>
      </div>

      {related.length > 0 && (
        <section className="related">
          <div className="section-head"><div><div className="eyebrow">More to love</div><h2>You may also like</h2></div></div>
          <div className="grid">{related.map((r, i) => <ProductCard key={r.id} p={r} i={i} />)}</div>
        </section>
      )}
    </>
  );
}

export default function Page({ params }) {
  return (
    <div className="container page">
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link><span>/</span><Link href="/products">Products</Link>
      </nav>
      <Suspense fallback={<div className="empty">Loading…</div>}><Detail params={params} /></Suspense>
    </div>
  );
}
