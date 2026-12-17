"use client";

import { useActionState } from "react";
import { savePost } from "@/app/admin-content-actions";

export default function PostForm({ post }) {
  const [state, action, pending] = useActionState(savePost, null);
  const v = state?.values ?? {};
  return (
    <form action={action} className="form wide">
      {post && <input type="hidden" name="id" value={post.id} />}
      <label>Title<input name="title" required maxLength={200} defaultValue={v.title ?? post?.title ?? ""} /></label>
      <label>Excerpt (short summary)<textarea name="excerpt" rows={2} maxLength={300} defaultValue={v.excerpt ?? post?.excerpt ?? ""} /></label>
      <label>Content<textarea name="content" rows={12} defaultValue={v.content ?? post?.content ?? ""} /></label>
      <label>Status
        <select name="status" defaultValue={v.status ?? post?.status ?? "draft"}>
          <option value="draft">Draft</option>
          <option value="published">Published</option>
        </select>
      </label>
      <label>Image path or URL (e.g. /assets/photo.jpg for a file in public/assets)
        <input name="imagePath" maxLength={500} placeholder="/assets/photo.jpg" defaultValue={v.imagePath ?? post?.image_url ?? ""} />
      </label>
      {post?.image_url && <img className="thumb big" src={post.image_url} alt="" />}
      <label>Or upload a new image (JPG, PNG, WEBP or GIF, max 3 MB)
        <input name="image" type="file" accept="image/jpeg,image/png,image/webp,image/gif" />
      </label>
      <button disabled={pending}>{pending ? "Saving..." : post ? "Save changes" : "Create post"}</button>
      {state?.error && <p className="err">{state.error}</p>}
    </form>
  );
}
