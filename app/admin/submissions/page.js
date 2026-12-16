import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth";
import { searchSubmissions } from "@/lib/storage";
import { removeSubmission, changeStatus } from "../../admin-actions";

export default function Page({ searchParams }) {
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <List searchParams={searchParams} />
    </Suspense>
  );
}

async function List({ searchParams }) {
  await requireAdmin();
  const { q = "" } = await searchParams;
  const items = await searchSubmissions(String(q).slice(0, 100));
  return (
    <>
      <h1>Submissions ({items.length})</h1>
      <form className="search">
        <input name="q" defaultValue={q} placeholder="Search name, email or message" />
        <button>Search</button>
      </form>
      <table>
        <thead><tr><th>Date</th><th>Name</th><th>Email</th><th>Message</th><th>Status</th><th></th></tr></thead>
        <tbody>
          {items.map((s) => (
            <tr key={s.id}>
              <td>{new Date(s.createdAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}</td>
              <td>{s.name}</td><td>{s.email}</td><td>{s.message}</td>
              <td>
                <form action={changeStatus}>
                  <input type="hidden" name="id" value={s.id} />
                  <input type="hidden" name="status" value={s.status === "done" ? "new" : "done"} />
                  <button className={`pill ${s.status}`}>{s.status === "done" ? "Done ✓" : "New"}</button>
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
        </tbody>
      </table>
    </>
  );
}
