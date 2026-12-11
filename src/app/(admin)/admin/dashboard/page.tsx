import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  BarChart3,
  Building2,
  ClipboardCheck,
  FileText,
  PackageCheck,
  ShieldCheck,
  ShoppingBag,
  Store,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import { AuthError, getAdminDashboardOverview } from "@/server/services/auth.service";
import { getAdminOverview } from "@/server/services/admin.service";

export const instant = false;

export const metadata: Metadata = {
  title: "Overview - EOHub Admin",
  description: "Ringkasan operasional marketplace EOHub.",
};

const formatCount = (value: number) => new Intl.NumberFormat("id-ID").format(value);

function DashboardFallback() {
  return (
    <section className="space-y-6" aria-busy="true">
      <div className="h-16 w-72 animate-pulse rounded-lg bg-white" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 8 }, (_, index) => (
          <div
            key={index}
            className="h-32 rounded-2xl border border-line bg-white"
          />
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(18rem,0.9fr)]">
        <div className="h-72 rounded-2xl border border-line bg-white" />
        <div className="h-72 rounded-2xl border border-line bg-white" />
      </div>
    </section>
  );
}

async function AdminDashboardContent() {
  let overview;
  let accountOverview;
  try {
    [overview, accountOverview] = await Promise.all([
      getAdminOverview(),
      getAdminDashboardOverview(),
    ]);
  } catch (error) {
    if (error instanceof AuthError && error.statusCode === 403) redirect("/");
    redirect("/login");
  }

  const countRole = (role: string, activeOnly = false) =>
    overview.usersByRole
      .filter(
        (item) =>
          item.role === role && (!activeOnly || item.isActive),
      )
      .reduce((total, item) => total + item.count, 0);

  const activeUsers = overview.usersByRole
    .filter((item) => item.isActive)
    .reduce((total, item) => total + item.count, 0);
  const totalOrders = overview.ordersByStatus.reduce(
    (total, item) => total + item.count,
    0,
  );
  const pendingOrders =
    overview.ordersByStatus.find((item) => item.status === "PENDING")?.count ?? 0;
  const activePackages =
    overview.packagesByStatus.find((item) => item.isActive)?.count ?? 0;
  const inactivePackages =
    overview.packagesByStatus.find((item) => !item.isActive)?.count ?? 0;

  const metricCards: {
    label: string;
    value: number;
    detail: string;
    href: string;
    icon: LucideIcon;
  }[] = [
    {
      label: "Akun aktif",
      value: activeUsers,
      detail: "Seluruh role",
      href: "/admin/customers",
      icon: UsersRound,
    },
    {
      label: "Menunggu verifikasi",
      value: overview.pendingVerifications,
      detail: "Vendor dan partner",
      href: "/admin/verifications",
      icon: ShieldCheck,
    },
    {
      label: "Pesanan marketplace",
      value: totalOrders,
      detail: "Seluruh status",
      href: "/admin/transactions",
      icon: ShoppingBag,
    },
    {
      label: "Paket aktif",
      value: activePackages,
      detail: "Tersedia di katalog",
      href: "/admin/vendors",
      icon: PackageCheck,
    },
    {
      label: "Klien personal",
      value: countRole("USER"),
      detail: "Akun terdaftar",
      href: "/admin/customers",
      icon: UsersRound,
    },
    {
      label: "Klien korporat",
      value: countRole("CLIENT_CORPORATE"),
      detail: "Akun terdaftar",
      href: "/admin/customers/corporate",
      icon: Building2,
    },
    {
      label: "Vendor aktif",
      value: countRole("VENDOR", true),
      detail: "Akun vendor",
      href: "/admin/vendors",
      icon: Store,
    },
    {
      label: "Partner aktif",
      value: countRole("PARTNER", true),
      detail: "Akun partner",
      href: "/admin/vendors",
      icon: ClipboardCheck,
    },
  ];

  const roleStats = [
    { label: "Klien personal", value: countRole("USER"), color: "#0051d5" },
    { label: "Klien korporat", value: countRole("CLIENT_CORPORATE"), color: "#000a24" },
    { label: "Vendor", value: countRole("VENDOR"), color: "#f8bd45" },
    { label: "Partner", value: countRole("PARTNER"), color: "#43815c" },
  ];
  const roleTotal = roleStats.reduce((total, item) => total + item.value, 0);

  const orderLabels: Record<string, string> = {
    PENDING: "Menunggu",
    ACCEPTED: "Diterima",
    REJECTED: "Ditolak",
  };
  const orderColors: Record<string, string> = {
    PENDING: "bg-[#f8bd45]",
    ACCEPTED: "bg-[#43815c]",
    REJECTED: "bg-[#a9afb9]",
  };
  const maxOrderCount = Math.max(
    1,
    ...overview.ordersByStatus.map((item) => item.count),
  );

  const attentionItems = [
    {
      label: "Verifikasi vendor & partner",
      detail: "Pengajuan menunggu pemeriksaan",
      count: overview.pendingVerifications,
      href: "/admin/verifications",
      icon: ShieldCheck,
    },
    {
      label: "Pesanan menunggu",
      detail: "Perlu ditinjau oleh admin",
      count: pendingOrders,
      href: "/admin/transactions",
      icon: ShoppingBag,
    },
    {
      label: "Paket nonaktif",
      detail: "Tidak tampil pada katalog",
      count: inactivePackages,
      href: "/admin/vendors",
      icon: PackageCheck,
    },
  ].filter((item) => item.count > 0);

  return (
    <section className="space-y-6">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-1 text-sm font-semibold text-electric">
            Ringkasan operasional
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-[#191c1e] md:text-3xl">
            Overview Dashboard
          </h1>
          <p className="mt-1.5 text-sm text-muted">
            Gambaran terkini aktivitas dan akun di EOHub.
          </p>
        </div>
        <Link
          href="/admin/analytics"
          className="inline-flex items-center gap-2 self-start rounded-lg border border-line bg-white px-3.5 py-2.5 text-sm font-semibold text-navy transition-colors hover:bg-canvas sm:self-auto"
        >
          Analytics
          <ArrowRight size={15} aria-hidden="true" />
        </Link>
      </header>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {metricCards.map(({ label, value, detail, href, icon: Icon }) => (
          <Link
            key={label}
            href={href}
            className="group rounded-2xl border border-line bg-white p-4 shadow-sm transition-colors hover:border-[#c5d3ff] md:p-5"
          >
            <div className="flex items-start justify-between gap-3">
              <span className="grid size-9 place-items-center rounded-lg bg-canvas text-navy">
                <Icon size={18} aria-hidden="true" />
              </span>
              <ArrowRight
                size={15}
                aria-hidden="true"
                className="mt-1 text-[#a0a4ab] transition-colors group-hover:text-electric"
              />
            </div>
            <p className="mt-4 text-sm text-muted">{label}</p>
            <p className="mt-1 text-2xl font-bold tracking-tight text-navy">
              {formatCount(value)}
            </p>
            <p className="mt-1 text-xs text-muted">{detail}</p>
          </Link>
        ))}
      </div>

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(18rem,0.9fr)]">
        <section className="rounded-2xl border border-line bg-white p-5 shadow-sm md:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-base font-bold text-navy">Status pesanan</h2>
              <p className="mt-1 text-xs text-muted">
                Distribusi pesanan marketplace saat ini.
              </p>
            </div>
            <Link
              href="/admin/transactions"
              className="shrink-0 text-xs font-semibold text-electric hover:underline"
            >
              Lihat semua
            </Link>
          </div>
          {totalOrders > 0 ? (
            <div className="mt-6 space-y-5">
              {overview.ordersByStatus.map((item) => (
                <div key={item.status}>
                  <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                    <span className="text-[#45464d]">
                      {orderLabels[item.status] ?? item.status}
                    </span>
                    <span className="font-semibold tabular-nums text-navy">
                      {formatCount(item.count)}
                    </span>
                  </div>
                  <div
                    className="h-2.5 overflow-hidden rounded-full bg-[#eef0f3]"
                    role="img"
                    aria-label={`${orderLabels[item.status] ?? item.status}: ${formatCount(item.count)} pesanan`}
                  >
                    <div
                      className={`h-full rounded-full ${orderColors[item.status] ?? "bg-electric"}`}
                      style={{
                        width: `${(item.count / maxOrderCount) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-8 rounded-xl bg-canvas px-4 py-8 text-center text-sm text-muted">
              Belum ada pesanan marketplace.
            </p>
          )}
          <p className="mt-6 border-t border-line pt-4 text-xs text-muted">
            Total {formatCount(totalOrders)} pesanan tercatat.
          </p>
        </section>

        <section className="rounded-2xl border border-line bg-white p-5 shadow-sm md:p-6">
          <div className="flex items-start justify-between gap-4 border-b border-line pb-4">
            <div>
              <h2 className="text-base font-bold text-navy">Need attention</h2>
              <p className="mt-1 text-xs text-muted">
                Antrean yang memerlukan tindak lanjut.
              </p>
            </div>
            <span className="grid size-9 place-items-center rounded-lg bg-canvas text-navy">
              <FileText size={18} aria-hidden="true" />
            </span>
          </div>
          {attentionItems.length > 0 ? (
            <ul className="divide-y divide-line">
              {attentionItems.map(({ label, detail, count, href, icon: Icon }) => (
                <li key={label}>
                  <Link
                    href={href}
                    className="flex items-start gap-3 py-4 transition-colors hover:text-electric"
                  >
                    <Icon
                      size={17}
                      aria-hidden="true"
                      className="mt-0.5 shrink-0 text-muted"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-2 text-sm font-semibold text-[#191c1e]">
                        <span>{label}</span>
                        <span className="shrink-0 text-xs tabular-nums text-navy">
                          {formatCount(count)}
                        </span>
                      </span>
                      <span className="mt-1 block text-xs text-muted">{detail}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-8 text-center text-sm text-muted">
              Tidak ada antrean yang memerlukan tindak lanjut.
            </p>
          )}
          <Link
            href="/admin/verifications"
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg border border-line px-3 py-2.5 text-sm font-semibold text-navy transition-colors hover:bg-canvas"
          >
            Buka operasional
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </section>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <section className="rounded-2xl border border-line bg-white p-5 shadow-sm md:p-6">
          <div>
            <h2 className="text-base font-bold text-navy">Komposisi akun</h2>
            <p className="mt-1 text-xs text-muted">
              Klien, vendor, dan partner yang terdaftar.
            </p>
          </div>
          {roleTotal > 0 ? (
            <div className="mt-5 flex flex-col items-center gap-6 sm:flex-row sm:justify-center">
              <div
                role="img"
                aria-label={`Komposisi ${formatCount(roleTotal)} akun klien, vendor, dan partner`}
                className="grid size-40 shrink-0 place-items-center rounded-full"
                style={{ background: makeDonutGradient(roleStats, roleTotal) }}
              >
                <span className="grid size-[104px] place-items-center rounded-full bg-white text-center">
                  <span>
                    <span className="block text-xl font-bold tabular-nums text-navy">
                      {formatCount(roleTotal)}
                    </span>
                    <span className="text-[11px] text-muted">akun</span>
                  </span>
                </span>
              </div>
              <ul className="w-full space-y-3 sm:max-w-56">
                {roleStats.map((item) => (
                  <li
                    key={item.label}
                    className="flex items-center justify-between gap-3 text-sm"
                  >
                    <span className="flex min-w-0 items-center gap-2 text-[#45464d]">
                      <span
                        className="size-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="truncate">{item.label}</span>
                    </span>
                    <span className="font-semibold tabular-nums text-navy">
                      {formatCount(item.value)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="mt-6 rounded-xl bg-canvas px-4 py-8 text-center text-sm text-muted">
              Belum ada akun klien, vendor, atau partner.
            </p>
          )}
        </section>

        <section className="rounded-2xl border border-line bg-white p-5 shadow-sm md:p-6">
          <div>
            <h2 className="text-base font-bold text-navy">Status katalog</h2>
            <p className="mt-1 text-xs text-muted">
              Paket layanan aktif dan nonaktif.
            </p>
          </div>
          <div className="mt-5 space-y-4">
            {overview.packagesByStatus.map((item) => {
              const label = item.isActive ? "Paket aktif" : "Paket nonaktif";
              const percent =
                activePackages + inactivePackages > 0
                  ? (item.count / (activePackages + inactivePackages)) * 100
                  : 0;
              return (
                <div key={label}>
                  <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                    <span className="text-[#45464d]">{label}</span>
                    <span className="font-semibold tabular-nums text-navy">
                      {formatCount(item.count)}
                    </span>
                  </div>
                  <div
                    className="h-2.5 overflow-hidden rounded-full bg-[#eef0f3]"
                    role="img"
                    aria-label={`${label}: ${formatCount(item.count)} paket`}
                  >
                    <div
                      className={`h-full rounded-full ${item.isActive ? "bg-[#43815c]" : "bg-[#a9afb9]"}`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-6 flex items-start gap-3 border-t border-line pt-4">
            <BarChart3
              size={17}
              aria-hidden="true"
              className="mt-0.5 shrink-0 text-muted"
            />
            <p className="text-xs leading-5 text-muted">
              Nilai transaksi dan tren waktu belum tersedia pada sumber data
              saat ini; dashboard menampilkan jumlah aktual dari database.
            </p>
          </div>
        </section>
      </div>

      <p className="text-xs text-muted">
        Masuk sebagai <strong className="font-semibold text-[#45464d]">{accountOverview.admin.username}</strong>
        {" · "}
        {accountOverview.accounts.length} akun tersedia di PostgreSQL.
      </p>
    </section>
  );
}

function makeDonutGradient(
  items: { value: number; color: string }[],
  total: number,
) {
  if (total === 0) return "conic-gradient(#eef0f3 0deg 360deg)";

  let current = 0;
  const segments = items
    .filter((item) => item.value > 0)
    .map((item) => {
      const start = (current / total) * 360;
      current += item.value;
      const end = (current / total) * 360;
      return `${item.color} ${start}deg ${end}deg`;
    });

  return segments.length
    ? `conic-gradient(${segments.join(", ")})`
    : "conic-gradient(#eef0f3 0deg 360deg)";
}

export default function AdminDashboardPage() {
  return (
    <Suspense fallback={<DashboardFallback />}>
      <AdminDashboardContent />
    </Suspense>
  );
}
