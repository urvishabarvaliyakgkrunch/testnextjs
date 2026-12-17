import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth";
import { getPostById } from "@/lib/posts";
import PostForm from "../PostForm";

export const metadata = { title: "Edit post" };

export default function Page({ params }) {
  return <Suspense fallback={<p>Loading...</p>}><Edit params={params} /></Suspense>;
}

async function Edit({ params }) {
  await requireAdmin();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const post = await getPostById(id);
  if (!post) notFound();
  return (
    <>
      <p><Link href="/admin/posts">← Back to posts</Link></p>
      <h1>Edit post</h1>
      <PostForm post={post} />
    </>
  );
}
