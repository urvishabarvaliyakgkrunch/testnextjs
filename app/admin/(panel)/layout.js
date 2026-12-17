import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth";
import { logout } from "@/app/admin-actions";
import Icon from "@/components/Icon";
import Logo from "@/components/Logo";
import SiteLogo from "@/components/SiteLogo";
import NavLinks from "./NavLinks";

async function Who() {
  const me = await requireAdmin();
  return (
    <div className="who">
      <span className="avatar">{me.email.charAt(0)}</span>
      <span className="who-text"><b>{me.email}</b><small>{me.role}</small></span>
    </div>
  );
}

export default function AdminLayout({ children }) {
  return (
    <div className="admin">
      <aside className="side">
        <div className="side-brand">
          <Suspense fallback={<Logo />}><SiteLogo /></Suspense>
          <span><b>Admin</b><small>Control panel</small></span>
        </div>
        <Suspense fallback={<nav />}><NavLinks /></Suspense>
        <Suspense fallback={null}><Who /></Suspense>
        <form action={logout}><button type="submit"><Icon name="logout" size={18} />Logout</button></form>
      </aside>
      <section className="content">{children}</section>
    </div>
  );
}
