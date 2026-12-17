"use client";

import { useActionState } from "react";
import { submitContact } from "@/app/actions";

export default function ContactForm() {
  const [state, action, pending] = useActionState(submitContact, null);

  return (
    <form action={action} className="form">
      <label>Name<input name="name" required /></label>
      <label>Email<input name="email" type="email" required /></label>
      <label>Message<textarea name="message" rows={5} required /></label>
      <button disabled={pending}>{pending ? "Sending..." : "Send message"}</button>
      {state?.ok && <p className="ok">{state.message}</p>}
      {state && !state.ok && <p className="err">{state.error}</p>}
    </form>
  );
}
