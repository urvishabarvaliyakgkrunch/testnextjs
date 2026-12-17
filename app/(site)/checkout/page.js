import { Suspense } from "react";
import { getStripeConfig } from "@/lib/stripe";
import CheckoutView from "./CheckoutView";

export const metadata = { title: "Checkout" };

async function Gate() {
  const { publishable } = await getStripeConfig();
  return <CheckoutView publishableKey={publishable} />;
}

export default function Page() {
  return (
    <div className="container page">
      <div className="eyebrow">Checkout</div>
      <h1 className="page-title">Secure checkout</h1>
      <Suspense fallback={<div className="skeleton" style={{ height: 240, borderRadius: 16 }} />}>
        <Gate />
      </Suspense>
    </div>
  );
}
