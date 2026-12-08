import {
  BarChart3,
  Package,
  Star,
  Store,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import {
  corporateClients,
  personalClients,
  type ClientStatus,
} from "./customer-data";
import { initialVendors } from "./vendor-data";
import { catalogPackages } from "@/components/pages/packages/catalog-data";

type ChartItem = {
  label: string;
  value: number;
};

const customerStatuses: ClientStatus[] = ["Aktif", "Menunggu", "Nonaktif"];
const customers = [...personalClients, ...corporateClients];

function countItems(items: string[]): ChartItem[] {
  const counts = new Map<string, number>();
  for (const item of items) {
    counts.set(item, (counts.get(item) ?? 0) + 1);
  }
  return Array.from(counts, ([label, value]) => ({ label, value })).sort(
    (first, second) =>
      second.value - first.value || first.label.localeCompare(second.label),
  );
}

const packageCategories = countItems(
  catalogPackages.map((packageItem) => packageItem.category),
);
const packageLocations = countItems(
  catalogPackages.map((packageItem) => packageItem.location),
);
const reviewCount = catalogPackages.reduce(
  (total, packageItem) => total + packageItem.reviewCount,
  0,
);
const averageRating =
  reviewCount > 0
    ? catalogPackages.reduce(
        (total, packageItem) =>
          total + packageItem.rating * packageItem.reviewCount,
        0,
      ) / reviewCount
    : null;

const customerStatusData = customerStatuses.map((status) => ({
  label: status,
  value: customers.filter((customer) => customer.status === status).length,
}));

const customerStatusColors: Record<ClientStatus, string> = {
  Aktif: "#368356",
  Menunggu: "#f8bd45",
  Nonaktif: "#a9afb9",
};

export function DashboardAnalyticsPreview() {
  return (
    <section aria-labelledby="dashboard-analytics-title" className="space-y-3">
      <h2
        id="dashboard-analytics-title"
        className="text-base font-semibold text-[#0e1b35]"
      >
        Analytics
      </h2>
      <div className="grid gap-4 xl:grid-cols-2">
        <DonutCard
          title="Pelanggan berdasarkan status"
          items={customerStatusData}
          total={customers.length}
          colors={customerStatusColors}
          compact
        />
        <HorizontalBarCard
          title="Paket berdasarkan kategori"
          items={packageCategories}
          total={catalogPackages.length}
          colors={{ default: "bg-electric" }}
          compact
        />
      </div>
    </section>
  );
}

export default function AnalyticsDashboard() {
  return (
    <section className="space-y-6">
      <header>
        <p className="mb-2 text-sm font-semibold text-electric">
          Ringkasan platform
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-[#191c1e] md:text-4xl">
          Analytics
        </h1>
        <p className="mt-2 text-sm text-muted md:text-base">
          Gambaran pelanggan, vendor, dan katalog layanan EOHub.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          icon={UsersRound}
          label="Total pelanggan"
          value={customers.length}
          detail={`${personalClients.length} personal · ${corporateClients.length} korporat`}
        />
        <MetricCard
          icon={Store}
          label="Vendor katalog"
          value={initialVendors.length}
          detail="Terdaftar di direktori vendor"
        />
        <MetricCard
          icon={Package}
          label="Paket layanan"
          value={catalogPackages.length}
          detail="Tersedia di katalog publik"
        />
        <MetricCard
          icon={Star}
          label="Rating rata-rata"
          value={averageRating === null ? "—" : averageRating.toFixed(1)}
          detail={`${reviewCount} ulasan pada paket katalog`}
        />
      </div>

      <div
        role="note"
        className="rounded-xl border border-[#dbe1ff] bg-[#f2f5ff] px-4 py-3 text-sm text-[#003ea7]"
      >
        Angka dihitung dari data demo pelanggan dan katalog yang tersedia.
        Data transaksi historis belum tersedia, jadi halaman ini tidak
        menampilkan pendapatan atau tren waktu.
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <DonutCard
          title="Pelanggan berdasarkan status"
          description="Status dari data pelanggan personal dan korporat."
          items={customerStatusData}
          total={customers.length}
          colors={customerStatusColors}
        />
        <VerticalBarCard
          title="Paket berdasarkan kategori"
          description="Jumlah paket demo yang tercantum pada katalog."
          items={packageCategories}
          total={catalogPackages.length}
        />
        <HorizontalBarCard
          title="Paket berdasarkan lokasi"
          description="Lokasi layanan yang tercatat pada setiap paket."
          items={packageLocations}
          total={catalogPackages.length}
          colors={{ default: "bg-[#5c75bd]" }}
        />
        <section className="rounded-2xl border border-line bg-white p-5 shadow-sm md:p-6">
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#e8edff] text-electric">
              <BarChart3 size={20} aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-base font-bold text-[#0e1b35]">
                Catatan analitik
              </h2>
              <p className="mt-1 text-sm leading-6 text-muted">
                Ringkasan ini mengikuti data katalog dan pelanggan demo.
                Hubungkan sumber transaksi untuk menambahkan metrik omzet,
                pemesanan, dan perubahan performa dari waktu ke waktu.
              </p>
            </div>
          </div>
        </section>
      </div>
    </section>
  );
}

function MetricCard({
  icon: Icon,
  label,
  value,
  detail,
}: {
  icon: LucideIcon;
  label: string;
  value: string | number;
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

function DonutCard({
  title,
  description,
  items,
  total,
  colors,
  compact = false,
}: {
  title: string;
  description?: string;
  items: ChartItem[];
  total: number;
  colors: Record<string, string>;
  compact?: boolean;
}) {
  const gradientSegments = items.reduce<{
    position: number;
    segments: string[];
  }>(
    (current, item) => {
      if (item.value <= 0 || total === 0) return current;
      const start = (current.position / total) * 100;
      const position = current.position + item.value;
      const end = (position / total) * 100;
      return {
        position,
        segments: [
          ...current.segments,
          `${colors[item.label]} ${start}% ${end}%`,
        ],
      };
    },
    { position: 0, segments: [] },
  ).segments;
  const gradient =
    gradientSegments.length > 0
      ? `conic-gradient(${gradientSegments.join(", ")})`
      : "conic-gradient(#eef0f4 0% 100%)";

  return (
    <section
      className={
        compact
          ? "rounded-xl border border-line bg-white p-4"
          : "rounded-2xl border border-line bg-white p-5 shadow-sm md:p-6"
      }
    >
      <div className={compact ? "mb-4" : "mb-5"}>
        <h2 className="text-base font-bold text-[#0e1b35]">{title}</h2>
        {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      </div>
      <div
        className={`flex flex-col items-center ${
          compact ? "gap-4" : "gap-6"
        } sm:flex-row sm:justify-center`}
      >
        <div
          role="img"
          aria-label={`Diagram status pelanggan, total ${total}`}
          className={`relative ${
            compact ? "size-36" : "size-44"
          } shrink-0 rounded-full`}
          style={{ background: gradient }}
        >
          <div
            className={`absolute ${
              compact ? "inset-4" : "inset-5"
            } grid place-content-center rounded-full bg-white text-center`}
          >
            <span className="text-3xl font-bold text-[#0e1b35]">{total}</span>
            <span className="text-xs text-muted">pelanggan</span>
          </div>
        </div>
        <ul className="w-full space-y-3 sm:max-w-48">
          {items.map((item) => (
            <li
              key={item.label}
              className="flex items-center justify-between gap-3 text-sm"
            >
              <span className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="size-2.5 rounded-full"
                  style={{ backgroundColor: colors[item.label] }}
                />
                {item.label}
              </span>
              <span className="shrink-0 font-semibold text-[#191c1e]">
                {item.value}{" "}
                {total > 0
                  ? `(${Math.round((item.value / total) * 100)}%)`
                  : ""}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function VerticalBarCard({
  title,
  description,
  items,
  total,
}: {
  title: string;
  description: string;
  items: ChartItem[];
  total: number;
}) {
  const maximum = Math.max(...items.map((item) => item.value), 1);

  return (
    <section className="rounded-2xl border border-line bg-white p-5 shadow-sm md:p-6">
      <div className="mb-5">
        <h2 className="text-base font-bold text-[#0e1b35]">{title}</h2>
        <p className="mt-1 text-sm text-muted">{description}</p>
      </div>
      <ul className="flex h-56 items-end gap-3">
        {items.map((item) => (
          <li
            key={item.label}
            className="flex h-full min-w-0 flex-1 flex-col items-center justify-end"
          >
            <span className="text-xs font-semibold text-[#191c1e]">
              {item.value}
            </span>
            <div
              aria-hidden="true"
              className="mt-2 flex h-36 w-full items-end justify-center rounded-t-lg bg-[#eef0f4]"
            >
              <div
                className="w-2/3 max-w-12 rounded-t-md bg-electric transition-[height]"
                style={{ height: `${(item.value / maximum) * 100}%` }}
              />
            </div>
            <span
              className="mt-2 w-full wrap-break-word text-center text-[11px] leading-4 text-muted"
              title={item.label}
            >
              {item.label}
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-xs text-muted">
        {total} paket katalog · skala relatif terhadap kategori terbanyak
      </p>
    </section>
  );
}

function HorizontalBarCard({
  title,
  description,
  items,
  total,
  colors,
  compact = false,
}: {
  title: string;
  description?: string;
  items: ChartItem[];
  total: number;
  colors: Record<string, string>;
  compact?: boolean;
}) {
  const maximum = Math.max(...items.map((item) => item.value), 1);

  return (
    <section
      className={
        compact
          ? "rounded-xl border border-line bg-white p-4"
          : "rounded-2xl border border-line bg-white p-5 shadow-sm md:p-6"
      }
    >
      <div className={compact ? "mb-4" : "mb-5"}>
        <h2 className="text-base font-bold text-[#0e1b35]">{title}</h2>
        {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      </div>
      <ul className={compact ? "space-y-3" : "space-y-4"}>
        {items.map((item) => (
          <li key={item.label}>
            <div className="mb-2 flex items-center justify-between gap-3 text-sm">
              <span className="font-medium text-[#191c1e]">{item.label}</span>
              <span className="shrink-0 text-muted">
                {item.value}{" "}
                {total > 0
                  ? `(${Math.round((item.value / total) * 100)}%)`
                  : ""}
              </span>
            </div>
            <div
              aria-hidden="true"
              className="h-2 overflow-hidden rounded-full bg-[#eef0f4]"
            >
              <div
                className={`h-full rounded-full ${
                  colors[item.label] ?? colors.default
                }`}
                style={{ width: `${(item.value / maximum) * 100}%` }}
              />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
