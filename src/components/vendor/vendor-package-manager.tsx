"use client";

import { useEffect, useState, type FormEvent } from "react";
import { ImagePlus, Package, Pencil, Plus, Trash2, X } from "lucide-react";
import { BUSINESS_CATEGORIES } from "@/components/auth/register/constants";
import type { VendorPackageInput, VendorPackageRecord } from "@/types/vendor-package";

const inputClass = "h-10 w-full rounded-[9px] border border-line bg-white px-3 text-[10px] outline-none focus:border-electric";
const areaClass = "w-full rounded-[9px] border border-line bg-white px-3 py-2.5 text-[10px] outline-none focus:border-electric";
const IMAGE_LIMIT = 8;

type PackageDraft = {
  name: string;
  category: string;
  description: string;
  price: string;
  depositPercentage: string;
  capacity: string;
  contents: string[];
  thumbnailUrl: string;
  supportingImageUrls: string[];
  isActive: boolean;
};

const emptyDraft: PackageDraft = {
  name: "",
  category: "",
  description: "",
  price: "",
  depositPercentage: "30",
  capacity: "",
  contents: [],
  thumbnailUrl: "",
  supportingImageUrls: [],
  isActive: true,
};

function formatPrice(value: number) {
  return `Rp${value.toLocaleString("id-ID")}`;
}

function draftFromPackage(item: VendorPackageRecord): PackageDraft {
  return {
    name: item.name,
    category: item.category,
    description: item.description,
    price: String(item.price),
    depositPercentage: String(item.depositPercentage),
    capacity: item.capacity > 0 ? String(item.capacity) : "",
    contents: item.contents,
    thumbnailUrl: item.thumbnailUrl ?? "",
    supportingImageUrls: item.supportingImageUrls,
    isActive: item.isActive,
  };
}

function cssImageUrl(url: string) {
  const escaped = url.replace(/[\\"'\n\r\f]/g, (character) => `\\${character.codePointAt(0)!.toString(16)} `);
  return `url("${escaped}")`;
}

export default function VendorPackageManager({ query }: { query: string }) {
  const [packages, setPackages] = useState<VendorPackageRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<VendorPackageRecord | null>(null);
  const [draft, setDraft] = useState<PackageDraft>(emptyDraft);
  const [itemInput, setItemInput] = useState("");
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [supportingFiles, setSupportingFiles] = useState<File[]>([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/vendor/packages", { cache: "no-store", signal: controller.signal })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok || !data.ok) throw new Error(data.error ?? "Gagal memuat paket.");
        setPackages(data.packages);
      })
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) {
          setError(cause instanceof Error ? cause.message : "Gagal memuat paket.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

  function openCreate() {
    setEditing(null);
    setDraft(emptyDraft);
    setItemInput("");
    setThumbnailFile(null);
    setSupportingFiles([]);
    setError("");
    setModalOpen(true);
  }

  function openEdit(item: VendorPackageRecord) {
    setEditing(item);
    setDraft(draftFromPackage(item));
    setItemInput("");
    setThumbnailFile(null);
    setSupportingFiles([]);
    setError("");
    setModalOpen(true);
  }

  function closeModal() {
    if (saving) return;
    setModalOpen(false);
    setThumbnailFile(null);
    setSupportingFiles([]);
    setError("");
  }

  function addContent() {
    const value = itemInput.trim();
    if (!value || draft.contents.length >= 30 || draft.contents.includes(value)) return;
    setDraft((current) => ({ ...current, contents: [...current.contents, value] }));
    setItemInput("");
  }

  function removeSupportingImage(index: number) {
    setDraft((current) => ({
      ...current,
      supportingImageUrls: current.supportingImageUrls.filter((_, itemIndex) => itemIndex !== index),
    }));
  }

  async function savePackage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    if (!draft.name.trim() || !draft.category.trim() || draft.price === "" || draft.capacity === "" || (!draft.thumbnailUrl && !thumbnailFile)) {
      setError("Lengkapi nama, kategori, harga, kapasitas, dan pilih foto thumbnail dari perangkat.");
      return;
    }
    if (!Number.isSafeInteger(Number(draft.price)) || Number(draft.price) < 0) {
      setError("Harga harus berupa angka rupiah yang valid.");
      return;
    }
    if (!Number.isSafeInteger(Number(draft.capacity)) || Number(draft.capacity) < 1) {
      setError("Kapasitas tamu harus berupa bilangan bulat minimal 1.");
      return;
    }
    if (draft.supportingImageUrls.length + supportingFiles.length > IMAGE_LIMIT) {
      setError(`Maksimal ${IMAGE_LIMIT} foto pendukung.`);
      return;
    }

    const payload: VendorPackageInput = {
      name: draft.name.trim(),
      category: draft.category.trim(),
      description: draft.description.trim(),
      price: Number(draft.price),
      depositPercentage: Number(draft.depositPercentage),
      capacity: Number(draft.capacity),
      contents: draft.contents,
      thumbnailUrl: draft.thumbnailUrl || null,
      supportingImageUrls: draft.supportingImageUrls,
      isActive: draft.isActive,
    };
    const formData = new FormData();
    formData.set("payload", JSON.stringify(payload));
    if (thumbnailFile) formData.set("thumbnail", thumbnailFile);
    supportingFiles.forEach((file) => formData.append("supportingImages", file));

    setSaving(true);
    try {
      const response = await fetch(editing ? `/api/vendor/packages/${editing.id}` : "/api/vendor/packages", {
        method: editing ? "PATCH" : "POST",
        body: formData,
      });
      const data = await response.json();
      if (!response.ok || !data.ok) throw new Error(data.error ?? "Gagal menyimpan paket.");

      const saved = data.package as VendorPackageRecord;
      setPackages((current) => editing
        ? current.map((item) => item.id === saved.id ? saved : item)
        : [saved, ...current]);
      setModalOpen(false);
      setThumbnailFile(null);
      setSupportingFiles([]);
      setNotice(editing ? "Paket berhasil diperbarui." : "Paket berhasil ditambahkan.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Gagal menyimpan paket.");
    } finally {
      setSaving(false);
    }
  }

  async function deletePackage(item: VendorPackageRecord) {
    if (!window.confirm(`Hapus paket “${item.name}”?`)) return;
    setDeletingId(item.id);
    setNotice("");
    try {
      const response = await fetch(`/api/vendor/packages/${item.id}`, { method: "DELETE" });
      const data = await response.json();
      if (!response.ok || !data.ok) throw new Error(data.error ?? "Gagal menghapus paket.");
      setPackages((current) => current.filter((entry) => entry.id !== item.id));
      setNotice("Paket berhasil dihapus.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Gagal menghapus paket.");
    } finally {
      setDeletingId(null);
    }
  }

  const search = query.trim().toLowerCase();
  const filtered = packages.filter((item) =>
    !search || [item.name, item.category, item.description, ...item.contents].join(" ").toLowerCase().includes(search),
  );

  return (
    <section className="mt-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-[10px] text-muted">Kelola paket, komponen layanan, harga, dan foto katalog.</p>
        <button type="button" onClick={openCreate} className="flex h-10 items-center gap-2 rounded-[9px] bg-navy px-4 text-[10px] font-semibold text-white">
          <Plus size={14} /> Tambah paket
        </button>
      </div>

      {notice && <p role="status" className="mb-3 rounded-[9px] bg-[#edf7ef] px-3 py-2 text-[10px] text-[#397247]">{notice}</p>}
      {error && !modalOpen && <p role="alert" className="mb-3 rounded-[9px] bg-[#fff0f0] px-3 py-2 text-[10px] text-[#b54b4b]">{error}</p>}
      {loading ? (
        <div className="rounded-[12px] border border-line bg-white p-8 text-center text-[10px] text-muted">Memuat paket...</div>
      ) : filtered.length === 0 ? (
        <div className="rounded-[12px] border border-dashed border-line bg-white p-8 text-center">
          <Package size={22} className="mx-auto text-muted" />
          <p className="mt-3 text-[11px] font-semibold">{search ? "Paket tidak ditemukan" : "Belum ada paket layanan"}</p>
          <p className="mt-1 text-[9px] text-muted">{search ? "Coba kata kunci lain." : "Tambahkan paket pertama agar katalog layanan bisnis Anda tersusun rapi."}</p>
        </div>
      ) : (
        <div className="grid gap-3">
          {filtered.map((item) => (
            <article key={item.id} className="grid gap-4 rounded-[12px] border border-line bg-white p-4 min-[621px]:grid-cols-[88px_1fr_auto] min-[621px]:items-center">
              <div
                role="img"
                aria-label={`Thumbnail ${item.name}`}
                className="grid size-[80px] place-items-center overflow-hidden rounded-[10px] bg-canvas text-navy"
                style={item.thumbnailUrl ? { backgroundImage: cssImageUrl(item.thumbnailUrl), backgroundSize: "cover", backgroundPosition: "center" } : undefined}
              >
                {!item.thumbnailUrl && <ImagePlus size={23} />}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-[12px] font-bold">{item.name}</h2>
                  <span className={`rounded-full px-2 py-1 text-[8px] font-semibold ${item.isActive ? "bg-[#edf7ef] text-[#397247]" : "bg-canvas text-muted"}`}>{item.isActive ? "Aktif" : "Draft"}</span>
                </div>
                <p className="mt-1 text-[9px] text-muted">{item.category} · {item.contents.length} item paket · {item.supportingImageUrls.length} foto pendukung</p>
                {item.description && <p className="mt-2 line-clamp-2 text-[9px] text-muted">{item.description}</p>}
                <p className="mt-2 text-[9px] text-muted">Kapasitas: {item.capacity > 0 ? `${item.capacity.toLocaleString("id-ID")} tamu` : "Belum diatur"}</p>
                <p className="mt-2 text-[11px] font-bold">{formatPrice(item.price)} · DP {item.depositPercentage}%</p>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => openEdit(item)} className="grid size-9 place-items-center rounded-[8px] border border-line" aria-label={`Edit paket ${item.name}`}><Pencil size={14} /></button>
                <button type="button" onClick={() => void deletePackage(item)} disabled={deletingId === item.id} className="grid size-9 place-items-center rounded-[8px] border border-line text-[#b54b4b] disabled:opacity-50" aria-label={`Hapus paket ${item.name}`}><Trash2 size={14} /></button>
              </div>
            </article>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-[90] grid place-items-center bg-navy/35 p-3 sm:p-5">
          <section className="max-h-[94vh] w-full max-w-[700px] overflow-y-auto rounded-[14px] bg-white p-4 shadow-2xl sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div><h2 className="text-[14px] font-bold">{editing ? "Edit paket layanan" : "Tambah paket layanan"}</h2><p className="mt-1 text-[9px] text-muted">Lengkapi detail paket dan foto untuk katalog vendor.</p></div>
              <button type="button" onClick={closeModal} className="grid size-9 shrink-0 place-items-center rounded-full bg-canvas" aria-label="Tutup form paket"><X size={16} /></button>
            </div>
            <form className="mt-5 grid gap-4" onSubmit={savePackage}>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="grid gap-2 text-[10px] font-semibold">Nama paket<input required maxLength={100} value={draft.name} onChange={(event) => setDraft((current) => ({ ...current, name: event.target.value }))} placeholder="Contoh: Wedding Intimate 100 pax" className={inputClass} /></label>
                <label className="grid gap-2 text-[10px] font-semibold">Kategori paket<select required value={draft.category} onChange={(event) => setDraft((current) => ({ ...current, category: event.target.value }))} className={`${inputClass} cursor-pointer`}><option value="" disabled>Pilih kategori paket</option>{draft.category && !BUSINESS_CATEGORIES.includes(draft.category as (typeof BUSINESS_CATEGORIES)[number]) && <option value={draft.category}>{draft.category} (tersimpan)</option>}{BUSINESS_CATEGORIES.map((category) => <option key={category} value={category}>{category}</option>)}</select></label>
              </div>

              <fieldset className="grid gap-2">
                <legend className="text-[10px] font-semibold">Isi paket</legend>
                <div className="flex gap-2"><input value={itemInput} maxLength={120} onChange={(event) => setItemInput(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); addContent(); } }} placeholder="Contoh: catering prasmanan 100 pax" className={inputClass} /><button type="button" onClick={addContent} disabled={!itemInput.trim() || draft.contents.length >= 30} className="flex h-10 shrink-0 items-center gap-1 rounded-[8px] border border-line px-3 text-[9px] font-semibold disabled:opacity-50"><Plus size={13} /> Tambah</button></div>
                <p className="text-[8px] text-muted">Tambahkan item seperti katering, fotografi, venue, dekorasi, atau layanan lain.</p>
                {draft.contents.length > 0 && <ul className="grid gap-2 sm:grid-cols-2">{draft.contents.map((content, index) => <li key={`${content}-${index}`} className="flex items-center justify-between gap-2 rounded-[8px] bg-canvas px-3 py-2 text-[9px]"><span className="min-w-0 break-words">{content}</span><button type="button" onClick={() => setDraft((current) => ({ ...current, contents: current.contents.filter((_, itemIndex) => itemIndex !== index) }))} className="grid size-6 shrink-0 place-items-center rounded-full hover:bg-white" aria-label={`Hapus item ${content}`}><X size={12} /></button></li>)}</ul>}
              </fieldset>

              <label className="grid gap-2 text-[10px] font-semibold">Deskripsi<textarea rows={3} maxLength={2000} value={draft.description} onChange={(event) => setDraft((current) => ({ ...current, description: event.target.value }))} placeholder="Jelaskan detail, keunggulan, atau ketentuan paket..." className={areaClass} /></label>
              <label className="grid gap-2 text-[10px] font-semibold">Harga paket (Rp)<input required type="number" min="0" step="1000" value={draft.price} onChange={(event) => setDraft((current) => ({ ...current, price: event.target.value }))} placeholder="Contoh: 15000000" className={inputClass} /></label>
              <label className="grid gap-2 text-[10px] font-semibold">DP paket (%)<input required type="number" min="0" max="100" step="1" value={draft.depositPercentage} onChange={(event) => setDraft((current) => ({ ...current, depositPercentage: event.target.value }))} className={inputClass} /><span className="text-[8px] font-normal text-muted">DP dihitung dari harga paket ini, terpisah dari DP paket partner.</span></label>
              <label className="grid gap-2 text-[10px] font-semibold">Kapasitas tamu<input required type="number" min="1" max="2147483647" step="1" value={draft.capacity ?? ""} onChange={(event) => setDraft((current) => ({ ...current, capacity: event.target.value }))} placeholder="Contoh: 100" className={inputClass} /><span className="text-[8px] font-normal text-muted">Batas maksimal tamu yang dapat dilayani paket ini.</span></label>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid content-start gap-2">
                  <label className="text-[10px] font-semibold">Foto thumbnail</label>
                  <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setThumbnailFile(event.target.files?.[0] ?? null)} className="block w-full text-[9px] file:mr-2 file:rounded-[7px] file:border-0 file:bg-canvas file:px-3 file:py-2 file:text-[9px]" />
                  <p className="text-[8px] text-muted">Pilih file lokal JPG, PNG, atau WebP maksimal 5 MB.</p>
                  {thumbnailFile && <p className="truncate text-[8px] text-muted">Foto baru: {thumbnailFile.name}</p>}
                  {!thumbnailFile && draft.thumbnailUrl && <div role="img" aria-label="Thumbnail tersimpan" className="h-28 rounded-[9px] bg-canvas bg-cover bg-center" style={{ backgroundImage: cssImageUrl(draft.thumbnailUrl) }} />}
                </div>
                <div className="grid content-start gap-2">
                  <label className="text-[10px] font-semibold">Foto pendukung ({draft.supportingImageUrls.length + supportingFiles.length}/{IMAGE_LIMIT})</label>
                  <input type="file" multiple accept="image/jpeg,image/png,image/webp" disabled={draft.supportingImageUrls.length + supportingFiles.length >= IMAGE_LIMIT} onChange={(event) => { const selected = Array.from(event.target.files ?? []).slice(0, IMAGE_LIMIT - draft.supportingImageUrls.length - supportingFiles.length); setSupportingFiles((current) => [...current, ...selected]); event.target.value = ""; }} className="block w-full text-[9px] file:mr-2 file:rounded-[7px] file:border-0 file:bg-canvas file:px-3 file:py-2 file:text-[9px]" />
                  <p className="text-[8px] text-muted">Pilih maksimal 8 file lokal JPG/PNG/WebP, masing-masing 5 MB.</p>
                  <div className="flex flex-wrap gap-2">
                    {draft.supportingImageUrls.map((url, index) => <div key={`${url}-${index}`} className="relative size-14 rounded-[7px] bg-canvas bg-cover bg-center" style={{ backgroundImage: cssImageUrl(url) }}><button type="button" onClick={() => removeSupportingImage(index)} className="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full bg-white text-[#b54b4b] shadow" aria-label={`Hapus foto pendukung ${index + 1}`}><X size={11} /></button></div>)}
                    {supportingFiles.map((file, index) => <div key={`${file.name}-${file.lastModified}-${index}`} className="flex max-w-full items-center gap-1 rounded-[7px] bg-canvas px-2 py-1 text-[8px]"><span className="max-w-[150px] truncate">{file.name}</span><button type="button" onClick={() => setSupportingFiles((current) => current.filter((_, itemIndex) => itemIndex !== index))} className="grid size-5 shrink-0 place-items-center rounded-full bg-white text-[#b54b4b]" aria-label={`Hapus foto yang dipilih ${index + 1}`}><X size={11} /></button></div>)}
                  </div>
                </div>
              </div>

              <label className="flex items-center gap-2 text-[10px] font-semibold"><input type="checkbox" checked={draft.isActive} onChange={(event) => setDraft((current) => ({ ...current, isActive: event.target.checked }))} className="size-4 accent-electric" /> Aktifkan paket</label>
              {error && <p role="alert" className="rounded-[8px] bg-[#fff0f0] px-3 py-2 text-[9px] text-[#b54b4b]">{error}</p>}
              <div className="flex justify-end gap-2 border-t border-line pt-4"><button type="button" onClick={closeModal} disabled={saving} className="h-9 rounded-[8px] border border-line px-3 text-[9px] font-semibold">Batal</button><button type="submit" disabled={saving} className="h-9 rounded-[8px] bg-navy px-4 text-[9px] font-semibold text-white disabled:opacity-50">{saving ? "Menyimpan..." : editing ? "Simpan perubahan" : "Simpan paket"}</button></div>
            </form>
          </section>
        </div>
      )}
    </section>
  );
}
