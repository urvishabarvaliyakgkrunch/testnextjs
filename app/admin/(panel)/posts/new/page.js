import Link from "next/link";
import PostForm from "../PostForm";

export const metadata = { title: "New post" };

export default function Page() {
  return (
    <>
      <p><Link href="/admin/posts">← Back to posts</Link></p>
      <h1>New post</h1>
      <PostForm />
    </>
  );
}
