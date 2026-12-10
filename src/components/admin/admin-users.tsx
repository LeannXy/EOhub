"use client";

import { useEffect, useState } from "react";

type AdminUser = {
  id: string;
  username: string;
  email: string;
  phone: string;
  role: "USER" | "CLIENT_CORPORATE" | "PARTNER" | "VENDOR" | "ADMIN";
  isActive: boolean;
  createdAt: string;
  businessProfile: {
    businessName: string;
    businessCategory: string;
    city: string | null;
    verificationStatus: "PENDING" | "VERIFIED" | "REJECTED";
  } | null;
};

export default function AdminUsers() {
  const [query, setQuery] = useState("");
  const [items, setItems] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load(search = query) {
    setLoading(true);
    const params = new URLSearchParams({ pageSize: "100" });
    if (search.trim()) params.set("query", search.trim());
    const response = await fetch(`/api/admin/users?${params}`);
    const result = await response.json();
    setItems(response.ok ? result.items ?? [] : []);
    setError(response.ok ? "" : result.error ?? "Gagal memuat akun.");
    setLoading(false);
  }

  useEffect(() => {
    let active = true;
    async function loadInitial() {
      const response = await fetch("/api/admin/users?pageSize=100");
      const result = await response.json();
      if (!active) return;
      setItems(response.ok ? result.items ?? [] : []);
      setError(response.ok ? "" : result.error ?? "Gagal memuat akun.");
      setLoading(false);
    }
    void loadInitial();
    return () => { active = false; };
  }, []);

  return (
    <section className="space-y-6">
      <header>
        <p className="mb-2 text-sm font-semibold text-electric">Ekosistem akun</p>
        <h1 className="text-3xl font-bold tracking-tight text-[#191c1e]">Users &amp; Partners</h1>
        <p className="mt-2 text-sm text-muted">Data langsung dari database PostgreSQL.</p>
      </header>

      <form className="flex gap-2" onSubmit={(event) => { event.preventDefault(); void load(); }}>
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari username, email, telepon, atau bisnis" className="h-10 w-full max-w-md rounded-lg border border-line bg-white px-3 text-sm" />
        <button type="submit" className="rounded-lg bg-navy px-4 text-sm font-semibold text-white">Cari</button>
      </form>

      {error && <div role="alert" className="rounded-xl border border-[#efb7b0] bg-white px-4 py-3 text-sm text-[#9d3127]">{error}</div>}

      <div className="overflow-hidden rounded-xl border border-line bg-white">
        {loading ? <p className="p-5 text-sm text-muted">Memuat akun…</p> : items.length === 0 ? (
          <p className="p-8 text-center text-sm text-muted">Akun tidak ditemukan.</p>
        ) : (
          <div className="divide-y divide-line">
            {items.map((item) => (
              <article key={item.id} className="grid gap-3 p-5 md:grid-cols-[1fr_160px_120px] md:items-center">
                <div>
                  <h2 className="font-bold text-navy">{item.username}</h2>
                  <p className="text-sm text-muted">{item.email} · {item.phone}</p>
                  {item.businessProfile && <p className="mt-1 text-xs text-muted">{item.businessProfile.businessName} · {item.businessProfile.businessCategory} · {item.businessProfile.city ?? "Lokasi belum diisi"}</p>}
                </div>
                <span className="text-xs font-bold text-electric">{item.role}</span>
                <span className={`w-fit rounded-full px-2.5 py-1 text-xs font-bold ${item.isActive ? "bg-[#edf7ef] text-[#397247]" : "bg-[#fff1ef] text-[#9d3127]"}`}>{item.isActive ? "AKTIF" : "NONAKTIF"}</span>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
