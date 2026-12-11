"use client";

import { useMemo, useState } from "react";
import { MapPin, Package, Search, Store, UsersRound } from "lucide-react";

type BusinessPartner = {
  id: string;
  businessName: string;
  username: string;
  role: "VENDOR" | "PARTNER";
  category: string;
  city: string | null;
  verificationStatus: "PENDING" | "VERIFIED" | "REJECTED";
  products: string[];
};

type DirectoryStatus = "Terverifikasi" | "Menunggu" | "Ditolak";

const statusLabels: Record<BusinessPartner["verificationStatus"], DirectoryStatus> = {
  VERIFIED: "Terverifikasi",
  PENDING: "Menunggu",
  REJECTED: "Ditolak",
};

const statusStyles: Record<DirectoryStatus, string> = {
  Terverifikasi: "bg-[#e7f5ec] text-[#247747]",
  Menunggu: "bg-[#fff1d6] text-[#875a00]",
  Ditolak: "bg-[#fce8e6] text-[#a12b20]",
};

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

export default function VendorManagement({
  businessPartners,
}: {
  businessPartners: BusinessPartner[];
}) {
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("Semua");
  const [roleFilter, setRoleFilter] = useState("Semua");
  const [statusFilter, setStatusFilter] = useState("Semua");

  const categories = useMemo(
    () =>
      Array.from(new Set(businessPartners.map((partner) => partner.category)))
        .filter(Boolean)
        .sort((a, b) => a.localeCompare(b, "id")),
    [businessPartners],
  );

  const filteredPartners = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("id-ID");

    return businessPartners.filter((partner) => {
      const searchableText = [
        partner.businessName,
        partner.username,
        partner.category,
        partner.city ?? "",
        ...partner.products,
      ]
        .join(" ")
        .toLocaleLowerCase("id-ID");

      return (
        (!normalizedQuery || searchableText.includes(normalizedQuery)) &&
        (categoryFilter === "Semua" || partner.category === categoryFilter) &&
        (roleFilter === "Semua" || partner.role === roleFilter) &&
        (statusFilter === "Semua" ||
          statusLabels[partner.verificationStatus] === statusFilter)
      );
    });
  }, [businessPartners, categoryFilter, query, roleFilter, statusFilter]);

  const vendorCount = businessPartners.filter(
    (partner) => partner.role === "VENDOR",
  ).length;
  const partnerCount = businessPartners.length - vendorCount;

  return (
    <section className="space-y-4">
      <header>
        <p className="mb-2 text-sm font-semibold text-electric">
          Direktori usaha
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-[#191c1e]">
          Vendor &amp; Partner
        </h1>
        <p className="mt-1 text-sm text-muted">
          Akun aktif yang sudah memiliki produk di EOHub.
        </p>
      </header>

      <div className="grid gap-3 sm:grid-cols-3">
        <SummaryCard
          icon={Store}
          label="Total akun"
          value={businessPartners.length}
          detail="Memiliki minimal satu produk"
        />
        <SummaryCard
          icon={Package}
          label="Vendor"
          value={vendorCount}
          detail="Akun vendor aktif"
        />
        <SummaryCard
          icon={UsersRound}
          label="Partner"
          value={partnerCount}
          detail="Akun partner aktif"
        />
      </div>

      <div className="flex flex-col gap-2 rounded-2xl border border-line bg-white p-3 sm:flex-row sm:items-center">
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">Cari vendor atau partner</span>
          <Search
            size={16}
            aria-hidden="true"
            className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#75777e]"
          />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari nama usaha, akun, produk, kategori, atau kota..."
            className="h-9 w-full rounded-xl border border-transparent bg-[#f2f4f6] pl-9 pr-3 text-sm outline-none transition focus:border-electric focus:bg-white focus:ring-2 focus:ring-electric/15"
          />
        </label>

        <label className="flex items-center gap-2 rounded-xl border border-line px-3">
          <span className="sr-only">Filter kategori</span>
          <select
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
            className="h-9 min-w-28 border-0 bg-transparent pr-6 text-sm outline-none focus:ring-0"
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
          <span className="sr-only">Filter jenis akun</span>
          <select
            value={roleFilter}
            onChange={(event) => setRoleFilter(event.target.value)}
            className="h-9 min-w-28 border-0 bg-transparent pr-6 text-sm outline-none focus:ring-0"
          >
            <option value="Semua">Vendor &amp; Partner</option>
            <option value="VENDOR">Vendor</option>
            <option value="PARTNER">Partner</option>
          </select>
        </label>

        <label className="flex items-center gap-2 rounded-xl border border-line px-3">
          <span className="sr-only">Filter status verifikasi</span>
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="h-9 min-w-28 border-0 bg-transparent pr-6 text-sm outline-none focus:ring-0"
          >
            <option value="Semua">Semua status</option>
            <option value="Terverifikasi">Terverifikasi</option>
            <option value="Menunggu">Menunggu</option>
            <option value="Ditolak">Ditolak</option>
          </select>
        </label>
      </div>

      <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-220 text-left">
            <thead className="bg-[#f2f4f6]">
              <tr className="text-xs font-semibold uppercase tracking-wide text-muted">
                <th scope="col" className="px-3 py-3">
                  Usaha / akun
                </th>
                <th scope="col" className="px-3 py-3">
                  Jenis
                </th>
                <th scope="col" className="px-3 py-3">
                  Kategori
                </th>
                <th scope="col" className="px-3 py-3">
                  Lokasi
                </th>
                <th scope="col" className="px-3 py-3">
                  Produk
                </th>
                <th scope="col" className="px-3 py-3">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e6e8ea]">
              {filteredPartners.map((partner) => {
                const status = statusLabels[partner.verificationStatus];
                const visibleProducts = partner.products.slice(0, 2);

                return (
                  <tr
                    key={partner.id}
                    className="transition-colors hover:bg-canvas"
                  >
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2">
                        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[#dbe1ff] text-xs font-bold text-[#003ea7]">
                          {initials(partner.businessName)}
                        </span>
                        <span className="min-w-0">
                          <span className="block text-sm font-semibold text-[#191c1e]">
                            {partner.businessName}
                          </span>
                          <span className="mt-0.5 block text-xs text-muted">
                            @{partner.username}
                          </span>
                        </span>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-sm">
                      {partner.role === "VENDOR" ? "Vendor" : "Partner"}
                    </td>
                    <td className="px-3 py-3 text-sm">{partner.category}</td>
                    <td className="px-3 py-3">
                      <span className="flex items-center gap-1.5 text-sm text-muted">
                        <MapPin size={14} aria-hidden="true" />
                        {partner.city || "Belum diisi"}
                      </span>
                    </td>
                    <td className="max-w-64 px-3 py-3">
                      <span className="font-semibold text-[#191c1e]">
                        {partner.products.length}
                      </span>
                      <span className="ml-1 text-sm text-muted">produk</span>
                      <p className="mt-1 truncate text-xs text-muted">
                        {visibleProducts.join(", ")}
                        {partner.products.length > visibleProducts.length &&
                          `, +${partner.products.length - visibleProducts.length} lainnya`}
                      </p>
                    </td>
                    <td className="px-3 py-3">
                      <span
                        className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${statusStyles[status]}`}
                      >
                        {status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="border-t border-[#e6e8ea] px-3 py-3 text-sm text-muted">
          Menampilkan {filteredPartners.length} dari {businessPartners.length}{" "}
          akun
        </div>
      </div>

      {filteredPartners.length === 0 && (
        <div className="rounded-2xl border border-dashed border-line bg-white px-5 py-8 text-center">
          <Store
            className="mx-auto mb-2 text-[#75777e]"
            size={24}
            aria-hidden="true"
          />
          <h2 className="font-semibold text-[#191c1e]">
            {businessPartners.length === 0
              ? "Belum ada vendor atau partner dengan produk"
              : "Tidak ada hasil yang cocok"}
          </h2>
          <p className="mt-1 text-sm text-muted">
            {businessPartners.length === 0
              ? "Akun aktif akan muncul di sini setelah menambahkan produk."
              : "Coba ubah kata kunci atau filter yang dipilih."}
          </p>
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
    <article className="rounded-2xl border border-line bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs text-muted">{label}</p>
          <p className="mt-1 text-2xl font-bold tracking-tight text-[#0e1b35]">
            {value}
          </p>
        </div>
        <span className="grid size-9 place-items-center rounded-xl bg-[#e8edff] text-electric">
          <Icon size={18} aria-hidden="true" />
        </span>
      </div>
      <p className="mt-2 text-xs text-muted">{detail}</p>
    </article>
  );
}
