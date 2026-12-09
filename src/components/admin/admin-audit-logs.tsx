"use client";

import { useEffect, useState } from "react";

type AuditLog = {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  reason: string | null;
  metadata: unknown;
  createdAt: string;
  actor: { username: string; email: string } | null;
};

export default function AdminAuditLogs() {
  const [items, setItems] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      const response = await fetch("/api/admin/audit-logs?pageSize=100");
      const result = await response.json();
      setItems(response.ok ? result.items ?? [] : []);
      setError(response.ok ? "" : result.error ?? "Gagal memuat audit log.");
      setLoading(false);
    }
    void load();
  }, []);

  return (
    <section className="space-y-6">
      <header>
        <p className="mb-2 text-sm font-semibold text-electric">Keamanan platform</p>
        <h1 className="text-3xl font-bold tracking-tight text-[#191c1e]">Audit Log</h1>
        <p className="mt-2 text-sm text-muted">Jejak keputusan sensitif yang dilakukan Super Admin.</p>
      </header>
      {error && <div role="alert" className="rounded-xl border border-[#efb7b0] bg-white px-4 py-3 text-sm text-[#9d3127]">{error}</div>}
      <div className="overflow-hidden rounded-xl border border-line bg-white">
        {loading ? <p className="p-5 text-sm text-muted">Memuat audit log…</p> : items.length === 0 ? (
          <p className="p-8 text-center text-sm text-muted">Belum ada aktivitas tercatat.</p>
        ) : (
          <div className="divide-y divide-line">
            {items.map((item) => (
              <article key={item.id} className="p-5">
                <div className="flex flex-wrap justify-between gap-2"><h2 className="font-bold text-navy">{item.action}</h2><time className="text-xs text-muted">{new Date(item.createdAt).toLocaleString("id-ID")}</time></div>
                <p className="mt-1 text-sm text-muted">{item.actor ? `${item.actor.username} · ${item.actor.email}` : "Aktor tidak tersedia"}</p>
                <p className="mt-1 text-xs text-muted">{item.entityType} · {item.entityId}</p>
                {item.reason && <p className="mt-2 text-sm"><span className="font-semibold">Alasan:</span> {item.reason}</p>}
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
