"use client";

import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, CalendarDays, LayoutDashboard, Save, Star } from "lucide-react";
import { logoutAndRedirect } from "@/components/auth/logout";
import { ActionLink } from "@/components/site/ui";
import {
  getInitials,
  ROLE_DEFAULT_REDIRECT,
  type AuthUserWithProfile,
} from "@/types/auth";
import { readLocalReviews, type LocalReview } from "./review-history";

type BusinessProfile = NonNullable<AuthUserWithProfile["businessProfile"]>;

type ActivityOrder = {
  id: string;
  eventName: string;
  eventType?: string;
  eventDate: string;
  packageName: string;
  createdAt: string;
  status: "PENDING" | "ACCEPTED" | "REJECTED";
  vendorProfile?: { businessName: string };
  customerName?: string;
  review?: {
    id: string;
    rating: number;
    body: string;
    vendorReply: string | null;
    createdAt: string;
  } | null;
};

const roleLabels: Record<AuthUserWithProfile["role"], string> = {
  USER: "Client",
  CLIENT_CORPORATE: "Client Korporat",
  VENDOR: "Vendor",
  PARTNER: "Partner",
  ADMIN: "Admin",
};

const activityLinks: Partial<Record<AuthUserWithProfile["role"], string>> = {
  USER: "/dashboard/acara-saya",
  VENDOR: "/vendor/dashboard/pesanan",
};

const orderStatusLabels: Record<ActivityOrder["status"], string> = {
  PENDING: "Menunggu",
  ACCEPTED: "Diterima",
  REJECTED: "Ditolak",
};

function formatActivityDate(value: string) {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value.includes("T") ? value : `${value}T12:00:00`));
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
  disabled,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  placeholder?: string;
  disabled: boolean;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[11px] font-semibold text-[#465064]">
        {label}
      </span>
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        className="h-11 w-full rounded-[9px] border border-[#dce2eb] bg-white px-3 text-[13px] text-navy outline-none transition focus:border-electric disabled:bg-[#f7f8fa] disabled:text-[#586174]"
      />
    </label>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="border-t border-[#e5e9f0] py-6 min-[700px]:py-7">
      <h2 className="mb-5 text-[15px] font-bold tracking-[-.02em] text-navy">
        {title}
      </h2>
      {children}
    </section>
  );
}

export default function ProfilePageClient({
  initialUser,
}: {
  initialUser: AuthUserWithProfile;
}) {
  const [user, setUser] = useState(initialUser);
  const [username, setUsername] = useState(initialUser.username);
  const [email, setEmail] = useState(initialUser.email);
  const [phone, setPhone] = useState(initialUser.phone);
  const [business, setBusiness] = useState<BusinessProfile | null>(
    initialUser.businessProfile,
  );
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [activityOrders, setActivityOrders] = useState<ActivityOrder[]>([]);
  const [activityLoading, setActivityLoading] = useState(true);
  const [activityError, setActivityError] = useState("");
  const [reviews, setReviews] = useState<LocalReview[]>([]);
  const [reviewsError, setReviewsError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadActivity() {
      const endpoint =
        (user.role === "USER" || user.role === "CLIENT_CORPORATE")
          ? "/api/package-orders"
          : user.role === "VENDOR"
            ? "/api/vendor/package-orders"
            : null;

      if (!endpoint) {
        setActivityLoading(false);
        return;
      }

      try {
        const response = await fetch(endpoint, { cache: "no-store" });
        const result = (await response.json()) as {
          ok?: boolean;
          orders?: ActivityOrder[];
          error?: string;
        };
        if (!response.ok || !result.ok || !Array.isArray(result.orders)) {
          throw new Error(result.error ?? "Riwayat aktivitas belum dapat dimuat.");
        }
        if (active) {
          setActivityOrders(result.orders);
          if (user.role === "USER") {
            const persistedReviews = result.orders.flatMap((order) =>
              order.review
                ? [{
                    id: order.review.id,
                    orderId: order.id,
                    packageName: order.packageName,
                    eventName: order.eventName,
                    rating: order.review.rating,
                    review: order.review.body,
                    vendorReply: order.review.vendorReply,
                    createdAt: order.review.createdAt,
                  }]
                : [],
            );
            let localReviews: LocalReview[] = [];
            try {
              localReviews = readLocalReviews(user.id);
            } catch (loadError) {
              setReviewsError(
                loadError instanceof Error
                  ? loadError.message
                  : "Riwayat ulasan lokal belum dapat dibaca.",
              );
            }
            setReviews([...persistedReviews, ...localReviews]);
          }
        }
      } catch (loadError) {
        if (active) {
          setActivityError(
            loadError instanceof Error
              ? loadError.message
              : "Riwayat aktivitas belum dapat dimuat.",
          );
        }
      } finally {
        if (active) setActivityLoading(false);
      }
    }

    void loadActivity();
    return () => {
      active = false;
    };
  }, [user.id, user.role]);

<<<<<<< HEAD
=======
  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (!active || (user.role !== "USER" && user.role !== "CLIENT_CORPORATE")) return;
      try {
        setReviews(readLocalReviews(user.id));
      } catch (loadError) {
        setReviewsError(
          loadError instanceof Error
            ? loadError.message
            : "Riwayat ulasan lokal belum dapat dibaca.",
        );
      }
    });

    return () => {
      active = false;
    };
  }, [user.id, user.role]);

>>>>>>> f356c5b95d0c72caff868235eca36efbc595fb0d
  function updateBusiness<K extends keyof BusinessProfile>(
    key: K,
    value: BusinessProfile[K],
  ) {
    setBusiness((current) => (current ? { ...current, [key]: value } : current));
  }

  function cancelEditing() {
    setUsername(user.username);
    setEmail(user.email);
    setPhone(user.phone);
    setBusiness(user.businessProfile);
    setEditing(false);
    setError("");
    setMessage("");
  }

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username,
          email,
          phone,
          ...(business
            ? {
                businessProfile: {
                  businessName: business.businessName,
                  businessCategory: business.businessCategory,
                  customCategory: business.customCategory,
                  businessPhone: business.businessPhone ?? "",
                  city: business.city ?? "",
                  postalCode: business.postalCode ?? "",
                  businessAddress: business.businessAddress ?? "",
                  website: business.website ?? "",
                  instagramUrl: business.instagramUrl ?? "",
                  facebookUrl: business.facebookUrl ?? "",
                  tiktokUrl: business.tiktokUrl ?? "",
                  youtubeUrl: business.youtubeUrl ?? "",
                },
              }
            : {}),
        }),
      });
      const result = (await response.json()) as {
        ok?: boolean;
        user?: AuthUserWithProfile;
        error?: string;
      };

      if (!response.ok || !result.ok || !result.user) {
        throw new Error(result.error ?? "Profil belum dapat disimpan. Coba lagi.");
      }

      setUser(result.user);
      setUsername(result.user.username);
      setEmail(result.user.email);
      setPhone(result.user.phone);
      setBusiness(result.user.businessProfile);
      setEditing(false);
      setMessage("Perubahan profil berhasil disimpan.");
      window.dispatchEvent(
        new CustomEvent<AuthUserWithProfile>("eohub:user-updated", {
          detail: result.user,
        }),
      );
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Profil belum dapat disimpan. Coba lagi.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    setLoggingOut(true);
    setError("");
    const loggedOut = await logoutAndRedirect();
    if (!loggedOut) {
      setError("Tidak dapat keluar. Coba lagi.");
      setLoggingOut(false);
    }
  }

  const socialFields = business
    ? [
        ["website", "Situs web"],
        ["instagramUrl", "Instagram"],
        ["facebookUrl", "Facebook"],
        ["tiktokUrl", "TikTok"],
        ["youtubeUrl", "YouTube"],
      ] as const
    : [];

  return (
    <main className="mx-auto w-full max-w-[1080px] px-5 pb-16 pt-9 min-[700px]:px-8 min-[700px]:pt-12">
      <div className="mb-2 flex flex-col gap-5 pb-6 min-[700px]:flex-row min-[700px]:items-center min-[700px]:justify-between">
        <div className="flex min-w-0 items-center gap-4">
          <div
            aria-label={`Inisial ${user.username}`}
            className="grid size-14 shrink-0 place-items-center rounded-full bg-[#eaf0ff] text-[16px] font-bold tracking-[-.04em] text-electric"
          >
            {getInitials(user.username, "EO")}
          </div>
          <div className="min-w-0">
            <h1 className="text-[22px] font-bold tracking-[-.04em] text-navy">
              Profil akun
            </h1>
            <p className="mt-1 truncate text-[12px] text-[#657086]">
              {user.username}
              <span className="mx-2 text-[#c5ccd7]">·</span>
              {roleLabels[user.role]}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 min-[700px]:justify-end">
          {editing ? (
            <>
              <button
                type="button"
                onClick={cancelEditing}
                disabled={saving}
                className="h-10 rounded-[9px] border border-[#dce2eb] px-4 text-[11px] font-semibold text-[#586174] hover:bg-[#f7f8fa] disabled:opacity-60"
              >
                Batal
              </button>
              <button
                type="submit"
                form="profile-form"
                disabled={saving}
                className="inline-flex h-10 items-center gap-2 rounded-[9px] bg-navy px-4 text-[11px] font-semibold text-white hover:bg-[#20365f] disabled:opacity-60"
              >
                <Save size={14} aria-hidden="true" />
                {saving ? "Menyimpan..." : "Simpan perubahan"}
              </button>
            </>
          ) : (
            <>
              <ActionLink
                href={ROLE_DEFAULT_REDIRECT[user.role]}
                variant="dark"
                compact
                className="gap-2"
              >
                <LayoutDashboard size={14} aria-hidden="true" />
                Buka dashboard
              </ActionLink>
              <button
                type="button"
                onClick={() => {
                  setEditing(true);
                  setMessage("");
                }}
                className="h-10 rounded-[9px] border border-[#dce2eb] px-4 text-[11px] font-semibold text-navy hover:border-[#9ca9bd] hover:bg-[#f7f8fa]"
              >
                Ubah profil
              </button>
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="h-10 rounded-[9px] px-3 text-[11px] font-semibold text-[#8b3030] hover:bg-[#fff3f1] disabled:opacity-60"
              >
                {loggingOut ? "Keluar..." : "Keluar"}
              </button>
            </>
          )}
        </div>
      </div>

      {(message || error) && (
        <p
          role={error ? "alert" : "status"}
          className={`mb-5 rounded-[9px] px-4 py-3 text-[11px] ${error ? "bg-[#fff3f1] text-[#9c3025]" : "bg-[#edf7ef] text-[#397247]"}`}
        >
          {error || message}
        </p>
      )}

      <section className="border-t border-[#e5e9f0] py-6 min-[700px]:py-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[15px] font-bold tracking-[-.02em] text-navy">
            Aktivitas
          </h2>
          {activityLinks[user.role] && (
            <Link
              href={activityLinks[user.role]!}
              className="inline-flex items-center gap-1 text-[10px] font-semibold text-electric hover:text-[#0047bd]"
            >
              Lihat semua
              <ArrowRight size={13} aria-hidden="true" />
            </Link>
          )}
        </div>

        {activityLoading ? (
          <p className="mt-4 text-[11px] text-muted">Memuat aktivitas…</p>
        ) : user.role === "PARTNER" ? (
          <p className="mt-4 text-[11px] text-muted">
            Riwayat aktivitas partner belum tersedia di halaman ini.
          </p>
        ) : (
          <div className="mt-4 grid gap-3">
            {activityError && (
              <p role="alert" className="text-[11px] text-[#9c3025]">
                {activityError}
              </p>
            )}
            {!activityError &&
              activityOrders.length === 0 &&
              reviews.length === 0 &&
              !reviewsError && (
                <p className="text-[11px] text-muted">
                  Belum ada aktivitas yang tercatat.
                </p>
              )}
            {activityOrders.slice(0, 4).map((order) => {
              const isVendor = user.role === "VENDOR";
              return (
                <article
                  key={order.id}
                  className="rounded-[10px] border border-line bg-white p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-[12px] font-semibold text-navy">
                        {order.eventName}
                      </p>
                      <p className="mt-1 truncate text-[10px] text-muted">
                        {order.packageName}
                        {order.eventType ? ` · ${order.eventType}` : ""}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-1 text-[9px] font-semibold ${
                        order.status === "ACCEPTED"
                          ? "bg-[#edf7ef] text-[#397247]"
                          : order.status === "REJECTED"
                            ? "bg-[#fff0f0] text-[#b54b4b]"
                            : "bg-[#fff4df] text-[#9a6500]"
                      }`}
                    >
                      {orderStatusLabels[order.status]}
                    </span>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[9px] text-muted">
                    <span>
                      {isVendor
                        ? `Client: ${order.customerName ?? "—"}`
                        : `Vendor: ${order.vendorProfile?.businessName ?? "—"}`}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <CalendarDays size={12} aria-hidden="true" />
                      Acara {formatActivityDate(order.eventDate)}
                    </span>
                    <span>Diajukan {formatActivityDate(order.createdAt)}</span>
                  </div>
                </article>
              );
            })}

            {reviews.slice(0, 3).map((review) => (
              <article
                key={review.id}
                className="rounded-[10px] border border-line bg-white p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[12px] font-semibold text-navy">
                    {review.eventName}
                  </p>
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#9a6500]">
                    <Star size={13} fill="currentColor" aria-hidden="true" />
                    {review.rating}/5
                  </span>
                  {review.isSimulation && (
                    <span className="rounded-full bg-[#fff4df] px-2 py-1 text-[8px] font-semibold text-[#8a5a00]">
                      Simulasi
                    </span>
                  )}
                </div>
                <p className="mt-2 text-[10px] leading-5 text-[#586174]">
                  {review.review}
                </p>
                {review.vendorReply && (
                  <div className="mt-3 rounded-[8px] bg-canvas px-3 py-2.5">
                    <p className="text-[9px] font-semibold text-navy">
                      Balasan vendor
                    </p>
                    <p className="mt-1 whitespace-pre-wrap text-[10px] leading-5 text-muted">
                      {review.vendorReply}
                    </p>
                  </div>
                )}
                <p className="mt-2 text-[9px] text-muted">
                  Ulasan · {formatActivityDate(review.createdAt)}
                </p>
              </article>
            ))}

            {reviewsError && (
              <p role="alert" className="text-[10px] text-[#9c3025]">
                {reviewsError}
              </p>
            )}
            {(user.role === "USER" || user.role === "CLIENT_CORPORATE") && reviews.length > 0 && (
              <p className="text-[9px] text-muted">
                Ulasan pesanan tersimpan di akun Anda; ulasan simulasi hanya tersimpan di browser ini.
              </p>
            )}
          </div>
        )}
      </section>

      <form id="profile-form" onSubmit={saveProfile}>
        <Section title="Informasi akun">
          <div className="grid gap-4 min-[700px]:grid-cols-2">
            <Field label="Username" value={username} onChange={setUsername} disabled={!editing || saving} />
            <Field label="Email" value={email} onChange={setEmail} type="email" disabled={!editing || saving} />
            <Field label="Nomor telepon" value={phone} onChange={setPhone} type="tel" disabled={!editing || saving} />
          </div>
        </Section>

        {business && (
          <Section title="Profil bisnis">
            <div className="grid gap-4 min-[700px]:grid-cols-2">
              <Field
                label="Nama bisnis"
                value={business.businessName}
                onChange={(value) => updateBusiness("businessName", value)}
                disabled={!editing || saving}
              />
              <Field
                label="Kategori"
                value={business.businessCategory}
                onChange={(value) => updateBusiness("businessCategory", value)}
                disabled={!editing || saving}
              />
              {business.businessCategory === "Lainnya" && (
                <Field
                  label="Kategori lainnya"
                  value={business.customCategory ?? ""}
                  onChange={(value) => updateBusiness("customCategory", value)}
                  disabled={!editing || saving}
                />
              )}
              <Field
                label="Kota"
                value={business.city ?? ""}
                onChange={(value) => updateBusiness("city", value)}
                disabled={!editing || saving}
              />
              <Field
                label="Telepon bisnis"
                value={business.businessPhone ?? ""}
                onChange={(value) => updateBusiness("businessPhone", value)}
                type="tel"
                disabled={!editing || saving}
              />
              <Field
                label="Kode pos"
                value={business.postalCode ?? ""}
                onChange={(value) => updateBusiness("postalCode", value)}
                disabled={!editing || saving}
              />
              <div className="min-[700px]:col-span-2">
                <Field
                  label="Alamat bisnis"
                  value={business.businessAddress ?? ""}
                  onChange={(value) => updateBusiness("businessAddress", value)}
                  disabled={!editing || saving}
                />
              </div>
            </div>
          </Section>
        )}

        {business && (
          <Section title="Tautan bisnis">
            <div className="grid gap-4 min-[700px]:grid-cols-2">
              {socialFields.map(([key, label]) => (
                  <label className="block" key={key}>
                    <span className="mb-1.5 block text-[11px] font-semibold text-[#465064]">
                      {label}
                    </span>
                    <input
                      type="url"
                      value={business[key] ?? ""}
                      onChange={(event) => updateBusiness(key, event.target.value)}
                      placeholder={key === "website" ? "https://contoh.com" : `Tautan ${label}`}
                      disabled={!editing || saving}
                      className="h-11 w-full rounded-[9px] border border-[#dce2eb] bg-white px-3 text-[13px] text-navy outline-none transition focus:border-electric disabled:bg-[#f7f8fa] disabled:text-[#586174]"
                    />
                  </label>
              ))}
            </div>
          </Section>
        )}
      </form>
    </main>
  );
}
