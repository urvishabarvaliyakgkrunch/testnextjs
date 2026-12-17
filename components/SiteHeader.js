import Link from "next/link";
import { Suspense } from "react";
import { getSettings } from "@/lib/settings";
import SiteNav from "./SiteNav";
import Logo from "./Logo";

async function Brand() {
  let s = { site_name: "My Website", logo_url: "" };
  try {
    s = await getSettings();
  } catch {}
  return (
    <>
      <Logo url={s.logo_url} />
      <span className="sr-only">{s.site_name}</span>
    </>
  );
}

async function TopBar() {
  let email = "";
  try {
    email = (await getSettings()).contact_email;
  } catch {}
  return (
    <div className="topbar">
      <div className="container topbar-in">
        <span>{email ? <>✉ <a href={`mailto:${email}`}>{email}</a></> : "Welcome to our website"}</span>
        <span className="topbar-note">Secure checkout with Stripe</span>
        <Link href="/#contact">Send us a message →</Link>
      </div>
    </div>
  );
}

export default function SiteHeader() {
  return (
    <>
      <Suspense fallback={<div className="topbar"><div className="container topbar-in">&nbsp;</div></div>}><TopBar /></Suspense>
      <header className="hdr" id="top">
        <div className="container">
          <div className="hdr-pill">
            <Link href="/" className="hdr-brand" aria-label="Home">
              <Suspense fallback={<Logo />}><Brand /></Suspense>
            </Link>
            <Suspense fallback={<nav className="hdr-nav" />}><SiteNav /></Suspense>
          </div>
        </div>
      </header>
    </>
  );
}
