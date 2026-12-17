import { Suspense } from "react";
import PostCard from "@/components/PostCard";
import { CardSkeletons } from "@/components/Skeletons";
import { listPosts } from "@/lib/posts";

export const metadata = { title: "Blog" };

async function Posts() {
  const posts = await listPosts({ publishedOnly: true });
  if (posts.length === 0) return <div className="empty">No posts yet. Check back soon.</div>;
  return (
    <div className="grid posts">
      {posts.map((p, i) => <PostCard key={p.id} p={p} i={i} featured={i === 0 && posts.length > 1} />)}
    </div>
  );
}

export default function Page() {
  return (
    <div className="container page">
      <div className="eyebrow">Journal</div>
      <h1 className="page-title">The blog</h1>
      <p className="page-sub">News, tips and stories from our team.</p>
      <Suspense fallback={<CardSkeletons n={3} />}><Posts /></Suspense>
    </div>
  );
}
