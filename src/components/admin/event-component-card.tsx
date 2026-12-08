"use client";

import { ChevronDown, Search } from "lucide-react";
import { formatRupiah } from "./customer-data";
import type { EventComponent } from "./package-builder-data";

export default function EventComponentCard({
  component,
  onToggle,
  onUpdate,
}: {
  component: EventComponent;
  onToggle: () => void;
  onUpdate: <K extends keyof EventComponent>(
    key: K,
    value: EventComponent[K],
  ) => void;
}) {
  const Icon = component.icon;
  const grossMargin =
    component.sellingPrice -
    component.vendorCost -
    component.operationalCost;
  const margin = component.sellingPrice
    ? ((component.sellingPrice -
        component.vendorCost -
        component.operationalCost) /
        component.sellingPrice) *
      100
    : null;
  const vendorListId = `vendor-options-${component.id}`;

  return (
    <article
      className={`overflow-hidden rounded-2xl border bg-white transition-colors ${
        component.expanded
          ? "border-[#9db8f5] ring-2 ring-[#0051d5]/10"
          : "border-[#c5c6ce] hover:border-[#75777e]"
      }`}
    >
      <button
        type="button"
        aria-expanded={component.expanded}
        aria-controls={`component-details-${component.id}`}
        onClick={onToggle}
        className="flex w-full items-center justify-between gap-4 bg-[#f7f9fb] p-4 text-left"
      >
        <span className="flex min-w-0 items-center gap-3">
          <span
            className={`grid size-10 shrink-0 place-items-center rounded-full ${
              component.expanded
                ? "bg-[#dbe1ff] text-[#0051d5]"
                : "bg-[#eceef0] text-[#45464d]"
            }`}
          >
            <Icon size={19} aria-hidden="true" />
          </span>
          <span className="min-w-0">
            <span className="block font-semibold text-[#191c1e]">
              {component.name}
            </span>
            <span
              className={`block truncate text-xs ${
                component.vendor ? "text-[#656b76]" : "font-medium text-[#ba1a1a]"
              }`}
            >
              {component.vendor || "Vendor belum dipilih"}
            </span>
          </span>
        </span>
        <span className="flex shrink-0 items-center gap-3 sm:gap-6">
          <span className="text-right">
            <span className="block text-[11px] text-[#656b76]">Harga jual</span>
            <span className="block text-sm font-semibold text-[#191c1e]">
              {formatRupiah(component.sellingPrice)}
            </span>
          </span>
          <ChevronDown
            size={18}
            aria-hidden="true"
            className={`text-[#75777e] transition-transform ${
              component.expanded ? "rotate-180" : ""
            }`}
          />
        </span>
      </button>

      {component.expanded && (
        <div
          id={`component-details-${component.id}`}
          className="space-y-4 border-t border-[#dfe3e9] p-4"
        >
          <label className="block space-y-1.5 text-xs font-medium text-[#656b76]">
            Vendor
            <span className="relative block">
              <Search
                size={17}
                aria-hidden="true"
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#75777e]"
              />
              <input
                list={vendorListId}
                value={component.vendor}
                onChange={(event) => onUpdate("vendor", event.target.value)}
                placeholder="Cari atau masukkan vendor..."
                className="h-11 w-full rounded-xl border border-transparent bg-[#f2f4f6] pl-10 pr-3 text-sm text-[#191c1e] outline-none focus:border-[#0051d5] focus:bg-white focus:ring-2 focus:ring-[#0051d5]/15"
              />
              <datalist id={vendorListId}>
                {component.vendorOptions.map((vendor) => (
                  <option key={vendor} value={vendor} />
                ))}
              </datalist>
            </span>
          </label>

          {!component.vendor && (
            <p className="rounded-lg bg-[#fff4f2] px-3 py-2 text-xs text-[#a12d20]">
              Vendor belum dipilih. Biaya saat ini merupakan estimasi.
            </p>
          )}

          <label className="block space-y-1.5 text-xs font-medium text-[#656b76]">
            Tingkat layanan
            <select
              value={component.serviceLevel}
              onChange={(event) => onUpdate("serviceLevel", event.target.value)}
              className="h-11 w-full rounded-xl border-0 bg-[#f2f4f6] px-3 text-sm text-[#191c1e] outline-none focus:ring-2 focus:ring-[#0051d5]/20"
            >
              {component.serviceLevels.map((level) => (
                <option key={level} value={level}>{level}</option>
              ))}
            </select>
          </label>

          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            <MoneyField
              label="Biaya vendor"
              value={component.vendorCost}
              onChange={(value) => onUpdate("vendorCost", value)}
            />
            <MoneyField
              label="Biaya operasional"
              value={component.operationalCost}
              onChange={(value) => onUpdate("operationalCost", value)}
            />
            <MoneyField
              label="Harga jual"
              value={component.sellingPrice}
              onChange={(value) => onUpdate("sellingPrice", value)}
            />
            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-[#656b76]">
                Margin
              </span>
              <div
                className={`flex h-11 items-center justify-end rounded-xl border px-3 text-sm font-bold ${
                  grossMargin < 0
                    ? "border-[#e8b3ad] bg-[#fff4f2] text-[#ba1a1a]"
                    : "border-[#c5c6ce] bg-[#f7f9fb] text-[#0051d5]"
                }`}
              >
                {margin === null ? "—" : `${margin.toFixed(1)}%`}
              </div>
            </div>
          </div>
        </div>
      )}
    </article>
  );
}

function MoneyField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="min-w-0 space-y-1.5 text-xs font-medium text-[#656b76]">
      <span className="block truncate">{label}</span>
      <input
        type="text"
        inputMode="numeric"
        value={value ? value.toLocaleString("id-ID") : ""}
        onChange={(event) => {
          const digits = event.target.value.replace(/\D/g, "");
          onChange(digits ? Number(digits) : 0);
        }}
        className="h-11 w-full min-w-0 rounded-xl border border-transparent bg-[#f2f4f6] px-2 text-right text-xs text-[#191c1e] outline-none focus:border-[#0051d5] focus:bg-white focus:ring-2 focus:ring-[#0051d5]/15 sm:px-3 sm:text-sm"
      />
    </label>
  );
}
