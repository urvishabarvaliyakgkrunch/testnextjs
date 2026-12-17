"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import CartButton from "@/components/cart/CartButton";

const links = [
  { href: "/", label: "Home", exact: true },
  { href: "/products", label: "Products" },
  { href: "/blog", label: "Blog" },
];

// Renders the centre navigation and the right-hand actions of the header
export default function SiteNav() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);

  return (
    <>
      <nav className={`hdr-nav ${open ? "open" : ""}`} aria-label="Main">
        {links.map((l) => {
          const active = l.exact ? path === l.href : path.startsWith(l.href);
          return <Link key={l.href} href={l.href} className={active ? "active" : ""}>{l.label}</Link>;
        })}
        <Link href="/#contact" className="hdr-cta-mobile">Contact us</Link>
      </nav>
      <div className="hdr-actions">
        <Link href="/#contact" className="hdr-cta">Contact us</Link>
        <CartButton />
        <button type="button" className={`burger ${open ? "open" : ""}`} aria-label="Menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          <span /><span /><span />
        </button>
      </div>
    </>
  );
}
