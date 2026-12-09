"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import {
  ArrowUpRight,
  CalendarDays,
  Download,
  FileText,
  Globe2,
  Heart,
  Link2,
  LockKeyhole,
  Mail,
  Plus,
  Search,
  Send,
  ShieldCheck,
  Smartphone,
  Users,
  UserRound,
  WalletCards,
} from "lucide-react";
import PackageOrderInbox from "@/components/user/package-order-inbox";
import { logoutAndRedirect } from "@/components/auth/logout";
import { getInitials, type AuthUserWithProfile } from "@/types/auth";
import {
  dashboardSections,
  type DashboardSectionId,
} from "./dashboard-sections";

const statusStyle: Record<string, string> = {
  Aktif: "bg-[#edf7ef] text-[#397247]",
  Berjalan: "bg-[#edf3ff] text-electric",
  Menunggu: "bg-[#fff4df] text-[#9a6500]",
  Draf: "bg-canvas text-muted",
  Lunas: "bg-[#edf7ef] text-[#397247]",
  Hadir: "bg-[#edf7ef] text-[#397247]",
};

function SectionHeader({
  section,
  query,
  setQuery,
}: {
  section: DashboardSectionId;
  query: string;
  setQuery: (value: string) => void;
}) {
  const meta = dashboardSections[section];
  const isInvitationSection = section === "undangan";
  return (
    <div className={`flex flex-col gap-4 min-[621px]:flex-row min-[621px]:items-end min-[621px]:justify-between ${isInvitationSection ? "min-[621px]:gap-6" : ""}`}>
      <div className={isInvitationSection ? "min-w-0" : undefined}>
        <p className={isInvitationSection ? "text-[12px] font-medium capitalize tracking-[.04em] text-[var(--pd-text-3)]" : "text-[9px] font-bold uppercase tracking-[.16em] text-electric"}>
          Ruang acara
        </p>
        <h1 className={isInvitationSection ? "mt-2 text-[36px] font-semibold leading-tight tracking-[-.02em] text-[var(--pd-ink)] min-[901px]:text-[40px]" : "mt-1 text-[28px] font-bold tracking-[-.04em] text-navy"}>
          {meta.title}
        </h1>
        <p className={isInvitationSection ? "mt-2 text-[14px] text-[var(--pd-text-2)]" : "mt-1 text-[11px] text-muted"}>{meta.description}</p>
      </div>
      <label className={`relative block ${isInvitationSection ? "w-full min-[621px]:w-[260px] min-[901px]:w-[320px] min-[621px]:shrink-0" : "min-[621px]:w-[220px]"}`}>
        <Search size={isInvitationSection ? 16 : 14} className={`absolute top-1/2 -translate-y-1/2 ${isInvitationSection ? "left-4 text-[var(--pd-text-3)]" : "left-3 text-muted"}`} />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          aria-label={`Cari ${meta.title.toLowerCase()}`}
          placeholder={`Cari ${meta.title.toLowerCase()}`}
          className={isInvitationSection ? "h-11 w-full rounded-full border border-[var(--pd-line)] bg-[var(--pd-surface)] pl-11 pr-4 text-[14px] text-[var(--pd-ink)] outline-none placeholder:text-[var(--pd-text-3)] focus:border-[var(--pd-ink)] focus-visible:ring-2 focus-visible:ring-[var(--pd-ink)] focus-visible:ring-offset-2" : "h-10 w-full rounded-[9px] border border-line bg-white pl-9 pr-3 text-[10px] outline-none focus:border-electric"}
        />
      </label>
    </div>
  );
}

function Status({ label }: { label: string }) {
  return <span className={`rounded-full px-2 py-1 text-[8px] font-semibold ${statusStyle[label] ?? "bg-canvas text-navy"}`}>{label}</span>;
}

type ClientPackageOrder = {
  id: string;
  packageName: string;
  packagePrice: number;
  eventName: string;
  eventType: string;
  eventDate: string;
  location: string;
  guestCount: number;
  status: "PENDING" | "ACCEPTED" | "REJECTED";
  vendorProfile: { businessName: string };
};

export default function DashboardSection({
  section,
  user,
  onUserUpdated,
}: {
  section: DashboardSectionId;
  user?: AuthUserWithProfile;
  onUserUpdated?: (next: AuthUserWithProfile) => void;
}) {
  const [query, setQuery] = useState("");
  const [resolved, setResolved] = useState<string[]>([]);
  const [profileEditing, setProfileEditing] = useState(false);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const [profile, setProfile] = useState({
    name: user?.username ?? "Client EOHub",
    email: user?.email ?? "",
    phone: user?.phone ?? "",
  });
  const [readNotifications, setReadNotifications] = useState<string[]>([]);
  const [notificationFilter, setNotificationFilter] = useState("Semua");
  const [settings, setSettings] = useState({
    eventUpdates: true,
    paymentReminders: true,
    vendorMessages: true,
    marketing: false,
    sessionAlerts: true,
  });
  const [packageOrders, setPackageOrders] = useState<ClientPackageOrder[]>([]);
  const [packageOrdersLoading, setPackageOrdersLoading] = useState(true);
  const normalizedQuery = query.trim().toLowerCase();
  const matches = (...values: string[]) => values.join(" ").toLowerCase().includes(normalizedQuery);

  useEffect(() => {
    if (section !== "acara-saya" && section !== "pesan") return;
    let active = true;
    fetch("/api/package-orders")
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok || !result.ok) throw new Error(result.error ?? "Gagal memuat pesanan.");
        return result.orders as ClientPackageOrder[];
      })
      .then((orders) => { if (active) setPackageOrders(orders); })
      .catch(() => { if (active) setPackageOrders([]); })
      .finally(() => { if (active) setPackageOrdersLoading(false); });
    return () => { active = false; };
  }, [section]);

  const joinedAtLabel = user?.createdAt
    ? new Intl.DateTimeFormat("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(new Date(user.createdAt))
    : "-";

  async function saveProfile() {
    setProfileError(null);
    setProfileSaving(true);
    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: profile.name,
          email: profile.email,
          phone: profile.phone,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setProfileError(data.error ?? "Gagal menyimpan profil.");
        return;
      }
      setProfile({
        name: data.user.username,
        email: data.user.email,
        phone: data.user.phone,
      });
      onUserUpdated?.(data.user);
      setProfileEditing(false);
      setProfileSaved(true);
    } catch {
      setProfileError("Gagal terhubung ke server.");
    } finally {
      setProfileSaving(false);
    }
  }

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await logoutAndRedirect();
    } finally {
      setLoggingOut(false);
    }
  }

  const toggleResolved = (key: string) => {
    setResolved((current) => current.includes(key) ? current : [...current, key]);
  };

  return (
    <div>
      <SectionHeader section={section} query={query} setQuery={setQuery} />

      {section === "favorit" && (
        <section className="mt-6 flex min-h-[340px] flex-col items-center justify-center rounded-lg border border-line bg-white px-5 text-center">
          <span className="grid size-12 place-items-center rounded-full bg-canvas text-muted">
            <Heart size={20} aria-hidden="true" />
          </span>
          <h2 className="mt-4 text-[14px] font-semibold">Belum ada favorit</h2>
          <p className="mt-2 max-w-[280px] text-[10px] leading-relaxed text-muted">
            Vendor dan paket yang Anda simpan akan muncul di sini.
          </p>
          <Link
            href="/vendors"
            className="mt-4 inline-flex h-9 items-center rounded-md bg-navy px-4 text-[10px] font-semibold text-white"
          >
            Jelajahi vendor
          </Link>
        </section>
      )}

      {section === "profil" && (
        <section className="mt-6 grid gap-5 min-[901px]:grid-cols-[260px_1fr]">
          <aside className="h-fit rounded-[14px] border border-line bg-white p-5">
            <div className="flex items-center gap-4 min-[901px]:block">
              <span className="grid size-20 place-items-center rounded-full bg-[#dce7ff] text-[22px] font-bold text-electric">
                {getInitials(profile.name, "CL")}
              </span>
              <div className="min-[901px]:mt-4">
                <h2 className="text-[15px] font-bold">{profile.name}</h2>
                <p className="mt-1 text-[9px] text-muted">Akun Client · Aktif</p>
              </div>
            </div>
            <div className="mt-5 border-t border-line pt-4">
              <p className="text-[9px] text-muted">Tanggal bergabung</p>
              <p className="mt-1 text-[11px] font-semibold">{joinedAtLabel}</p>
            </div>
          </aside>

          <div className="rounded-[14px] border border-line bg-white">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <div>
                <h2 className="text-[14px] font-bold">Informasi dasar</h2>
                <p className="mt-1 text-[9px] text-muted">Data yang digunakan untuk komunikasi acara.</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setProfileEditing((current) => !current);
                  setProfileSaved(false);
                  setProfileError(null);
                }}
                className="h-9 rounded-[8px] border border-line px-3 text-[9px] font-semibold"
              >
                {profileEditing ? "Batal" : "Edit profil"}
              </button>
            </div>
            <div className="grid gap-4 p-5 min-[621px]:grid-cols-2">
              {[
                ["name", "Username", "Masukkan username"],
                ["email", "Email", "nama@email.com"],
                ["phone", "Nomor WhatsApp", "0812..."],
              ].map(([key, label, placeholder]) => (
                <label key={key} className="grid gap-2 text-[10px] font-semibold">
                  {label}
                  <input
                    value={profile[key as keyof typeof profile]}
                    onChange={(event) => setProfile((current) => ({ ...current, [key]: event.target.value }))}
                    disabled={!profileEditing}
                    placeholder={placeholder}
                    className="h-11 rounded-[9px] border border-line bg-white px-3 text-[11px] font-normal outline-none disabled:bg-canvas disabled:text-muted focus:border-electric"
                  />
                </label>
              ))}
              <label className="grid gap-2 text-[10px] font-semibold">
                Kota utama
                <select disabled={!profileEditing} className="h-11 rounded-[9px] border border-line bg-white px-3 text-[11px] font-normal disabled:bg-canvas">
                  <option>Yogyakarta</option>
                  <option>Jakarta</option>
                  <option>Bandung</option>
                  <option>Bali</option>
                </select>
              </label>
            </div>
            {profileError && (
              <p role="alert" className="border-t border-line px-5 py-3 text-[10px] font-semibold text-red-600">
                {profileError}
              </p>
            )}
            {profileEditing && (
              <div className="flex items-center justify-between border-t border-line px-5 py-4">
                <button
                  type="button"
                  disabled={profileSaving}
                  onClick={saveProfile}
                  className="h-10 rounded-[9px] bg-navy px-4 text-[10px] font-semibold text-white disabled:opacity-50"
                >
                  {profileSaving ? "Menyimpan..." : "Simpan perubahan"}
                </button>
              </div>
            )}
            {profileSaved && !profileEditing && (
              <p role="status" className="border-t border-line px-5 py-3 text-[9px] font-semibold text-[#397247]">
                Perubahan profil tersimpan ke database.
              </p>
            )}
          </div>
        </section>
      )}

      {section === "notifikasi" && (() => {
        const notifications = [
          { id: "catering", category: "Persetujuan", title: "Menu katering menunggu keputusan", detail: "Platinum Catering mengunggah opsi menu final.", time: "12 menit lalu", icon: ShieldCheck },
          { id: "payment", category: "Pembayaran", title: "Tagihan dekor mendekati jatuh tempo", detail: "Pembayaran Rp15.000.000 jatuh tempo 15 September.", time: "2 jam lalu", icon: WalletCards },
          { id: "timeline", category: "Acara", title: "Tahap desain & dekorasi dimulai", detail: "Review moodboard dapat dilakukan pada halaman Proposal.", time: "Kemarin", icon: CalendarDays },
          { id: "message", category: "Pesan", title: "Pesan baru dari Bima", detail: "Saya sudah meninjau beberapa vendor untuk acara Anda.", time: "Kemarin", icon: Mail },
        ];
        const visible = notifications.filter((item) => matches(item.title, item.detail, item.category) && (notificationFilter === "Semua" || item.category === notificationFilter));
        return (
          <section className="mt-6">
            <div className="flex gap-2 overflow-x-auto pb-2">
              {["Semua", "Acara", "Persetujuan", "Pembayaran", "Pesan"].map((filter) => (
                <button key={filter} type="button" onClick={() => setNotificationFilter(filter)} className={`h-9 shrink-0 rounded-full px-4 text-[9px] font-semibold ${notificationFilter === filter ? "bg-navy text-white" : "border border-line bg-white text-muted"}`}>
                  {filter}
                </button>
              ))}
            </div>
            <div className="mt-3 grid gap-2">
              {visible.map(({ id, title, detail, time, icon: Icon }) => {
                const read = readNotifications.includes(id);
                return (
                  <article key={id} className={`grid gap-3 rounded-[12px] border p-4 min-[621px]:grid-cols-[36px_1fr_auto] min-[621px]:items-center ${read ? "border-line bg-white" : "border-[#cfddf7] bg-[#f4f7ff]"}`}>
                    <span className="grid size-9 place-items-center rounded-full bg-white text-electric"><Icon size={16} /></span>
                    <div><div className="flex items-center gap-2"><h2 className="text-[11px] font-bold">{title}</h2>{!read && <span className="size-1.5 rounded-full bg-electric" />}</div><p className="mt-1 text-[9px] leading-relaxed text-muted">{detail}</p></div>
                    <div className="flex items-center justify-between gap-3 min-[621px]:block min-[621px]:text-right"><p className="text-[8px] text-muted">{time}</p><button type="button" onClick={() => setReadNotifications((current) => current.includes(id) ? current : [...current, id])} className="mt-2 text-[8px] font-semibold text-electric">{read ? "Sudah dibaca" : "Tandai dibaca"}</button></div>
                  </article>
                );
              })}
            </div>
            {visible.length === 0 && <p className="mt-6 rounded-[12px] border border-dashed border-line py-10 text-center text-[10px] text-muted">Tidak ada notifikasi pada filter ini.</p>}
          </section>
        );
      })()}

      {section === "pengaturan" && (
        <section className="mt-6 grid gap-5 min-[901px]:grid-cols-[1fr_280px]">
          <div className="grid content-start gap-4">
            {[
              { key: "eventUpdates", title: "Pembaruan acara", detail: "Timeline, vendor, dan perubahan persiapan.", icon: CalendarDays },
              { key: "paymentReminders", title: "Pengingat pembayaran", detail: "Tagihan dan jadwal jatuh tempo.", icon: WalletCards },
              { key: "vendorMessages", title: "Pesan vendor", detail: "Percakapan baru dari planner dan vendor.", icon: Mail },
              { key: "marketing", title: "Rekomendasi EOHub", detail: "Konsep, inspirasi, dan penawaran relevan.", icon: Globe2 },
              { key: "sessionAlerts", title: "Peringatan keamanan akun", detail: "Login baru dan aktivitas mencurigakan.", icon: ShieldCheck },
            ].map(({ key, title, detail, icon: Icon }) => (
              <article key={key} className="flex items-center justify-between gap-4 rounded-[12px] border border-line bg-white p-4">
                <div className="flex items-center gap-3"><span className="grid size-9 shrink-0 place-items-center rounded-[9px] bg-canvas text-navy"><Icon size={16} /></span><div><h2 className="text-[11px] font-bold">{title}</h2><p className="mt-1 text-[9px] text-muted">{detail}</p></div></div>
                <button type="button" role="switch" aria-checked={settings[key as keyof typeof settings]} onClick={() => setSettings((current) => ({ ...current, [key]: !current[key as keyof typeof settings] }))} className={`relative h-6 w-11 shrink-0 rounded-full transition ${settings[key as keyof typeof settings] ? "bg-electric" : "bg-[#dfe3e9]"}`}><span className={`absolute top-1 size-4 rounded-full bg-white shadow-sm transition ${settings[key as keyof typeof settings] ? "left-6" : "left-1"}`} /></button>
              </article>
            ))}
          </div>
          <aside className="grid content-start gap-3">
            <button type="button" className="flex items-center gap-3 rounded-[12px] border border-line bg-white p-4 text-left"><LockKeyhole size={17} className="text-electric" /><span><strong className="block text-[10px]">Ubah password</strong><small className="mt-1 block text-[8px] text-muted">Frontend demo saja</small></span></button>
            <button type="button" className="flex items-center gap-3 rounded-[12px] border border-line bg-white p-4 text-left"><Smartphone size={17} className="text-electric" /><span><strong className="block text-[10px]">Perangkat aktif</strong><small className="mt-1 block text-[8px] text-muted">1 sesi saat ini</small></span></button>
            <button type="button" onClick={handleLogout} disabled={loggingOut} className="flex items-center gap-3 rounded-[12px] border border-[#efc9c9] bg-[#fffafa] p-4 text-left disabled:opacity-60"><UserRound size={17} className="text-[#b85a5a]" /><span><strong className="block text-[10px] text-[#963f3f]">{loggingOut ? "Keluar..." : "Keluar akun"}</strong><small className="mt-1 block text-[8px] text-muted">Akhiri sesi login saat ini</small></span></button>
          </aside>
        </section>
      )}

      {section === "acara-saya" && (
        <section className="mt-6 grid gap-4 min-[901px]:grid-cols-[1fr_280px]">
          <div className="grid gap-3">
            <h2 className="text-[13px] font-bold text-navy">Pesanan paket dari vendor</h2>
            {packageOrdersLoading && <p className="rounded-[12px] border border-line bg-white p-5 text-[10px] text-muted">Memuat pesanan…</p>}
            {!packageOrdersLoading && packageOrders.length === 0 && <p className="rounded-[12px] border border-dashed border-line bg-white p-5 text-[10px] text-muted">Belum ada permintaan paket. Pesanan yang Anda kirim akan tampil di sini.</p>}
            {packageOrders.filter((order) => matches(order.eventName, order.packageName, order.vendorProfile.businessName, order.location)).map((order) => {
              const status = order.status === "PENDING" ? "Menunggu" : order.status === "ACCEPTED" ? "Diterima" : "Ditolak";
              const eventDate = new Date(`${order.eventDate}T12:00:00`).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
              return (
                <article key={order.id} className="rounded-[12px] border border-line bg-white p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3"><div><Status label={status} /><h3 className="mt-3 text-[14px] font-bold text-navy">{order.eventName}</h3><p className="mt-1 text-[9px] text-muted">{order.packageName} · {order.eventType}</p></div><strong className="text-[12px] text-navy">Rp{order.packagePrice.toLocaleString("id-ID")}</strong></div>
                  <div className="mt-4 grid gap-2 text-[9px] text-muted sm:grid-cols-2"><p>Vendor: <strong className="text-navy">{order.vendorProfile.businessName}</strong></p><p>Tanggal: <strong className="text-navy">{eventDate}</strong></p><p>Lokasi: <strong className="text-navy">{order.location}</strong></p><p>Tamu: <strong className="text-navy">{order.guestCount} orang</strong></p></div>
                  <p className="mt-4 border-t border-line pt-3 text-[9px] text-muted">{order.status === "PENDING" ? "Menunggu vendor meninjau permintaan. Belum ada pembayaran." : order.status === "ACCEPTED" ? "Pesanan Anda telah dikonfirmasi oleh vendor. Tidak ada pembayaran yang diproses." : "Pesanan Anda telah ditolak oleh vendor. Tidak ada pembayaran yang diproses."}</p>
                  <Link href={`/dashboard/pesan?orderId=${encodeURIComponent(order.id)}`} className="mt-3 inline-flex h-9 items-center rounded-[8px] border border-electric px-3 text-[9px] font-semibold text-electric">Chat {order.vendorProfile.businessName}</Link>
                </article>
              );
            })}
            {[
              ["Wedding Yani & Partner", "20 Desember 2026", "Yogyakarta", "62%", "Aktif"],
              ["Corporate Gathering", "12 Februari 2027", "Jakarta", "18%", "Draf"],
            ].filter((item) => matches(...item)).map(([title, date, place, progress, status]) => (
              <article key={title} className="overflow-hidden rounded-[14px] border border-line bg-white">
                <div className="grid min-[621px]:grid-cols-[180px_1fr]">
                  <div className="min-h-[150px] bg-navy px-5 py-6 text-white min-[621px]:min-h-[190px]">
                    <CalendarDays size={22} className="text-gold" />
                    <p className="mt-12 text-[9px] text-[#bdc8dc]">{place}</p>
                    <p className="mt-1 text-[11px] font-semibold">{date}</p>
                  </div>
                  <div className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div><Status label={status} /><h2 className="mt-3 text-[17px] font-bold">{title}</h2></div>
                      <button type="button" aria-label={`Buka ${title}`} className="grid size-9 place-items-center rounded-full border border-line"><ArrowUpRight size={15} /></button>
                    </div>
                    <div className="mt-6">
                      <div className="mb-2 flex justify-between text-[9px] text-muted"><span>Persiapan</span><strong className="text-navy">{progress}</strong></div>
                      <div className="h-1.5 rounded-full bg-canvas"><div className="h-full rounded-full bg-electric" style={{ width: progress }} /></div>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
          <aside className="grid content-start gap-3">
            <div className="rounded-[14px] bg-navy p-5 text-white"><p className="text-[9px] text-[#bdc8dc]">Acara terdekat</p><p className="mt-2 text-[22px] font-bold">H-135</p><p className="mt-1 text-[9px] text-gold">20 Desember 2026</p></div>
            <button type="button" className="flex h-11 items-center justify-center gap-2 rounded-[10px] border border-line bg-white text-[10px] font-semibold"><Plus size={14} /> Tambah acara</button>
          </aside>
        </section>
      )}

      {section === "rencana" && (
        <section className="mt-6 grid gap-4 min-[621px]:grid-cols-2">
          {[
            ["Pernikahan Minimalis", "Langkah 3 dari 8", "72%", "Disimpan kemarin"],
            ["Gathering Departemen", "Langkah 1 dari 8", "14%", "Disimpan 5 hari lalu"],
          ].filter((item) => matches(...item)).map(([title, step, progress, saved]) => (
            <article key={title} className="rounded-[14px] border border-line bg-white p-5">
              <div className="flex items-center justify-between"><span className="grid size-10 place-items-center rounded-[10px] bg-[#edf3ff] text-electric"><FileText size={18} /></span><Status label="Draf" /></div>
              <h2 className="mt-5 text-[16px] font-bold">{title}</h2><p className="mt-1 text-[10px] text-muted">{saved} · {step}</p>
              <div className="mt-5 h-1.5 rounded-full bg-canvas"><div className="h-full rounded-full bg-electric" style={{ width: progress }} /></div>
              <button type="button" className="mt-5 h-10 w-full rounded-[9px] bg-navy text-[10px] font-semibold text-white">Lanjutkan planner</button>
            </article>
          ))}
        </section>
      )}

      {section === "proposal" && (
        <section className="mt-6 grid gap-4 min-[901px]:grid-cols-[1fr_260px]">
          <div className="grid gap-3">
            {[
              ["Svara Event Atelier", "Wedding Complete", "Rp99.500.000", "3 revisi"],
              ["Kota Meeting Works", "Corporate Suite", "Rp45.000.000", "Diterima"],
            ].filter((item) => matches(...item)).map(([name, packageName, price, note]) => (
              <article key={name} className="grid gap-4 rounded-[14px] border border-line bg-white p-5 min-[621px]:grid-cols-[1fr_auto]">
                <div><Status label={note === "Diterima" ? "Aktif" : "Menunggu"} /><h2 className="mt-3 text-[15px] font-bold">{name}</h2><p className="mt-1 text-[10px] text-muted">{packageName} · {note}</p></div>
                <div className="flex items-end justify-between gap-3 min-[621px]:block min-[621px]:text-right"><strong className="text-[14px]">{price}</strong><button type="button" onClick={() => toggleResolved(name)} className="mt-3 h-9 rounded-[8px] border border-line px-3 text-[9px] font-semibold">{resolved.includes(name) ? "Sudah ditinjau" : "Tinjau proposal"}</button></div>
              </article>
            ))}
          </div>
          <aside className="rounded-[14px] border border-gold/60 bg-[#fffaf0] p-5"><p className="text-[9px] font-bold uppercase tracking-[.12em] text-[#9a6500]">Ringkasan nilai</p><p className="mt-3 text-[22px] font-bold">Rp144,5 jt</p><p className="mt-2 text-[9px] leading-relaxed text-muted">2 proposal aktif dengan 1 membutuhkan keputusan.</p></aside>
        </section>
      )}

      {section === "timeline" && (
        <section className="mt-6 overflow-hidden rounded-[14px] border border-line bg-white">
          {[
            ["4 Agu", "Venue & vendor inti", "Selesai", "Venue dan dua vendor utama telah dikonfirmasi."],
            ["Sep–Okt", "Desain & dekorasi", "Berjalan", "Moodboard, tata ruang, dan palet warna sedang difinalisasi."],
            ["Nov", "Tamu & rundown", "Menunggu", "Daftar tamu dan urutan acara siap disusun."],
          ].filter((item) => matches(...item)).map(([date, title, status, detail], index) => (
            <article key={title} className="grid gap-3 border-b border-line p-5 last:border-0 min-[621px]:grid-cols-[90px_28px_1fr_auto] min-[621px]:items-start">
              <p className="text-[9px] font-semibold text-muted">{date}</p>
              <div className="relative hidden justify-center min-[621px]:flex"><span className={`relative z-10 size-3 rounded-full border-2 border-white ${index === 1 ? "bg-electric" : "bg-navy"}`} />{index < 2 && <span className="absolute top-3 h-[90px] w-px bg-line" />}</div>
              <div><h2 className="text-[13px] font-bold">{title}</h2><p className="mt-1 text-[9px] leading-relaxed text-muted">{detail}</p></div>
              <Status label={status} />
            </article>
          ))}
        </section>
      )}

      {section === "persetujuan" && (
        <section className="mt-6 grid gap-3">
          {[
            ["Menu katering", "Platinum Catering", "12 September", "Menunggu"],
            ["Kontrak fotografi", "Svara Studio", "14 September", "Menunggu"],
            ["Wardrobe prewedding", "Atelier Yani", "15 September", "Menunggu"],
          ].filter((item) => matches(...item)).map(([title, vendor, due, status]) => {
            const done = resolved.includes(title);
            return (
              <article key={title} className="grid gap-3 rounded-[12px] border border-line bg-white p-4 min-[621px]:grid-cols-[1fr_1fr_auto] min-[621px]:items-center">
                <div><h2 className="text-[12px] font-bold">{title}</h2><p className="mt-1 text-[9px] text-muted">{vendor}</p></div>
                <p className="text-[9px] text-muted">Jatuh tempo {due}</p>
                <div className="flex items-center gap-2"><Status label={done ? "Aktif" : status} /><button type="button" onClick={() => toggleResolved(title)} className="h-9 rounded-[8px] border border-line px-3 text-[9px] font-semibold">{done ? "Sudah ditinjau" : "Tinjau"}</button></div>
              </article>
            );
          })}
        </section>
      )}

      {section === "undangan" && (
        <section className="mt-6 grid grid-cols-1 gap-5 min-[621px]:grid-cols-2 min-[1200px]:grid-cols-3">
          {[
            ["Undangan utama", "248 dibagikan", "Aktif"],
            ["Undangan keluarga", "Belum dibagikan", "Draf"],
          ].filter((item) => matches(...item)).map(([title, reach, status]) => (
            <article key={title} className="flex h-full flex-col rounded-[var(--pd-radius-card)] border border-[var(--pd-line)] bg-[var(--pd-surface)] p-6">
              <div className="flex items-start justify-between">
                <span className="grid size-12 place-items-center rounded-full bg-[var(--pd-canvas)] text-[var(--pd-ink)]">
                  <Mail size={20} strokeWidth={1.75} />
                </span>
                <span className={`inline-flex h-7 items-center rounded-full px-3 text-[12px] font-medium ${status === "Aktif" ? "bg-[var(--pd-st-paid-bg)] text-[var(--pd-st-paid-text)]" : "bg-[var(--pd-st-neutral-bg)] text-[var(--pd-st-neutral-text)]"}`}>
                  {status}
                </span>
              </div>
              <h2 className="mt-5 text-[20px] font-semibold tracking-[-.01em] text-[var(--pd-ink)]">{title}</h2>
              <p className="mt-1 text-[14px] text-[var(--pd-text-3)]">{reach}</p>
              <div className="mt-auto flex flex-wrap gap-3 pt-6">
                <button type="button" className="flex h-11 min-w-0 flex-1 basis-[110px] items-center justify-center gap-2 rounded-full bg-[var(--pd-ink)] px-3 text-[13px] font-semibold text-white transition-opacity hover:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pd-ink)]">
                  <Send size={16} strokeWidth={1.75} /> Kirim
                </button>
                <button type="button" className="flex h-11 min-w-0 flex-1 basis-[110px] items-center justify-center gap-2 rounded-full border border-[var(--pd-line)] bg-[var(--pd-surface)] px-3 text-[13px] font-semibold text-[var(--pd-ink)] transition-colors hover:bg-[var(--pd-canvas)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pd-ink)]">
                  <Link2 size={16} strokeWidth={1.75} /> Salin tautan
                </button>
              </div>
            </article>
          ))}
          <aside className="flex h-full flex-col justify-between rounded-[var(--pd-radius-card)] bg-[var(--pd-ink)] p-6 text-white min-[621px]:col-span-2 min-[1200px]:col-span-1">
            <p className="text-[13px] text-white/70">Ringkasan undangan</p>
            <p className="mt-6 text-[48px] font-semibold leading-none tracking-[-.03em]">248</p>
            <p className="mt-3 text-[13px] font-medium text-[var(--pd-accent)]">64 konfirmasi hadir</p>
          </aside>
        </section>
      )}

      {section === "tamu" && (
        <section className="mt-6">
          <div className="grid gap-3 min-[621px]:grid-cols-3"><div className="rounded-[12px] border border-line bg-white p-4"><p className="text-[9px] text-muted">Total tamu</p><p className="mt-2 text-[22px] font-bold">248</p></div><div className="rounded-[12px] border border-line bg-white p-4"><p className="text-[9px] text-muted">Konfirmasi hadir</p><p className="mt-2 text-[22px] font-bold text-electric">64</p></div><div className="rounded-[12px] border border-line bg-white p-4"><p className="text-[9px] text-muted">Belum dijawab</p><p className="mt-2 text-[22px] font-bold">184</p></div></div>
          <div className="mt-4 grid gap-3">
            {[
              ["Rina & Bima", "Keluarga mempelai", "Hadir"],
              ["PT Nusantara", "Corporate Plus One", "Belum dijawab"],
            ].filter((item) => matches(...item)).map(([name, group, status]) => (
              <article key={name} className="flex items-center justify-between rounded-[12px] border border-line bg-white p-4"><div className="flex items-center gap-3"><span className="grid size-9 place-items-center rounded-full bg-canvas text-navy"><Users size={16} /></span><div><h2 className="text-[12px] font-bold">{name}</h2><p className="mt-1 text-[9px] text-muted">{group}</p></div></div><Status label={status} /></article>
            ))}
          </div>
          <div className="mt-4 flex justify-end"><button type="button" className="flex h-10 items-center gap-2 rounded-[9px] bg-navy px-4 text-[10px] font-semibold text-white"><Plus size={14} /> Tambah tamu</button></div>
        </section>
      )}

      {section === "pembayaran" && (
        <section className="mt-6 grid gap-4 min-[901px]:grid-cols-[260px_1fr]">
          <aside className="grid content-start gap-3"><div className="rounded-[14px] bg-navy p-5 text-white"><p className="text-[9px] text-[#bdc8dc]">Total kontrak</p><p className="mt-2 text-[21px] font-bold">Rp100 jt</p><p className="mt-4 text-[9px] text-gold">20% sudah dibayar</p></div><div className="rounded-[12px] border border-line bg-white p-4"><p className="text-[9px] text-muted">Tagihan berikutnya</p><p className="mt-2 text-[13px] font-bold">Rp15.000.000</p><p className="mt-1 text-[9px] text-muted">15 September 2026</p></div></aside>
          <div className="overflow-hidden rounded-[14px] border border-line bg-white">
            {[
              ["Down Payment 1 - Venue", "10 Agu 2026", "Rp20.000.000", "Lunas"],
              ["Down Payment 2 - Dekor", "15 Sep 2026", "Rp15.000.000", "Menunggu"],
              ["Pelunasan", "1 Des 2026", "Rp65.000.000", "Draf"],
            ].filter((item) => matches(...item)).map(([title, date, amount, status]) => (
              <article key={title} className="grid gap-2 border-b border-line p-4 last:border-0 min-[621px]:grid-cols-[1fr_120px_140px_auto] min-[621px]:items-center"><div className="flex items-center gap-3"><WalletCards size={16} className="text-muted" /><h2 className="text-[11px] font-bold">{title}</h2></div><p className="text-[9px] text-muted">{date}</p><strong className="text-[10px]">{amount}</strong><Status label={status} /></article>
            ))}
          </div>
        </section>
      )}

      {section === "dokumen" && (
        <section className="mt-6 grid gap-3">
          {[
            ["Kontrak Venue", "PDF · 1,4 MB", "Diperbarui 4 hari lalu"],
            ["Rundown Acara", "DOC · 320 KB", "Draf terbaru"],
            ["Daftar Vendor", "XLS · 180 KB", "Disinkronkan kemarin"],
          ].filter((item) => matches(...item)).map(([title, format, update]) => (
            <article key={title} className="flex items-center justify-between gap-3 rounded-[12px] border border-line bg-white p-4"><div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-[9px] bg-canvas text-navy"><FileText size={17} /></span><div><h2 className="text-[12px] font-bold">{title}</h2><p className="mt-1 text-[9px] text-muted">{format} · {update}</p></div></div><button type="button" aria-label={`Unduh ${title}`} className="grid size-9 shrink-0 place-items-center rounded-[8px] border border-line"><Download size={14} /></button></article>
          ))}
        </section>
      )}

      {section === "pesan" && (
        <div className="mt-6">
          {packageOrdersLoading
            ? <p className="rounded-[12px] border border-line bg-white p-5 text-[10px] text-muted">Memuat daftar vendor…</p>
            : <Suspense fallback={<p className="rounded-[12px] border border-line bg-white p-5 text-[10px] text-muted">Memuat percakapan…</p>}><PackageOrderInbox orders={packageOrders.filter((order) => matches(order.vendorProfile.businessName, order.eventName, order.packageName))} /></Suspense>}
        </div>
      )}

    </div>
  );
}
