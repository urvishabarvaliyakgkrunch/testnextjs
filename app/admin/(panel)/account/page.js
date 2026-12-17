import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth";
import PasswordForm from "./PasswordForm";

export const metadata = { title: "My account" };

export default function Page() {
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <Account />
    </Suspense>
  );
}

async function Account() {
  const me = await requireAdmin();
  return (
    <>
      <h1>My account</h1>
      <p>Signed in as <b>{me.email}</b> ({me.role})</p>
      <h2>Change password</h2>
      <PasswordForm />
    </>
  );
}
