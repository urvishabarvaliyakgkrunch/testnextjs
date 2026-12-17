"use client";

import { useMemo, useState } from "react";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import Icon from "@/components/Icon";
import { money } from "@/components/cart/format";

const appearance = {
  theme: "stripe",
  variables: {
    colorPrimary: "#0f5c4d",
    colorText: "#17231f",
    colorDanger: "#c93a2c",
    fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif",
    borderRadius: "10px",
    spacingUnit: "4px",
  },
};

function PayForm({ total }) {
  const stripe = useStripe();
  const elements = useElements();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    if (!stripe || !elements) return;
    setBusy(true);
    setError("");
    const { error: err, paymentIntent } = await stripe.confirmPayment({
      elements,
      confirmParams: { return_url: `${window.location.origin}/checkout/success` },
      redirect: "if_required", // cards usually finish here; only redirect for banks/UPI that need it
    });
    if (err) {
      setError(err.message || "Payment failed. Please try again.");
      setBusy(false);
      return;
    }
    window.location.href = `/checkout/success?payment_intent=${paymentIntent.id}`;
  }

  return (
    <form onSubmit={onSubmit} className="pay-form">
      <PaymentElement onReady={() => setReady(true)} options={{ layout: "tabs" }} />
      {!ready && <div className="skeleton" style={{ height: 120, borderRadius: 12 }} />}
      {error && <p className="err" role="alert">{error}</p>}
      <button className="btn lg block" disabled={!stripe || !ready || busy}>
        {busy ? "Processing payment…" : <><Icon name="lock" size={18} /> Pay {money(total)}</>}
      </button>
      <p className="secure-note"><Icon name="shield" size={16} /> Card details are entered in secure Stripe fields and never touch our server.</p>
    </form>
  );
}

export default function PaymentStep({ publishableKey, clientSecret, total }) {
  const stripePromise = useMemo(() => loadStripe(publishableKey), [publishableKey]);
  return (
    <Elements stripe={stripePromise} options={{ clientSecret, appearance }}>
      <PayForm total={total} />
    </Elements>
  );
}
