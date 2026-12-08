"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import PackageOrderChat from "@/components/shared/package-order-chat";

type InboxOrder = {
  id: string;
  packageName: string;
  eventName: string;
  status: "PENDING" | "ACCEPTED" | "REJECTED";
  vendorProfile: { businessName: string };
};

export default function PackageOrderInbox({ orders }: { orders: InboxOrder[] }) {
  const searchParams = useSearchParams();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const requestedId = searchParams.get("orderId");
  const selectedOrderId = orders.some((order) => order.id === selectedId)
    ? selectedId
    : orders.some((order) => order.id === requestedId)
      ? requestedId
      : orders[0]?.id ?? null;

  return (
    <section className="grid gap-3 min-[901px]:grid-cols-[260px_1fr]">
      <aside className="rounded-[12px] border border-line bg-white p-3">
        <h2 className="px-3 py-2 text-[9px] font-bold uppercase tracking-[.12em] text-muted">Vendor pesanan Anda</h2>
        {orders.length === 0 && <p className="px-3 py-4 text-[9px] text-muted">Belum ada percakapan. Pesan vendor akan tersedia setelah Anda memesan paket.</p>}
        {orders.map((order) => (
          <button key={order.id} type="button" onClick={() => setSelectedId(order.id)} className={`w-full rounded-[9px] px-3 py-3 text-left ${selectedOrderId === order.id ? "bg-[#edf3ff]" : "hover:bg-canvas"}`}>
            <div className="flex items-center justify-between gap-2"><strong className="truncate text-[10px]">{order.vendorProfile.businessName}</strong><span className={`shrink-0 rounded-full px-2 py-1 text-[8px] font-semibold ${order.status === "PENDING" ? "bg-[#fff4df] text-[#9a6500]" : order.status === "ACCEPTED" ? "bg-[#edf7ef] text-[#397247]" : "bg-[#fff0f0] text-[#b54b4b]"}`}>{order.status === "PENDING" ? "Menunggu" : order.status === "ACCEPTED" ? "Diterima" : "Ditolak"}</span></div>
            <p className="mt-1 truncate text-[9px] text-muted">{order.eventName} · {order.packageName}</p>
          </button>
        ))}
      </aside>
      <div>
        {selectedOrderId
          ? <PackageOrderChat orderId={selectedOrderId} />
          : <div className="grid min-h-[360px] place-items-center rounded-[12px] border border-dashed border-line bg-white p-5 text-center text-[10px] text-muted">Pilih vendor untuk membuka percakapan terkait pesanan paket.</div>}
      </div>
    </section>
  );
}
