import Link from "next/link";
import { Suspense } from "react";
import ContactForm from "@/components/ContactForm";
import ProductCard from "@/components/ProductCard";
import PostCard from "@/components/PostCard";
import { CardSkeletons } from "@/components/Skeletons";
import { getSettings } from "@/lib/settings";
import { listProducts } from "@/lib/products";
import { listPosts } from "@/lib/posts";

export const metadata = { title: "Home" };

async function Hero() {
  let products = [];
  let posts = [];
  try {
    [products, posts] = await Promise.all([listProducts({ activeOnly: true }), listPosts({ publishedOnly: true })]);
  } catch {}
  const product = products[0] || null;
  const post = posts[0] || null;
  const mainImg = product?.image_url || post?.image_url || null;
  const circleImg = (post?.image_url && post.image_url !== mainImg ? post.image_url : null) || products[1]?.image_url || null;

  return (
    <section className="hero">
      <div className="container hero-grid">
        <div>
          <span className="tag-pill anim-up" style={{ "--d": "80ms" }}>
            <i />{products.length > 0 ? `${products.length} product${products.length === 1 ? "" : "s"} in store` : "Welcome"}
          </span>
          <h1 className="anim-up" style={{ "--d": "180ms" }}>
            Find something{" "}
            <span className="mark">
              you&apos;ll love
              <svg viewBox="0 0 300 14" preserveAspectRatio="none" aria-hidden="true"><path d="M3 9 C 70 2, 150 13, 297 4" pathLength="1" /></svg>
            </span>
            .
          </h1>
          <p className="lead anim-up" style={{ "--d": "300ms" }}>
            Browse our latest products, read useful stories on the blog, or send us a message. Every enquiry is answered by a real person.
          </p>
          <div className="hero-actions anim-up" style={{ "--d": "420ms" }}>
            <Link href="/products" className="btn lg">Shop products</Link>
            <Link href="/blog" className="btn ghost lg">Read the blog</Link>
          </div>
          <div className="hero-stats anim-up" style={{ "--d": "560ms" }}>
            <div><b>{products.length}</b><span>Products</span></div>
            <div><b>{posts.length}</b><span>Articles</span></div>
          </div>
        </div>

        <div className="collage" aria-hidden="true">
          <span className="col-shape s1" /><span className="col-shape s2" />
          <div className="col-main">{mainImg ? <img src={mainImg} alt="" /> : "🛍️"}</div>
          <div className="col-circle">{circleImg ? <img src={circleImg} alt="" /> : "📝"}</div>
          {product && (
            <div className="col-card">
              <small>Latest product</small>
              <b>{product.name}</b>
              <span className="price">₹{product.price.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</span>
            </div>
          )}
          <div className="col-badge"><div><b>{posts.length}</b><span>Articles</span></div></div>
        </div>
      </div>
    </section>
  );
}

async function Products() {
  const items = (await listProducts({ activeOnly: true })).slice(0, 4);
  if (items.length === 0) return <div className="empty">Products are coming soon.</div>;
  return <div className="grid">{items.map((p, i) => <ProductCard key={p.id} p={p} i={i} />)}</div>;
}

async function Posts() {
  const posts = (await listPosts({ publishedOnly: true })).slice(0, 3);
  if (posts.length === 0) return <div className="empty">No posts yet. Check back soon.</div>;
  return <div className="grid posts">{posts.map((p, i) => <PostCard key={p.id} p={p} i={i} />)}</div>;
}

async function ContactInfo() {
  let email = "";
  try {
    email = (await getSettings()).contact_email;
  } catch {}
  return email ? (
    <div className="info-row">
      <span className="info-ico">✉️</span>
      <a href={`mailto:${email}`}>{email}</a>
    </div>
  ) : null;
}

export default function Home() {
  return (
    <>
      <Suspense fallback={<section className="hero"><div className="container"><h1>Welcome</h1></div></section>}>
        <Hero />
      </Suspense>

      <section className="section">
        <div className="container">
          <div className="section-head" data-reveal>
            <div>
              <div className="eyebrow">Shop</div>
              <h2>Featured products</h2>
              <p>Our newest arrivals, picked fresh for you.</p>
            </div>
            <Link href="/products" className="more-link">View all products <span>→</span></Link>
          </div>
          <Suspense fallback={<CardSkeletons n={4} />}><Products /></Suspense>
        </div>
      </section>

      <section className="section alt">
        <div className="container">
          <div className="section-head" data-reveal>
            <div>
              <div className="eyebrow">Journal</div>
              <h2>Latest from the blog</h2>
              <p>News, tips and stories from our team.</p>
            </div>
            <Link href="/blog" className="more-link">All articles <span>→</span></Link>
          </div>
          <Suspense fallback={<CardSkeletons n={3} />}><Posts /></Suspense>
        </div>
      </section>

      <section className="section" id="contact">
        <div className="container">
          <div className="contact-card" data-reveal>
            <div className="contact-side">
              <span className="orb o1" />
              <div className="eyebrow" style={{ position: "relative", color: "#ffd2b8" }}>Contact</div>
              <h2>Let&apos;s start a conversation</h2>
              <p>Questions, feedback or ideas? Send us a message and we&apos;ll get back to you soon.</p>
              <Suspense fallback={null}><ContactInfo /></Suspense>
            </div>
            <div className="contact-form-wrap"><ContactForm /></div>
          </div>
        </div>
      </section>
    </>
  );
}
