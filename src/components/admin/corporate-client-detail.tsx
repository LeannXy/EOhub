"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { ArrowLeft, Building2, FileText, Pencil, Plus } from "lucide-react";
import type { CorporateClient } from "./customer-data";

type Dialog = "edit" | "member" | "manager" | null;

export default function CorporateClientDetail({
  client: initialClient,
}: {
  client: CorporateClient;
}) {
  const [client, setClient] = useState(initialClient);
  const [members, setMembers] = useState(initialClient.members);
  const [accountManager, setAccountManager] = useState(initialClient.accountManager);
  const [eventConsultant, setEventConsultant] = useState(
    initialClient.eventConsultant,
  );
  const [dialog, setDialog] = useState<Dialog>(null);
  const [dialogError, setDialogError] = useState("");
  const [notice, setNotice] = useState("");

  function openDialog(nextDialog: Exclude<Dialog, null>) {
    setDialogError("");
    setDialog(nextDialog);
  }

  function saveCompany(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const company = String(formData.get("company") ?? "").trim();
    const industry = String(formData.get("industry") ?? "").trim();
    const headquarters = String(formData.get("headquarters") ?? "").trim();
    const overview = String(formData.get("overview") ?? "").trim();
    if (!company || !industry || !headquarters || !overview) {
      setDialogError("Lengkapi semua informasi perusahaan.");
      return;
    }

    setClient((current) => ({
      ...current,
      company,
      industry,
      headquarters,
      overview,
    }));
    setDialog(null);
    setDialogError("");
    setNotice("Perubahan profil hanya berlaku selama sesi demo ini.");
  }

  function addMember(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "").trim();
    const title = String(formData.get("title") ?? "").trim();
    const role = String(formData.get("role") ?? "").trim();
    if (!name || !title || !role) {
      setDialogError("Lengkapi nama, jabatan, dan peran anggota.");
      return;
    }

    setMembers((current) => [...current, { name, title, role }]);
    setDialog(null);
    setDialogError("");
    setNotice("Anggota ditambahkan sementara untuk sesi demo ini.");
  }

  function saveAccountTeam(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const nextManager = String(formData.get("accountManager") ?? "");
    const nextConsultant = String(formData.get("eventConsultant") ?? "");
    if (!nextManager || !nextConsultant) {
      setDialogError("Pilih account manager dan konsultan acara.");
      return;
    }
    setAccountManager(nextManager);
    setEventConsultant(nextConsultant);
    setDialog(null);
    setDialogError("");
    setNotice("Perubahan tim akun hanya berlaku selama sesi demo ini.");
  }

  const managerOptions = [
    ...new Set([
      accountManager,
      "Jane Doe",
      "James D.",
      "Sarah M.",
      "Robert Smith",
    ]),
  ];
  const consultantOptions = [
    ...new Set([
      eventConsultant,
      "Jane Doe",
      "James D.",
      "Sarah M.",
      "Robert Smith",
    ]),
  ];

  return (
    <section className="space-y-6">
      <Link
        href="/admin/customers/corporate"
        className="inline-flex items-center gap-2 text-sm font-semibold text-[#0051d5] hover:underline"
      >
        <ArrowLeft size={17} aria-hidden="true" />
        Kembali ke partner korporat
      </Link>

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

      <header className="flex flex-col justify-between gap-6 rounded-[28px] border border-[#e6e8ea] bg-white p-6 shadow-sm md:flex-row md:items-center md:p-9">
        <div>
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[#dbe1ff] px-3 py-1 text-xs font-bold uppercase tracking-wide text-[#003ea7]">
              Klien korporat
            </span>
            <span className="rounded-full bg-[#eceef0] px-3 py-1 text-xs font-semibold text-[#45464d]">
              ID: {client.id.toUpperCase().slice(0, 7)}
            </span>
            <span className="rounded-full bg-[#e7f5ec] px-3 py-1 text-xs font-semibold text-[#247747]">
              {client.status}
            </span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-[#0e1b35] md:text-5xl">
            {client.company}
          </h1>
          <p className="mt-3 flex items-center gap-2 text-sm text-[#656b76] md:text-base">
            <Building2 size={18} aria-hidden="true" />
            {client.industry}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            disabled
            title="Dokumen kontrak belum tersedia"
            className="inline-flex items-center gap-2 rounded-xl border border-[#dfe3e9] px-5 py-3 text-sm font-semibold text-[#75777e] disabled:cursor-not-allowed disabled:bg-[#f7f9fb]"
          >
            <FileText size={17} aria-hidden="true" />
            Kontrak belum tersedia
          </button>
          <button
            type="button"
            onClick={() => openDialog("edit")}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0051d5] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#003ea7]"
          >
            <Pencil size={17} aria-hidden="true" />
            Edit detail
          </button>
        </div>
      </header>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.7fr)_minmax(300px,0.8fr)]">
        <section className="rounded-[24px] border border-[#e6e8ea] bg-white p-6 shadow-sm md:p-8">
          <h2 className="border-b border-[#e6e8ea] pb-4 text-2xl font-semibold text-[#0e1b35]">
            Profil perusahaan
          </h2>
          <div className="grid gap-6 py-6 sm:grid-cols-2">
            <div>
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-[#656b76]">
                Kantor pusat
              </h3>
              <p className="whitespace-pre-line text-sm leading-6 text-[#45464d]">
                {client.headquarters}
              </p>
            </div>
            <div>
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-[#656b76]">
                Informasi tagihan
              </h3>
              <p className="text-sm leading-6 text-[#45464d]">
                Termin faktur: <strong>{client.billingTerms}</strong>
              </p>
              <p className="mt-1 text-sm leading-6 text-[#45464d]">
                Tax ID: {client.taxId}
              </p>
            </div>
          </div>
          <div>
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-[#656b76]">
              Ringkasan
            </h3>
            <p className="text-sm leading-7 text-[#45464d]">{client.overview}</p>
          </div>
        </section>

        <section className="rounded-[24px] border border-[#e6e8ea] bg-white p-6 shadow-sm md:p-7">
          <div className="mb-5 flex items-center justify-between gap-3">
            <h2 className="text-2xl font-semibold text-[#0e1b35]">Tim akun</h2>
            <button
              type="button"
              onClick={() => openDialog("manager")}
              className="text-sm font-semibold text-[#0051d5] hover:underline"
            >
              Ubah
            </button>
          </div>
          <AccountContact label="Account manager" name={accountManager} />
          <AccountContact
            label="Konsultan acara"
            name={eventConsultant}
            accent="gold"
          />
        </section>
      </div>

      <section className="rounded-[24px] border border-[#e6e8ea] bg-white p-6 shadow-sm md:p-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[#e6e8ea] pb-4">
          <div>
            <h2 className="text-2xl font-semibold text-[#0e1b35]">
              Anggota tim (PIC)
            </h2>
            <p className="mt-1 text-sm text-[#656b76]">
              Kontak utama dan pihak terkait untuk akun ini.
            </p>
          </div>
          <button
            type="button"
            onClick={() => openDialog("member")}
            className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-[#0051d5] hover:bg-[#f2f4f6]"
          >
            <Plus size={17} aria-hidden="true" />
            Tambah anggota
          </button>
        </div>
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {members.map((member, index) => (
            <li
              key={`${member.name}-${index}`}
              className="flex flex-col items-center rounded-2xl bg-[#f2f4f6] p-5 text-center"
            >
              <span className="mb-3 grid size-14 place-items-center rounded-full bg-[#dbe1ff] text-sm font-bold text-[#003ea7]">
                {member.name
                  .split(/\s+/)
                  .slice(0, 2)
                  .map((part) => part[0])
                  .join("")
                  .toUpperCase()}
              </span>
              <span className="font-semibold text-[#191c1e]">{member.name}</span>
              <span className="mt-1 text-xs text-[#656b76]">{member.title}</span>
              <span className="mt-3 rounded-full bg-[#dbe1ff] px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-[#003ea7]">
                {member.role}
              </span>
            </li>
          ))}
        </ul>
      </section>

      {dialog && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-[#000a24]/50 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setDialog(null);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="corporate-dialog-title"
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl"
          >
            {dialog === "edit" && (
              <>
                <h2 id="corporate-dialog-title" className="mb-5 text-xl font-bold text-[#0e1b35]">
                  Edit profil perusahaan
                </h2>
                <form onSubmit={saveCompany} className="space-y-4">
                  <TextField name="company" label="Nama perusahaan" defaultValue={client.company} required />
                  <TextField name="industry" label="Industri" defaultValue={client.industry} required />
                  <label className="block space-y-1.5 text-sm font-semibold text-[#45464d]">
                    Kantor pusat
                    <textarea
                      name="headquarters"
                      defaultValue={client.headquarters}
                      required
                      rows={3}
                      className="w-full rounded-xl border border-[#dfe3e9] px-3 py-2 font-normal outline-none focus:border-[#0051d5] focus:ring-2 focus:ring-[#0051d5]/15"
                    />
                  </label>
                  <label className="block space-y-1.5 text-sm font-semibold text-[#45464d]">
                    Ringkasan
                    <textarea
                      name="overview"
                      defaultValue={client.overview}
                      required
                      rows={4}
                      className="w-full rounded-xl border border-[#dfe3e9] px-3 py-2 font-normal outline-none focus:border-[#0051d5] focus:ring-2 focus:ring-[#0051d5]/15"
                    />
                  </label>
                  <DialogButtons
                    error={dialogError}
                    onCancel={() => setDialog(null)}
                  />
                </form>
              </>
            )}

            {dialog === "member" && (
              <>
                <h2 id="corporate-dialog-title" className="mb-5 text-xl font-bold text-[#0e1b35]">
                  Tambah anggota PIC
                </h2>
                <form onSubmit={addMember} className="space-y-4">
                  <TextField name="name" label="Nama" required />
                  <TextField name="title" label="Jabatan" required />
                  <TextField name="role" label="Peran di acara" required />
                  <DialogButtons
                    error={dialogError}
                    onCancel={() => setDialog(null)}
                  />
                </form>
              </>
            )}

            {dialog === "manager" && (
              <>
                <h2 id="corporate-dialog-title" className="mb-5 text-xl font-bold text-[#0e1b35]">
                  Ubah tim akun
                </h2>
                <form onSubmit={saveAccountTeam} className="space-y-4">
                  <SelectField
                    name="accountManager"
                    label="Account manager"
                    value={accountManager}
                    options={managerOptions}
                  />
                  <SelectField
                    name="eventConsultant"
                    label="Konsultan acara"
                    value={eventConsultant}
                    options={consultantOptions}
                  />
                  <DialogButtons
                    error={dialogError}
                    onCancel={() => setDialog(null)}
                  />
                </form>
              </>
            )}
          </section>
        </div>
      )}
    </section>
  );
}

function AccountContact({
  label,
  name,
  accent = "blue",
}: {
  label: string;
  name: string;
  accent?: "blue" | "gold";
}) {
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
  return (
    <div className="mb-3 rounded-2xl border border-[#e6e8ea] bg-[#f7f9fb] p-4 last:mb-0">
      <p className="text-xs font-medium text-[#656b76]">{label}</p>
      <div className="mt-3 flex items-center gap-3">
        <span
          className={`grid size-9 place-items-center rounded-full text-xs font-bold ${
            accent === "gold"
              ? "bg-[#ffdea7] text-[#5e4200]"
              : "bg-[#346cef] text-white"
          }`}
        >
          {initials}
        </span>
        <span className="font-semibold text-[#191c1e]">{name}</span>
      </div>
    </div>
  );
}

function TextField({
  name,
  label,
  defaultValue,
  required = false,
}: {
  name: string;
  label: string;
  defaultValue?: string;
  required?: boolean;
}) {
  return (
    <label className="block space-y-1.5 text-sm font-semibold text-[#45464d]">
      {label}
      <input
        name={name}
        defaultValue={defaultValue}
        required={required}
        className="h-11 w-full rounded-xl border border-[#dfe3e9] px-3 font-normal outline-none focus:border-[#0051d5] focus:ring-2 focus:ring-[#0051d5]/15"
      />
    </label>
  );
}

function SelectField({
  name,
  label,
  value,
  options,
}: {
  name: string;
  label: string;
  value: string;
  options: string[];
}) {
  return (
    <label className="block space-y-1.5 text-sm font-semibold text-[#45464d]">
      {label}
      <select
        name={name}
        defaultValue={value}
        className="h-11 w-full rounded-xl border border-[#dfe3e9] bg-white px-3 font-normal outline-none focus:border-[#0051d5] focus:ring-2 focus:ring-[#0051d5]/15"
      >
        {options.map((option) => (
          <option key={option} value={option}>{option}</option>
        ))}
      </select>
    </label>
  );
}

function DialogButtons({
  error,
  onCancel,
}: {
  error: string;
  onCancel: () => void;
}) {
  return (
    <>
      {error && (
        <p role="alert" className="text-sm font-medium text-[#ba1a1a]">
          {error}
        </p>
      )}
      <div className="flex justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-xl border border-[#dfe3e9] px-4 py-2.5 text-sm font-semibold text-[#45464d] hover:bg-[#f7f9fb]"
        >
          Batal
        </button>
        <button
          type="submit"
          className="rounded-xl bg-[#0051d5] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#003ea7]"
        >
          Simpan
        </button>
      </div>
    </>
  );
}
