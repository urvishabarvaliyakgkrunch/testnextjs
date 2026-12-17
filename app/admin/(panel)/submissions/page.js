import Link from "next/link";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth";
import { listSubmissions } from "@/lib/storage";
import { removeSubmission, changeStatus } from "@/app/admin-actions";

export const metadata = { title: "Submissions" };

const PAGE_SIZE = 20;

export default function Page({ searchParams }) {
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <List searchParams={searchParams} />
    </Suspense>
  );
}

function href({ q, status, page }) {
  const p = new URLSearchParams();
  if (q) p.set("q", q);
  if (status && status !== "all") p.set("status", status);
  if (page > 1) p.set("page", String(page));
  const s = p.toString();
  return `/admin/submissions${s ? `?${s}` : ""}`;
}

async function List({ searchParams }) {
  const sp = await searchParams;
  const q = String(sp.q || "").slice(0, 100);
  const status = ["new", "done"].includes(sp.status) ? sp.status : "all";
  const page = Math.max(1, parseInt(sp.page, 10) || 1);
  const [, { rows, total }] = await Promise.all([requireAdmin(), listSubmissions({ q, status, page, pageSize: PAGE_SIZE })]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <>
      <div className="head">
        <h1>Submissions ({total})</h1>
        <a className="btn" href="/admin/export">Download CSV</a>
      </div>

      <form className="search">
        <input name="q" defaultValue={q} placeholder="Search name, email or message" />
        <select name="status" defaultValue={status}>
          <option value="all">All</option>
          <option value="new">New</option>
          <option value="done">Done</option>
        </select>
        <button>Search</button>
      </form>

      <table>
        <thead><tr><th>Date</th><th>Name</th><th>Email</th><th>Message</th><th>Status</th><th></th></tr></thead>
        <tbody>
          {rows.map((s) => (
            <tr key={s.id}>
              <td>{new Date(s.createdAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}</td>
              <td><Link href={`/admin/submissions/${s.id}`}>{s.name}</Link></td>
              <td>{s.email}</td>
              <td className="msg">{s.message.length > 80 ? `${s.message.slice(0, 80)}…` : s.message}</td>
              <td>
                <form action={changeStatus}>
                  <input type="hidden" name="id" value={s.id} />
                  <input type="hidden" name="status" value={s.status === "done" ? "new" : "done"} />
                  <button className={`pill ${s.status}`} title="Click to toggle">{s.status === "done" ? "Done ✓" : "New"}</button>
                </form>
              </td>
              <td>
                <form action={removeSubmission}>
                  <input type="hidden" name="id" value={s.id} />
                  <button className="danger">Delete</button>
                </form>
              </td>
            </tr>
          ))}
          {rows.length === 0 && <tr><td colSpan={6}>No submissions found.</td></tr>}
        </tbody>
      </table>

      {pages > 1 && (
        <div className="pager">
          {page > 1 && <Link href={href({ q, status, page: page - 1 })}>← Previous</Link>}
          <span>Page {page} of {pages}</span>
          {page < pages && <Link href={href({ q, status, page: page + 1 })}>Next →</Link>}
        </div>
      )}
    </>
  );
}
