"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { PublicVendorPackage } from "@/types/vendor-package";

const FALLBACK_IMAGE = "/images/packages/package-recommended.jpg";

function formatPrice(price: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(price);
}

export default function VendorProfileCatalogTabs({
  businessName,
  packages,
  portfolio,
}: {
  businessName: string;
  packages: PublicVendorPackage[];
  portfolio: string[];
}) {
  const [activeTab, setActiveTab] = useState<"packages" | "portfolio">("packages");

  return (
    <section className="scroll-mt-24">
      <div role="tablist" aria-label="Konten profil vendor" className="flex border-b border-line">
        <button
          id="vendor-packages-tab"
          type="button"
          role="tab"
          aria-selected={activeTab === "packages"}
          aria-controls="vendor-packages-panel"
          onClick={() => setActiveTab("packages")}
          className={`border-b-2 px-1 pb-3 pt-1 text-[12px] font-semibold transition-colors ${
            activeTab === "packages"
              ? "border-navy text-navy"
              : "border-transparent text-muted hover:text-navy"
          }`}
        >
          Paket <span className="ml-1 text-[10px] font-normal">{packages.length}</span>
        </button>
        {portfolio.length > 0 && (
          <button
            id="vendor-portfolio-tab"
            type="button"
            role="tab"
            aria-selected={activeTab === "portfolio"}
            aria-controls="vendor-portfolio-panel"
            onClick={() => setActiveTab("portfolio")}
            className={`ml-6 border-b-2 px-1 pb-3 pt-1 text-[12px] font-semibold transition-colors ${
              activeTab === "portfolio"
                ? "border-navy text-navy"
                : "border-transparent text-muted hover:text-navy"
            }`}
          >
            Portofolio <span className="ml-1 text-[10px] font-normal">{portfolio.length}</span>
          </button>
        )}
      </div>

      {activeTab === "packages" ? (
        <div
          id="vendor-packages-panel"
          role="tabpanel"
          aria-labelledby="vendor-packages-tab"
          className="pt-5"
        >
          <div className="mb-4">
            <p className="text-[10px] font-semibold uppercase tracking-[.12em] text-electric">
              Layanan tersedia
            </p>
            <h2 className="mt-1 text-[18px] font-semibold tracking-[-.02em] text-navy">
              Paket dari {businessName}
            </h2>
          </div>
          {packages.length === 0 ? (
            <p className="rounded-lg border border-dashed border-line bg-white p-5 text-xs text-muted">
              Belum ada paket yang ditampilkan. Hubungi usaha ini untuk informasi kerja sama.
            </p>
          ) : <div className="grid gap-4 min-[621px]:grid-cols-2 min-[901px]:grid-cols-3">
            {packages.map((item) => (
              <article
                key={item.id}
                className="overflow-hidden rounded-md border border-line bg-white transition-colors hover:border-[#9daabd]"
              >
                <Link
                  href={`/packages/${encodeURIComponent(item.id)}`}
                  className="group block"
                  aria-label={`Lihat paket ${item.name}`}
                >
                  <div className="relative aspect-[16/10] bg-[#e6e9ee]">
                    <Image
                      src={item.thumbnailUrl || item.supportingImageUrls[0] || FALLBACK_IMAGE}
                      alt={item.name}
                      fill
                      sizes="(max-width: 620px) 100vw, (max-width: 900px) 50vw, 33vw"
                      className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                    <span className="absolute left-3 top-3 bg-white px-2.5 py-1 text-[9px] font-medium text-navy">
                      {item.category}
                    </span>
                  </div>
                  <div className="p-4">
                    <h3 className="line-clamp-1 text-[13px] font-semibold text-navy">{item.name}</h3>
                    <p className="mt-1 line-clamp-2 min-h-9 text-[10px] leading-5 text-muted">
                      {item.description || "Lihat detail layanan dan isi paket."}
                    </p>
                    <div className="mt-3 flex items-end justify-between gap-3 border-t border-line pt-3">
                      <div>
                        <p className="text-[9px] text-muted">Total paket</p>
                        <p className="mt-0.5 text-[13px] font-semibold text-navy">
                          {formatPrice(item.price)}
                        </p>
                        {item.partnerPackages.length > 0 && <p className="mt-1 max-w-48 text-[9px] leading-4 text-muted">Termasuk {item.partnerPackages.map((partnerPackage) => partnerPackage.businessName).join(", ")}; DP {formatPrice(item.depositAmount)}</p>}
                      </div>
                      <span className="text-[9px] text-muted">
                        Hingga {item.capacity.toLocaleString("id-ID")} tamu
                      </span>
                    </div>
                  </div>
                </Link>
              </article>
            ))}
          </div>}
        </div>
      ) : (
        <div
          id="vendor-portfolio-panel"
          role="tabpanel"
          aria-labelledby="vendor-portfolio-tab"
          className="pt-5"
        >
          <div className="mb-4">
            <p className="text-[10px] font-semibold uppercase tracking-[.12em] text-electric">
              Pilihan karya
            </p>
            <h2 className="mt-1 text-[18px] font-semibold tracking-[-.02em] text-navy">
              Portofolio
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-3 min-[621px]:grid-cols-3 min-[901px]:grid-cols-4">
            {portfolio.map((image, index) => (
              <div
                key={image}
                className="relative aspect-[4/3] overflow-hidden rounded-md bg-[#e6e9ee]"
              >
                <Image
                  src={image}
                  alt={`${businessName} - portofolio ${index + 1}`}
                  fill
                  sizes="(max-width: 620px) 50vw, (max-width: 900px) 33vw, 25vw"
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
