"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";

type PackageOption = { id: string; name: string; price: number; depositPercentage: number };
type PartnerPackageOption = PackageOption & { businessProfile: { id: string; businessName: string } };
type Collaboration = {
  id: string;
  status: "PENDING" | "ACTIVE" | "REJECTED" | "TERMINATED";
  agreementText: string;
  isRequester: boolean;
  canRespond: boolean;
  canTerminate: boolean;
  otherParty: { id: string; businessName: string; user: { username: string } };
};
type Inclusion = {
  id: string;
  status: "PENDING" | "ACTIVE" | "REJECTED" | "REMOVED";
  agreementText: string;
  canRespond: boolean;
  canRemove: boolean;
  vendorName: string;
  partnerName: string;
  vendorPackage: PackageOption;
  partnerPackage: PackageOption;
};
type DashboardData = {
  agreementText: string;
  collaborations: Collaboration[];
  inclusions: Inclusion[];
  ownPackages: PackageOption[];
  availablePartnerPackages: PartnerPackageOption[];
};

const money = (value: number) => `Rp${value.toLocaleString("id-ID")}`;
const statusLabel: Record<Collaboration["status"] | Inclusion["status"], string> = {
  PENDING: "Menunggu persetujuan",
  ACTIVE: "Aktif",
  REJECTED: "Ditolak",
  TERMINATED: "Berakhir",
  REMOVED: "Dihapus",
};
const fieldClass = "h-10 w-full rounded-lg border border-line bg-white px-3 text-xs outline-none focus:border-electric";

export default function PartnershipWorkspace({ role }: { role: "VENDOR" | "PARTNER" }) {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [collaborationId, setCollaborationId] = useState("");
  const [vendorPackageId, setVendorPackageId] = useState("");
  const [partnerPackageId, setPartnerPackageId] = useState("");
  const [packageTermsAccepted, setPackageTermsAccepted] = useState(false);

  async function load() {
    const response = await fetch("/api/partnerships", { cache: "no-store" });
    const result = await response.json();
    if (!response.ok || !result.ok) throw new Error(result.error ?? "Gagal memuat data kerja sama.");
    setData(result as DashboardData);
  }

  useEffect(() => {
    let active = true;
    fetch("/api/partnerships", { cache: "no-store" })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok || !result.ok) throw new Error(result.error ?? "Gagal memuat data kerja sama.");
        if (active) setData(result as DashboardData);
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : "Gagal memuat data.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const selectedVendorPackage = data?.ownPackages.find((item) => item.id === vendorPackageId);
  const selectedPartnerPackage = data?.availablePartnerPackages.find((item) => item.id === partnerPackageId);
  const selectedCollaboration = data?.collaborations.find((item) => item.id === collaborationId);
  const quote = useMemo(() => {
    if (!selectedVendorPackage || !selectedPartnerPackage) return null;
    const vendorDeposit = Math.round(selectedVendorPackage.price * selectedVendorPackage.depositPercentage / 100);
    const partnerDeposit = Math.round(selectedPartnerPackage.price * selectedPartnerPackage.depositPercentage / 100);
    return {
      total: selectedVendorPackage.price + selectedPartnerPackage.price,
      deposit: vendorDeposit + partnerDeposit,
      vendorDeposit,
      partnerDeposit,
    };
  }, [selectedVendorPackage, selectedPartnerPackage]);

  async function respond(path: string, id: string, action: "accept" | "reject" | "terminate" | "remove", consentKey = id) {
    setError("");
    setNotice("");
    if (!checked[consentKey]) {
      setError("Baca rincian persetujuan dan centang kotaknya sebelum melanjutkan.");
      return;
    }
    setBusy(true);
    try {
      const response = await fetch(path, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, action, agreementAccepted: true }),
      });
      const result = await response.json();
      if (!response.ok || !result.ok) throw new Error(result.error ?? "Respons tidak dapat disimpan.");
      setNotice(action === "accept" ? "Persetujuan berhasil dicatat." : action === "reject" ? "Permintaan ditolak." : action === "terminate" ? "Kerja sama diakhiri dan paket gabungan dinonaktifkan." : "Paket partner tidak lagi disertakan pada pesanan baru.");
      setChecked((current) => ({ ...current, [consentKey]: false }));
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Gagal menyimpan respons.");
    } finally {
      setBusy(false);
    }
  }

  async function submitInclusion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    if (!quote || !collaborationId || !packageTermsAccepted) {
      setError("Pilih kerja sama dan paket, lalu baca serta centang persetujuan paket.");
      return;
    }
    setBusy(true);
    try {
      const response = await fetch("/api/partnerships/inclusions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ collaborationId, vendorPackageId, partnerPackageId, agreementAccepted: true }),
      });
      const result = await response.json();
      if (!response.ok || !result.ok) throw new Error(result.error ?? "Permintaan paket gagal dikirim.");
      setNotice("Permintaan penambahan paket dikirim untuk persetujuan partner.");
      setPackageTermsAccepted(false);
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Gagal mengirim permintaan paket.");
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <p className="mt-6 rounded-xl border border-line bg-white p-6 text-sm text-muted">Memuat kerja sama...</p>;

  return (
    <section className="mt-6 space-y-5">
      <header className="rounded-xl bg-navy p-5 text-white sm:p-7">
        <p className="text-xs font-semibold uppercase tracking-[.14em] text-[#a9c5ff]">Hubungan bisnis</p>
        <h2 className="mt-2 text-xl font-bold">{role === "VENDOR" ? "Kelola partner" : "Vendor yang bekerja sama"}</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-white/75">Permintaan kerja sama dan persetujuan setiap paket dicatat terpisah. Persetujuan di aplikasi tidak menggantikan kontrak formal yang ditinjau dan ditandatangani para pihak.</p>
      </header>
      {error && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {notice && <p role="status" className="rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700">{notice}</p>}

      {role === "VENDOR" && (
        <form onSubmit={submitInclusion} className="rounded-xl border border-line bg-white p-5 sm:p-6">
          <h3 className="text-base font-bold">Ajukan paket partner ke paket vendor</h3>
          <p className="mt-1 text-xs text-muted">Partner harus menyetujui sebelum paket gabungan aktif dan dapat dipesan.</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <label className="grid gap-1.5 text-xs font-semibold">Kerja sama aktif<select required className={fieldClass} value={collaborationId} onChange={(event) => { setCollaborationId(event.target.value); setPartnerPackageId(""); }}><option value="">Pilih partner</option>{data?.collaborations.filter((item) => item.status === "ACTIVE").map((item) => <option key={item.id} value={item.id}>{item.otherParty.businessName}</option>)}</select></label>
            <label className="grid gap-1.5 text-xs font-semibold">Paket vendor<select required className={fieldClass} value={vendorPackageId} onChange={(event) => setVendorPackageId(event.target.value)}><option value="">Pilih paket Anda</option>{data?.ownPackages.map((item) => <option key={item.id} value={item.id}>{item.name} · {money(item.price)}</option>)}</select></label>
            <label className="grid gap-1.5 text-xs font-semibold">Paket partner<select required className={fieldClass} value={partnerPackageId} onChange={(event) => setPartnerPackageId(event.target.value)}><option value="">Pilih paket partner</option>{data?.availablePartnerPackages.filter((item) => item.businessProfile.id === selectedCollaboration?.otherParty.id).map((item) => <option key={item.id} value={item.id}>{item.businessProfile.businessName}: {item.name} · {money(item.price)}</option>)}</select></label>
          </div>
          {quote && selectedVendorPackage && selectedPartnerPackage && <div className="mt-4 rounded-lg bg-canvas p-4 text-sm"><p>Harga paket vendor: <b>{money(selectedVendorPackage.price)}</b> · DP {selectedVendorPackage.depositPercentage}% = {money(quote.vendorDeposit)}</p><p className="mt-1">Harga paket partner: <b>{money(selectedPartnerPackage.price)}</b> · DP {selectedPartnerPackage.depositPercentage}% = {money(quote.partnerDeposit)}</p><p className="mt-2 border-t border-line pt-2 font-bold">Total otomatis: {money(quote.total)} · Total DP: {money(quote.deposit)}</p></div>}
          {quote && <label className="mt-4 flex cursor-pointer gap-2 text-xs leading-5"><input type="checkbox" checked={packageTermsAccepted} onChange={(event) => setPackageTermsAccepted(event.target.checked)} className="mt-1 accent-electric" />Saya sudah membaca harga dan perhitungan DP di atas, dan menyetujui untuk mengajukan paket ini kepada partner. Partner tetap harus memberikan persetujuan.</label>}
          <button type="submit" disabled={busy || !quote || !packageTermsAccepted} className="mt-4 h-10 rounded-lg bg-navy px-4 text-xs font-semibold text-white disabled:opacity-50">Kirim permintaan persetujuan</button>
        </form>
      )}

      <section className="rounded-xl border border-line bg-white p-5 sm:p-6">
        <h3 className="text-base font-bold">{role === "VENDOR" ? "Daftar partner" : "Daftar vendor"}</h3>
        <div className="mt-4 grid gap-3">
          {data?.collaborations.map((item) => <article key={item.id} className="rounded-lg border border-line p-4">
            <div className="flex flex-wrap items-center justify-between gap-2"><div><p className="text-sm font-bold">{item.otherParty.businessName}</p><p className="text-xs text-muted">@{item.otherParty.user.username} · {item.isRequester ? "Diajukan oleh Anda" : "Diajukan kepada Anda"}</p></div><span className="rounded-full bg-canvas px-3 py-1 text-xs">{statusLabel[item.status]}</span></div>
            {item.canRespond && <div className="mt-4 rounded-lg bg-canvas p-3"><p className="text-xs leading-5">{item.agreementText}</p><label className="mt-3 flex cursor-pointer gap-2 text-xs leading-5"><input type="checkbox" checked={Boolean(checked[item.id])} onChange={(event) => setChecked((current) => ({ ...current, [item.id]: event.target.checked }))} className="mt-1 accent-electric" />Saya telah membaca dan memahami ketentuan kerja sama ini.</label><div className="mt-3 flex gap-2"><button type="button" disabled={busy || !checked[item.id]} onClick={() => void respond("/api/partnerships", item.id, "accept")} className="rounded-lg bg-navy px-4 py-2 text-xs font-semibold text-white disabled:opacity-50">Setujui & aktifkan</button><button type="button" disabled={busy || !checked[item.id]} onClick={() => void respond("/api/partnerships", item.id, "reject")} className="rounded-lg border border-line px-4 py-2 text-xs disabled:opacity-50">Tolak</button></div></div>}
            {item.canTerminate && <div className="mt-4 rounded-lg bg-canvas p-3"><label className="flex cursor-pointer gap-2 text-xs leading-5"><input type="checkbox" checked={Boolean(checked[`end-${item.id}`])} onChange={(event) => setChecked((current) => ({ ...current, [`end-${item.id}`]: event.target.checked }))} className="mt-1 accent-electric" />Saya memahami bahwa paket gabungan terkait akan dinonaktifkan untuk pesanan baru.</label><button type="button" disabled={busy || !checked[`end-${item.id}`]} onClick={() => void respond("/api/partnerships", item.id, "terminate", `end-${item.id}`)} className="mt-3 rounded-lg border border-red-200 px-4 py-2 text-xs text-red-700 disabled:opacity-50">Akhiri kerja sama</button></div>}
          </article>)}
          {!data?.collaborations.length && <p className="rounded-lg bg-canvas p-4 text-sm text-muted">Belum ada permintaan kerja sama. Buka profil vendor atau partner untuk memulai.</p>}
        </div>
      </section>

      <section className="rounded-xl border border-line bg-white p-5 sm:p-6">
        <h3 className="text-base font-bold">Persetujuan paket gabungan</h3>
        <div className="mt-4 grid gap-3">
          {data?.inclusions.map((item) => {
            const total = item.vendorPackage.price + item.partnerPackage.price;
            const deposit = Math.round(item.vendorPackage.price * item.vendorPackage.depositPercentage / 100) + Math.round(item.partnerPackage.price * item.partnerPackage.depositPercentage / 100);
            return <article key={item.id} className="rounded-lg border border-line p-4">
              <div className="flex flex-wrap items-start justify-between gap-2"><div><p className="text-sm font-bold">{item.vendorPackage.name} + {item.partnerPackage.name}</p><p className="mt-1 text-xs text-muted">{item.vendorName} × {item.partnerName}</p><p className="mt-2 text-xs">Total {money(total)} · DP gabungan {money(deposit)}</p></div><span className="rounded-full bg-canvas px-3 py-1 text-xs">{statusLabel[item.status]}</span></div>
              {item.canRespond && <div className="mt-4 rounded-lg bg-canvas p-3"><p className="text-xs leading-5">{item.agreementText}</p><label className="mt-3 flex cursor-pointer gap-2 text-xs leading-5"><input type="checkbox" checked={Boolean(checked[item.id])} onChange={(event) => setChecked((current) => ({ ...current, [item.id]: event.target.checked }))} className="mt-1 accent-electric" />Saya menyetujui paket, harga, serta perhitungan DP yang tertera.</label><div className="mt-3 flex gap-2"><button type="button" disabled={busy || !checked[item.id]} onClick={() => void respond("/api/partnerships/inclusions", item.id, "accept")} className="rounded-lg bg-navy px-4 py-2 text-xs font-semibold text-white disabled:opacity-50">Setujui paket</button><button type="button" disabled={busy || !checked[item.id]} onClick={() => void respond("/api/partnerships/inclusions", item.id, "reject")} className="rounded-lg border border-line px-4 py-2 text-xs disabled:opacity-50">Tolak</button></div></div>}
              {item.canRemove && <div className="mt-4 rounded-lg bg-canvas p-3"><label className="flex cursor-pointer gap-2 text-xs leading-5"><input type="checkbox" checked={Boolean(checked[`remove-${item.id}`])} onChange={(event) => setChecked((current) => ({ ...current, [`remove-${item.id}`]: event.target.checked }))} className="mt-1 accent-electric" />Saya memahami paket ini tidak lagi disertakan pada pesanan baru.</label><button type="button" disabled={busy || !checked[`remove-${item.id}`]} onClick={() => void respond("/api/partnerships/inclusions", item.id, "remove", `remove-${item.id}`)} className="mt-3 rounded-lg border border-red-200 px-4 py-2 text-xs text-red-700 disabled:opacity-50">Hapus paket gabungan</button></div>}
            </article>;
          })}
          {!data?.inclusions.length && <p className="rounded-lg bg-canvas p-4 text-sm text-muted">Belum ada paket gabungan yang diajukan.</p>}
        </div>
      </section>
    </section>
  );
}
