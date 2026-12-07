"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  CircleDollarSign,
  Clock3,
  Download,
  Eye,
  MoreVertical,
  Package,
  Pencil,
  Plus,
  Search,
  Send,
  Star,
  Trash2,
  WalletCards,
  X,
} from "lucide-react";
import { useState } from "react";
import { BUSINESS_CATEGORIES } from "@/components/auth/register/constants";
import { getInitials, type AuthUserWithProfile } from "@/types/auth";

type Section =
  | "ringkasan"
  | "pesanan"
  | "layanan"
  | "kalender"
  | "pelanggan"
  | "keuangan"
  | "ulasan"
  | "profil";

const orders = [
  { id: "EO-2026-104", customer: "Rina & Bima", event: "Wedding Yogyakarta", service: "Dekorasi · Premium", date: "20 Des 2026", location: "The Westlake", value: 32500000, status: "Baru Masuk" },
  { id: "EO-2026-098", customer: "PT Nusantara", event: "Annual Gathering", service: "Dekorasi · Corporate", date: "12 Feb 2027", location: "Jakarta Convention Hall", value: 18000000, status: "Menunggu Konfirmasi" },
  { id: "EO-2026-084", customer: "Dimas Prasetyo", event: "Birthday Dinner", service: "Dekorasi · Essential", date: "8 Jan 2027", location: "Casa Grande", value: 9500000, status: "Sedang Diproses" },
  { id: "EO-2026-073", customer: "Alya Rahma", event: "Engagement", service: "Dekorasi · Standard", date: "18 Nov 2026", location: "Taman Heritage", value: 12000000, status: "Selesai" },
];

const transactions = [
  { id: "TX-8923A", name: "Rina & Bima", event: "Wedding Yogyakarta", date: "29 Nov 2026", amount: 32500000, method: "Transfer", status: "Paid" },
  { id: "TX-8923B", name: "PT Nusantara", event: "Annual Gathering", date: "1 Des 2026", amount: 9000000, method: "Virtual Account", status: "Pending" },
  { id: "TX-8923C", name: "Dimas Prasetyo", event: "Birthday Dinner", date: "22 Nov 2026", amount: 4750000, method: "E-Wallet", status: "Partial" },
];

const statusClass: Record<string, string> = {
  "Baru Masuk": "bg-[#edf3ff] text-electric",
  "Menunggu Konfirmasi": "bg-[#fff4df] text-[#9a6500]",
  "Sedang Diproses": "bg-[#edf3ff] text-electric",
  Selesai: "bg-[#edf7ef] text-[#397247]",
  Ditolak: "bg-[#fff0f0] text-[#b54b4b]",
  Paid: "bg-[#edf7ef] text-[#397247]",
  Pending: "bg-[#fff4df] text-[#9a6500]",
  Partial: "bg-[#edf3ff] text-electric",
  Refunded: "bg-canvas text-muted",
};

function Status({ value }: { value: string }) {
  return <span className={`inline-flex rounded-full px-2 py-1 text-[8px] font-bold ${statusClass[value] ?? "bg-canvas text-navy"}`}>{value}</span>;
}

function formatRupiah(value: number) {
  return `Rp${value.toLocaleString("id-ID")}`;
}

export default function VendorSection({
  activeSection,
  globalQuery,
  user,
  onUserUpdated,
}: {
  activeSection: Section;
  globalQuery: string;
  user?: AuthUserWithProfile;
  onUserUpdated?: (next: AuthUserWithProfile) => void;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [orderTab, setOrderTab] = useState("Semua");
  const [orderDetail, setOrderDetail] = useState<(typeof orders)[number] | null>(null);
  const [confirmAction, setConfirmAction] = useState<"accept" | "reject" | null>(null);
  const [toast, setToast] = useState("");
  const [orderStatuses, setOrderStatuses] = useState<Record<string, string>>(
    Object.fromEntries(orders.map((order) => [order.id, order.status]))
  );
  const [serviceList, setServiceList] = useState([
    { name: "Dekorasi Wedding", category: "Dekorasi", from: 8000000, packages: 3, status: "Aktif" },
    { name: "Corporate Event Styling", category: "Dekorasi", from: 12000000, packages: 2, status: "Aktif" },
    { name: "Backdrop & Photo Booth", category: "Fotografi", from: 3500000, packages: 2, status: "Draf" },
  ]);
  const [serviceModal, setServiceModal] = useState(false);
  const [serviceName, setServiceName] = useState("");
  const [serviceCategory, setServiceCategory] = useState("Dekorasi");
  const [serviceError, setServiceError] = useState("");
  const [calendarMonth, setCalendarMonth] = useState("Desember 2026");
  const [selectedDay, setSelectedDay] = useState(20);
  const [blockedDays, setBlockedDays] = useState<number[]>([24, 25]);
  const [conversation, setConversation] = useState("rina");
  const [message, setMessage] = useState("");
  const [sentMessages, setSentMessages] = useState<string[]>([]);
  const [financeTab, setFinanceTab] = useState("Semua");
  const [financeStatus, setFinanceStatus] = useState("Semua");
  const [transactionDetail, setTransactionDetail] = useState<(typeof transactions)[number] | null>(null);
  const [reviewReply, setReviewReply] = useState<Record<string, string>>({});
  const [profileEditing, setProfileEditing] = useState(false);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileError, setProfileError] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);
  const [vendorProfile, setVendorProfile] = useState({
    businessName: user?.businessProfile?.businessName ?? "Vendor EOHub",
    businessCategory: user?.businessProfile?.businessCategory ?? "All in One",
    customCategory: user?.businessProfile?.customCategory ?? "",
    email: user?.email ?? "",
    businessPhone: user?.businessProfile?.businessPhone ?? user?.phone ?? "",
    city: user?.businessProfile?.city ?? "",
    postalCode: user?.businessProfile?.postalCode ?? "",
    businessAddress: user?.businessProfile?.businessAddress ?? "",
    website: user?.businessProfile?.website ?? "",
  });
  const [settings, setSettings] = useState({ orders: true, payments: true, messages: true, marketing: false });

  async function saveVendorProfile() {
    setProfileError("");
    setProfileSaving(true);
    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: vendorProfile.email,
          businessProfile: {
            businessName: vendorProfile.businessName,
            businessCategory: vendorProfile.businessCategory,
            customCategory:
              vendorProfile.businessCategory === "Lainnya"
                ? vendorProfile.customCategory
                : null,
            businessPhone: vendorProfile.businessPhone,
            city: vendorProfile.city,
            postalCode: vendorProfile.postalCode,
            businessAddress: vendorProfile.businessAddress,
            website: vendorProfile.website,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setProfileError(data.error ?? "Gagal menyimpan profil vendor.");
        return;
      }
      onUserUpdated?.(data.user);
      setProfileEditing(false);
      showToast("Profil vendor tersimpan ke database.");
    } catch {
      setProfileError("Gagal terhubung ke server.");
    } finally {
      setProfileSaving(false);
    }
  }

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  const searchText = (query || globalQuery).trim().toLowerCase();
  const matches = (...values: (string | number)[]) =>
    !searchText || values.join(" ").toLowerCase().includes(searchText);

  function showToast(text: string) {
    setToast(text);
    window.setTimeout(() => setToast(""), 2600);
  }

  function saveService() {
    if (!serviceName.trim()) {
      setServiceError("Nama layanan wajib diisi.");
      return;
    }
    setServiceList((current) => [
      ...current,
      { name: serviceName.trim(), category: serviceCategory, from: 5000000, packages: 1, status: "Aktif" },
    ]);
    setServiceModal(false);
    setServiceName("");
    setServiceError("");
    showToast("Layanan berhasil ditambahkan pada simulasi.");
  }

  const pageHeader = (
    <div className="flex flex-col gap-4 min-[621px]:flex-row min-[621px]:items-end min-[621px]:justify-between">
      <div>
        <p className="text-[9px] font-bold uppercase tracking-[.16em] text-electric">
          {activeSection === "ringkasan" ? "Pusat operasional" : "Svara Event Atelier"}
        </p>
        <h1 className="mt-1 text-[28px] font-bold tracking-[-.04em] text-navy">
          {activeSection === "ringkasan"
            ? "Selamat pagi, Svara"
            : activeSection === "pesanan"
              ? "Pesanan"
              : activeSection === "layanan"
                ? "Layanan & Paket"
                : activeSection === "kalender"
                  ? "Kalender"
                  : activeSection === "pelanggan"
                    ? "Pelanggan & Pesan"
                    : activeSection === "keuangan"
                      ? "Keuangan"
                      : activeSection === "ulasan"
                        ? "Ulasan"
                        : "Profil & Pengaturan"}
        </h1>
        {activeSection === "ringkasan" && (
          <p className="mt-1 text-[10px] text-muted">Tetapkan prioritas hari ini agar operasional tetap berjalan lancar.</p>
        )}
      </div>
      {activeSection !== "ringkasan" && (
        <label className="relative block min-[621px]:w-[220px]">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label={`Cari ${activeSection}`}
            placeholder="Cari..."
            className="h-10 w-full rounded-[9px] border border-line bg-white pl-9 pr-3 text-[10px] outline-none focus:border-electric"
          />
        </label>
      )}
    </div>
  );

  return (
    <div>
      {toast && (
        <div role="status" className="fixed bottom-5 right-5 z-[80] rounded-[10px] bg-navy px-4 py-3 text-[10px] font-semibold text-white shadow-xl">
          {toast}
        </div>
      )}

      {pageHeader}

      {activeSection === "ringkasan" && (
        <section className="mt-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2"><Status value="Paid" /><span className="text-[9px] text-muted">Bisnis terverifikasi</span></div>
            <div className="flex gap-2">
              <button type="button" onClick={() => showToast("Pilih periode laporan dari filter.")} className="flex h-9 items-center gap-2 rounded-[8px] border border-line bg-white px-3 text-[9px] font-semibold">30 hari terakhir <ChevronDown size={13} /></button>
              <button type="button" onClick={() => showToast("Ekspor laporan akan tersedia pada integrasi berikutnya.")} className="flex h-9 items-center gap-2 rounded-[8px] bg-electric px-3 text-[9px] font-semibold text-white"><Download size={13} /> Ekspor</button>
            </div>
          </div>

          <div className="mt-4 grid gap-3 min-[621px]:grid-cols-2 min-[901px]:grid-cols-4">
            {[
              ["Total pesanan", "48", "12 pesanan bulan ini", Package],
              ["Pesanan aktif", "6", "3 perlu konfirmasi", Clock3],
              ["Pendapatan", "Rp47,5 jt", "Periode berjalan", CircleDollarSign],
              ["Menunggu bayar", "Rp15 jt", "2 transaksi", WalletCards],
            ].map(([label, value, detail, Icon]) => (
              <article key={label as string} className="rounded-[12px] border border-line bg-white p-4">
                <div className="flex items-center justify-between"><p className="text-[8px] font-bold uppercase tracking-[.08em] text-muted">{label as string}</p><Icon size={16} className="text-muted" /></div>
                <p className="mt-4 text-[20px] font-bold">{value as string}</p>
                <p className="mt-1 text-[8px] text-electric">{detail as string}</p>
              </article>
            ))}
          </div>

          <div className="mt-5 grid gap-5 min-[901px]:grid-cols-[1fr_300px]">
            <article className="overflow-hidden rounded-[12px] border border-line bg-white">
              <div className="flex items-center justify-between border-b border-line px-5 py-4"><h2 className="text-[13px] font-bold">Pesanan Terbaru</h2><Link href="/vendor/dashboard/pesanan" className="text-[9px] font-semibold text-electric">Lihat semua</Link></div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[620px] text-left">
                  <thead><tr className="border-b border-line text-[8px] uppercase tracking-[.06em] text-muted"><th className="px-5 py-3">Pelanggan</th><th className="py-3">Acara</th><th className="py-3">Tanggal</th><th className="py-3">Nilai</th><th className="py-3">Status</th></tr></thead>
                  <tbody>{orders.slice(0, 3).map((order) => (
                    <tr key={order.id} className="border-b border-[#f0f2f5] last:border-0 text-[9px]"><td className="px-5 py-3"><strong className="block">{order.customer}</strong><span className="text-[8px] text-muted">{order.id}</span></td><td className="py-3"><strong className="block">{order.event}</strong><span className="text-[8px] text-muted">{order.service}</span></td><td className="py-3">{order.date}</td><td className="py-3 font-semibold">{formatRupiah(order.value)}</td><td className="py-3"><Status value={orderStatuses[order.id]} /></td></tr>
                  ))}</tbody>
                </table>
              </div>
            </article>

            <aside className="grid content-start gap-4">
              <article className="rounded-[12px] bg-navy p-5 text-white"><p className="text-[8px] uppercase tracking-[.12em] text-[#aeb9cf]">Pendapatan periode</p><p className="mt-3 text-[22px] font-bold">Rp47.500.000</p><p className="mt-2 text-[8px] text-gold">Rp9.000.000 menunggu pembayaran</p></article>
              <article className="rounded-[12px] border border-line bg-white p-4"><div className="flex items-center justify-between"><h2 className="text-[12px] font-bold">Butuh perhatian</h2><span className="rounded-full bg-[#fff4df] px-2 py-1 text-[8px] text-[#9a6500]">3 tugas</span></div><div className="mt-3 grid gap-2">{["Tanggapi pesanan Rina & Bima","Konfirmasi jadwal 20 Desember","Lengkapi harga package corporate"].map((task) => (<button key={task} type="button" onClick={() => showToast(`Dipilih: ${task}`)} className="flex items-center justify-between rounded-[8px] border border-line px-3 py-2.5 text-left text-[9px]"><span>{task}</span><ChevronRightIcon /></button>))}</div></article>
            </aside>
          </div>
        </section>
      )}

      {activeSection === "pesanan" && (
        <section className="mt-6">
          <div className="flex gap-2 overflow-x-auto border-b border-line">
            {["Semua", "Baru Masuk", "Menunggu Konfirmasi", "Sedang Diproses", "Selesai"].map((tab) => (
              <button key={tab} type="button" onClick={() => setOrderTab(tab)} className={`shrink-0 border-b-2 px-3 pb-3 text-[9px] font-semibold ${orderTab === tab ? "border-electric text-electric" : "border-transparent text-muted"}`}>{tab}</button>
            ))}
          </div>
          <div className="mt-4 overflow-hidden rounded-[12px] border border-line bg-white">
            <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left"><thead><tr className="border-b border-line text-[8px] uppercase text-muted"><th className="px-5 py-3">Pelanggan</th><th className="py-3">Acara</th><th className="py-3">Tanggal</th><th className="py-3">Nilai</th><th className="py-3">Status</th><th className="py-3">Aksi</th></tr></thead><tbody>{orders.filter((order) => (orderTab === "Semua" || orderStatuses[order.id] === orderTab) && matches(order.customer, order.event, order.service, order.id)).map((order) => (
              <tr key={order.id} className="border-b border-[#f0f2f5] last:border-0 text-[9px]"><td className="px-5 py-4"><strong>{order.customer}</strong><p className="mt-1 text-[8px] text-muted">{order.id}</p></td><td className="py-4"><strong>{order.event}</strong><p className="mt-1 text-[8px] text-muted">{order.service}</p></td><td className="py-4">{order.date}</td><td className="py-4 font-semibold">{formatRupiah(order.value)}</td><td className="py-4"><Status value={orderStatuses[order.id]} /></td><td className="py-4"><button type="button" onClick={() => setOrderDetail(order)} className="mr-2 text-electric">Detail</button><button type="button" aria-label={`Lainnya untuk ${order.id}`} className="text-muted"><MoreVertical size={14} /></button></td></tr>
            ))}</tbody></table></div>
          </div>
        </section>
      )}

      {activeSection === "layanan" && (
        <section className="mt-6">
          <div className="mb-4 flex justify-end"><button type="button" onClick={() => setServiceModal(true)} className="flex h-10 items-center gap-2 rounded-[9px] bg-navy px-4 text-[10px] font-semibold text-white"><Plus size={14} /> Tambah layanan</button></div>
          <div className="grid gap-3">
            {serviceList.filter((service) => matches(service.name, service.category, service.status)).map((service) => (
              <article key={service.name} className="grid gap-4 rounded-[12px] border border-line bg-white p-4 min-[621px]:grid-cols-[80px_1fr_auto] min-[621px]:items-center">
                <div className="grid size-[72px] place-items-center rounded-[10px] bg-canvas text-navy"><Package size={24} /></div>
                <div><div className="flex items-center gap-2"><h2 className="text-[12px] font-bold">{service.name}</h2><Status value={service.status === "Aktif" ? "Paid" : "Pending"} /></div><p className="mt-1 text-[9px] text-muted">{service.category} · {service.packages} paket</p><p className="mt-2 text-[11px] font-bold">Mulai {formatRupiah(service.from)}</p></div>
                <div className="flex gap-2"><button type="button" onClick={() => showToast(`Pratinjau ${service.name}`)} className="grid size-9 place-items-center rounded-[8px] border border-line" aria-label={`Pratinjau ${service.name}`}><Eye size={14} /></button><button type="button" onClick={() => showToast(`Edit ${service.name}`)} className="grid size-9 place-items-center rounded-[8px] border border-line" aria-label={`Edit ${service.name}`}><Pencil size={14} /></button><button type="button" onClick={() => { setServiceList((current) => current.filter((item) => item.name !== service.name)); showToast("Layanan dihapus dari simulasi."); }} className="grid size-9 place-items-center rounded-[8px] border border-line text-[#b54b4b]" aria-label={`Hapus ${service.name}`}><Trash2 size={14} /></button></div>
              </article>
            ))}
          </div>
        </section>
      )}

      {activeSection === "kalender" && (
        <section className="mt-6 grid gap-5 min-[901px]:grid-cols-[1fr_280px]">
          <article className="rounded-[12px] border border-line bg-white p-4 min-[621px]:p-5">
            <div className="flex items-center justify-between"><button type="button" onClick={() => setCalendarMonth("November 2026")} className="grid size-9 place-items-center rounded-[8px] border border-line" aria-label="Bulan sebelumnya"><ArrowLeft size={14} /></button><h2 className="text-[13px] font-bold">{calendarMonth}</h2><button type="button" onClick={() => setCalendarMonth("Januari 2027")} className="grid size-9 place-items-center rounded-[8px] border border-line" aria-label="Bulan berikutnya"><ArrowRight size={14} /></button></div>
            <div className="mt-5 grid grid-cols-7 gap-1 text-center">
              {["Sen","Sel","Rab","Kam","Jum","Sab","Min"].map((day) => <span key={day} className="py-2 text-[8px] font-bold text-muted">{day}</span>)}
              {Array.from({ length: 35 }, (_, index) => index + 1).filter((day) => day <= 31).map((day) => {
                const busy = day === 20 || day === 12;
                const blocked = blockedDays.includes(day);
                return <button key={day} type="button" onClick={() => setSelectedDay(day)} className={`relative aspect-square min-h-10 rounded-[8px] text-[9px] ${selectedDay === day ? "bg-navy text-white" : busy ? "bg-[#edf3ff] text-electric" : blocked ? "bg-[#fff0f0] text-[#b54b4b]" : "hover:bg-canvas"}`}>{day}{busy && <span className="absolute bottom-1 left-1/2 size-1 -translate-x-1/2 rounded-full bg-electric" />}</button>;
              })}
            </div>
          </article>
          <aside className="grid content-start gap-3">
            <article className="rounded-[12px] border border-line bg-white p-4"><p className="text-[8px] uppercase tracking-[.12em] text-muted">Tanggal dipilih</p><h2 className="mt-2 text-[18px] font-bold">{selectedDay} {calendarMonth}</h2>{selectedDay === 20 ? <div className="mt-4 rounded-[8px] bg-[#edf3ff] p-3"><p className="text-[10px] font-bold">Wedding Yani & Partner</p><p className="mt-1 text-[8px] text-muted">The Westlake · 09.00</p></div> : <p className="mt-4 text-[9px] text-muted">Tidak ada jadwal terikat.</p>}</article>
            <button type="button" onClick={() => { setBlockedDays((current) => current.includes(selectedDay) ? current.filter((day) => day !== selectedDay) : [...current, selectedDay]); showToast("Ketersediaan tanggal diperbarui."); }} className="h-10 rounded-[9px] border border-line bg-white text-[9px] font-semibold">{blockedDays.includes(selectedDay) ? "Aktifkan tanggal" : "Tandai tidak tersedia"}</button>
          </aside>
        </section>
      )}

      {activeSection === "pelanggan" && (
        <section className="mt-6 grid overflow-hidden rounded-[12px] border border-line bg-white min-[621px]:grid-cols-[220px_1fr]">
          <aside className="border-b border-line p-3 min-[621px]:border-b-0 min-[621px]:border-r">
            {[
              ["rina", "Rina & Bima", "Konfirmasi dekorasi sebelum Jumat", "12m"],
              ["nusantara", "PT Nusantara", "Konfirmasi kebutuhan venue dan catering", "1h"],
            ].filter((item) => matches(...item)).map(([id, name, preview, time]) => (
              <button key={id} type="button" onClick={() => setConversation(id)} className={`w-full rounded-[9px] px-3 py-3 text-left ${conversation === id ? "bg-[#edf3ff]" : "hover:bg-canvas"}`}><div className="flex justify-between"><strong className="text-[10px]">{name}</strong><span className="text-[8px] text-muted">{time}</span></div><p className="mt-1 truncate text-[9px] text-muted">{preview}</p></button>
            ))}
          </aside>
          <div className="min-h-[400px] p-4 min-[621px]:p-5">
            <div className="flex items-center justify-between border-b border-line pb-4"><div className="flex items-center gap-3"><span className="grid size-9 place-items-center rounded-full bg-navy text-[9px] font-bold text-white">{conversation === "rina" ? "RB" : "PN"}</span><div><h2 className="text-[11px] font-bold">{conversation === "rina" ? "Rina & Bima" : "PT Nusantara"}</h2><p className="mt-0.5 text-[8px] text-muted">{conversation === "rina" ? "Wedding Yogyakarta" : "Annual Gathering"}</p></div></div><button type="button" onClick={() => showToast("Pesanan terkait dibuka.")} className="text-[8px] font-semibold text-electric">Lihat pesanan</button></div>
            <div className="mt-5 grid gap-3">
              <p className="max-w-[330px] rounded-[12px] rounded-tl-none bg-canvas p-3 text-[10px] leading-relaxed">{conversation === "rina" ? "Apakah palet sage dan putih masih tersedia untuk tanggal acara?" : "Bisakah kirim rincian layanan untuk acara perusahaan?"}</p>
              {sentMessages.map((text, index) => <p key={index} className="ml-auto max-w-[330px] rounded-[12px] rounded-tr-none bg-navy p-3 text-[10px] leading-relaxed text-white">{text}</p>)}
            </div>
            <div className="mt-8 flex gap-2"><input value={message} onChange={(event) => setMessage(event.target.value)} aria-label="Tulis pesan" placeholder="Tulis pesan..." className="h-10 min-w-0 flex-1 rounded-[9px] border border-line px-3 text-[10px] outline-none focus:border-electric" /><button type="button" aria-label="Kirim pesan" onClick={() => { if (!message.trim()) return; setSentMessages((current) => [...current, message.trim()]); setMessage(""); showToast("Pesan ditambahkan pada simulasi."); }} className="grid size-10 place-items-center rounded-[9px] bg-navy text-white"><Send size={14} /></button></div>
          </div>
        </section>
      )}

      {activeSection === "keuangan" && (
        <section className="mt-6">
          <div className="grid gap-3 min-[621px]:grid-cols-3">
            <article className="rounded-[12px] border border-line bg-white p-4"><p className="text-[8px] text-muted">Total pendapatan</p><p className="mt-2 text-[20px] font-bold">Rp47.500.000</p></article>
            <article className="rounded-[12px] border border-electric/40 bg-[#edf3ff] p-4"><p className="text-[8px] text-muted">Pembayaran masuk</p><p className="mt-2 text-[20px] font-bold">Rp32.500.000</p></article>
            <article className="rounded-[12px] border border-line bg-white p-4"><p className="text-[8px] text-muted">Menunggu pembayaran</p><p className="mt-2 text-[20px] font-bold">Rp15.000.000</p></article>
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3"><div className="flex gap-2 overflow-x-auto">{["Semua", "Pembayaran Masuk", "Menunggu"].map((tab) => <button key={tab} type="button" onClick={() => setFinanceTab(tab)} className={`h-9 shrink-0 rounded-[8px] px-3 text-[9px] font-semibold ${financeTab === tab ? "bg-navy text-white" : "border border-line bg-white"}`}>{tab}</button>)}</div><select value={financeStatus} onChange={(event) => setFinanceStatus(event.target.value)} aria-label="Filter status pembayaran" className="h-9 rounded-[8px] border border-line bg-white px-3 text-[9px]"><option>Semua</option><option>Paid</option><option>Pending</option><option>Partial</option></select></div>
          <div className="mt-4 overflow-hidden rounded-[12px] border border-line bg-white">
            <div className="overflow-x-auto"><table className="w-full min-w-[780px] text-left"><thead><tr className="border-b border-line text-[8px] uppercase text-muted"><th className="px-5 py-3">ID</th><th className="py-3">Pelanggan / Acara</th><th className="py-3">Tanggal</th><th className="py-3">Nominal</th><th className="py-3">Metode</th><th className="py-3">Status</th><th className="py-3">Aksi</th></tr></thead><tbody>{transactions.filter((item) => (financeStatus === "Semua" || item.status === financeStatus) && (financeTab === "Semua" || (financeTab === "Pembayaran Masuk" ? item.status === "Paid" : item.status !== "Paid")) && matches(item.id, item.name, item.event)).map((item) => (
              <tr key={item.id} className="border-b border-[#f0f2f5] last:border-0 text-[9px]"><td className="px-5 py-4 font-semibold">{item.id}</td><td className="py-4"><strong>{item.name}</strong><p className="mt-1 text-[8px] text-muted">{item.event}</p></td><td className="py-4">{item.date}</td><td className="py-4 font-bold">{formatRupiah(item.amount)}</td><td className="py-4">{item.method}</td><td className="py-4"><Status value={item.status} /></td><td className="py-4"><button type="button" onClick={() => setTransactionDetail(item)} className="text-electric">Detail</button></td></tr>
            ))}</tbody></table></div>
          </div>
        </section>
      )}

      {activeSection === "ulasan" && (
        <section className="mt-6 grid gap-5 min-[901px]:grid-cols-[240px_1fr]">
          <aside className="h-fit rounded-[12px] border border-line bg-white p-5"><p className="text-[9px] text-muted">Rating rata-rata</p><p className="mt-2 text-[34px] font-bold">4.8</p><div className="mt-2 flex text-gold">{[1,2,3,4,5].map((star) => <Star key={star} size={14} fill="currentColor" />)}</div><p className="mt-3 text-[9px] text-muted">32 ulasan demo</p></aside>
          <div className="grid gap-3">{[
            ["Rina & Bima", "Dekorasi Wedding · Premium", "Desainnya rapi dan tim datang tepat waktu.", "5", "0"],
            ["Dimas Prasetyo", "Backdrop & Photo Booth", "Hasil sesuai brief, komunikasinya responsif.", "4", "1"],
          ].filter((item) => matches(...item)).map(([name, service, review, rating]) => (
            <article key={name} className="rounded-[12px] border border-line bg-white p-5"><div className="flex items-start justify-between"><div><h2 className="text-[12px] font-bold">{name}</h2><p className="mt-1 text-[8px] text-muted">{service}</p></div><div className="flex items-center gap-1 text-gold"><Star size={13} fill="currentColor" /><strong className="text-[10px] text-navy">{rating}</strong></div></div><p className="mt-4 text-[10px] leading-relaxed text-muted">{review}</p>{reviewReply[name] ? <p className="mt-4 rounded-[8px] bg-canvas p-3 text-[9px]"><strong>Balasan Svara:</strong> {reviewReply[name]}</p> : <div className="mt-4 flex gap-2"><input value={reviewReply[name] ?? ""} onChange={(event) => setReviewReply((current) => ({ ...current, [name]: event.target.value }))} aria-label={`Balas ulasan ${name}`} placeholder="Tulis balasan..." className="h-9 min-w-0 flex-1 rounded-[8px] border border-line px-3 text-[9px] outline-none" /><button type="button" onClick={() => showToast("Balasan ulasan ditambahkan.")} className="h-9 rounded-[8px] bg-navy px-3 text-[9px] font-semibold text-white">Balas</button></div>}</article>
          ))}</div>
        </section>
      )}

      {activeSection === "profil" && (
        <section className="mt-6 grid gap-5 min-[901px]:grid-cols-[220px_1fr]">
          <aside className="h-fit rounded-[12px] border border-line bg-white p-5">
            <span className="grid size-16 place-items-center rounded-[14px] bg-navy text-[16px] font-bold text-white">
              {getInitials(vendorProfile.businessName || user?.username || "", "VN")}
            </span>
            <h2 className="mt-4 text-[14px] font-bold">{vendorProfile.businessName}</h2>
            <p className="mt-1 text-[9px] text-muted">
              {vendorProfile.businessCategory === "Lainnya" && vendorProfile.customCategory
                ? `Lainnya (${vendorProfile.customCategory})`
                : vendorProfile.businessCategory}
            </p>
            <Status
              value={
                user?.businessProfile?.verificationStatus === "VERIFIED"
                  ? "Terverifikasi"
                  : user?.businessProfile?.verificationStatus === "REJECTED"
                    ? "Ditolak"
                    : "Pending"
              }
            />
            {user?.businessProfile?.priceRange && (
              <p className="mt-3 border-t border-line pt-3 text-[9px] text-muted">
                Rentang harga: <strong className="text-navy">{user.businessProfile.priceRange}</strong>
              </p>
            )}
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="mt-4 h-9 w-full rounded-[8px] border border-[#efc9c9] bg-[#fffafa] text-[10px] font-semibold text-[#963f3f] disabled:opacity-50"
            >
              {loggingOut ? "Keluar..." : "Keluar akun"}
            </button>
          </aside>
          <div className="rounded-[12px] border border-line bg-white">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <div>
                <h2 className="text-[13px] font-bold">Profil bisnis</h2>
                <p className="mt-1 text-[9px] text-muted">Informasi yang ditampilkan pada profil vendor.</p>
              </div>
              <div className="flex items-center gap-2">
                {profileEditing && (
                  <button
                    type="button"
                    disabled={profileSaving}
                    onClick={saveVendorProfile}
                    className="h-9 rounded-[8px] bg-navy px-3 text-[9px] font-semibold text-white disabled:opacity-50"
                  >
                    {profileSaving ? "Menyimpan..." : "Simpan"}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setProfileEditing((current) => !current);
                    setProfileError("");
                  }}
                  className="h-9 rounded-[8px] border border-line px-3 text-[9px] font-semibold"
                >
                  {profileEditing ? "Batal" : "Edit profil"}
                </button>
              </div>
            </div>
            {profileError && (
              <p role="alert" className="border-b border-line px-5 py-3 text-[10px] font-semibold text-red-600">
                {profileError}
              </p>
            )}
            <div className="grid gap-4 p-5 min-[621px]:grid-cols-2">
              <label className="grid gap-2 text-[10px] font-semibold">
                Nama bisnis
                <input
                  value={vendorProfile.businessName}
                  onChange={(e) => setVendorProfile((p) => ({ ...p, businessName: e.target.value }))}
                  disabled={!profileEditing}
                  className="h-11 rounded-[9px] border border-line px-3 text-[11px] disabled:bg-canvas"
                />
              </label>
              <label className="grid gap-2 text-[10px] font-semibold">
                Kategori jasa
                <select
                  value={vendorProfile.businessCategory}
                  onChange={(e) =>
                    setVendorProfile((p) => ({
                      ...p,
                      businessCategory: e.target.value,
                      customCategory: e.target.value === "Lainnya" ? p.customCategory : "",
                    }))
                  }
                  disabled={!profileEditing}
                  className="h-11 rounded-[9px] border border-line px-3 text-[11px] disabled:bg-canvas"
                >
                  {BUSINESS_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </label>
              {vendorProfile.businessCategory === "Lainnya" && (
                <label className="grid gap-2 text-[10px] font-semibold min-[621px]:col-span-2">
                  Nama kategori lainnya
                  <input
                    value={vendorProfile.customCategory}
                    onChange={(e) => setVendorProfile((p) => ({ ...p, customCategory: e.target.value }))}
                    disabled={!profileEditing}
                    className="h-11 rounded-[9px] border border-line px-3 text-[11px] disabled:bg-canvas"
                  />
                </label>
              )}
              <label className="grid gap-2 text-[10px] font-semibold">
                Email bisnis
                <input
                  type="email"
                  value={vendorProfile.email}
                  onChange={(e) => setVendorProfile((p) => ({ ...p, email: e.target.value }))}
                  disabled={!profileEditing}
                  className="h-11 rounded-[9px] border border-line px-3 text-[11px] disabled:bg-canvas"
                />
              </label>
              <label className="grid gap-2 text-[10px] font-semibold">
                Nomor telepon perusahaan
                <input
                  type="tel"
                  value={vendorProfile.businessPhone}
                  onChange={(e) => setVendorProfile((p) => ({ ...p, businessPhone: e.target.value }))}
                  disabled={!profileEditing}
                  className="h-11 rounded-[9px] border border-line px-3 text-[11px] disabled:bg-canvas"
                />
              </label>
              <label className="grid gap-2 text-[10px] font-semibold">
                Daerah / Kota
                <input
                  value={vendorProfile.city}
                  onChange={(e) => setVendorProfile((p) => ({ ...p, city: e.target.value }))}
                  disabled={!profileEditing}
                  className="h-11 rounded-[9px] border border-line px-3 text-[11px] disabled:bg-canvas"
                />
              </label>
              <label className="grid gap-2 text-[10px] font-semibold">
                Kode pos
                <input
                  value={vendorProfile.postalCode}
                  onChange={(e) => setVendorProfile((p) => ({ ...p, postalCode: e.target.value.replace(/\D/g, "") }))}
                  disabled={!profileEditing}
                  className="h-11 rounded-[9px] border border-line px-3 text-[11px] disabled:bg-canvas"
                />
              </label>
              <label className="grid gap-2 text-[10px] font-semibold">
                Alamat kantor
                <input
                  value={vendorProfile.businessAddress}
                  onChange={(e) => setVendorProfile((p) => ({ ...p, businessAddress: e.target.value }))}
                  disabled={!profileEditing}
                  className="h-11 rounded-[9px] border border-line px-3 text-[11px] disabled:bg-canvas"
                />
              </label>
              <label className="grid gap-2 text-[10px] font-semibold">
                Situs
                <input
                  type="url"
                  value={vendorProfile.website}
                  onChange={(e) => setVendorProfile((p) => ({ ...p, website: e.target.value }))}
                  disabled={!profileEditing}
                  placeholder="https://..."
                  className="h-11 rounded-[9px] border border-line px-3 text-[11px] disabled:bg-canvas"
                />
              </label>
            </div>
            <div className="border-t border-line p-5"><h3 className="text-[11px] font-bold">Preferensi notifikasi</h3><div className="mt-3 grid gap-2">{[
              ["orders","Pesanan baru"],["payments","Pembayaran"],["messages","Pesan pelanggan"],["marketing","Rekomendasi EOHub"]
            ].map(([key,label]) => <label key={key} className="flex items-center justify-between rounded-[9px] border border-line px-3 py-3 text-[9px]"><span>{label}</span><input type="checkbox" checked={settings[key as keyof typeof settings]} onChange={(event) => setSettings((current) => ({ ...current, [key]: event.target.checked }))} className="size-4 accent-electric" /></label>)}</div></div>
          </div>
        </section>
      )}

      {orderDetail && (
        <div className="fixed inset-0 z-[70] grid place-items-end bg-navy/35 p-0 min-[621px]:place-items-center min-[621px]:p-5">
          <section className="max-h-[92vh] w-full overflow-y-auto rounded-t-[16px] bg-white p-5 shadow-2xl min-[621px]:max-w-[680px] min-[621px]:rounded-[16px]">
            <div className="flex items-start justify-between"><div><p className="text-[8px] font-bold text-electric">{orderDetail.id}</p><h2 className="mt-1 text-[18px] font-bold">{orderDetail.event}</h2></div><button type="button" onClick={() => setOrderDetail(null)} className="grid size-9 place-items-center rounded-full bg-canvas" aria-label="Tutup detail pesanan"><X size={17} /></button></div>
            <div className="mt-5 grid gap-3 min-[621px]:grid-cols-2">{[
              ["Pelanggan", orderDetail.customer],
              ["Layanan", orderDetail.service],
              ["Tanggal", orderDetail.date],
              ["Lokasi", orderDetail.location],
              ["Nilai pesanan", formatRupiah(orderDetail.value)],
              ["Status", orderStatuses[orderDetail.id]],
            ].map(([label,value]) => <div key={label} className="rounded-[9px] border border-line p-3"><p className="text-[8px] text-muted">{label}</p><p className="mt-1 text-[10px] font-bold">{value}</p></div>)}</div>
            <div className="mt-4 rounded-[9px] bg-canvas p-3"><p className="text-[8px] font-bold">Catatan pelanggan</p><p className="mt-1 text-[9px] leading-relaxed text-muted">Butuh palet sage dan putih, setup selesai sebelum 15.00, serta ruang untuk photographer corner.</p></div>
            {orderStatuses[orderDetail.id] !== "Selesai" && orderStatuses[orderDetail.id] !== "Ditolak" && <div className="mt-5 flex justify-end gap-2"><button type="button" onClick={() => setConfirmAction("reject")} className="h-10 rounded-[9px] border border-[#efc9c9] px-4 text-[9px] font-semibold text-[#963f3f]">Tolak</button><button type="button" onClick={() => setConfirmAction("accept")} className="h-10 rounded-[9px] bg-navy px-4 text-[9px] font-semibold text-white">Terima pesanan</button></div>}
          </section>
        </div>
      )}

      {confirmAction && orderDetail && (
        <div className="fixed inset-0 z-[90] grid place-items-center bg-navy/35 p-5"><section className="w-full max-w-[380px] rounded-[14px] bg-white p-5"><h2 className="text-[14px] font-bold">{confirmAction === "accept" ? "Terima pesanan?" : "Tolak pesanan?"}</h2><p className="mt-2 text-[10px] leading-relaxed text-muted">Status pesanan {orderDetail.id} akan diperbarui hanya pada simulasi frontend.</p><div className="mt-5 flex justify-end gap-2"><button type="button" onClick={() => setConfirmAction(null)} className="h-9 rounded-[8px] border border-line px-3 text-[9px] font-semibold">Batal</button><button type="button" onClick={() => { setOrderStatuses((current) => ({ ...current, [orderDetail.id]: confirmAction === "accept" ? "Menunggu Konfirmasi" : "Ditolak" })); setConfirmAction(null); setOrderDetail(null); showToast(confirmAction === "accept" ? "Pesanan diterima pada simulasi." : "Pesanan ditolak pada simulasi."); }} className="h-9 rounded-[8px] bg-navy px-3 text-[9px] font-semibold text-white">{confirmAction === "accept" ? "Terima" : "Tolak"}</button></div></section></div>
      )}

      {serviceModal && (
        <div className="fixed inset-0 z-[90] grid place-items-center bg-navy/35 p-5"><section className="w-full max-w-[430px] rounded-[14px] bg-white p-5"><div className="flex items-center justify-between"><h2 className="text-[14px] font-bold">Tambah layanan</h2><button type="button" onClick={() => setServiceModal(false)} className="grid size-9 place-items-center rounded-full bg-canvas" aria-label="Tutup form layanan"><X size={16} /></button></div><div className="mt-5 grid gap-3"><label className="grid gap-2 text-[10px] font-semibold">Nama layanan<input value={serviceName} onChange={(event) => setServiceName(event.target.value)} placeholder="Contoh: Event Styling" className="h-11 rounded-[9px] border border-line px-3 text-[11px]" /></label><label className="grid gap-2 text-[10px] font-semibold">Kategori<select value={serviceCategory} onChange={(event) => setServiceCategory(event.target.value)} className="h-11 rounded-[9px] border border-line px-3 text-[11px]"><option>Dekorasi</option><option>Fotografi</option><option>Katering</option><option>Entertainment</option></select></label>{serviceError && <p className="text-[9px] font-semibold text-[#b54b4b]">{serviceError}</p>}</div><div className="mt-5 flex justify-end gap-2"><button type="button" onClick={() => setServiceModal(false)} className="h-9 rounded-[8px] border border-line px-3 text-[9px] font-semibold">Batal</button><button type="button" onClick={saveService} className="h-9 rounded-[8px] bg-navy px-3 text-[9px] font-semibold text-white">Simpan layanan</button></div></section></div>
      )}

      {transactionDetail && (
        <div className="fixed inset-0 z-[90] grid place-items-center bg-navy/35 p-5"><section className="w-full max-w-[430px] rounded-[14px] bg-white p-5"><div className="flex items-start justify-between"><div><p className="text-[8px] text-muted">{transactionDetail.id}</p><h2 className="mt-1 text-[15px] font-bold">{formatRupiah(transactionDetail.amount)}</h2></div><button type="button" onClick={() => setTransactionDetail(null)} className="grid size-9 place-items-center rounded-full bg-canvas" aria-label="Tutup detail transaksi"><X size={16} /></button></div><div className="mt-5 grid gap-3 rounded-[9px] border border-line p-4 text-[9px]"><p className="flex justify-between"><span className="text-muted">Pelanggan</span><strong>{transactionDetail.name}</strong></p><p className="flex justify-between"><span className="text-muted">Acara</span><strong>{transactionDetail.event}</strong></p><p className="flex justify-between"><span className="text-muted">Metode</span><strong>{transactionDetail.method}</strong></p><p className="flex justify-between"><span className="text-muted">Status</span><Status value={transactionDetail.status} /></p></div></section></div>
      )}
    </div>
  );
}

function ChevronRightIcon() {
  return <ArrowRight size={13} className="shrink-0 text-muted" />;
}
