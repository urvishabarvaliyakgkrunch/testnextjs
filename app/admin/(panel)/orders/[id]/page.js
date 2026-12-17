import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth";
import { getOrder, orderNumber } from "@/lib/orders";
import { updateFulfillment } from "@/app/admin-content-actions";
import { money } from "@/components/cart/format";

export const metadata = { title: "Order" };

export default function Page({ params }) {
  return <Suspense fallback={<p>Loading...</p>}><Detail params={params} /></Suspense>;
}

async function Detail({ params }) {
  await requireAdmin();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const o = await getOrder(id);
  if (!o) notFound();
  const when = (d) => new Date(d).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });

  return (
    <>
      <p><Link href="/admin/orders">← Back to orders</Link></p>
      <div className="head">
        <h1>Order {orderNumber(o.id)}</h1>
        <span className={`pill ${o.status === "paid" ? "done" : o.status === "pending" ? "" : "bad"}`}>{o.status}</span>
      </div>

      <div className="order-grid">
        <div className="panel">
          <h3>Items</h3>
          <table className="plain">
            <thead><tr><th></th><th>Product</th><th>Price</th><th>Qty</th><th>Total</th></tr></thead>
            <tbody>
              {o.items.map((i) => (
                <tr key={i.id}>
                  <td>{i.image_url && <img className="thumb" src={i.image_url} alt="" />}</td>
                  <td>{i.name}</td><td>{money(i.price)}</td><td>{i.qty}</td><td>{money(i.price * i.qty)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="sum-row total"><span>Total</span><b>{money(o.total)}</b></div>
        </div>

        <div className="panel">
          <h3>Customer</h3>
          <dl>
            <dt>Name</dt><dd>{o.customer_name}</dd>
            <dt>Email</dt><dd><a href={`mailto:${o.email}`}>{o.email}</a></dd>
            <dt>Phone</dt><dd>{o.phone}</dd>
            <dt>Address</dt>
            <dd className="full">{o.address1}{o.address2 ? `, ${o.address2}` : ""}{"\n"}{o.city}, {o.state} {o.pincode}</dd>
            {o.notes && <><dt>Notes</dt><dd className="full">{o.notes}</dd></>}
            <dt>Placed</dt><dd>{when(o.created_at)}</dd>
            {o.paid_at && <><dt>Paid</dt><dd>{when(o.paid_at)}</dd></>}
            {o.stripe_payment_intent && <><dt>Stripe</dt><dd><code>{o.stripe_payment_intent}</code></dd></>}
          </dl>

          <h3>Fulfillment</h3>
          <form action={updateFulfillment} className="inline-form">
            <input type="hidden" name="id" value={o.id} />
            <select name="fulfillment" defaultValue={o.fulfillment}>
              <option value="unfulfilled">Unfulfilled</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <button>Update</button>
          </form>
        </div>
      </div>
    </>
  );
}
