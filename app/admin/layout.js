import Link from "next/link";
import { logout } from "../admin-actions";

export const metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }) {
  return (
    <div className="admin">
      <aside className="side">
        <h2>Admin</h2>
        <nav>
          <Link href="/admin">Dashboard</Link>
          <Link href="/admin/submissions">Submissions</Link>
          <Link href="/" target="_blank">Website</Link>
        </nav>
        <form action={logout}><button type="submit">Logout</button></form>
      </aside>
      <section className="content">{children}</section>
    </div>
  );
}
