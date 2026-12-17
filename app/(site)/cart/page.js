import CartView from "./CartView";

export const metadata = { title: "Your cart" };

export default function Page() {
  return (
    <div className="container page">
      <div className="eyebrow">Cart</div>
      <h1 className="page-title">Your shopping cart</h1>
      <CartView />
    </div>
  );
}
