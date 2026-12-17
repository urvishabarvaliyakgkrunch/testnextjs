import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { getMailConfig } from "@/lib/mail";
import { getStripeConfig } from "@/lib/stripe";
import Icon from "@/components/Icon";
import { GeneralForm, BrandingForm, EmailForm, PaymentsForm } from "./SettingsForms";

export const metadata = { title: "Settings" };

const SECTIONS = [
  { id: "general", label: "General", icon: "globe" },
  { id: "branding", label: "Logo", icon: "image" },
  { id: "email", label: "Email", icon: "mail" },
  { id: "payments", label: "Payments", icon: "card" },
];

export default function Page() {
  return <Suspense fallback={<p>Loading...</p>}><Settings /></Suspense>;
}

async function Settings() {
  await requireAdmin();
  const s = await getSettings();
  const mail = await getMailConfig();
  const stripe = await getStripeConfig();
  const site = (process.env.NEXT_PUBLIC_SITE_URL || "https://your-domain.com").replace(/\/$/, "");

  // Never send the (encrypted) SMTP password to the browser
  const { smtp_pass, stripe_secret_key, stripe_webhook_secret, stripe_publishable_key, ...safe } = s;
  const emailState = {
    passwordSaved: Boolean(smtp_pass),
    configured: Boolean(mail),
  };

  return (
    <>
      <div className="set-head">
        <h1>Settings</h1>
        <p>Manage your site details, logo, email and payments in one place.</p>
      </div>

      <div className="set-layout">
        <nav className="set-nav" aria-label="Settings sections">
          {SECTIONS.map((x) => (
            <a key={x.id} href={`#${x.id}`}><Icon name={x.icon} size={18} />{x.label}</a>
          ))}
        </nav>

        <div className="set-main">
          <section id="general" className="set-card">
            <header><span className="ico"><Icon name="globe" size={22} /></span><div><h2>General</h2><p>Your site name, public contact email and footer text.</p></div></header>
            <GeneralForm settings={safe} />
          </section>

          <section id="branding" className="set-card">
            <header><span className="ico"><Icon name="image" size={22} /></span><div><h2>Logo</h2><p>Shown in the website header, footer and admin. Leave empty to use the default logo.</p></div></header>
            <BrandingForm logoUrl={safe.logo_url} />
          </section>

          <section id="email" className="set-card">
            <header><span className="ico"><Icon name="mail" size={22} /></span><div><h2>Email (SMTP)</h2><p>Contact-form messages are sent to your inbox using these details.</p></div></header>
            <EmailForm settings={safe} state={emailState} />
          </section>

          <section id="payments" className="set-card">
            <header><span className="ico"><Icon name="card" size={22} /></span><div><h2>Payments (Stripe)</h2><p>Customers pay on your own checkout page. Secret keys are stored encrypted and never shown again.</p></div></header>
            <PaymentsForm info={{ mode: stripe.mode, publishable: stripe.publishable, publishableMode: stripe.publishableMode, secretSource: stripe.secretSource, webhookSource: stripe.webhookSource, webhookUrl: `${site}/api/stripe/webhook` }} />
          </section>
        </div>
      </div>
    </>
  );
}
