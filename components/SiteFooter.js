import Link from "next/link";
import { Suspense } from "react";
import { getSettings } from "@/lib/settings";
import Icon from "./Icon";
import Logo from "./Logo";
import FooterSpotlight from "./FooterSpotlight";

async function Footer() {
  let s = { site_name: "My Website", contact_email: "", footer_text: "", logo_url: "" };
  try {
    s = await getSettings();
  } catch {} // never break a public page because of settings
  const year = new Date().getFullYear();
  // a footer text that is just a copyright line would repeat the bar below, so skip it
  const tagline = s.footer_text && !s.footer_text.includes("©") ? s.footer_text : "Quality products and honest stories, delivered with care.";

  return (
    <footer className="ft">
      <div className="container">
        <div className="ft-panel">
          <FooterSpotlight />
          <div className="ft-grid">
            <div className="ft-brand">
              <Link href="/" aria-label="Home" className="ft-logo"><Logo url={s.logo_url} /></Link>
              <p>{tagline}</p>
              {s.contact_email && (
                <a href={`mailto:${s.contact_email}`} className="ft-mail"><Icon name="mail" size={18} /> {s.contact_email}</a>
              )}
            </div>

            <nav aria-label="Shop">
              <h4>Shop</h4>
              <Link href="/products">All products</Link>
              <Link href="/cart">Your cart</Link>
              <Link href="/checkout">Checkout</Link>
            </nav>

            <nav aria-label="Company">
              <h4>Explore</h4>
              <Link href="/">Home</Link>
              <Link href="/blog">Blog</Link>
              <Link href="/#contact">Contact us</Link>
            </nav>

            <div>
              <h4>Secure payments</h4>
              <p className="ft-note"><Icon name="lock" size={16} /> Pay with card or UPI. Payments are processed by Stripe.</p>
            </div>
          </div>

          <div className="ft-bottom">
            <span>© {year} {s.site_name}. All rights reserved.</span>
            <a href="#top" className="ft-top">Back to top <span aria-hidden>↑</span></a>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default function SiteFooter() {
  return (
    <Suspense fallback={<footer className="ft"><div className="container"><div className="ft-panel" style={{ minHeight: 260 }} /></div></footer>}>
      <Footer />
    </Suspense>
  );
}
