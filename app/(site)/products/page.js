import { Suspense } from "react";
import ProductCard from "@/components/ProductCard";
import { CardSkeletons } from "@/components/Skeletons";
import { listProducts } from "@/lib/products";

export const metadata = { title: "Products" };

const SORTS = {
  new: ["Newest", (a, b) => new Date(b.created_at) - new Date(a.created_at)],
  low: ["Price: low to high", (a, b) => a.price - b.price],
  high: ["Price: high to low", (a, b) => b.price - a.price],
  name: ["Name A–Z", (a, b) => a.name.localeCompare(b.name)],
};

async function Items({ searchParams }) {
  const sp = await searchParams;
  const q = String(sp.q || "").trim().slice(0, 80);
  const sort = SORTS[sp.sort] ? sp.sort : "new";
  let items = await listProducts({ activeOnly: true });
  if (q) {
    const needle = q.toLowerCase();
    items = items.filter((p) => p.name.toLowerCase().includes(needle) || p.description.toLowerCase().includes(needle));
  }
  items = [...items].sort(SORTS[sort][1]);

  return (
    <>
      <form className="shop-bar" role="search">
        <input name="q" defaultValue={q} placeholder="Search products…" aria-label="Search products" />
        <select name="sort" defaultValue={sort} aria-label="Sort products">
          {Object.entries(SORTS).map(([k, [label]]) => <option key={k} value={k}>{label}</option>)}
        </select>
        <button>Search</button>
        <span className="result-count">{items.length} {items.length === 1 ? "product" : "products"}</span>
      </form>
      {items.length === 0 ? (
        <div className="empty">{q ? `No products match "${q}".` : "Products are coming soon."}</div>
      ) : (
        <div className="grid">{items.map((p, i) => <ProductCard key={p.id} p={p} i={i} />)}</div>
      )}
    </>
  );
}

export default function Page({ searchParams }) {
  return (
    <div className="container page">
      <div className="eyebrow">Shop</div>
      <h1 className="page-title">All products</h1>
      <p className="page-sub">Everything we have available right now.</p>
      <Suspense fallback={<CardSkeletons n={4} />}><Items searchParams={searchParams} /></Suspense>
    </div>
  );
}
