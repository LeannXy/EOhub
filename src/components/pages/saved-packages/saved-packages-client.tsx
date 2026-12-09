"use client";

import Link from "next/link";
import { Heart, Trash2 } from "lucide-react";
import { Container } from "@/components/site/ui";
import {
  type SavedPackage,
  type SavedPackageList,
} from "@/lib/saved-packages";
import { useSavedPackages } from "@/components/saved-packages/use-saved-packages";

function formatPrice(price: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(price);
}

function PackageCard({
  item,
  list,
  onRemove,
}: {
  item: SavedPackage;
  list: SavedPackageList;
  onRemove: (list: SavedPackageList, id: string) => void;
}) {
  return (
    <article className="overflow-hidden rounded-[8px] border border-[#d4dbe5] bg-white">
      <Link
        href={item.href}
        className="relative block h-[190px] overflow-hidden bg-[#e6e9ee]"
        aria-label={`Lihat detail ${item.name}`}
      >
        <div
          role="img"
          aria-label={item.name}
          className="absolute inset-0 bg-cover bg-center transition-transform duration-300 hover:scale-[1.02]"
          style={{
            backgroundImage: `url("${item.imageUrl.replace(/[\"\\]/g, "\\$&")}")`,
          }}
        />
        <span className="absolute left-3 top-3 border border-white/80 bg-white px-3 py-1.5 text-[10px] font-semibold text-navy">
          {item.category}
        </span>
      </Link>
      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="truncate text-[14px] font-semibold text-navy">
              {item.name}
            </h2>
            <p className="mt-1 truncate text-[10px] text-muted">
              {item.vendorName}
            </p>
          </div>
          <button
            type="button"
            aria-label={`Hapus ${item.name} dari daftar`}
            title="Hapus dari daftar"
            onClick={() => onRemove(list, item.id)}
            className="grid size-9 shrink-0 place-items-center rounded-[7px] border border-line text-muted transition-colors hover:border-[#d9a5a0] hover:text-[#a12b20]"
          >
            <Trash2 size={15} aria-hidden="true" />
          </button>
        </div>
        <p className="mt-4 text-[15px] font-bold text-navy">
          {formatPrice(item.price)}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link
            href={item.href}
            className="inline-flex min-h-9 items-center rounded-[5px] bg-navy px-3 text-[10px] font-semibold text-white transition-colors hover:bg-electric"
          >
            Lihat paket
          </Link>
          {item.bookingHref && (
            <Link
              href={item.bookingHref}
              className="inline-flex min-h-9 items-center rounded-[5px] border border-[#cbd3df] px-3 text-[10px] font-semibold text-navy transition-colors hover:border-navy"
            >
              Ajukan ke vendor
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}

export default function SavedPackagesClient({
  userId,
}: {
  userId: string;
}) {
  const { favorites: items, storageError, remove } = useSavedPackages(userId);
  const title = "Favorit";
  const description = "Paket yang Anda simpan untuk dilihat kembali.";

  return (
    <main className="min-h-[65vh] bg-[#f0f2f5] py-8 min-[621px]:py-10">
      <Container>
        <div className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-[8px] border border-[#d4dbe5] bg-white text-navy">
            <Heart size={18} aria-hidden="true" />
          </span>
          <div>
            <h1 className="text-[23px] font-bold tracking-[-.03em] text-navy">
              {title}
            </h1>
            <p className="mt-1 text-[11px] text-muted">{description}</p>
          </div>
        </div>

        {storageError && (
          <p role="alert" className="mt-5 rounded-[7px] bg-[#fff3f1] px-4 py-3 text-[11px] text-[#8b3030]">
            {storageError}
          </p>
        )}

        {items.length ? (
          <div className="mt-6 grid items-stretch gap-4 min-[621px]:grid-cols-2 min-[901px]:grid-cols-3">
            {items.map((item) => (
              <PackageCard
                key={item.id}
                item={item}
                list="favorites"
                onRemove={remove}
              />
            ))}
          </div>
        ) : (
          <div className="mt-6 rounded-[8px] border border-dashed border-[#cbd3df] bg-white px-5 py-12 text-center">
            <p className="text-[13px] font-semibold text-navy">
              Belum ada paket di {title.toLowerCase()}.
            </p>
            <p className="mt-2 text-[11px] text-muted">
              Simpan paket dari katalog agar mudah ditemukan kembali.
            </p>
            <Link
              href="/packages"
              className="mt-5 inline-flex min-h-10 items-center rounded-[5px] bg-navy px-4 text-[11px] font-semibold text-white transition-colors hover:bg-electric"
            >
              Jelajahi paket
            </Link>
          </div>
        )}
      </Container>
    </main>
  );
}
