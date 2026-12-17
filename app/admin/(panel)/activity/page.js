import Link from "next/link";
import { Suspense } from "react";
import { requireOwner } from "@/lib/auth";
import { listActivity } from "@/lib/activity";

export const metadata = { title: "Activity log" };

const PAGE_SIZE = 30;

export default function Page({ searchParams }) {
  return <Suspense fallback={<p>Loading...</p>}><Activity searchParams={searchParams} /></Suspense>;
}

async function Activity({ searchParams }) {
  await requireOwner();
  const page = Math.max(1, parseInt((await searchParams).page, 10) || 1);
  const { rows, total } = await listActivity({ page, pageSize: PAGE_SIZE });
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  return (
    <>
      <h1>Activity log ({total})</h1>
      <table>
        <thead><tr><th>When</th><th>Admin</th><th>Action</th><th>Details</th></tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td>{new Date(r.created_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}</td>
              <td>{r.admin_email}</td>
              <td><code>{r.action}</code></td>
              <td>{r.details}</td>
            </tr>
          ))}
          {rows.length === 0 && <tr><td colSpan={4}>No activity yet.</td></tr>}
        </tbody>
      </table>
      {pages > 1 && (
        <div className="pager">
          {page > 1 && <Link href={`/admin/activity?page=${page - 1}`}>← Newer</Link>}
          <span>Page {page} of {pages}</span>
          {page < pages && <Link href={`/admin/activity?page=${page + 1}`}>Older →</Link>}
        </div>
      )}
    </>
  );
}
