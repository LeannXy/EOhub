"use client";

import { BarChart3, Sparkles } from "lucide-react";
import { formatRupiah } from "./customer-data";

export type ProposalMode = "Hemat" | "Rekomendasi";

export type FinancialSummary = {
  budget: number;
  vendorCost: number;
  operationalCost: number;
  totalCost: number;
  sellingPrice: number;
  grossMargin: number;
  marginRate: number | null;
};

export default function FinancialIntelligence({
  summary,
  proposalMode,
  saved,
  onSelectMode,
  onGenerateProposal,
  onSaveDraft,
}: {
  summary: FinancialSummary;
  proposalMode: ProposalMode | null;
  saved: boolean;
  onSelectMode: (mode: ProposalMode) => void;
  onGenerateProposal: () => void;
  onSaveDraft: () => void;
}) {
  const progress = Math.min(
    100,
    Math.max(0, (summary.sellingPrice / summary.budget) * 100),
  );
  const budgetRemaining = summary.budget - summary.sellingPrice;
  const marginStatus =
    summary.grossMargin < 0
      ? "Rugi"
      : summary.marginRate === null
        ? "Belum dihitung"
        : summary.marginRate < 15
        ? "Perlu tinjau"
        : "Sehat";
  const marginColor =
    summary.grossMargin < 0
      ? "text-[#ffb4a9]"
      : summary.marginRate === null
        ? "text-[#a9b5cf]"
        : summary.marginRate < 15
        ? "text-[#ffdea7]"
        : "text-[#9ce0b5]";

  return (
    <aside className="relative flex flex-col overflow-hidden rounded-[24px] bg-[#0e1b35] text-white shadow-sm 2xl:min-h-[calc(100vh-250px)]">
      <div className="pointer-events-none absolute -right-20 -top-20 size-64 rounded-full bg-[#0051d5]/20 blur-3xl" />
      <div className="relative border-b border-white/10 p-6">
        <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider">
          <BarChart3 size={17} aria-hidden="true" />
          Ringkasan finansial
        </h2>
      </div>

      <div className="relative flex-1 space-y-6 p-5">
        <section className="rounded-2xl border border-white/20 bg-white/10 p-5 backdrop-blur-md">
          <p className="text-xs text-[#a9b5cf]">Target anggaran klien</p>
          <p className="mt-1 text-2xl font-bold tracking-tight">
            {formatRupiah(summary.budget)}
          </p>
          <div
            role="progressbar"
            aria-label="Anggaran terpakai"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress)}
            className="mt-4 h-1.5 overflow-hidden rounded-full bg-black/25"
          >
            <div
              className="h-full rounded-full bg-[#f8bd45] transition-[width]"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="mt-2 flex justify-between gap-3 text-[11px]">
            <span className="text-[#a9b5cf]">
              Harga jual: {formatRupiah(summary.sellingPrice)}
            </span>
            <span
              className={
                budgetRemaining < 0 ? "font-semibold text-[#ffb4a9]" : "text-[#f8bd45]"
              }
            >
              {budgetRemaining < 0 ? "Lewat " : "Sisa "}
              {formatRupiah(Math.abs(budgetRemaining))}
            </span>
          </div>
        </section>

        <section className="space-y-3">
          <h3 className="border-b border-white/10 pb-2 text-sm font-bold">
            Analisis biaya
          </h3>
          <SummaryRow label="Biaya vendor" value={summary.vendorCost} />
          <SummaryRow label="Biaya operasional" value={summary.operationalCost} />
          <div className="flex items-start justify-between gap-3 border-t border-white/10 pt-3 text-sm font-bold">
            <span>Total biaya (COGS)</span>
            <span className="text-right">{formatRupiah(summary.totalCost)}</span>
          </div>
        </section>

        <section className="rounded-2xl border border-white/20 bg-white/10 p-5 backdrop-blur-md">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-sm text-[#a9b5cf]">Margin kotor</span>
            <span className="rounded bg-white/10 px-2 py-0.5 text-[10px] font-bold">
              {marginStatus}
            </span>
          </div>
          <p className="flex flex-wrap items-baseline gap-2">
            <span className="text-xl font-bold">{formatRupiah(summary.grossMargin)}</span>
            <span className={`text-sm ${marginColor}`}>
              ({summary.marginRate === null ? "—" : `${summary.marginRate.toFixed(2)}%`})
            </span>
          </p>
        </section>

        {proposalMode && (
          <p className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs text-[#d2d9e7]">
            Mode proposal dipilih: <strong>{proposalMode}</strong>. Harga belum
            diubah.
          </p>
        )}

        {saved && (
          <p role="status" className="rounded-xl bg-white/10 px-3 py-2 text-xs text-[#d2d9e7]">
            Draft tersimpan sementara di sesi demo ini; belum tersimpan ke database.
          </p>
        )}
      </div>

      <div className="relative space-y-3 border-t border-white/10 bg-[#0e1b35]/90 p-5">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onSelectMode("Hemat")}
            aria-pressed={proposalMode === "Hemat"}
            className={`rounded-lg border px-2 py-2 text-xs font-semibold transition-colors ${
              proposalMode === "Hemat"
                ? "border-[#f8bd45] bg-[#f8bd45]/15 text-[#ffdea7]"
                : "border-white/15 bg-white/5 text-white hover:bg-white/10"
            }`}
          >
            Buat Hemat
          </button>
          <button
            type="button"
            onClick={() => onSelectMode("Rekomendasi")}
            aria-pressed={proposalMode === "Rekomendasi"}
            className={`rounded-lg border px-2 py-2 text-xs font-semibold transition-colors ${
              proposalMode === "Rekomendasi"
                ? "border-[#f8bd45] bg-[#f8bd45]/15 text-[#ffdea7]"
                : "border-white/15 bg-white/5 text-white hover:bg-white/10"
            }`}
          >
            Buat Rekomendasi
          </button>
        </div>
        <button
          type="button"
          onClick={onGenerateProposal}
          className="w-full rounded-xl bg-[#0051d5] px-4 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#003ea7]"
        >
          Buat pratinjau proposal
        </button>
        <button
          type="button"
          onClick={onSaveDraft}
          className="w-full rounded-xl border border-white/40 bg-transparent px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/5"
        >
          Simpan draft
        </button>
        <div className="flex items-center justify-center gap-1.5 text-[10px] text-[#a9b5cf]">
          <Sparkles size={12} aria-hidden="true" />
          Simulasi lokal, bukan data tersimpan
        </div>
      </div>
    </aside>
  );
}

function SummaryRow({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center justify-between gap-3 text-sm">
      <span className="text-[#a9b5cf]">{label}</span>
      <span className="text-right font-medium">{formatRupiah(value)}</span>
    </div>
  );
}
