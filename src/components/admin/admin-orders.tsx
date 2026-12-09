"use client";

import { useEffect, useState } from "react";

type Order = {
  id: string;
  packageName: string;
  packagePrice: number;
  eventName: string;
  eventType: string;
  eventDate: string;
  location: string;
  guestCount: number;
  status: "PENDING" | "ACCEPTED" | "REJECTED";
  createdAt: string;
  user: { username: string; email: string };
  vendorProfile: { businessName: string };
};

const formatRupiah = (value: number) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(value);

export default function AdminOrders() {
  const [status, setStatus] = useState("");
  const [items, setItems] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function loadInitial() {
      const response = await fetch("/api/admin/orders?pageSize=50");
      const result = await response.json();
      if (!active) return;
      setItems(response.ok ? result.items ?? [] : []);
      setError(response.ok ? "" : result.error ?? "Gagal memuat pesanan.");
      setLoading(false);
    }
    void loadInitial();
    return () => { active = false; };
  }, []);

  async function changeStatus(nextStatus: string) {
    setStatus(nextStatus);
    const params = new URLSearchParams({ pageSize: "50" });
    if (nextStatus) params.set("status", nextStatus);
    setLoading(true);
    const response = await fetch(`/api/admin/orders?${params}`);
    const result = await response.json();
    setItems(response.ok ? result.items ?? [] : []);
    setError(response.ok ? "" : result.error ?? "Gagal memuat pesanan.");
    setLoading(false);
  }

  return (
    <section className="space-y-6">
      <header>
        <p className="mb-2 text-sm font-semibold text-electric">Pengawasan transaksi</p>
        <h1 className="text-3xl font-bold tracking-tight text-[#191c1e]">Orders &amp; Disputes</h1>
        <p className="mt-2 text-sm text-muted">Pantau seluruh pesanan marketplace secara terbaca.</p>
      </header>

      <select value={status} onChange={(event) => void changeStatus(event.target.value)} className="rounded-lg border border-line bg-white px-3 py-2 text-sm font-semibold">
        <option value="">Semua status</option>
        <option value="PENDING">Pending</option>
        <option value="ACCEPTED">Accepted</option>
        <option value="REJECTED">Rejected</option>
      </select>

      {error && <div role="alert" className="rounded-xl border border-[#efb7b0] bg-white px-4 py-3 text-sm text-[#9d3127]">{error}</div>}

      <div className="overflow-x-auto rounded-xl border border-line bg-white">
        {loading ? <p className="p-5 text-sm text-muted">Memuat pesanan…</p> : items.length === 0 ? (
          <p className="p-8 text-center text-sm text-muted">Belum ada pesanan.</p>
        ) : (
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="border-b border-line bg-canvas text-xs uppercase text-muted"><tr><th className="px-5 py-3">Pesanan</th><th className="px-5 py-3">Pelanggan</th><th className="px-5 py-3">Vendor</th><th className="px-5 py-3">Acara</th><th className="px-5 py-3">Nilai</th><th className="px-5 py-3">Status</th></tr></thead>
            <tbody className="divide-y divide-line">{items.map((order) => (
              <tr key={order.id} className="hover:bg-canvas/50">
                <td className="px-5 py-4"><p className="font-semibold text-navy">{order.packageName}</p><p className="mt-1 text-xs text-muted">{order.id}</p></td>
                <td className="px-5 py-4"><p>{order.user.username}</p><p className="text-xs text-muted">{order.user.email}</p></td>
                <td className="px-5 py-4">{order.vendorProfile.businessName}</td>
                <td className="px-5 py-4"><p>{order.eventName}</p><p className="text-xs text-muted">{order.eventDate} · {order.location} · {order.guestCount} tamu</p></td>
                <td className="px-5 py-4 font-semibold">{formatRupiah(order.packagePrice)}</td>
                <td className="px-5 py-4"><span className="rounded-full bg-[#edf3ff] px-2.5 py-1 text-xs font-bold text-electric">{order.status}</span></td>
              </tr>
            ))}</tbody>
          </table>
        )}
      </div>
    </section>
  );
}
