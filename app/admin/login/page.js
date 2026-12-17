import { Suspense } from "react";
import { redirect } from "next/navigation";
import { countAdmins } from "@/lib/admins";
import LoginForm from "./LoginForm";
import Logo from "@/components/Logo";
import SiteLogo from "@/components/SiteLogo";

export const metadata = { title: "Admin Login" };

// Fresh install (no admins yet): send the visitor to the one-time setup page
async function SetupGate() {
  if ((await countAdmins()) === 0) redirect("/admin/setup");
  return null;
}

export default function Page() {
  return (
    <main className="auth">
      <div className="auth-side">
        <span className="orb o1" /><span className="orb o2" />
        <Suspense fallback={<Logo />}><SiteLogo /></Suspense>
        <h2>Run your site with <em>confidence</em>.</h2>
        <p>Manage messages, posts and products from one calm, secure place.</p>
      </div>
      <div className="auth-main">
        <div className="auth-card">
          <Suspense fallback={null}><SetupGate /></Suspense>
          <h1>Welcome back</h1>
          <p className="sub">Sign in to your admin account</p>
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
