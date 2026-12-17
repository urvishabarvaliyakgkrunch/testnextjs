import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth";
import { getProduct } from "@/lib/products";
import ProductForm from "../ProductForm";

export const metadata = { title: "Edit product" };

export default function Page({ params }) {
  return <Suspense fallback={<p>Loading...</p>}><Edit params={params} /></Suspense>;
}

async function Edit({ params }) {
  await requireAdmin();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const product = await getProduct(id);
  if (!product) notFound();
  return (
    <>
      <p><Link href="/admin/products">← Back to products</Link></p>
      <h1>Edit product</h1>
      <ProductForm product={product} />
    </>
  );
}
