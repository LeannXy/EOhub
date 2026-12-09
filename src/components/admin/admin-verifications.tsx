"use client";

import { useEffect, useState } from "react";
import { Check, RotateCcw, ShieldCheck, X } from "lucide-react";

type Application = {
  id: string;
  businessName: string;
  businessCategory: string;
  customCategory: string | null;
  city: string | null;
  provinceCode: string | null;
  province: string | null;
  regencyCode: string | null;
  regency: string | null;
  districtCode: string | null;
  district: string | null;
  country: string;
  postalCode: string | null;
  businessPhone: string | null;
  businessAddress: string | null;
  referralSource: string | null;
  referralDetail: string | null;
  verificationStatus: "PENDING" | "VERIFIED" | "REJECTED";
  createdAt: string;
  documents: Array<{ id: string; documentType: string; fileName: string; fileUrl: string }>;
  user: { id: string; username: string; email: string; phone: string; isActive: boolean };
};

export default function AdminVerifications() {
  const [status, setStatus] = useState<"PENDING" | "VERIFIED" | "REJECTED">("PENDING");
  const [items, setItems] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [referralSummary, setReferralSummary] = useState<Array<{ source: string; detail: string | null; count: number }>>([]);

  async function load(nextStatus = status) {
    setLoading(true);
    const response = await fetch(`/api/admin/verifications?status=${nextStatus}&pageSize=50`);
    const result = await response.json();
    setItems(response.ok ? result.items ?? [] : []);
    setReferralSummary(response.ok ? result.referralSummary ?? [] : []);
    setMessage(response.ok ? "" : result.error ?? "Gagal memuat pengajuan.");
    setLoading(false);
  }

  useEffect(() => {
    let active = true;
    async function loadInitial() {
      const response = await fetch(`/api/admin/verifications?status=PENDING&pageSize=50`);
      const result = await response.json();
      if (!active) return;
      setItems(response.ok ? result.items ?? [] : []);
      setReferralSummary(response.ok ? result.referralSummary ?? [] : []);
      setMessage(response.ok ? "" : result.error ?? "Gagal memuat pengajuan.");
      setLoading(false);
    }
    void loadInitial();
    return () => { active = false; };
  }, []);

  async function review(application: Application, decision: "VERIFIED" | "REJECTED") {
    let reason = "";
    if (decision === "REJECTED") {
      reason = window.prompt("Alasan penolakan:")?.trim() ?? "";
      if (!reason) return;
    }
    const response = await fetch(`/api/admin/verifications/${application.user.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: decision, reason }),
    });
    const result = await response.json();
    setMessage(response.ok ? `Pengajuan ${decision === "VERIFIED" ? "disetujui" : "ditolak"}.` : result.error);
    if (response.ok) await load();
  }

  async function changeStatus(nextStatus: "PENDING" | "VERIFIED" | "REJECTED") {
    setStatus(nextStatus);
    await load(nextStatus);
  }

  return (
    <section className="space-y-6">
      <header>
        <p className="mb-2 text-sm font-semibold text-electric">Pengawasan platform</p>
        <h1 className="text-3xl font-bold tracking-tight text-[#191c1e]">Verifikasi Vendor &amp; Partner</h1>
        <p className="mt-2 text-sm text-muted">Tinjau identitas bisnis dan keputusan pendaftaran.</p>
      </header>

      <div className="flex flex-wrap gap-2">
        {(["PENDING", "VERIFIED", "REJECTED"] as const).map((item) => (
          <button key={item} type="button" onClick={() => void changeStatus(item)} className={`rounded-lg border px-3 py-2 text-sm font-semibold ${status === item ? "border-electric bg-[#edf3ff] text-electric" : "border-line bg-white text-muted"}`}>{item}</button>
        ))}
      </div>

      <section className="rounded-xl border border-line bg-white p-5">
        <h2 className="font-bold text-navy">Sumber pendaftaran untuk analisis</h2>
        <p className="mt-1 text-xs text-muted">Rekap jawaban vendor dan partner dari seluruh status verifikasi.</p>
        {referralSummary.length ? (
          <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {referralSummary.map((item) => (
              <div key={`${item.source}:${item.detail ?? ''}`} className="rounded-lg bg-canvas/70 p-3 text-sm">
                <p className="font-semibold text-navy">{item.source}</p>
                {item.detail && <p className="text-xs text-muted">{item.detail}</p>}
                <p className="mt-1 text-electric">{item.count} pendaftar</p>
              </div>
            ))}
          </div>
        ) : <p className="mt-3 text-sm text-muted">Belum ada data sumber pendaftaran.</p>}
      </section>

      {message && <div role="status" className="rounded-xl border border-line bg-white px-4 py-3 text-sm">{message}</div>}

      <div className="overflow-hidden rounded-xl border border-line bg-white">
        {loading ? <p className="p-5 text-sm text-muted">Memuat pengajuan…</p> : items.length === 0 ? (
          <p className="p-8 text-center text-sm text-muted">Tidak ada pengajuan pada status ini.</p>
        ) : (
          <div className="divide-y divide-line">
            {items.map((item) => (
              <article key={item.id} className="grid gap-4 p-5 md:grid-cols-[1fr_auto] md:items-center">
                <div>
                  <div className="flex items-center gap-2"><ShieldCheck size={18} className="text-electric" /><h2 className="font-bold text-navy">{item.businessName}</h2></div>
                  <p className="mt-1 text-sm text-muted">{item.user.username} · {item.user.email} · {item.user.phone}</p>
                  <p className="mt-1 text-xs text-muted">{item.businessCategory}{item.customCategory ? ` / ${item.customCategory}` : ""} · {[item.district, item.regency ?? item.city, item.province].filter(Boolean).join(", ")}</p>
                  <p className="mt-1 text-xs text-muted">Telepon bisnis: {item.businessPhone ?? "—"} · {item.businessAddress ?? "Alamat tidak diisi"}{item.postalCode ? ` (${item.postalCode})` : ""}</p>
                  {item.referralSource && <p className="mt-1 text-xs text-electric">Tahu EOHub dari: {item.referralSource}{item.referralDetail ? ` · ${item.referralDetail}` : ""}</p>}
                  {item.documents.length > 0 && <p className="mt-2 text-xs text-electric">{item.documents.length} dokumen terlampir</p>}
                </div>
                {status === "PENDING" ? (
                  <div className="flex gap-2">
                    <button type="button" onClick={() => review(item, "VERIFIED")} className="inline-flex items-center gap-2 rounded-lg bg-[#247747] px-3 py-2 text-sm font-semibold text-white"><Check size={15} />Setujui</button>
                    <button type="button" onClick={() => review(item, "REJECTED")} className="inline-flex items-center gap-2 rounded-lg border border-[#efb7b0] px-3 py-2 text-sm font-semibold text-[#9d3127]"><X size={15} />Tolak</button>
                  </div>
                ) : <RotateCcw size={17} className="text-muted" />}
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
