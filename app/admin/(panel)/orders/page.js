import Link from "next/link";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth";
import { listOrders, orderNumber } from "@/lib/orders";
import { money } from "@/components/cart/format";

export const metadata = { title: "Orders" };

const PAGE_SIZE = 25;
const STATUSES = ["all", "paid", "pending", "failed", "expired"];

export default function Page({ searchParams }) {
  return <Suspense fallback={<p>Loading...</p>}><Orders searchParams={searchParams} /></Suspense>;
}

async function Orders({ searchParams }) {
  const sp = await searchParams;
  const status = STATUSES.includes(sp.status) ? sp.status : "all";
  const page = Math.max(1, parseInt(sp.page, 10) || 1);
  const [, { rows, total }] = await Promise.all([requireAdmin(), listOrders({ status, page, pageSize: PAGE_SIZE })]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const href = (s, p) => `/admin/orders?${new URLSearchParams({ ...(s !== "all" ? { status: s } : {}), ...(p > 1 ? { page: String(p) } : {}) })}`;

  return (
    <>
      <div className="head"><h1>Orders ({total})</h1></div>
      <div className="tabs">
        {STATUSES.map((s) => <Link key={s} href={href(s, 1)} className={status === s ? "active" : ""}>{s[0].toUpperCase() + s.slice(1)}</Link>)}
      </div>
      <table>
        <thead><tr><th>Order</th><th>Date</th><th>Customer</th><th>Items</th><th>Total</th><th>Payment</th><th>Fulfillment</th></tr></thead>
        <tbody>
          {rows.map((o) => (
            <tr key={o.id}>
              <td><Link href={`/admin/orders/${o.id}`}>{orderNumber(o.id)}</Link></td>
              <td>{new Date(o.created_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}</td>
              <td>{o.customer_name}<br /><small>{o.email}</small></td>
              <td>{o.item_count}</td>
              <td><b>{money(o.total)}</b></td>
              <td><span className={`pill ${o.status === "paid" ? "done" : o.status === "pending" ? "" : "bad"}`}>{o.status}</span></td>
              <td><span className={`pill ${o.fulfillment === "unfulfilled" ? "" : "done"}`}>{o.fulfillment}</span></td>
            </tr>
          ))}
          {rows.length === 0 && <tr><td colSpan={7}>No orders yet.</td></tr>}
        </tbody>
      </table>
      {pages > 1 && (
        <div className="pager">
          {page > 1 && <Link href={href(status, page - 1)}>← Newer</Link>}
          <span>Page {page} of {pages}</span>
          {page < pages && <Link href={href(status, page + 1)}>Older →</Link>}
        </div>
      )}
    </>
  );
}
