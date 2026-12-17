import Link from "next/link";
import { Suspense } from "react";
import { getSettings } from "@/lib/settings";
import Logo from "./Logo";

async function Footer() {
  let s = { site_name: "My Website", contact_email: "", footer_text: "", logo_url: "" };
  try {
    s = await getSettings();
  } catch {} // never break a public page because of settings
  const year = new Date().getFullYear();
  return (
    <footer className="site-footer">
      <span className="orb o1" /><span className="orb o2" />
      <div className="container">
        <div className="footer-cta">
          <div>
            <h3>Have a question? Let&apos;s talk.</h3>
            <p>Send us a message and we&apos;ll reply as soon as we can.</p>
          </div>
          <Link href="/#contact" className="btn accent">Contact us</Link>
        </div>

        <div className="cols">
          <div>
            <Link href="/" className="brand">
              <Logo url={s.logo_url} />
              <span className="sr-only">{s.site_name}</span>
            </Link>
            <p>{s.footer_text || "Thanks for visiting. Get in touch any time."}</p>
          </div>
          <div>
            <h4>Explore</h4>
            <Link href="/">Home</Link>
            <Link href="/products">Products</Link>
            <Link href="/blog">Blog</Link>
          </div>
          <div>
            <h4>Get in touch</h4>
            <Link href="/#contact">Send a message</Link>
            {s.contact_email && <a href={`mailto:${s.contact_email}`}>{s.contact_email}</a>}
          </div>
        </div>

        <div className="bottom">
          <span>© {year} {s.site_name}. All rights reserved.</span>
          <a href="#top" className="to-top">Back to top <span>↑</span></a>
        </div>
      </div>
    </footer>
  );
}

export default function SiteFooter() {
  return (
    <Suspense fallback={<footer className="site-footer"><div className="container bottom">&nbsp;</div></footer>}>
      <Footer />
    </Suspense>
  );
}
