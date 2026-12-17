import Link from "next/link";

export default function PostCard({ p, i = 0, featured = false }) {
  const date = new Date(p.created_at).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric" });
  const mins = Math.max(1, Math.round((p.content || "").split(/\s+/).filter(Boolean).length / 200));
  return (
    <article className={`bcard ${featured ? "featured" : ""}`} data-reveal style={{ "--s": i % 3 }}>
      <Link href={`/blog/${p.slug}`} className="bcard-media" aria-label={p.title}>
        {p.image_url ? <img src={p.image_url} alt="" loading="lazy" /> : <span className="ph">📝</span>}
        <span className="chip">{date}</span>
      </Link>
      <div className="bcard-body">
        <div className="meta-row"><span>{mins} min read</span></div>
        <h3><Link href={`/blog/${p.slug}`}>{p.title}</Link></h3>
        {p.excerpt && <p>{p.excerpt}</p>}
        <Link href={`/blog/${p.slug}`} className="bcard-link">
          Read article <span className="arrow">→</span>
        </Link>
      </div>
    </article>
  );
}
