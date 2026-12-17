import Link from "next/link";
import ProductForm from "../ProductForm";

export const metadata = { title: "New product" };

export default function Page() {
  return (
    <>
      <p><Link href="/admin/products">← Back to products</Link></p>
      <h1>New product</h1>
      <ProductForm />
    </>
  );
}
