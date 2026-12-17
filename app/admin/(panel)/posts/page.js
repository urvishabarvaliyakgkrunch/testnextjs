import Link from "next/link";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth";
import { listPosts } from "@/lib/posts";
import { removePost } from "@/app/admin-content-actions";

export const metadata = { title: "Posts" };

export default function Page() {
  return <Suspense fallback={<p>Loading...</p>}><Posts /></Suspense>;
}

async function Posts() {
  const [, posts] = await Promise.all([requireAdmin(), listPosts()]);
  return (
    <>
      <div className="head">
        <h1>Posts ({posts.length})</h1>
        <Link className="btn" href="/admin/posts/new">+ New post</Link>
      </div>
      <table>
        <thead><tr><th></th><th>Title</th><th>Status</th><th>Updated</th><th></th></tr></thead>
        <tbody>
          {posts.map((p) => (
            <tr key={p.id}>
              <td>{p.image_url && <img className="thumb" src={p.image_url} alt="" />}</td>
              <td><Link href={`/admin/posts/${p.id}`}>{p.title}</Link><br /><small>/blog/{p.slug}</small></td>
              <td><span className={`pill ${p.status === "published" ? "done" : ""}`}>{p.status}</span></td>
              <td>{new Date(p.updated_at).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" })}</td>
              <td className="row-actions">
                <Link href={`/admin/posts/${p.id}`}>Edit</Link>
                <form action={removePost}>
                  <input type="hidden" name="id" value={p.id} />
                  <button className="danger">Delete</button>
                </form>
              </td>
            </tr>
          ))}
          {posts.length === 0 && <tr><td colSpan={5}>No posts yet.</td></tr>}
        </tbody>
      </table>
    </>
  );
}
