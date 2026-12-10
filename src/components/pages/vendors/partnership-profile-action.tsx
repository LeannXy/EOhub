"use client";

import { useEffect, useState } from "react";
import type { PublicVendorProfile } from "@/types/vendor-package";

type ViewerRole = "VENDOR" | "PARTNER" | "USER" | "ADMIN";
const agreementText = "Saya memahami bahwa permintaan ini memulai proses kerja sama di EOHub. Ruang lingkup, tanggung jawab, jadwal, pembatalan, dan pembayaran untuk setiap pekerjaan perlu disepakati dengan jelas oleh kedua pihak. Persetujuan ini bukan pengganti kontrak tertulis yang ditandatangani para pihak.";

export default function PartnershipProfileAction({ profile }: { profile: PublicVendorProfile }) {
  const [role, setRole] = useState<ViewerRole | null>(null);
  const [viewerUsername, setViewerUsername] = useState("");
  const [open, setOpen] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    fetch("/api/auth/me", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) return null;
        const result = await response.json();
        if (result.ok) {
          setRole(result.user.role);
          setViewerUsername(result.user.username);
        }
        return null;
      })
      .catch(() => undefined);
  }, []);

  const canInvite = role === "VENDOR" && profile.accountType === "PARTNER";
  const canRequest = role === "PARTNER" && profile.accountType === "VENDOR";
  if ((!canInvite && !canRequest) || viewerUsername === profile.username) return null;

  async function submit() {
    if (!accepted) {
      setError("Baca dan centang persetujuan terlebih dahulu.");
      return;
    }
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/partnerships", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: profile.username, agreementAccepted: true }),
      });
      const result = await response.json();
      if (!response.ok || !result.ok) throw new Error(result.error ?? "Permintaan tidak dapat dikirim.");
      setNotice("Permintaan kerja sama berhasil dikirim dan menunggu persetujuan.");
      setOpen(false);
      setAccepted(false);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Permintaan gagal dikirim.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-5">
      <button type="button" onClick={() => { setOpen(true); setError(""); }} className="h-10 rounded-lg bg-navy px-4 text-xs font-semibold text-white hover:bg-[#10244b]">
        {canInvite ? "Ajak bergabung" : "Minta bergabung"}
      </button>
      {notice && <p role="status" className="mt-2 text-xs text-green-700">{notice}</p>}
      {open && <div className="fixed inset-0 z-[100] grid place-items-center bg-navy/45 p-4">
        <section role="dialog" aria-modal="true" aria-labelledby="collaboration-agreement-title" className="w-full max-w-lg rounded-xl bg-white p-5 shadow-2xl sm:p-6">
          <h2 id="collaboration-agreement-title" className="text-base font-bold">Persetujuan kerja sama</h2>
          <p className="mt-3 rounded-lg bg-canvas p-4 text-sm leading-6">{agreementText}</p>
          <p className="mt-3 text-xs leading-5 text-muted">Tinjau dan sepakati ruang lingkup, tanggung jawab, pembayaran, pembatalan, serta dokumen formal secara terpisah sebelum mulai bekerja.</p>
          <label className="mt-4 flex cursor-pointer gap-2 text-xs leading-5"><input type="checkbox" checked={accepted} onChange={(event) => setAccepted(event.target.checked)} className="mt-1 accent-electric" />Saya sudah membaca dan memahami ketentuan di atas, dan ingin mengirim permintaan.</label>
          {error && <p role="alert" className="mt-3 text-xs text-red-700">{error}</p>}
          <div className="mt-5 flex justify-end gap-2"><button type="button" onClick={() => { setOpen(false); setAccepted(false); }} className="h-10 rounded-lg border border-line px-4 text-xs">Batal</button><button type="button" disabled={!accepted || busy} onClick={() => void submit()} className="h-10 rounded-lg bg-navy px-4 text-xs font-semibold text-white disabled:opacity-50">{busy ? "Mengirim..." : canInvite ? "Kirim ajakan" : "Kirim permintaan"}</button></div>
        </section>
      </div>}
    </div>
  );
}
