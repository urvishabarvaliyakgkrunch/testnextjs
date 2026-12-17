"use client";

import { useActionState } from "react";
import { saveProduct } from "@/app/admin-content-actions";

export default function ProductForm({ product }) {
  const [state, action, pending] = useActionState(saveProduct, null);
  const v = state?.values ?? {};
  const num = (x, fallback) => (x === undefined || Number.isNaN(x) ? fallback : x);
  return (
    <form action={action} className="form wide">
      {product && <input type="hidden" name="id" value={product.id} />}
      <label>Name<input name="name" required maxLength={200} defaultValue={v.name ?? product?.name ?? ""} /></label>
      <label>Description<textarea name="description" rows={5} defaultValue={v.description ?? product?.description ?? ""} /></label>
      <div className="two">
        <label>Price (₹)<input name="price" type="number" step="0.01" min="0" required defaultValue={num(v.price, product?.price ?? 0)} /></label>
        <label>Stock<input name="stock" type="number" step="1" min="0" required defaultValue={num(v.stock, product?.stock ?? 0)} /></label>
      </div>
      <label className="check"><input type="checkbox" name="active" defaultChecked={v.active ?? product?.active ?? true} /> Active (visible on website)</label>
      <label>Image path or URL (e.g. /assets/photo.jpg for a file in public/assets)
        <input name="imagePath" maxLength={500} placeholder="/assets/photo.jpg" defaultValue={v.imagePath ?? product?.image_url ?? ""} />
      </label>
      {product?.image_url && <img className="thumb big" src={product.image_url} alt="" />}
      <label>Or upload a new image (JPG, PNG, WEBP or GIF, max 3 MB)
        <input name="image" type="file" accept="image/jpeg,image/png,image/webp,image/gif" />
      </label>
      <button disabled={pending}>{pending ? "Saving..." : product ? "Save changes" : "Create product"}</button>
      {state?.error && <p className="err">{state.error}</p>}
    </form>
  );
}
