"use client";

import { useActionState } from "react";
import { createFirstAdmin } from "@/app/admin-actions";

export default function SetupForm() {
  const [state, action, pending] = useActionState(createFirstAdmin, null);
  return (
    <form action={action} className="form">
      <label>Email<input name="email" type="email" required autoComplete="username" /></label>
      <label>Password (min 8 characters)<input name="password" type="password" minLength={8} required autoComplete="new-password" /></label>
      <label>Confirm password<input name="confirm" type="password" minLength={8} required autoComplete="new-password" /></label>
      <button disabled={pending}>{pending ? "Creating..." : "Create account"}</button>
      {state?.error && <p className="err">{state.error}</p>}
    </form>
  );
}
