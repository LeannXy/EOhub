"use client";

import { useMemo, useState } from "react";
import {
  Building2,
  CalendarDays,
  MapPin,
  Sparkles,
  UsersRound,
  Wallet,
  X,
  type LucideIcon,
} from "lucide-react";
import EventComponentCard from "./event-component-card";
import FinancialIntelligence, {
  type FinancialSummary,
  type ProposalMode,
} from "./financial-intelligence";
import {
  clientBudget,
  initialEventComponents,
  type EventComponent,
} from "./package-builder-data";
import { formatRupiah } from "./customer-data";

export default function PackageBuilder() {
  const [components, setComponents] = useState(initialEventComponents);
  const [recommendation, setRecommendation] = useState("");
  const [proposalMode, setProposalMode] = useState<ProposalMode | null>(null);
  const [proposalOpen, setProposalOpen] = useState(false);
  const [draftSaved, setDraftSaved] = useState(false);
  const [notice, setNotice] = useState("");

  const summary = useMemo(() => {
    const vendorCost = components.reduce(
      (total, component) => total + component.vendorCost,
      0,
    );
    const operationalCost = components.reduce(
      (total, component) => total + component.operationalCost,
      0,
    );
    const sellingPrice = components.reduce(
      (total, component) => total + component.sellingPrice,
      0,
    );
    const totalCost = vendorCost + operationalCost;
    const grossMargin = sellingPrice - totalCost;

    return {
      budget: clientBudget,
      vendorCost,
      operationalCost,
      totalCost,
      sellingPrice,
      grossMargin,
      marginRate: sellingPrice ? (grossMargin / sellingPrice) * 100 : null,
    };
  }, [components]);

  function updateComponent<K extends keyof EventComponent>(
    id: string,
    key: K,
    value: EventComponent[K],
  ) {
    setComponents((current) =>
      current.map((component) =>
        component.id === id ? { ...component, [key]: value } : component,
      ),
    );
    setDraftSaved(false);
    setNotice("");
  }

  function toggleComponent(id: string) {
    setComponents((current) =>
      current.map((component) =>
        component.id === id
          ? { ...component, expanded: !component.expanded }
          : component,
      ),
    );
  }

  function showRecommendation() {
    const targetMargin = 0.2;
    const suggestedPrice = Math.ceil(summary.totalCost / (1 - targetMargin) / 1000) * 1000;
    const increase = suggestedPrice - summary.sellingPrice;

    if (summary.sellingPrice === 0 && summary.totalCost === 0) {
      setRecommendation(
        "Masukkan estimasi biaya atau harga jual untuk melihat saran anggaran.",
      );
      return;
    }

    if (increase <= 0 && summary.marginRate !== null) {
      setRecommendation(
        `Harga jual saat ini sudah memenuhi target margin simulasi 20%. Estimasi margin: ${summary.marginRate.toFixed(1)}%.`,
      );
      return;
    }

    if (suggestedPrice > summary.budget) {
      setRecommendation(
        `Target margin 20% membutuhkan harga jual sekitar ${formatRupiah(suggestedPrice)}, melebihi anggaran. Pertimbangkan negosiasi biaya vendor sebelum mengirim proposal.`,
      );
      return;
    }

    setRecommendation(
      `Untuk mencapai target margin simulasi 20%, usulkan harga jual minimal ${formatRupiah(suggestedPrice)} (naik ${formatRupiah(increase)}).`,
    );
  }

  function saveDraft() {
    setDraftSaved(true);
    setNotice(
      "Draft tersimpan sementara di sesi demo ini. Belum ada data yang ditulis ke database.",
    );
  }

  return (
    <section className="space-y-5">
      <header className="flex flex-col justify-between gap-3 border-b border-[#dfe3e9] pb-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold text-[#0051d5]">Events / Package Builder</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#0e1b35] md:text-3xl">
            Package Builder: Gala Dinner 2024
          </h1>
          <p className="mt-1 text-sm text-[#656b76]">
            ID: EVT-2024-089 <span aria-hidden="true">·</span> Draft
          </p>
        </div>
        <span className="w-fit rounded-full bg-[#fff1d6] px-3 py-1 text-xs font-semibold text-[#875a00]">
          Draft
        </span>
      </header>

      {notice && (
        <div
          role="status"
          className="flex items-start justify-between gap-4 rounded-xl border border-[#b8dfc7] bg-[#edf8f1] px-4 py-3 text-sm text-[#247747]"
        >
          <span>{notice}</span>
          <button
            type="button"
            className="font-semibold underline underline-offset-2"
            onClick={() => setNotice("")}
          >
            Tutup
          </button>
        </div>
      )}

      <div className="grid gap-5 2xl:grid-cols-[minmax(245px,0.82fr)_minmax(480px,1.65fr)_minmax(270px,0.9fr)] 2xl:items-stretch">
        <ClientRequirements />

        <section className="overflow-hidden rounded-[24px] border border-[#e6e8ea] bg-white shadow-sm 2xl:min-h-[calc(100vh-250px)]">
          <div className="flex flex-col justify-between gap-3 border-b border-[#e6e8ea] bg-[#f7f9fb] p-5 sm:flex-row sm:items-center md:p-6">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider text-[#191c1e]">
                Komponen acara
              </h2>
              <p className="mt-1 text-xs text-[#656b76]">
                Pilih vendor dan atur harga setiap layanan.
              </p>
            </div>
            <button
              type="button"
              onClick={showRecommendation}
              className="inline-flex items-center justify-center gap-2 self-start rounded-xl bg-[#0e1b35] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#24375d] sm:self-auto"
            >
              <Sparkles size={15} aria-hidden="true" />
              Saran optimasi
            </button>
          </div>
          <div className="space-y-3 p-4 md:p-5">
            {recommendation && (
              <div
                role="status"
                className="rounded-xl border border-[#dbe1ff] bg-[#f2f5ff] p-4 text-sm text-[#003ea7]"
              >
                <p className="font-semibold">Saran harga simulasi</p>
                <p className="mt-1">{recommendation}</p>
                <p className="mt-2 text-xs text-[#656b76]">
                  Perhitungan lokal berdasarkan angka yang dimasukkan, bukan respons layanan AI.
                </p>
              </div>
            )}
            {components.map((component) => (
              <EventComponentCard
                key={component.id}
                component={component}
                onToggle={() => toggleComponent(component.id)}
                onUpdate={(key, value) =>
                  updateComponent(component.id, key, value)
                }
              />
            ))}
          </div>
        </section>

        <FinancialIntelligence
          summary={summary}
          proposalMode={proposalMode}
          saved={draftSaved}
          onSelectMode={(mode) => {
            setProposalMode(mode);
            setNotice("");
          }}
          onGenerateProposal={() => setProposalOpen(true)}
          onSaveDraft={saveDraft}
        />
      </div>

      {proposalOpen && (
        <ProposalPreview
          components={components}
          summary={summary}
          mode={proposalMode}
          onClose={() => setProposalOpen(false)}
        />
      )}
    </section>
  );
}

function ClientRequirements() {
  return (
    <aside className="overflow-hidden rounded-[24px] border border-[#e6e8ea] bg-white shadow-sm 2xl:min-h-[calc(100vh-250px)]">
      <div className="border-b border-[#e6e8ea] bg-[#f7f9fb] p-5 md:p-6">
        <h2 className="text-sm font-bold uppercase tracking-wider text-[#191c1e]">
          Kebutuhan klien
        </h2>
        <p className="mt-1 text-xs text-[#656b76]">TechCorp Annual Gala</p>
      </div>
      <div className="space-y-5 p-5 md:p-6">
        <RequirementRow icon={Building2} label="Jenis acara" value="Corporate Gala Dinner" />
        <RequirementRow icon={CalendarDays} label="Tanggal" value="15 Desember 2024" />
        <RequirementRow
          icon={MapPin}
          label="Lokasi target"
          value="Jakarta Pusat (Hotel bintang 5)"
        />
        <RequirementRow icon={UsersRound} label="Jumlah tamu" value="500 orang" />
        <RequirementRow
          icon={Wallet}
          label="Anggaran klien"
          value={formatRupiah(clientBudget)}
          emphasized
        />
        <div className="border-t border-[#e6e8ea] pt-4">
          <h3 className="mb-3 text-sm font-semibold text-[#191c1e]">
            Permintaan khusus
          </h3>
          <blockquote className="rounded-xl bg-[#f2f4f6] p-4 text-sm italic leading-6 text-[#45464d]">
            “Mencari tema futuristik ‘Cyberpunk’. Membutuhkan pintu masuk terowongan
            LED kelas atas dan hiburan terbaik (live band). Sediakan opsi vegetarian
            untuk 20% tamu.”
          </blockquote>
        </div>
      </div>
    </aside>
  );
}

function RequirementRow({
  icon: Icon,
  label,
  value,
  emphasized = false,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  emphasized?: boolean;
}) {
  return (
    <div className="flex items-start gap-3">
      <Icon
        size={18}
        aria-hidden="true"
        className="mt-0.5 shrink-0 text-[#75777e]"
      />
      <div>
        <p className="text-xs text-[#656b76]">{label}</p>
        <p
          className={`mt-0.5 text-sm font-medium leading-5 ${
            emphasized ? "font-bold text-[#0051d5]" : "text-[#191c1e]"
          }`}
        >
          {value}
        </p>
      </div>
    </div>
  );
}

function ProposalPreview({
  components,
  summary,
  mode,
  onClose,
}: {
  components: EventComponent[];
  summary: FinancialSummary;
  mode: ProposalMode | null;
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-[#000a24]/55 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="proposal-title"
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#0051d5]">
              Pratinjau proposal
            </p>
            <h2 id="proposal-title" className="mt-1 text-xl font-bold text-[#0e1b35]">
              Gala Dinner 2024
            </h2>
            <p className="mt-1 text-sm text-[#656b76]">
              {mode ? `Opsi ${mode}` : "Opsi standar"} · 15 Desember 2024
            </p>
          </div>
          <button
            type="button"
            aria-label="Tutup pratinjau"
            onClick={onClose}
            className="rounded-lg p-2 text-[#656b76] hover:bg-[#f2f4f6]"
          >
            <X size={19} aria-hidden="true" />
          </button>
        </div>

        <div className="overflow-x-auto rounded-xl border border-[#e6e8ea]">
          <table className="w-full min-w-[420px] text-left text-sm">
            <thead className="bg-[#f2f4f6] text-xs uppercase tracking-wide text-[#656b76]">
              <tr>
                <th scope="col" className="px-4 py-3">Komponen</th>
                <th scope="col" className="px-4 py-3">Layanan</th>
                <th scope="col" className="px-4 py-3 text-right">Harga</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e6e8ea]">
              {components.map((component) => (
                <tr key={component.id}>
                  <td className="px-4 py-3 font-semibold">{component.name}</td>
                  <td className="px-4 py-3 text-[#656b76]">
                    {component.serviceLevel}
                  </td>
                  <td className="px-4 py-3 text-right font-medium">
                    {formatRupiah(component.sellingPrice)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-[#f7f9fb]">
              <tr>
                <th scope="row" colSpan={2} className="px-4 py-3 text-left">
                  Total harga proposal
                </th>
                <td className="px-4 py-3 text-right font-bold text-[#0e1b35]">
                  {formatRupiah(summary.sellingPrice)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
        <p className="mt-4 text-xs text-[#656b76]">
          Pratinjau ini belum dikirim atau disimpan ke database.
        </p>
        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-[#0051d5] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#003ea7]"
          >
            Selesai
          </button>
        </div>
      </section>
    </div>
  );
}
