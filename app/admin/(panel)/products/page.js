import Link from "next/link";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth";
import { listProducts } from "@/lib/products";
import { removeProduct } from "@/app/admin-content-actions";

export const metadata = { title: "Products" };

export default function Page() {
  return <Suspense fallback={<p>Loading...</p>}><Products /></Suspense>;
}

async function Products() {
  const [, items] = await Promise.all([requireAdmin(), listProducts()]);
  return (
    <>
      <div className="head">
        <h1>Products ({items.length})</h1>
        <Link className="btn" href="/admin/products/new">+ New product</Link>
      </div>
      <table>
        <thead><tr><th></th><th>Name</th><th>Price</th><th>Stock</th><th>Status</th><th></th></tr></thead>
        <tbody>
          {items.map((p) => (
            <tr key={p.id}>
              <td>{p.image_url && <img className="thumb" src={p.image_url} alt="" />}</td>
              <td><Link href={`/admin/products/${p.id}`}>{p.name}</Link></td>
              <td>₹{p.price.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td>
              <td>{p.stock}</td>
              <td><span className={`pill ${p.active ? "done" : ""}`}>{p.active ? "Active" : "Inactive"}</span></td>
              <td className="row-actions">
                <Link href={`/admin/products/${p.id}`}>Edit</Link>
                <form action={removeProduct}>
                  <input type="hidden" name="id" value={p.id} />
                  <button className="danger">Delete</button>
                </form>
              </td>
            </tr>
          ))}
          {items.length === 0 && <tr><td colSpan={6}>No products yet.</td></tr>}
        </tbody>
      </table>
    </>
  );
}
