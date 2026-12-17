import { requireAdmin } from "@/lib/auth";
import { allSubmissions } from "@/lib/storage";

// Escapes CSV and neutralises spreadsheet formulas (=, +, -, @)
function cell(v) {
  let s = String(v ?? "");
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

export async function GET() {
  await requireAdmin();
  const rows = await allSubmissions();
  const lines = [["ID", "Date", "Name", "Email", "Message", "Status"].map(cell).join(",")];
  for (const r of rows) {
    lines.push([r.id, new Date(r.createdAt).toISOString(), r.name, r.email, r.message, r.status].map(cell).join(","));
  }
  return new Response("﻿" + lines.join("\r\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="submissions.csv"',
      "Cache-Control": "no-store",
    },
  });
}
