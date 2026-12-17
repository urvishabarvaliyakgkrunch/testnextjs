import { Suspense } from "react";
import { requireOwner } from "@/lib/auth";
import { listAdmins } from "@/lib/admins";
import { removeAdmin } from "@/app/admin-actions";
import AddAdminForm from "./AddAdminForm";

export const metadata = { title: "Admins" };

export default function Page() {
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <Users />
    </Suspense>
  );
}

async function Users() {
  const me = await requireOwner();
  const admins = await listAdmins();
  return (
    <>
      <h1>Admins</h1>
      <table>
        <thead><tr><th>Email</th><th>Role</th><th>Created</th><th></th></tr></thead>
        <tbody>
          {admins.map((a) => (
            <tr key={a.id}>
              <td>{a.email}{a.id === me.id && " (you)"}</td>
              <td>{a.role}</td>
              <td>{new Date(a.created_at).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" })}</td>
              <td>
                {a.role !== "owner" && (
                  <form action={removeAdmin}>
                    <input type="hidden" name="id" value={a.id} />
                    <button className="danger">Remove</button>
                  </form>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <h2>Add admin</h2>
      <AddAdminForm />
    </>
  );
}
