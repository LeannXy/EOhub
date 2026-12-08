"use client";

import { useMemo, useState, type FormEvent } from "react";
import { MapPin, Plus, Search, Star, Store, Tags, X } from "lucide-react";
import {
  initialVendors,
  type AdminVendor,
  type VendorStatus,
} from "./vendor-data";

type StatusFilter = "Semua" | VendorStatus;

const statusStyles: Record<VendorStatus, string> = {
  Aktif: "bg-[#e7f5ec] text-[#247747]",
  Menunggu: "bg-[#fff1d6] text-[#875a00]",
  Nonaktif: "bg-[#eceef0] text-muted",
};

function StatusBadge({ status }: { status: VendorStatus }) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[status]}`}
    >
      {status}
    </span>
  );
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

export default function VendorManagement() {
  const [vendors, setVendors] = useState(initialVendors);
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("Semua");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("Semua");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogError, setDialogError] = useState("");
  const [notice, setNotice] = useState("");

  const categories = useMemo(
    () => Array.from(new Set(vendors.flatMap((vendor) => vendor.categories))).sort(),
    [vendors],
  );

  const filteredVendors = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("id-ID");
    return vendors.filter((vendor) => {
      const searchableText = [
        vendor.name,
        ...vendor.categories,
        ...vendor.locations,
      ]
        .join(" ")
        .toLocaleLowerCase("id-ID");
      const matchesQuery =
        !normalizedQuery || searchableText.includes(normalizedQuery);
      const matchesCategory =
        categoryFilter === "Semua" ||
        vendor.categories.includes(categoryFilter);
      const matchesStatus =
        statusFilter === "Semua" || vendor.status === statusFilter;
      return matchesQuery && matchesCategory && matchesStatus;
    });
  }, [categoryFilter, query, statusFilter, vendors]);

  const activeCount = vendors.filter((vendor) => vendor.status === "Aktif").length;
  const pendingCount = vendors.filter(
    (vendor) => vendor.status === "Menunggu",
  ).length;

  function addVendor(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "").trim();
    const category = String(formData.get("category") ?? "").trim();
    const location = String(formData.get("location") ?? "").trim();

    if (!name || !category || !location) {
      setDialogError("Nama vendor, kategori, dan lokasi wajib diisi.");
      return;
    }

    const vendor: AdminVendor = {
      id: `vendor-${Date.now()}`,
      name,
      categories: [category],
      locations: [location],
      packageCount: 0,
      rating: null,
      reviewCount: 0,
      status: "Menunggu",
    };

    setVendors((current) => [vendor, ...current]);
    setDialogOpen(false);
    setDialogError("");
    setCategoryFilter("Semua");
    setStatusFilter("Semua");
    setQuery("");
    setNotice(
      "Vendor ditambahkan sementara dan menunggu verifikasi. Data demo ini tidak tersimpan ke database.",
    );
  }

  function updateStatus(vendorId: string, status: VendorStatus) {
    setVendors((current) =>
      current.map((vendor) =>
        vendor.id === vendorId ? { ...vendor, status } : vendor,
      ),
    );
    setNotice("Status vendor diperbarui sementara di halaman demo.");
  }

  return (
    <section className="space-y-6">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 text-sm font-semibold text-electric">
            Manajemen vendor
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-[#191c1e] md:text-4xl">
            Vendors
          </h1>
          <p className="mt-2 text-sm text-muted md:text-base">
            Kelola mitra, kategori layanan, dan status publikasi.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setDialogError("");
            setDialogOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 self-start rounded-xl bg-[#0e1b35] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#24375d] sm:self-auto"
        >
          <Plus size={18} aria-hidden="true" />
          Tambah vendor
        </button>
      </header>

      {notice && (
        <div
          role="status"
          className="flex items-start justify-between gap-4 rounded-xl border border-[#b8dfc7] bg-[#edf8f1] px-4 py-3 text-sm text-[#247747]"
        >
          <span>{notice}</span>
          <button
            type="button"
            className="font-semibold underline underline-offset-2"
            onClick={() => setNotice("")}
          >
            Tutup
          </button>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <SummaryCard
          icon={Store}
          label="Total vendor"
          value={vendors.length}
          detail="Terdaftar di katalog demo"
        />
        <SummaryCard
          icon={Star}
          label="Vendor aktif"
          value={activeCount}
          detail="Tampil di direktori publik"
        />
        <SummaryCard
          icon={Tags}
          label="Menunggu verifikasi"
          value={pendingCount}
          detail="Perlu ditinjau admin"
        />
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-4 sm:flex-row sm:items-center">
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">Cari vendor</span>
          <Search
            size={18}
            aria-hidden="true"
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#75777e]"
          />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari nama, kategori, atau lokasi..."
            className="h-11 w-full rounded-xl border border-transparent bg-[#f2f4f6] pl-10 pr-4 text-sm outline-none transition focus:border-electric focus:bg-white focus:ring-2 focus:ring-electric/15"
          />
        </label>

        <label className="flex items-center gap-2 rounded-xl border border-line px-3">
          <Tags size={16} aria-hidden="true" className="text-muted" />
          <span className="sr-only">Filter kategori</span>
          <select
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
            className="h-11 min-w-32 border-0 bg-transparent pr-7 text-sm outline-none focus:ring-0"
          >
            <option value="Semua">Semua kategori</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </label>

        <label className="flex items-center gap-2 rounded-xl border border-line px-3">
          <span className="sr-only">Filter status</span>
          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value as StatusFilter)
            }
            className="h-11 min-w-32 border-0 bg-transparent pr-7 text-sm outline-none focus:ring-0"
          >
            <option value="Semua">Semua status</option>
            <option value="Aktif">Aktif</option>
            <option value="Menunggu">Menunggu</option>
            <option value="Nonaktif">Nonaktif</option>
          </select>
        </label>
      </div>

      <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-225 text-left">
            <thead className="bg-[#f2f4f6]">
              <tr className="text-xs font-semibold uppercase tracking-wide text-muted">
                <th scope="col" className="px-5 py-4">
                  Vendor
                </th>
                <th scope="col" className="px-5 py-4">
                  Kategori
                </th>
                <th scope="col" className="px-5 py-4">
                  Lokasi
                </th>
                <th scope="col" className="px-5 py-4">
                  Paket
                </th>
                <th scope="col" className="px-5 py-4">
                  Rating
                </th>
                <th scope="col" className="px-5 py-4">
                  Status
                </th>
                <th scope="col" className="px-5 py-4">
                  Tindakan
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e6e8ea]">
              {filteredVendors.map((vendor) => (
                <tr
                  key={vendor.id}
                  className="transition-colors hover:bg-canvas"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-[#dbe1ff] text-xs font-bold text-[#003ea7]">
                        {initials(vendor.name)}
                      </span>
                      <span className="font-semibold text-[#191c1e]">
                        {vendor.name}
                      </span>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-sm">
                    {vendor.categories.join(", ")}
                  </td>
                  <td className="px-5 py-4">
                    <span className="flex items-center gap-1.5 text-sm text-muted">
                      <MapPin size={14} aria-hidden="true" />
                      {vendor.locations.join(", ")}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-sm">{vendor.packageCount}</td>
                  <td className="px-5 py-4">
                    {vendor.rating === null ? (
                      <span className="text-sm text-muted">Belum ada ulasan</span>
                    ) : (
                      <span className="flex items-center gap-1 text-sm font-semibold">
                        <Star
                          size={15}
                          aria-hidden="true"
                          className="fill-gold text-gold"
                        />
                        {vendor.rating.toFixed(1)}
                        <span className="font-normal text-muted">
                          ({vendor.reviewCount})
                        </span>
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-4">
                    <StatusBadge status={vendor.status} />
                  </td>
                  <td className="px-5 py-4">
                    <select
                      aria-label={`Ubah status ${vendor.name}`}
                      value={vendor.status}
                      onChange={(event) =>
                        updateStatus(
                          vendor.id,
                          event.target.value as VendorStatus,
                        )
                      }
                      className="h-9 rounded-lg border border-line bg-white px-2 text-xs font-semibold outline-none focus:border-electric focus:ring-2 focus:ring-electric/15"
                    >
                      <option value="Aktif">Aktif</option>
                      <option value="Menunggu">Menunggu</option>
                      <option value="Nonaktif">Nonaktif</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e6e8ea] px-5 py-4 text-sm">
          <span>
            Menampilkan {filteredVendors.length} dari {vendors.length} vendor
          </span>
          <span className="text-xs text-muted">
            Perubahan hanya tersimpan sementara di halaman demo
          </span>
        </div>
      </div>

      {filteredVendors.length === 0 && (
        <div className="rounded-2xl border border-dashed border-line bg-white px-6 py-12 text-center">
          <Store
            className="mx-auto mb-3 text-[#75777e]"
            size={28}
            aria-hidden="true"
          />
          <h2 className="font-semibold text-[#191c1e]">Vendor tidak ditemukan</h2>
          <p className="mt-1 text-sm text-muted">
            Coba ubah kata kunci atau filter yang dipilih.
          </p>
        </div>
      )}

      {dialogOpen && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-navy/50 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setDialogOpen(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-vendor-title"
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <h2 id="add-vendor-title" className="text-xl font-bold text-[#0e1b35]">
                  Tambah vendor
                </h2>
                <p className="mt-1 text-sm text-muted">
                  Vendor baru akan masuk ke daftar menunggu verifikasi.
                </p>
              </div>
              <button
                type="button"
                aria-label="Tutup form"
                className="rounded-lg p-2 text-muted hover:bg-canvas"
                onClick={() => setDialogOpen(false)}
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
            <form onSubmit={addVendor} className="space-y-4">
              <label className="block space-y-1.5 text-sm font-semibold text-[#45464d]">
                Nama vendor
                <input
                  name="name"
                  required
                  autoFocus
                  className="h-11 w-full rounded-xl border border-line px-3 font-normal outline-none focus:border-electric focus:ring-2 focus:ring-electric/15"
                />
              </label>
              <label className="block space-y-1.5 text-sm font-semibold text-[#45464d]">
                Kategori layanan
                <input
                  name="category"
                  required
                  className="h-11 w-full rounded-xl border border-line px-3 font-normal outline-none focus:border-electric focus:ring-2 focus:ring-electric/15"
                />
              </label>
              <label className="block space-y-1.5 text-sm font-semibold text-[#45464d]">
                Kota layanan
                <input
                  name="location"
                  required
                  className="h-11 w-full rounded-xl border border-line px-3 font-normal outline-none focus:border-electric focus:ring-2 focus:ring-electric/15"
                />
              </label>
              {dialogError && (
                <p role="alert" className="text-sm font-medium text-[#ba1a1a]">
                  {dialogError}
                </p>
              )}
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setDialogOpen(false)}
                  className="rounded-xl border border-line px-4 py-2.5 text-sm font-semibold text-[#45464d] hover:bg-canvas"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-electric px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#003ea7]"
                >
                  Tambahkan
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </section>
  );
}

function SummaryCard({
  icon: Icon,
  label,
  value,
  detail,
}: {
  icon: typeof Store;
  label: string;
  value: number;
  detail: string;
}) {
  return (
    <article className="rounded-2xl border border-line bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-muted">{label}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-[#0e1b35]">
            {value}
          </p>
        </div>
        <span className="grid size-10 place-items-center rounded-xl bg-[#e8edff] text-electric">
          <Icon size={20} aria-hidden="true" />
        </span>
      </div>
      <p className="mt-3 text-xs text-muted">{detail}</p>
    </article>
  );
}
