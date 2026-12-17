"use client";

import { useActionState } from "react";
import { addAdmin } from "@/app/admin-actions";

export default function AddAdminForm() {
  const [state, action, pending] = useActionState(addAdmin, null);
  return (
    <form action={action} className="form narrow">
      <label>Email<input name="email" type="email" required /></label>
      <label>Password (min 8 characters)<input name="password" type="password" minLength={8} required autoComplete="new-password" /></label>
      <button disabled={pending}>{pending ? "Adding..." : "Add admin"}</button>
      {state?.ok && <p className="ok">{state.ok}</p>}
      {state?.error && <p className="err">{state.error}</p>}
    </form>
  );
}
