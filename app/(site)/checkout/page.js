import CheckoutView from "./CheckoutView";

export const metadata = { title: "Checkout" };

export default function Page() {
  return (
    <div className="container page">
      <div className="eyebrow">Checkout</div>
      <h1 className="page-title">Secure checkout</h1>
      <CheckoutView />
    </div>
  );
}
