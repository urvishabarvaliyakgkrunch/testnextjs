"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon from "@/components/Icon";

const links = [
  { href: "/admin", label: "Dashboard", icon: "dashboard", exact: true },
  { href: "/admin/submissions", label: "Submissions", icon: "mail" },
  { href: "/admin/orders", label: "Orders", icon: "orders" },
  { href: "/admin/posts", label: "Posts", icon: "posts" },
  { href: "/admin/products", label: "Products", icon: "products" },
  { href: "/admin/settings", label: "Settings", icon: "settings" },
  { href: "/admin/users", label: "Admins", icon: "users" },
  { href: "/admin/activity", label: "Activity log", icon: "activity" },
  { href: "/admin/account", label: "My account", icon: "user" },
];

export default function NavLinks() {
  const path = usePathname();
  return (
    <nav>
      {links.map((l) => {
        const active = l.exact ? path === l.href : path.startsWith(l.href);
        return (
          <Link key={l.href} href={l.href} className={active ? "active" : ""}>
            <Icon name={l.icon} />{l.label}
          </Link>
        );
      })}
      <a href="/" target="_blank" rel="noreferrer"><Icon name="external" />View website</a>
    </nav>
  );
}
