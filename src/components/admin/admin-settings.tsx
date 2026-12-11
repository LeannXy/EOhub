"use client";

import {
  ChevronLeft,
  ChevronRight,
  Clock3,
  Download,
  Eye,
  Plus,
  Search,
  Shield,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";

type AuditLog = {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  reason: string | null;
  metadata: unknown;
  createdAt: string;
  actor: { username: string; email: string } | null;
};

type AuditResponse = {
  items?: AuditLog[];
  total?: number;
  error?: string;
};

const PAGE_SIZE = 10;

function formatAuditDate(value: string) {
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function csvCell(value: string) {
  return `"${value.replaceAll('"', '""')}"`;
}

function actionBadgeClass(action: string) {
  const normalized = action.toLowerCase();
  if (normalized.includes("delete") || normalized.includes("reject") || normalized.includes("suspend")) {
    return "bg-[#fff0ef] text-[#c33e37]";
  }
  if (normalized.includes("update") || normalized.includes("reactivate") || normalized.includes("verify")) {
    return "bg-[#eef4ff] text-[#0051d5]";
  }
  return "bg-[#f1f3f5] text-[#515866]";
}

export default function AdminSettings() {
  const [items, setItems] = useState<AuditLog[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [queryInput, setQueryInput] = useState("");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadAuditLogs() {
      setLoading(true);
      setError("");
      try {
        const params = new URLSearchParams({
          page: String(page),
          pageSize: String(PAGE_SIZE),
        });
        if (query) params.set("query", query);

        const response = await fetch(`/api/admin/audit-logs?${params}`, {
          signal: controller.signal,
        });
        const result = (await response.json()) as AuditResponse;
        if (!response.ok) {
          throw new Error(result.error ?? "Gagal memuat audit log.");
        }
        setItems(result.items ?? []);
        setTotal(result.total ?? 0);
      } catch (loadError) {
        if (loadError instanceof Error && loadError.name === "AbortError") return;
        setError(loadError instanceof Error ? loadError.message : "Gagal memuat audit log.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    void loadAuditLogs();
    return () => controller.abort();
  }, [page, query]);

  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const firstItem = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const lastItem = Math.min(page * PAGE_SIZE, total);

  function applySearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPage(1);
    setQuery(queryInput.trim());
  }

  function exportLogs() {
    const rows = [
      ["Tanggal", "Pengguna", "Aksi", "Modul", "IP/Perangkat", "ID Entitas", "Alasan"],
      ...items.map((item) => [
        formatAuditDate(item.createdAt),
        item.actor?.username ?? "Sistem",
        item.action,
        item.entityType,
        "Tidak tersedia",
        item.entityId,
        item.reason ?? "",
      ]),
    ];
    const csv = rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `eohub-audit-log-page-${page}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section className="space-y-5">
      <header className="flex flex-col gap-4 border-b border-line pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[#191c1e]">Security &amp; Audit Log</h1>
          <p className="mt-1 text-sm text-muted">
            Comprehensive monitoring and system security configurations.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={exportLogs}
            disabled={items.length === 0 || loading}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-line bg-white px-4 text-xs font-semibold text-[#30333a] transition-colors hover:bg-canvas disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download size={15} aria-hidden="true" />
            Export Log
          </button>
          <button
            type="button"
            disabled
            title="Pengaturan keamanan belum diterapkan di sistem"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-electric px-4 text-xs font-semibold text-white opacity-60"
          >
            <ShieldCheck size={15} aria-hidden="true" />
            Save Security Settings
          </button>
        </div>
      </header>

      <div
        role="note"
        className="rounded-lg border border-[#f1d7a4] bg-[#fff9ed] px-4 py-3 text-xs leading-5 text-[#78531a]"
      >
        Pratinjau UI: pengaturan autentikasi dan IP di bawah belum diterapkan pada sistem.
        Ekspor hanya mencakup data di halaman audit yang sedang terbuka.
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(260px,0.82fr)_minmax(0,1.65fr)]">
        <div className="space-y-4">
          <section className="rounded-2xl border border-line bg-white p-5 shadow-[0_8px_24px_rgba(15,23,42,0.035)]">
            <div className="mb-5 flex items-center gap-3">
              <span className="grid size-9 place-items-center rounded-full bg-[#eaf1ff] text-electric">
                <ShieldCheck size={18} aria-hidden="true" />
              </span>
              <h2 className="text-sm font-bold text-[#191c1e]">Authentication</h2>
            </div>

            <div className="flex items-center justify-between gap-3 border-b border-line pb-4">
              <div>
                <p className="text-xs font-semibold text-[#30333a]">Two-Factor Authentication</p>
                <p className="mt-1 text-[10px] leading-4 text-muted">Require 2FA for all admin roles.</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked="true"
                aria-label="Two-Factor Authentication (pratinjau)"
                disabled
                className="relative h-5 w-10 shrink-0 rounded-full bg-electric opacity-60"
              >
                <span className="absolute right-0.5 top-0.5 size-4 rounded-full bg-white shadow-sm" />
              </button>
            </div>

            <label className="mt-4 block">
              <span className="mb-2 flex items-center gap-2 text-xs font-semibold text-[#30333a]">
                <Clock3 size={14} className="text-muted" aria-hidden="true" />
                Session Timeout
              </span>
              <select
                disabled
                defaultValue="30"
                aria-label="Session timeout (pratinjau)"
                className="h-10 w-full rounded-lg border border-line bg-[#f7f9fb] px-3 text-xs text-[#45464d] opacity-70"
              >
                <option value="15">15 Menit</option>
                <option value="30">30 Menit</option>
                <option value="60">60 Menit</option>
              </select>
            </label>
          </section>

          <section className="rounded-2xl border border-line bg-white p-5 shadow-[0_8px_24px_rgba(15,23,42,0.035)]">
            <div className="mb-2 flex items-center gap-3">
              <span className="grid size-9 place-items-center rounded-full bg-[#eaf1ff] text-electric">
                <Shield size={18} aria-hidden="true" />
              </span>
              <h2 className="text-sm font-bold text-[#191c1e]">IP Whitelisting</h2>
            </div>
            <p className="mb-4 text-[10px] leading-4 text-muted">
              Restrict access to corporate office IPs.
            </p>
            <div className="space-y-2">
              {[
                ["HQ Office", "192.0.2.10"],
                ["London Office", "198.51.100.10"],
              ].map(([label, address]) => (
                <div
                  key={address}
                  className="flex items-center justify-between gap-2 rounded-lg bg-[#f5f6f8] px-3 py-2.5 text-[10px] text-[#45464d]"
                >
                  <span className="min-w-0 truncate">
                    {label} · {address}
                  </span>
                  <Trash2 size={13} className="shrink-0 text-[#bd4b43]" aria-hidden="true" />
                </div>
              ))}
            </div>
            <p className="mt-3 text-[10px] text-muted">Contoh rentang saja · tidak aktif</p>
            <button
              type="button"
              disabled
              title="IP whitelist belum diterapkan di sistem"
              className="mt-3 flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-dashed border-line text-[11px] font-medium text-muted opacity-60"
            >
              <Plus size={14} aria-hidden="true" />
              Add IP Range
            </button>
          </section>
        </div>

        <section className="flex min-h-[480px] flex-col overflow-hidden rounded-2xl border border-line bg-white p-5 shadow-[0_8px_24px_rgba(15,23,42,0.035)]">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <span className="grid size-9 place-items-center rounded-full bg-[#eef0f1] text-[#50545b]">
                <Clock3 size={17} aria-hidden="true" />
              </span>
              <h2 className="text-sm font-bold text-[#191c1e]">System Audit Log</h2>
            </div>
            <form onSubmit={applySearch} className="relative w-full sm:max-w-[220px]">
              <Search
                size={14}
                aria-hidden="true"
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#75777e]"
              />
              <input
                type="search"
                value={queryInput}
                onChange={(event) => setQueryInput(event.target.value)}
                placeholder="Search logs..."
                aria-label="Cari audit log"
                className="h-9 w-full rounded-lg border border-transparent bg-[#f3f4f6] pl-9 pr-3 text-[11px] text-[#45464d] outline-none placeholder:text-[#858a93] focus:border-electric"
              />
            </form>
          </div>

          {error && (
            <div role="alert" className="mb-3 rounded-lg border border-[#efb7b0] bg-[#fff8f7] px-3 py-2 text-xs text-[#9d3127]">
              {error}
            </div>
          )}

          <div className="min-h-0 flex-1 overflow-x-auto">
            <table className="w-full min-w-[720px] border-collapse text-left">
              <thead>
                <tr className="border-b border-line text-[10px] font-semibold text-[#656b76]">
                  <th scope="col" className="px-2 py-3 font-semibold">Date/Time</th>
                  <th scope="col" className="px-2 py-3 font-semibold">User</th>
                  <th scope="col" className="px-2 py-3 font-semibold">Action</th>
                  <th scope="col" className="px-2 py-3 font-semibold">Module</th>
                  <th scope="col" className="px-2 py-3 font-semibold">IP/Device</th>
                  <th scope="col" className="px-2 py-3 font-semibold">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eceef1]">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-3 py-12 text-center text-xs text-muted">Memuat audit log…</td>
                  </tr>
                ) : items.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-3 py-12 text-center text-xs text-muted">
                      {error ? "Audit log tidak dapat dimuat." : "Tidak ada aktivitas yang cocok."}
                    </td>
                  </tr>
                ) : (
                  items.map((item) => (
                    <tr key={item.id} className="text-[10px] text-[#45464d]">
                      <td className="whitespace-nowrap px-2 py-3.5">{formatAuditDate(item.createdAt)}</td>
                      <td className="max-w-[100px] truncate px-2 py-3.5" title={item.actor?.email ?? "Sistem"}>
                        {item.actor?.username ?? "System"}
                      </td>
                      <td className="px-2 py-3.5">
                        <span className={`inline-block max-w-[125px] rounded px-2 py-1 font-medium ${actionBadgeClass(item.action)}`}>
                          {item.action.replaceAll("_", " ")}
                        </span>
                      </td>
                      <td className="px-2 py-3.5">{item.entityType}</td>
                      <td className="px-2 py-3.5 text-muted">Tidak tersedia</td>
                      <td className="px-2 py-3.5">
                        <button
                          type="button"
                          onClick={() => setSelectedLog(item)}
                          className="inline-flex items-center gap-1 font-semibold text-electric hover:underline"
                        >
                          <Eye size={12} aria-hidden="true" />
                          View
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <footer className="mt-4 flex items-center justify-between gap-3 border-t border-line pt-3">
            <p className="text-[10px] text-muted">
              Showing {firstItem}–{lastItem} of {total.toLocaleString("id-ID")} entries
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={page <= 1 || loading}
                aria-label="Halaman sebelumnya"
                className="grid size-8 place-items-center rounded-md border border-line text-[#45464d] hover:bg-canvas disabled:opacity-40"
              >
                <ChevronLeft size={15} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setPage((current) => Math.min(pageCount, current + 1))}
                disabled={page >= pageCount || loading}
                aria-label="Halaman berikutnya"
                className="grid size-8 place-items-center rounded-md border border-line text-[#45464d] hover:bg-canvas disabled:opacity-40"
              >
                <ChevronRight size={15} aria-hidden="true" />
              </button>
            </div>
          </footer>
        </section>
      </div>

      {selectedLog && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#000a24]/35 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelectedLog(null);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="audit-detail-title"
            className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-line bg-white p-5 shadow-xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-electric">Audit log detail</p>
                <h2 id="audit-detail-title" className="mt-1 text-lg font-bold text-[#191c1e]">
                  {selectedLog.action.replaceAll("_", " ")}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLog(null)}
                aria-label="Tutup detail"
                className="grid size-8 shrink-0 place-items-center rounded-lg text-muted hover:bg-canvas"
              >
                <X size={17} aria-hidden="true" />
              </button>
            </div>
            <dl className="mt-5 grid grid-cols-[110px_1fr] gap-x-3 gap-y-3 text-xs">
              <dt className="text-muted">Date/Time</dt>
              <dd className="text-[#30333a]">{formatAuditDate(selectedLog.createdAt)}</dd>
              <dt className="text-muted">User</dt>
              <dd className="text-[#30333a]">{selectedLog.actor?.email ?? "System"}</dd>
              <dt className="text-muted">Module</dt>
              <dd className="text-[#30333a]">{selectedLog.entityType}</dd>
              <dt className="text-muted">Entity ID</dt>
              <dd className="break-all text-[#30333a]">{selectedLog.entityId}</dd>
              <dt className="text-muted">IP/Device</dt>
              <dd className="text-[#656b76]">Tidak tersedia pada data audit saat ini</dd>
              {selectedLog.reason && (
                <>
                  <dt className="text-muted">Reason</dt>
                  <dd className="break-words text-[#30333a]">{selectedLog.reason}</dd>
                </>
              )}
            </dl>
            {selectedLog.metadata !== null && selectedLog.metadata !== undefined && (
              <div className="mt-5">
                <h3 className="mb-2 text-xs font-semibold text-[#30333a]">Change details</h3>
                <pre className="overflow-x-auto rounded-lg bg-[#f5f6f8] p-3 text-[11px] leading-5 text-[#45464d]">
                  {JSON.stringify(selectedLog.metadata, null, 2)}
                </pre>
              </div>
            )}
          </section>
        </div>
      )}
    </section>
  );
}
