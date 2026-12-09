"use client";

import { useEffect, useState } from "react";

type Vendor = {
  id: string;
  businessName: string;
  businessCategory: string;
  customCategory: string | null;
  city: string | null;
  verificationStatus: "PENDING" | "VERIFIED" | "REJECTED";
  user: { id: string; username: string; email: string; isActive: boolean };
  _count: { packages: number };
  packages: Array<{ id: string; name: string; isActive: boolean }>;
};

export default function AdminVendors() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [items, setItems] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load(search = query, nextStatus = status) {
    setLoading(true);
    const params = new URLSearchParams({ pageSize: "100" });
    if (search.trim()) params.set("query", search.trim());
    if (nextStatus) params.set("status", nextStatus);
    const response = await fetch(`/api/admin/vendors?${params}`);
    const result = await response.json();
    setItems(response.ok ? result.items ?? [] : []);
    setError(response.ok ? "" : result.error ?? "Gagal memuat vendor.");
    setLoading(false);
  }

  useEffect(() => {
    let active = true;
    async function loadInitial() {
      const response = await fetch("/api/admin/vendors?pageSize=100");
      const result = await response.json();
      if (!active) return;
      setItems(response.ok ? result.items ?? [] : []);
      setError(response.ok ? "" : result.error ?? "Gagal memuat vendor.");
      setLoading(false);
    }
    void loadInitial();
    return () => { active = false; };
  }, []);

  async function changeStatus(nextStatus: string) {
    setStatus(nextStatus);
    await load(query, nextStatus);
  }

  return (
    <section className="space-y-6">
      <header>
        <p className="mb-2 text-sm font-semibold text-electric">Direktori platform</p>
        <h1 className="text-3xl font-bold tracking-tight text-[#191c1e]">Vendors &amp; Catalog</h1>
        <p className="mt-2 text-sm text-muted">Data vendor dan paket langsung dari PostgreSQL.</p>
      </header>

      <div className="flex flex-wrap gap-2">
        <input value={query} onChange={(event) => setQuery(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") void load(); }} placeholder="Cari vendor atau kota" className="h-10 w-full max-w-md rounded-lg border border-line bg-white px-3 text-sm" />
        <select value={status} onChange={(event) => void changeStatus(event.target.value)} className="h-10 rounded-lg border border-line bg-white px-3 text-sm">
          <option value="">Semua status</option><option value="VERIFIED">Verified</option><option value="PENDING">Pending</option><option value="REJECTED">Rejected</option>
        </select>
      </div>

      {error && <div role="alert" className="rounded-xl border border-[#efb7b0] bg-white px-4 py-3 text-sm text-[#9d3127]">{error}</div>}

      <div className="overflow-hidden rounded-xl border border-line bg-white">
        {loading ? <p className="p-5 text-sm text-muted">Memuat vendor…</p> : items.length === 0 ? (
          <p className="p-8 text-center text-sm text-muted">Vendor tidak ditemukan.</p>
        ) : (
          <div className="divide-y divide-line">
            {items.map((item) => (
              <article key={item.id} className="grid gap-3 p-5 md:grid-cols-[1fr_180px_220px] md:items-center">
                <div>
                  <h2 className="font-bold text-navy">{item.businessName}</h2>
                  <p className="text-sm text-muted">{item.user.username} · {item.user.email}</p>
                  <p className="mt-1 text-xs text-muted">{item.businessCategory}{item.customCategory ? ` / ${item.customCategory}` : ""} · {item.city ?? "Lokasi belum diisi"}</p>
                </div>
                <div><span className="text-xs font-bold text-electric">{item.verificationStatus}</span><p className="mt-1 text-xs text-muted">{item._count.packages} paket</p></div>
                <div>{item.packages.map((pack) => <p key={pack.id} className="truncate text-xs text-muted">• {pack.name}{pack.isActive ? "" : " (diturunkan)"}</p>)}</div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
