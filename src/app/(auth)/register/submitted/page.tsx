import type { Metadata } from 'next';
import Link from 'next/link';
import { CheckCircle2, Clock3 } from 'lucide-react';
import { AuthLogo } from '@/components/ui/auth-controls';

export const metadata: Metadata = {
  title: 'Pendaftaran Menunggu Verifikasi - EOHub',
};

export default function RegistrationSubmittedPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas px-5 py-10 font-eohub text-navy">
      <section className="w-full max-w-[520px] rounded-[18px] border border-line bg-white p-6 text-center shadow-[0_12px_36px_rgb(0_10_36_/_5%)] sm:p-9">
        <div className="mb-8 flex justify-center">
          <AuthLogo />
        </div>
        <div className="mx-auto grid size-14 place-items-center rounded-full bg-[#edf7ef] text-[#397247]">
          <CheckCircle2 size={30} aria-hidden="true" />
        </div>
        <h1 className="mt-5 text-[25px] font-bold tracking-[-.03em]">Pendaftaran berhasil dikirim</h1>
        <p className="mt-3 text-[14px] leading-relaxed text-muted">
          Data Vendor / Partner Anda sudah masuk ke antrean admin EOHub. Akun belum dapat digunakan
          sebelum verifikasi selesai.
        </p>
        <div className="mt-5 flex items-start gap-3 rounded-[11px] bg-[#fff4df] p-4 text-left text-[12px] leading-relaxed text-[#805500]">
          <Clock3 size={17} className="mt-0.5 shrink-0" aria-hidden="true" />
          <p>Silakan tunggu konfirmasi admin. Setelah disetujui, Anda dapat masuk dengan email atau nomor WhatsApp dan kata sandi yang didaftarkan.</p>
        </div>
        <Link
          href="/login"
          className="mt-6 inline-flex min-h-11 items-center justify-center rounded-[10px] bg-navy px-5 text-[13px] font-bold text-white transition hover:bg-electric"
        >
          Kembali ke halaman masuk
        </Link>
      </section>
    </main>
  );
}