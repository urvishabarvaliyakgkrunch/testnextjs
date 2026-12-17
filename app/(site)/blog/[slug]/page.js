import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getPublishedPostBySlug } from "@/lib/posts";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = await getPublishedPostBySlug(slug);
  return { title: post ? post.title : "Post", description: post?.excerpt || undefined };
}

async function Post({ params }) {
  const { slug } = await params;
  const post = await getPublishedPostBySlug(slug);
  if (!post) notFound();
  const date = new Date(post.created_at).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "long", year: "numeric" });
  const mins = Math.max(1, Math.round((post.content || "").split(/\s+/).filter(Boolean).length / 200));
  return (
    <article className="article">
      <div className="meta-row"><span>{date}</span><i /><span>{mins} min read</span></div>
      <h1>{post.title}</h1>
      {post.excerpt && <p className="page-sub">{post.excerpt}</p>}
      {post.image_url && <img className="hero-img" src={post.image_url} alt="" />}
      <div className="prose">{post.content}</div>
    </article>
  );
}

export default function Page({ params }) {
  return (
    <div className="container page">
      <Link href="/blog" className="back-link">← All articles</Link>
      <Suspense fallback={<div className="empty">Loading...</div>}><Post params={params} /></Suspense>
    </div>
  );
}
