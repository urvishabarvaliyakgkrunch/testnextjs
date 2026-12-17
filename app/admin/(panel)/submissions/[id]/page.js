import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth";
import { getSubmission } from "@/lib/storage";
import { removeSubmission, changeStatus } from "@/app/admin-actions";

export const metadata = { title: "Submission" };

export default function Page({ params }) {
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <Detail params={params} />
    </Suspense>
  );
}

async function Detail({ params }) {
  await requireAdmin();
  const { id } = await params;
  const num = Number(id);
  if (!Number.isInteger(num)) notFound();
  const s = await getSubmission(num);
  if (!s) notFound();
  const subject = encodeURIComponent(`Re: your message`);

  return (
    <>
      <p><Link href="/admin/submissions">← Back to submissions</Link></p>
      <h1>Submission #{s.id}</h1>
      <div className="panel">
        <dl>
          <dt>Name</dt><dd>{s.name}</dd>
          <dt>Email</dt><dd>{s.email}</dd>
          <dt>Received</dt>
          <dd>{new Date(s.createdAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}</dd>
          <dt>Status</dt><dd><span className={`pill ${s.status}`}>{s.status === "done" ? "Done" : "New"}</span></dd>
          <dt>Message</dt><dd className="full">{s.message}</dd>
        </dl>
        <div className="actions">
          <a className="btn" href={`mailto:${s.email}?subject=${subject}`}>Reply by email</a>
          <form action={changeStatus}>
            <input type="hidden" name="id" value={s.id} />
            <input type="hidden" name="status" value={s.status === "done" ? "new" : "done"} />
            <button>{s.status === "done" ? "Mark as New" : "Mark as Done"}</button>
          </form>
          <form action={removeSubmission}>
            <input type="hidden" name="id" value={s.id} />
            <input type="hidden" name="back" value="1" />
            <button className="danger">Delete</button>
          </form>
        </div>
      </div>
    </>
  );
}
