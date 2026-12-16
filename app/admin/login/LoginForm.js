"use client";

import { useActionState } from "react";
import { login } from "../../admin-actions";

export default function LoginForm() {
  const [state, action, pending] = useActionState(login, null);
  return (
    <form action={action} className="form">
      <label>Email<input name="email" type="email" required autoComplete="username" /></label>
      <label>Password<input name="password" type="password" required autoComplete="current-password" /></label>
      <button disabled={pending}>{pending ? "Wait..." : "Login"}</button>
      {state?.error && <p className="err">{state.error}</p>}
    </form>
  );
}
