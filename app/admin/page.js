import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth";
import { getStats } from "@/lib/storage";

export default function Page() {
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <Dashboard />
    </Suspense>
  );
}

async function Dashboard() {
  await requireAdmin();
  const s = await getStats();
  return (
    <>
      <h1>Dashboard</h1>
      <div className="cards">
        <div className="card"><b>{s.total}</b><span>Total submissions</span></div>
        <div className="card"><b>{s.today}</b><span>Today</span></div>
        <div className="card"><b>{s.new_count}</b><span>New (pending)</span></div>
      </div>
    </>
  );
}
