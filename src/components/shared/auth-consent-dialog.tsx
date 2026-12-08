"use client";

import { CreditCard, ShieldCheck, X } from "lucide-react";
import { useEffect, useState } from "react";

export default function AuthConsentDialog({
  open,
  onClose,
  onConfirm,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  const [confirmed, setConfirmed] = useState(false);

  useEffect(() => {
    if (!open) return;
    function closeWithEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setConfirmed(false);
        onClose();
      }
    }
    window.addEventListener("keydown", closeWithEscape);
    return () => window.removeEventListener("keydown", closeWithEscape);
  }, [open, onClose]);

  if (!open) return null;
  function closeDialog() {
    setConfirmed(false);
    onClose();
  }
  function confirmDialog() {
    setConfirmed(false);
    onConfirm();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="consent-title"
    >
      <div className="max-h-[min(720px,calc(100dvh-32px))] w-full max-w-[620px] overflow-hidden rounded-[18px] bg-white shadow-[0_24px_64px_rgb(0_10_36_/_22%)]">
        <div className="flex items-center justify-between border-b border-line px-5 py-4 min-[621px]:px-6">
          <h2
            id="consent-title"
            className="text-[17px] font-bold text-navy"
          >
            Privasi & Keamanan EOHub
          </h2>
          <button
            type="button"
            onClick={closeDialog}
            className="grid size-9 place-items-center rounded-full text-muted hover:bg-canvas hover:text-navy"
            aria-label="Tutup"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="max-h-[calc(100dvh-210px)] overflow-y-auto px-5 py-5 text-[12px] leading-[1.75] text-muted min-[621px]:px-6">
          <section>
            <h3 className="mb-2 flex items-center gap-2 text-[13px] font-semibold text-navy">
              <ShieldCheck
                size={17}
                className="text-electric"
                aria-hidden="true"
              />
              Kebijakan Privasi Ringkas
            </h3>
            <p>
              EOHub menggunakan data akun dan informasi yang Anda berikan untuk
              menyediakan fitur, pengelolaan acara, dukungan, serta keamanan
              layanan. Kami membatasi akses data pada pihak yang memerlukan
              informasi untuk menjalankan layanan yang Anda pilih.
            </p>
            <p className="mt-2">
              Jangan membagikan kata sandi atau kode OTP kepada siapa pun.
              EOHub tidak menganggap email atau pesan yang meminta kredensial
              sebagai permintaan resmi kecuali Anda memverifikasi sumbernya
              melalui kanal EOHub yang sah.
            </p>
          </section>

          <section className="mt-5 border-t border-line pt-5">
            <h3 className="mb-2 flex items-center gap-2 text-[13px] font-semibold text-navy">
              <CreditCard
                size={17}
                className="text-electric"
                aria-hidden="true"
              />
              Disclaimer Pembayaran
            </h3>
            <p>
              Tampilan ini bukan proses pembayaran. EOHub tidak menerima detail
              kartu, rekening, atau pembayaran pada halaman login dan registrasi
              ini. Harga, estimasi, ketersediaan vendor, dan status transaksi
              dapat berubah sesuai proses resmi EOHub.
            </p>
            <p className="mt-2">
              Pastikan rincian pesanan, penagihan, dan rekap transaksi telah
              dikonfirmasi sebelum melakukan pembayaran melalui kanal resmi.
            </p>
          </section>

          <section className="mt-5 border-t border-line pt-5">
            <h3 className="mb-2 text-[13px] font-semibold text-navy">
              Status Permintaan dan Data
            </h3>
            <p>
              Data akun registrasi tersimpan di sistem. Pendaftaran Vendor dan
              Partner menunggu persetujuan admin sebelum akun dapat digunakan.
              Konfirmasi email/OTP/WhatsApp, verifikasi dokumen, dan pembayaran
              belum terhubung pada prototipe ini; jangan menganggap halaman ini
              telah mengirim pesan atau memproses pembayaran.
            </p>
          </section>

          <label className="mt-5 flex items-start gap-3 rounded-[12px] border border-line bg-canvas px-4 py-3 text-navy">
            <input
              type="checkbox"
              checked={confirmed}
              onChange={(event) => setConfirmed(event.target.checked)}
              className="mt-0.5 size-4 shrink-0 accent-electric"
            />
            <span className="text-[12px] font-medium">
              Saya telah membaca Kebijakan Privasi, disclaimer pembayaran,
              serta catatan keamanan dan status layanan di atas.
            </span>
          </label>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-line px-5 py-4 min-[621px]:px-6">
          <button
            type="button"
            onClick={closeDialog}
            className="h-11 rounded-[10px] px-4 text-[12px] font-semibold text-muted hover:text-navy"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={!confirmed}
            onClick={confirmDialog}
            className="h-11 rounded-[10px] bg-navy px-5 text-[12px] font-semibold text-white transition hover:bg-[#14213d] disabled:cursor-not-allowed disabled:opacity-40"
          >
            Saya mengonfirmasi
          </button>
        </div>
      </div>
    </div>
  );
}
