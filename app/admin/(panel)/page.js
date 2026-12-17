import Link from "next/link";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth";
import { getStats } from "@/lib/storage";
import { orderStats } from "@/lib/orders";
import { money } from "@/components/cart/format";
import Icon from "@/components/Icon";
import CountUp from "@/components/CountUp";
import WorkerScene from "@/components/WorkerScene";

export const metadata = { title: "Dashboard" };

export default function Page() {
  return (
    <Suspense fallback={<div className="skeleton" style={{ height: 140, borderRadius: 16 }} />}>
      <Dashboard />
    </Suspense>
  );
}

async function Dashboard() {
  // auth check and data queries run at the same time instead of one after the other
  const [me, s, os] = await Promise.all([
    requireAdmin(),
    getStats(),
    orderStats().catch(() => ({ paid_orders: 0, revenue: 0, to_ship: 0 })),
  ]);
  const raw = me.email.split("@")[0].replace(/[._-]+/g, " ").replace(/\d+/g, "").trim();
  const name = raw ? raw.split(" ")[0].replace(/^./, (c) => c.toUpperCase()) : "there";
  const max = Math.max(1, ...s.days.map((d) => d.n));
  const stats = [
    { label: "Total submissions", value: s.total, icon: "inbox" },
    { label: "Today", value: s.today, icon: "calendar" },
    { label: "New (pending)", value: s.new_count, icon: "clock" },
    { label: "Done", value: s.done_count, icon: "check" },
  ];
  const shop = [
    { label: "Paid orders", value: os.paid_orders, icon: "orders" },
    { label: "Orders to ship", value: os.to_ship, icon: "truck" },
  ];
  return (
    <>
      <section className="welcome">
        <span className="orb o1" />
        <div className="welcome-text">
          <span className="eyebrow">Dashboard</span>
          <h1>Good to see you, {name}</h1>
          <p>{s.new_count > 0 ? `You have ${s.new_count} new message${s.new_count === 1 ? "" : "s"} waiting for a reply.` : "You\u2019re all caught up. Nothing is waiting."}</p>
          <Link href="/admin/submissions" className="btn accent">Review messages</Link>
        </div>
        <WorkerScene />
      </section>
      <div className="cards">
        {stats.map((x) => (
          <div key={x.label} className="card">
            <span className="ico"><Icon name={x.icon} size={22} /></span>
            <CountUp value={x.value} />
            <span>{x.label}</span>
          </div>
        ))}
      </div>

      <h2>Store</h2>
      <div className="cards">
        <div className="card"><span className="ico"><Icon name="rupee" size={22} /></span><b>{money(os.revenue)}</b><span>Revenue (paid)</span></div>
        {shop.map((x) => (
          <div key={x.label} className="card"><span className="ico"><Icon name={x.icon} size={22} /></span><CountUp value={x.value} /><span>{x.label}</span></div>
        ))}
      </div>

      <h2>Last 7 days</h2>
      <div className="chart">
        {s.days.map((d, i) => (
          <div key={d.label} className="bar" title={`${d.label}: ${d.n}`}>
            <span>{d.n}</span>
            <i style={{ height: `${(d.n / max) * 100}%`, "--i": i }} />
            <small>{d.label}</small>
          </div>
        ))}
      </div>

      <h2>Recent submissions</h2>
      <table>
        <thead><tr><th>Date</th><th>Name</th><th>Email</th><th>Status</th></tr></thead>
        <tbody>
          {s.recent.map((r) => (
            <tr key={r.id}>
              <td>{new Date(r.createdAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}</td>
              <td><Link href={`/admin/submissions/${r.id}`}>{r.name}</Link></td>
              <td>{r.email}</td>
              <td><span className={`pill ${r.status}`}>{r.status === "done" ? "Done" : "New"}</span></td>
            </tr>
          ))}
          {s.recent.length === 0 && <tr><td colSpan={4}>No submissions yet.</td></tr>}
        </tbody>
      </table>
    </>
  );
}
