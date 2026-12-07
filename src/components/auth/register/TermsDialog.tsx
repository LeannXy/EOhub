'use client';

import { FileText, ShieldCheck, X } from 'lucide-react';
import { useEffect } from 'react';

interface TermsDialogProps {
  open: boolean;
  agreed: boolean;
  onClose: () => void;
  onAgree: () => void;
}

export function TermsDialog({ open, agreed, onClose, onAgree }: TermsDialogProps) {
  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="eohub-terms-title"
      onClick={onClose}
    >
      <div
        className="max-h-[min(700px,calc(100dvh-32px))] w-full max-w-[600px] overflow-hidden rounded-[18px] bg-white shadow-[0_24px_64px_rgb(0_10_36_/_22%)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-4 sm:px-6">
          <h2 id="eohub-terms-title" className="text-[16px] font-bold text-navy">
            Syarat dan Ketentuan Mitra EOHub
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup syarat dan ketentuan"
            className="grid size-9 place-items-center rounded-full text-muted hover:bg-canvas hover:text-navy"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="max-h-[calc(100dvh-210px)] space-y-4 overflow-y-auto px-5 py-5 text-[12px] leading-[1.75] text-muted sm:px-6">
          <section className="space-y-1.5">
            <h3 className="flex items-center gap-2 text-[13px] font-semibold text-navy">
              <FileText size={16} className="text-electric" aria-hidden="true" />
              1. Keakuratan Identitas &amp; Profil Bisnis
            </h3>
            <p>
              Mitra Partner dan Vendor wajib memberikan informasi akun, nomor kontak aktif,
              kategori layanan, serta alamat usaha yang benar dan dapat dipertanggungjawabkan untuk
              proses verifikasi oleh tim EOHub.
            </p>
          </section>

          <section className="space-y-1.5 border-t border-line pt-4">
            <h3 className="flex items-center gap-2 text-[13px] font-semibold text-navy">
              <ShieldCheck size={16} className="text-electric" aria-hidden="true" />
              2. Pengelolaan &amp; Perlindungan Data
            </h3>
            <p>
              Data yang Anda kirimkan digunakan untuk keperluan verifikasi kemitraan, pencocokan
              klien, dan komunikasi resmi di platform EOHub. EOHub tidak membagikan kata sandi
              maupun data pribadi Anda di luar kebutuhan layanan yang disetujui.
            </p>
          </section>

          <section className="space-y-1.5 border-t border-line pt-4">
            <h3 className="text-[13px] font-semibold text-navy">
              3. Standar Layanan &amp; Kepatuhan
            </h3>
            <p>
              Mitra bersedia menjaga profesionalitas layanan, transparansi rentang harga, serta
              mematuhi kebijakan platform EOHub selama bekerja sama dengan klien maupun sesama
              mitra.
            </p>
          </section>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-line px-5 py-4 sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="h-10 rounded-[10px] px-4 text-[12px] font-semibold text-muted hover:text-navy"
          >
            Tutup
          </button>
          <button
            type="button"
            onClick={() => {
              onAgree();
              onClose();
            }}
            className="h-10 rounded-[10px] bg-navy px-5 text-[12px] font-semibold text-white transition hover:bg-[#14213d]"
          >
            {agreed ? 'Sudah Disetujui' : 'Saya Mengerti & Setuju'}
          </button>
        </div>
      </div>
    </div>
  );
}
