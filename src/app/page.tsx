import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-zinc-50 text-zinc-900 px-6">
      <div className="max-w-2xl text-center space-y-6">
        <span className="inline-block rounded-full bg-zinc-200 px-3 py-1 text-xs font-medium text-zinc-700">
          Platform Event Organizer & Manajemen Vendor
        </span>

        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          Kelola Acara & Vendor dalam Satu Tempat
        </h1>

        <p className="text-base text-zinc-600 sm:text-lg">
          Temukan vendor terbaik, atur daftar tamu, buat undangan digital, dan
          pantau transaksi acara secara terintegrasi.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
          <Link
            href="/explore"
            className="rounded-lg bg-zinc-900 px-5 py-3 text-sm font-medium text-white hover:bg-zinc-800 transition"
          >
            Jelajahi Vendor
          </Link>
          <Link
            href="/login"
            className="rounded-lg border border-zinc-300 bg-white px-5 py-3 text-sm font-medium text-zinc-900 hover:bg-zinc-100 transition"
          >
            Masuk / Daftar
          </Link>
        </div>
      </div>
    </main>
  );
}