"use client";

import { useState, useTransition, useActionState } from "react";
import Icon from "@/components/Icon";
import Logo from "@/components/Logo";
import { updateGeneral, updateBranding, updateEmail, clearEmailPassword, testEmail, updateStripe, clearStripeKeys, testStripe } from "@/app/admin-content-actions";

function Feedback({ state }) {
  if (state?.ok) return <p className="ok">{state.ok}</p>;
  if (state?.error) return <p className="err">{state.error}</p>;
  return <span />;
}

function Footer({ state, pending, label = "Save changes", children }) {
  return (
    <footer className="set-foot">
      <Feedback state={state} />
      <div className="set-actions">
        {children}
        <button disabled={pending}>{pending ? "Saving..." : label}</button>
      </div>
    </footer>
  );
}

export function GeneralForm({ settings }) {
  const [state, action, pending] = useActionState(updateGeneral, null);
  return (
    <form action={action}>
      <div className="set-fields">
        <label>Site name<input name="site_name" required maxLength={120} defaultValue={settings.site_name} /></label>
        <label>Public contact email<input name="contact_email" type="email" maxLength={200} defaultValue={settings.contact_email} placeholder="hello@yourdomain.com" /></label>
        <label className="span2">Footer text<input name="footer_text" maxLength={300} defaultValue={settings.footer_text} placeholder="A short line shown in the website footer" /></label>
      </div>
      <Footer state={state} pending={pending} />
    </form>
  );
}

export function BrandingForm({ logoUrl }) {
  const [state, action, pending] = useActionState(updateBranding, null);
  return (
    <form action={action}>
      <div className="logo-box">
        <div className="logo-preview-big"><Logo url={logoUrl} /></div>
        <div className="logo-fields">
          <label>Logo path or URL
            <input name="imagePath" maxLength={500} placeholder="/assets/logo.png" defaultValue={logoUrl} />
            <small>A file in <code>public/assets</code> (like /assets/logo.png) or an https link. Empty = default logo.</small>
          </label>
          <label>Or upload a logo
            <input name="image" type="file" accept="image/jpeg,image/png,image/webp,image/gif" />
            <small>JPG, PNG, WEBP or GIF, up to 3 MB. A transparent PNG looks best.</small>
          </label>
        </div>
      </div>
      <Footer state={state} pending={pending} label="Save logo" />
    </form>
  );
}

export function EmailForm({ settings, state: info }) {
  const [state, action, pending] = useActionState(updateEmail, null);
  const [test, setTest] = useState(null);
  const [testing, startTest] = useTransition();
  const [removed, setRemoved] = useState(false);
  const [removing, startRemove] = useTransition();
  const passSaved = info.passwordSaved && !removed;

  return (
    <form action={action}>
      <div className={`mail-status ${info.configured ? "on" : "off"}`}>
        <Icon name={info.configured ? "check" : "x"} size={18} />
        {info.configured ? "Email is set up. Contact-form messages will be emailed to you." : "Email is not set up yet. Messages are saved, but no email is sent."}
      </div>

      <div className="set-fields">
        <label>SMTP host<input name="smtp_host" maxLength={200} defaultValue={settings.smtp_host} placeholder="smtp.gmail.com" /></label>
        <label>SMTP port<input name="smtp_port" inputMode="numeric" maxLength={5} defaultValue={settings.smtp_port} placeholder="587" /><small>587 (TLS) or 465 (SSL)</small></label>
        <label>SMTP username<input name="smtp_user" maxLength={200} autoComplete="off" defaultValue={settings.smtp_user} placeholder="you@gmail.com" /></label>
        <label>SMTP password
          <input name="smtp_pass" type="password" autoComplete="new-password" maxLength={200} placeholder={passSaved ? "•••••••••• saved (leave empty to keep)" : "App password"} />
          <small>
            {passSaved ? (
              <>Stored encrypted. <button type="button" className="link-btn inline" disabled={removing} onClick={() => startRemove(async () => { await clearEmailPassword(); setRemoved(true); })}>Remove saved password</button></>
            ) : (
              "For Gmail, use an App Password (needs 2-step verification)."
            )}
          </small>
        </label>
        <label className="span2">Send contact messages to<input name="mail_to" type="email" maxLength={200} defaultValue={settings.mail_to} placeholder="Defaults to the SMTP username" /></label>
      </div>

      <Footer state={test || state} pending={pending}>
        <button
          type="button"
          className="btn ghost-dark"
          disabled={testing}
          onClick={() => startTest(async () => setTest(await testEmail()))}
        >
          <Icon name="send" size={16} /> {testing ? "Sending..." : "Send test email"}
        </button>
      </Footer>
    </form>
  );
}

export function PaymentsForm({ info }) {
  const [state, action, pending] = useActionState(updateStripe, null);
  const [test, setTest] = useState(null);
  const [testing, startTest] = useTransition();
  const [removing, startRemove] = useTransition();
  const [removed, setRemoved] = useState(false);
  const [copied, setCopied] = useState(false);

  const hasSecret = info.secretSource !== "none" && !removed;
  const hasWebhook = info.webhookSource !== "none" && !removed;

  return (
    <form action={action}>
      <div className={`mail-status ${hasSecret ? "on" : "off"}`}>
        <Icon name={hasSecret ? "check" : "x"} size={18} />
        {hasSecret
          ? `Stripe is connected in ${info.mode === "live" ? "LIVE" : "test"} mode${info.secretSource === "env" ? " (using an environment variable)" : ""}.`
          : "Stripe is not connected yet. Customers cannot pay until you add your keys."}
        {hasSecret && !info.publishable && " Add the publishable key too, so the card form can load."}
        {hasSecret && info.publishable && info.mode !== info.publishableMode && " Warning: the publishable and secret keys are from different modes."}
      </div>

      <div className="set-fields">
        <input type="hidden" name="had_publishable" value={info.publishable ? "1" : "0"} />
        <label className="span2">Publishable key
          <input name="stripe_publishable_key" autoComplete="off" spellCheck={false} maxLength={300} defaultValue={info.publishable} placeholder="pk_test_..." />
          <small>Safe to show publicly. Used in the browser to show the secure card fields. Use the same mode (test or live) as the secret key.</small>
        </label>
        <label className="span2">Stripe secret key
          <input name="stripe_secret_key" type="password" autoComplete="off" spellCheck={false} maxLength={300}
            placeholder={hasSecret ? "•••••••••• saved (leave empty to keep)" : "sk_test_..."} />
          <small>Stripe Dashboard → Developers → API keys. Use a <b>test</b> key while testing.</small>
        </label>
        <label className="span2">Webhook signing secret
          <input name="stripe_webhook_secret" type="password" autoComplete="off" spellCheck={false} maxLength={300}
            placeholder={hasWebhook ? "•••••••••• saved (leave empty to keep)" : "whsec_..."} />
          <small>Optional but recommended for live sites: marks orders as paid even if the customer closes the page.</small>
        </label>
        <label className="span2">Webhook endpoint URL (add this in Stripe)
          <span className="copy-row">
            <input readOnly value={info.webhookUrl} onFocus={(e) => e.target.select()} />
            <button type="button" className="btn ghost-dark sm" onClick={() => { navigator.clipboard?.writeText(info.webhookUrl); setCopied(true); setTimeout(() => setCopied(false), 1400); }}>{copied ? "Copied" : "Copy"}</button>
          </span>
          <small>Events: checkout.session.completed, checkout.session.expired, checkout.session.async_payment_failed</small>
        </label>
      </div>

      <Footer state={test || state} pending={pending} label="Save keys">
        {info.secretSource === "admin" && !removed && (
          <button type="button" className="btn ghost-dark" disabled={removing} onClick={() => startRemove(async () => { await clearStripeKeys(); setRemoved(true); })}>Remove keys</button>
        )}
        <button type="button" className="btn ghost-dark" disabled={testing || !hasSecret} onClick={() => startTest(async () => setTest(await testStripe()))}>
          <Icon name="shield" size={16} /> {testing ? "Checking..." : "Test connection"}
        </button>
      </Footer>
    </form>
  );
}
