"use client";

import Link from "next/link";
import {
  ChevronLeft,
  ArrowDownAZ,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Heart,
  MapPin,
  PackageCheck,
  Search,
  Star,
  Users,
} from "lucide-react";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { createPortal } from "react-dom";
import { Container } from "../../site/ui";
import type { PublicVendorPackage } from "@/types/vendor-package";
import { getInitials } from "@/types/auth";
import {
  useClientAccount,
  useSavedPackages,
} from "@/components/saved-packages/use-saved-packages";
import type { SavedPackage } from "@/lib/saved-packages";

const PACKAGES_PER_PAGE = 18;

type DropdownOption = { value: string; label: string };

function FilterDropdown({
  id,
  label,
  value,
  options,
  isOpen,
  setOpenDropdown,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  options: DropdownOption[];
  isOpen: boolean;
  setOpenDropdown: (id: string | null) => void;
  onChange: (value: string) => void;
}) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ top: 0, left: 0, width: 220 });

  useEffect(() => {
    if (!isOpen) return;

    function updatePosition() {
      const trigger = triggerRef.current;
      if (!trigger) return;

      const rect = trigger.getBoundingClientRect();
      const width = Math.min(220, window.innerWidth - 16);
      const height = Math.min(options.length * 36 + 12, 264);
      const top =
        window.innerHeight - rect.bottom < height + 8
          ? Math.max(8, rect.top - height - 6)
          : Math.min(rect.bottom + 6, window.innerHeight - height - 8);
      const left = Math.max(8, Math.min(rect.left, window.innerWidth - width - 8));

      setPosition({ top, left, width });
    }

    function handleMenuKeyDown(event: KeyboardEvent) {
      const items = menuRef.current?.querySelectorAll<HTMLButtonElement>(
        '[role="menuitemradio"]',
      );
      if (!items?.length) return;

      const activeElement = document.activeElement;
      const currentIndex =
        activeElement instanceof HTMLButtonElement
          ? Array.from(items).indexOf(activeElement)
          : -1;
      let nextIndex: number | null = null;
      if (event.key === "ArrowDown") {
        nextIndex = currentIndex < 0 ? 0 : (currentIndex + 1) % items.length;
      }
      if (event.key === "ArrowUp") {
        nextIndex = currentIndex < 0 ? items.length - 1 : (currentIndex - 1 + items.length) % items.length;
      }
      if (event.key === "Home") nextIndex = 0;
      if (event.key === "End") nextIndex = items.length - 1;

      if (nextIndex !== null) {
        event.preventDefault();
        items[nextIndex]?.focus();
      }
      if (event.key === "Escape") {
        setOpenDropdown(null);
        triggerRef.current?.focus();
      }
    }

    function closeOutside(event: PointerEvent) {
      const target = event.target;
      if (
        target instanceof Node &&
        !triggerRef.current?.contains(target) &&
        !menuRef.current?.contains(target)
      ) {
        setOpenDropdown(null);
      }
    }

    updatePosition();
    menuRef.current?.querySelector<HTMLButtonElement>(
      '[role="menuitemradio"]',
    )?.focus();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", handleMenuKeyDown);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", handleMenuKeyDown);
    };
  }, [isOpen, options.length, setOpenDropdown]);

  function closeMenu() {
    setOpenDropdown(null);
    triggerRef.current?.focus();
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-label={`${label}: ${options.find((option) => option.value === value)?.label ?? value}`}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={`package-filter-${id}-options`}
        onClick={() => setOpenDropdown(isOpen ? null : id)}
        className="inline-flex h-9 w-full items-center justify-between gap-2 rounded-[9px] border border-[#cbd3df] bg-white px-2.5 text-left text-[10px] font-semibold text-navy transition-colors hover:border-navy focus-visible:border-electric focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric/20"
      >
        <span className="truncate">
          {options.find((option) => option.value === value)?.label ?? value}
        </span>
        <ChevronDown size={13} className="shrink-0 text-muted" aria-hidden="true" />
      </button>
      {isOpen &&
        createPortal(
          <div
            ref={menuRef}
            id={`package-filter-${id}-options`}
            role="menu"
            aria-label={label}
            style={{
              position: "fixed",
              top: position.top,
              left: position.left,
              width: position.width,
              zIndex: 60,
            }}
            className="max-h-[264px] overflow-y-auto rounded-[9px] border border-line bg-white p-1.5 shadow-[0_8px_24px_rgb(0_10_36_/_12%)]"
          >
            {options.map((option) => (
              <button
                key={option.value}
                type="button"
                role="menuitemradio"
                aria-checked={value === option.value}
                onClick={() => {
                  onChange(option.value);
                  closeMenu();
                }}
                className={`block w-full rounded-[6px] px-3 py-2 text-left text-[11px] ${
                  value === option.value
                    ? "bg-[#f0f3f8] font-semibold text-navy"
                    : "text-muted hover:bg-[#f7f8fa] hover:text-navy"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>,
          document.body,
        )}
    </>
  );
}

function formatPrice(price: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(price);
}

function toSavedPackage(item: PublicVendorPackage): SavedPackage {
  const href = `/packages/${encodeURIComponent(item.id)}`;
  return {
    id: item.id,
    name: item.name,
    category: item.category,
    vendorName: item.vendorName,
    price: item.price,
    imageUrl: item.thumbnailUrl || "/images/packages/package-recommended.jpg",
    href,
    ...(!item.isDemo ? { bookingHref: `${href}/booking` } : {}),
  };
}

function CatalogCard({
  item,
  canSave,
  isFavorite,
  onToggle,
}: {
  item: PublicVendorPackage;
  canSave: boolean;
  isFavorite: boolean;
  onToggle: (item: SavedPackage) => void;
}) {
  const image = item.thumbnailUrl || "/images/packages/package-recommended.jpg";
  const savedPackage = toSavedPackage(item);

  return (
    <article className="flex min-h-full flex-col overflow-hidden rounded-[6px] border border-[#d4dbe5] bg-white transition-colors hover:border-[#9daabd]">
      <div className="relative h-[200px] shrink-0 overflow-hidden bg-[#e6e9ee]">
        <Link
          href={`/packages/${encodeURIComponent(item.id)}`}
          className="absolute inset-0"
          aria-label={`Lihat detail ${item.name}`}
        >
          <div
            role="img"
            aria-label={item.name}
            className="absolute inset-0 bg-cover bg-center transition-transform duration-300 hover:scale-[1.02]"
            style={{ backgroundImage: `url("${image.replace(/[\"\\]/g, "\\$&")}")` }}
          />
          <span className="absolute left-3 top-3 border border-white/80 bg-white px-3 py-1.5 text-[10px] font-semibold text-navy">
            {item.category}
          </span>
        </Link>
        {canSave && (
          <div className="absolute right-3 top-3 flex gap-1.5">
            <button
              type="button"
              aria-label={isFavorite ? "Hapus dari Favorit" : "Simpan ke Favorit"}
              aria-pressed={isFavorite}
              title={isFavorite ? "Hapus dari Favorit" : "Simpan ke Favorit"}
              onClick={() => onToggle(savedPackage)}
              className="grid size-9 place-items-center rounded-full border border-white/80 bg-white text-navy shadow-sm transition-colors hover:text-electric"
            >
              <Heart
                size={16}
                fill={isFavorite ? "currentColor" : "none"}
                aria-hidden="true"
              />
            </button>
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="min-h-10 text-[15px] font-semibold leading-[1.4] text-navy">{item.name}</h2>
            <div className="mt-1 flex min-w-0 items-center gap-1.5 text-[10px] text-muted">
              <span
                aria-hidden="true"
                className="grid size-6 shrink-0 place-items-center rounded-full border border-[#e1e5eb] bg-[#f3f5f8] text-[8px] font-semibold text-navy"
              >
                {getInitials(item.vendorName, "VN")}
              </span>
              {item.isDemo ? (
                <span className="truncate">{item.vendorName}</span>
              ) : (
                <Link
                  href={`/vendors/${encodeURIComponent(item.vendorUsername)}`}
                  className="truncate transition-colors hover:text-electric hover:underline"
                  aria-label={`Lihat profil ${item.vendorName}`}
                >
                  {item.vendorName}
                </Link>
              )}
            </div>
          </div>
          <span className={`shrink-0 rounded-full px-2.5 py-1 text-[9px] font-semibold ${
            item.isDemo
              ? "bg-[#fff4df] text-[#855600]"
              : "bg-[#edf7ef] text-[#397247]"
          }`}>
            {item.isDemo ? "Paket simulasi" : "Vendor terverifikasi"}
          </span>
        </div>
        <p className="mt-3 min-h-[37px] line-clamp-2 text-[11px] leading-[1.65] text-muted">
          {item.description}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[10px] text-muted">
          <span className="flex items-center gap-1.5">
            <MapPin size={13} aria-hidden="true" />
            {item.city || "Lokasi belum diatur"}
          </span>
          <span className="flex items-center gap-1.5">
            <Users size={13} aria-hidden="true" />
            Hingga {item.capacity.toLocaleString("id-ID")}
          </span>
        </div>
        {item.isDemo && item.demoRating !== undefined ? (
          <p className="mt-3 flex items-center gap-1.5 text-[10px] font-medium text-navy">
            <Star size={13} fill="#f8bd45" className="text-gold" aria-hidden="true" />
            {item.demoRating.toFixed(1)} · {item.demoReviewCount ?? 0} ulasan simulasi
          </p>
        ) : item.reviewCount ? (
          <p className="mt-3 flex items-center gap-1.5 text-[10px] font-medium text-navy">
            <Star size={13} fill="#f8bd45" className="text-gold" aria-hidden="true" />
            {item.averageRating?.toFixed(1)} · {item.reviewCount} ulasan
          </p>
        ) : null}
        <div className="mt-auto flex items-end justify-between gap-3 pt-3">
          <div>
            <p className="text-[9px] text-muted">Harga paket</p>
            <p className="mt-1 text-[17px] font-bold tracking-[-.03em] text-navy">
              {formatPrice(item.price)}
            </p>
          </div>
          <Link
            href={`/packages/${encodeURIComponent(item.id)}`}
            className="inline-flex min-h-10 shrink-0 items-center rounded-[4px] bg-navy px-4 text-[10px] font-semibold text-white transition-colors hover:bg-electric"
          >
            Lihat paket
          </Link>
        </div>
      </div>
    </article>
  );
}

export default function CatalogBrowser({
  packages,
  conceptTitle,
  initialCategory,
  loading = false,
}: {
  packages: PublicVendorPackage[];
  conceptTitle?: string;
  initialCategory?: string;
  loading?: boolean;
}) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(initialCategory || "Semua");
  const [location, setLocation] = useState("Semua");
  const [price, setPrice] = useState("Semua");
  const [guests, setGuests] = useState("Semua");
  const [sort, setSort] = useState("recommended");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageInput, setPageInput] = useState("1");
  const [filtersExpanded, setFiltersExpanded] = useState(Boolean(initialCategory));
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const { user, authError } = useClientAccount();
  const userId = user?.role === "USER" ? user.id : null;
  const { favorites, storageError, toggle } = useSavedPackages(userId);
  const favoriteIds = useMemo(
    () => new Set(favorites.map((item) => item.id)),
    [favorites],
  );
  function toggleSaved(item: SavedPackage) {
    toggle("favorites", item);
  }

  const categories = useMemo(
    () => [
      "Semua",
      ...new Set(
        [...packages.map((item) => item.category), initialCategory]
          .filter((item): item is string => Boolean(item)),
      ),
    ],
    [initialCategory, packages],
  );
  const locations = useMemo(
    () => [...new Set(packages.map((item) => item.city).filter((city): city is string => Boolean(city)))].sort(),
    [packages],
  );

  const filtered = useMemo(() => {
    const query = search.toLowerCase().trim();
    let result = packages.filter((item) => {
      const matchesSearch =
        !query ||
        item.name.toLowerCase().includes(query) ||
        item.vendorName.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query) ||
        item.contents.some((content) => content.toLowerCase().includes(query));
      const matchesCategory =
        category === "Semua" || item.category === category;
      const matchesLocation = location === "Semua" || item.city === location;
      const matchesGuests =
        guests === "Semua" ||
        (guests === "1-200" && item.capacity <= 200) ||
        (guests === "201-500" && item.capacity >= 201 && item.capacity <= 500) ||
        (guests === "500+" && item.capacity > 500);
      const matchesPrice =
        price === "Semua" ||
        (price === "under50" && item.price < 50000000) ||
        (price === "50-100" &&
          item.price >= 50000000 &&
          item.price <= 100000000) ||
        (price === "over100" && item.price > 100000000);
      return matchesSearch && matchesCategory && matchesLocation && matchesGuests && matchesPrice;
    });

    if (sort === "low") result = [...result].sort((a, b) => a.price - b.price);
    if (sort === "high")
      result = [...result].sort((a, b) => b.price - a.price);
    if (sort === "name-asc") {
      result = [...result].sort((a, b) => a.name.localeCompare(b.name, "id"));
    }
    if (sort === "name-desc") {
      result = [...result].sort((a, b) => b.name.localeCompare(a.name, "id"));
    }
    if (sort === "newest") {
      result = [...result].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
    }
    return result;
  }, [category, guests, location, packages, price, search, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PACKAGES_PER_PAGE));
  const pageStart = (currentPage - 1) * PACKAGES_PER_PAGE;
  const visiblePackages = filtered.slice(pageStart, pageStart + PACKAGES_PER_PAGE);
  const paginationPages: number[] =
    totalPages <= 5
      ? Array.from({ length: totalPages }, (_, index) => index + 1)
      : currentPage <= 3
        ? [1, 2, 3, totalPages]
        : currentPage >= totalPages - 2
          ? [1, totalPages - 2, totalPages - 1, totalPages]
          : [
              1,
              currentPage - 1,
              currentPage,
              currentPage + 1,
              totalPages,
            ].filter((page, index, pages) => pages.indexOf(page) === index);
  const jumpInputAfterIndex = paginationPages.findIndex(
    (page, index) => index > 0 && page > paginationPages[index - 1] + 1,
  ) - 1;

  function resetPagination() {
    setCurrentPage(1);
    setPageInput("");
  }

  function goToPage(page: number) {
    const nextPage = Math.max(1, Math.min(totalPages, page));
    setCurrentPage(nextPage);
    setPageInput("");
  }

  function submitPage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!pageInput.trim()) return;

    const requestedPage = Number(pageInput);
    if (!Number.isInteger(requestedPage)) {
      setPageInput("");
      return;
    }
    goToPage(requestedPage);
  }

  function reset() {
    setSearch("");
    setCategory("Semua");
    setLocation("Semua");
    setPrice("Semua");
    setGuests("Semua");
    setSort("recommended");
    resetPagination();
    setFiltersExpanded(false);
    setOpenDropdown(null);
  }

  const filterFields = (
    <div className="grid min-w-[600px] grid-cols-4 gap-2 min-[901px]:min-w-0">
      <label className="grid gap-1 text-[9px] font-semibold text-navy">
        Kategori acara
        <FilterDropdown
          id="category"
          label="Kategori acara"
          value={category}
          options={[
            { value: "Semua", label: "Semua kategori" },
            ...categories
              .filter((item) => item !== "Semua")
              .map((item) => ({ value: item, label: item })),
          ]}
          isOpen={openDropdown === "category"}
          setOpenDropdown={setOpenDropdown}
          onChange={(value) => {
            setCategory(value);
            resetPagination();
          }}
        />
      </label>
      <label className="grid gap-1 text-[9px] font-semibold text-navy">
        Lokasi
        <FilterDropdown
          id="location"
          label="Lokasi"
          value={location}
          options={[
            { value: "Semua", label: "Semua lokasi" },
            ...locations.map((item) => ({ value: item, label: item })),
          ]}
          isOpen={openDropdown === "location"}
          setOpenDropdown={setOpenDropdown}
          onChange={(value) => {
            setLocation(value);
            resetPagination();
          }}
        />
      </label>
      <label className="grid gap-1 text-[9px] font-semibold text-navy">
        Rentang harga
        <FilterDropdown
          id="price"
          label="Rentang harga"
          value={price}
          options={[
            { value: "Semua", label: "Semua" },
            { value: "under50", label: "Di bawah Rp50 juta" },
            { value: "50-100", label: "Rp50–100 juta" },
            { value: "over100", label: "Di atas Rp100 juta" },
          ]}
          isOpen={openDropdown === "price"}
          setOpenDropdown={setOpenDropdown}
          onChange={(value) => {
            setPrice(value);
            resetPagination();
          }}
        />
      </label>
      <label className="grid gap-1 text-[9px] font-semibold text-navy">
        Jumlah tamu
        <FilterDropdown
          id="guests"
          label="Jumlah tamu"
          value={guests}
          options={[
            { value: "Semua", label: "Semua" },
            { value: "1-200", label: "Hingga 200" },
            { value: "201-500", label: "201–500" },
            { value: "500+", label: "Lebih dari 500" },
          ]}
          isOpen={openDropdown === "guests"}
          setOpenDropdown={setOpenDropdown}
          onChange={(value) => {
            setGuests(value);
            resetPagination();
          }}
        />
      </label>
    </div>
  );

  return (
    <>
      <section
        aria-label="Filter paket"
        className="sticky top-16 z-10 border-b border-[#d4dbe5] bg-white/95 shadow-[0_4px_12px_rgb(0_10_36_/_5%)] backdrop-blur-xl min-[901px]:top-[68px]"
      >
        <Container>
          <div className="py-2">
            <div className="flex items-center gap-2">
              <label className="relative min-w-0 flex-1">
                <span className="sr-only">Cari paket</span>
                <Search
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
                  aria-hidden="true"
                />
                <input
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    resetPagination();
                  }}
                  placeholder="Cari paket, layanan, atau vendor"
                  className="h-9 w-full rounded-[9px] border border-line bg-white pl-9 pr-3 text-[11px] text-navy outline-none placeholder:text-[#989faa] focus:border-electric"
                />
              </label>
              <div className="relative shrink-0">
                <button
                  type="button"
                  aria-expanded={openDropdown === "sort"}
                  aria-controls="package-sort-options"
                  onClick={() =>
                    setOpenDropdown(openDropdown === "sort" ? null : "sort")
                  }
                  className="inline-flex h-9 items-center justify-center gap-1.5 rounded-[9px] border border-[#cbd3df] bg-white px-2.5 text-[10px] font-semibold text-navy transition-colors hover:border-navy min-[621px]:px-3 min-[621px]:text-[11px]"
                >
                  <ArrowDownAZ size={14} aria-hidden="true" />
                  Urutkan
                  <ChevronDown size={13} aria-hidden="true" />
                </button>
                {openDropdown === "sort" && (
                  <div
                    id="package-sort-options"
                    className="absolute right-0 top-[calc(100%+6px)] z-20 min-w-40 rounded-[9px] border border-line bg-white p-1.5 shadow-[0_8px_24px_rgb(0_10_36_/_12%)]"
                  >
                    {[
                      ["recommended", "Rekomendasi"],
                      ["low", "Harga terendah"],
                      ["high", "Harga tertinggi"],
                      ["name-asc", "Nama A–Z"],
                      ["name-desc", "Nama Z–A"],
                      ["newest", "Terbaru"],
                    ].map(([value, label]) => (
                      <button
                        key={value}
                        type="button"
                        aria-pressed={sort === value}
                        onClick={() => {
                          setSort(value);
                          resetPagination();
                          setOpenDropdown(null);
                        }}
                        className={`block w-full rounded-[6px] px-3 py-2 text-left text-[11px] ${
                          sort === value
                            ? "bg-[#f0f3f8] font-semibold text-navy"
                            : "text-muted hover:bg-[#f7f8fa] hover:text-navy"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <button
                type="button"
                aria-expanded={filtersExpanded}
                aria-controls="package-filters"
                onClick={() => setFiltersExpanded((expanded) => !expanded)}
                className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-[9px] border border-[#cbd3df] bg-white px-2.5 text-[10px] font-semibold text-navy transition-colors hover:border-navy min-[621px]:px-3 min-[621px]:text-[11px]"
              >
                {filtersExpanded ? "Tutup filter" : "Filter"}
                {filtersExpanded ? (
                  <ChevronUp size={15} aria-hidden="true" />
                ) : (
                  <ChevronDown size={15} aria-hidden="true" />
                )}
              </button>
            </div>
            {filtersExpanded && (
              <div
                id="package-filters"
                className="mt-3 overflow-x-auto border-t border-[#e1e5eb] pt-3"
              >
                {filterFields}
              </div>
            )}
          </div>
        </Container>
      </section>

      <section className="bg-[#f0f2f5] pb-16 pt-5 min-[621px]:pt-6">
        <Container>
          {(authError || storageError) && (
            <p role="alert" className="mb-4 rounded-[7px] bg-[#fff3f1] px-4 py-3 text-[11px] text-[#8b3030]">
              {authError || storageError}
            </p>
          )}
          {conceptTitle && (
            <p className="mb-4 inline-flex border border-[#d5e0f5] bg-[#f3f6fc] px-3 py-1.5 text-[10px] font-semibold text-electric">
              Konsep pilihan: {conceptTitle}
            </p>
          )}

          {loading ? (
            <div className="grid items-stretch gap-5 min-[621px]:grid-cols-2 min-[901px]:gap-6 min-[901px]:grid-cols-3">
              {Array.from({ length: 6 }, (_, index) => (
                <div key={index} className="overflow-hidden rounded-[6px] border border-[#d4dbe5] bg-white">
                  <div className="h-[200px] animate-pulse bg-[#e8ebf0]" />
                  <div className="space-y-3 p-5">
                    <div className="h-4 w-2/3 animate-pulse rounded bg-[#e8ebf0]" />
                    <div className="h-3 w-1/2 animate-pulse rounded bg-[#e8ebf0]" />
                    <div className="h-10 animate-pulse rounded bg-[#e8ebf0]" />
                  </div>
                </div>
              ))}
            </div>
          ) : filtered.length ? (
            <div className="grid items-stretch gap-5 min-[621px]:grid-cols-2 min-[901px]:gap-6 min-[901px]:grid-cols-3">
              {visiblePackages.map((item) => (
                <CatalogCard
                  item={item}
                  key={item.id}
                  canSave={userId !== null}
                  isFavorite={favoriteIds.has(item.id)}
                  onToggle={toggleSaved}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-[16px] border border-dashed border-[#cbd1db] bg-white px-5 py-14 text-center">
              <PackageCheck size={26} className="mx-auto text-muted" aria-hidden="true" />
              <h2 className="mt-3 text-[16px] font-semibold text-navy">
                {packages.length === 0 ? "Belum ada paket tersedia" : "Paket tidak ditemukan"}
              </h2>
              <p className="mt-2 text-[11px] text-muted">
                {packages.length === 0
                  ? "Paket dari vendor yang sudah terverifikasi akan tampil di sini."
                  : "Coba ubah kata pencarian atau kurangi filter."}
              </p>
              {packages.length > 0 && (
                <button
                  type="button"
                  onClick={reset}
                  className="mt-5 h-10 rounded-[9px] bg-navy px-4 text-[11px] font-semibold text-white"
                >
                  Reset filter
                </button>
              )}
            </div>
          )}

          {filtered.length > 0 && (
            <nav
              aria-label="Navigasi halaman katalog"
              className="mt-8 flex flex-wrap items-center justify-center gap-x-4 gap-y-3"
            >
              <div className="inline-flex items-center">
                <button
                  type="button"
                  onClick={() => goToPage(currentPage - 1)}
                  disabled={currentPage === 1}
                  aria-label="Halaman sebelumnya"
                  className="inline-flex size-10 items-center justify-center rounded-l-[6px] border border-[#d1d5db] bg-white text-navy transition-colors hover:bg-[#f5f6f8] disabled:cursor-not-allowed disabled:text-[#aeb4bd]"
                >
                  <ChevronLeft size={17} aria-hidden="true" />
                </button>
                {paginationPages.map((page, index) => (
                  <span key={page} className="contents">
                    <button
                      type="button"
                      onClick={() => goToPage(page)}
                      aria-label={`Halaman ${page}`}
                      aria-current={currentPage === page ? "page" : undefined}
                      className={`${index > 0 ? "-ml-px" : ""} inline-flex size-10 items-center justify-center border border-[#d1d5db] text-[13px] transition-colors ${
                        currentPage === page
                          ? "z-[1] border-[#9ca3af] bg-[#f3f4f6] font-semibold text-navy"
                          : "bg-white text-[#4b5563] hover:bg-[#f5f6f8]"
                      }`}
                    >
                      {page}
                    </button>
                    {index === jumpInputAfterIndex && (
                      <form onSubmit={submitPage} className="-ml-px">
                        <label htmlFor="catalog-page" className="sr-only">
                          Lompat ke halaman
                        </label>
                        <input
                          id="catalog-page"
                          type="text"
                          inputMode="numeric"
                          pattern="[0-9]*"
                          value={pageInput}
                          onChange={(event) => {
                            const value = event.target.value;
                            if (/^\d*$/.test(value)) setPageInput(value);
                          }}
                          placeholder="..."
                          aria-label={`Nomor halaman tujuan, dari 1 sampai ${totalPages}`}
                          title="Ketik nomor halaman lalu tekan Enter"
                          className="inline-flex size-10 appearance-none border border-[#d1d5db] bg-white px-1 text-center text-[12px] text-navy outline-none transition-colors placeholder:text-[13px] placeholder:text-muted hover:bg-[#f5f6f8] focus:z-[1] focus:border-[#9ca3af]"
                        />
                      </form>
                    )}
                  </span>
                ))}
                <button
                  type="button"
                  onClick={() => goToPage(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  aria-label="Halaman berikutnya"
                  className="-ml-px inline-flex size-10 items-center justify-center rounded-r-[6px] border border-[#d1d5db] bg-white text-navy transition-colors hover:bg-[#f5f6f8] disabled:cursor-not-allowed disabled:text-[#aeb4bd]"
                >
                  <ChevronRight size={17} aria-hidden="true" />
                </button>
              </div>
            </nav>
          )}
        </Container>
      </section>

    </>
  );
}
