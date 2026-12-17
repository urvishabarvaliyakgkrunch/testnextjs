import { Suspense } from "react";
import { redirect } from "next/navigation";
import { countAdmins } from "@/lib/admins";
import Logo from "@/components/Logo";
import SetupForm from "./SetupForm";

export const metadata = { title: "Set up admin" };

// If an admin already exists, setup is closed
async function Guard() {
  if ((await countAdmins()) > 0) redirect("/admin/login");
  return null;
}

export default function Page() {
  return (
    <main className="auth">
      <div className="auth-side">
        <span className="orb o1" /><span className="orb o2" />
        <Logo />
        <h2>Let&apos;s set up your <em>admin</em> account.</h2>
        <p>Create the owner login for your admin panel. You can add more admins later from the Admins page.</p>
      </div>
      <div className="auth-main">
        <div className="auth-card">
          <h1>Create owner account</h1>
          <p className="sub">This page only works once, while no admin exists.</p>
          <Suspense fallback={null}><Guard /></Suspense>
          <SetupForm />
        </div>
      </div>
    </main>
  );
}
