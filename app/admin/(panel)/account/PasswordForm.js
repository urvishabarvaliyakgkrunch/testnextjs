"use client";

import { useActionState } from "react";
import { changePassword } from "@/app/admin-actions";

export default function PasswordForm() {
  const [state, action, pending] = useActionState(changePassword, null);
  return (
    <form action={action} className="form narrow">
      <label>Current password<input name="current" type="password" required autoComplete="current-password" /></label>
      <label>New password<input name="next" type="password" minLength={8} required autoComplete="new-password" /></label>
      <label>Confirm new password<input name="confirm" type="password" minLength={8} required autoComplete="new-password" /></label>
      <button disabled={pending}>{pending ? "Saving..." : "Update password"}</button>
      {state?.ok && <p className="ok">{state.ok}</p>}
      {state?.error && <p className="err">{state.error}</p>}
    </form>
  );
}
