import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { AuthError, getAdminDashboardOverview } from '@/server/services/auth.service';
import { getAdminOverview } from '@/server/services/admin.service';

export const instant = false;

export const metadata: Metadata = {
  title: 'Overview - EOHub Super Admin',
  description: 'Ringkasan operasional marketplace EOHub.',
};

function DashboardFallback() {
  return (
    <section className="space-y-6" aria-busy="true">
      <div className="h-16 w-72 animate-pulse rounded-lg bg-white" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((item) => (
          <div key={item} className="h-28 animate-pulse rounded-xl border border-line bg-white" />
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <div className="h-48 animate-pulse rounded-xl border border-line bg-white" />
        <div className="h-48 animate-pulse rounded-xl border border-line bg-white" />
      </div>
    </section>
  );
}

async function AdminDashboardContent() {
  let overview;
  let accountOverview;
  try {
    [overview, accountOverview] = await Promise.all([
      getAdminOverview(),
      getAdminDashboardOverview(),
    ]);
  } catch (error) {
    if (error instanceof AuthError && error.statusCode === 403) redirect('/');
    redirect('/login');
  }

  const activeUsers = overview.usersByRole
    .filter((item) => item.isActive)
    .reduce((total, item) => total + item.count, 0);
  const totalOrders = overview.ordersByStatus.reduce((total, item) => total + item.count, 0);
  const activePackages = overview.packagesByStatus.find((item) => item.isActive)?.count ?? 0;

  return (
    <section className="space-y-6">
      <header>
        <p className="mb-2 text-sm font-semibold text-electric">Executive Overview</p>
        <h1 className="text-3xl font-bold tracking-tight text-[#191c1e] md:text-4xl">Super Admin Dashboard</h1>
        <p className="mt-2 text-sm text-muted">
          Masuk sebagai <strong>{accountOverview.admin.username}</strong> · {accountOverview.admin.email}
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ['Akun aktif', activeUsers, '/admin/customers'],
          ['Menunggu verifikasi', overview.pendingVerifications, '/admin/verifications'],
          ['Pesanan marketplace', totalOrders, '/admin/transactions'],
          ['Paket aktif', activePackages, '/admin/vendors'],
        ].map(([label, value, href]) => (
          <Link key={String(label)} href={String(href)} className="rounded-xl border border-line bg-white p-5 transition-colors hover:border-[#c5d3ff]">
            <p className="text-sm text-muted">{label}</p>
            <p className="mt-2 text-3xl font-bold text-navy">{value}</p>
          </Link>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <section className="rounded-xl border border-line bg-white p-5">
          <h2 className="text-lg font-bold text-navy">Status pesanan</h2>
          <div className="mt-4 space-y-3">
            {overview.ordersByStatus.map((item) => (
              <div key={item.status} className="flex items-center justify-between border-b border-line pb-3 text-sm last:border-0">
                <span className="text-muted">{item.status}</span>
                <strong className="text-navy">{item.count}</strong>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-line bg-white p-5">
          <h2 className="text-lg font-bold text-navy">Akun terdaftar</h2>
          <div className="mt-4 space-y-3">
            {overview.usersByRole.map((item) => (
              <div key={`${item.role}-${item.isActive}`} className="flex items-center justify-between border-b border-line pb-3 text-sm last:border-0">
                <span className="text-muted">{item.role} · {item.isActive ? 'Aktif' : 'Nonaktif'}</span>
                <strong className="text-navy">{item.count}</strong>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="overflow-hidden rounded-xl border border-line bg-white">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-navy">Antrean verifikasi</h2>
            <p className="text-xs text-muted">Vendor dan partner yang menunggu keputusan Super Admin.</p>
          </div>
          <Link href="/admin/verifications" className="text-sm font-semibold text-electric">Kelola</Link>
        </div>
        {overview.pendingVerifications === 0 ? (
          <p className="p-8 text-center text-sm text-muted">Tidak ada antrean verifikasi.</p>
        ) : (
          <p className="p-5 text-sm text-navy"><strong>{overview.pendingVerifications}</strong> pengajuan memerlukan tinjauan.</p>
        )}
      </section>

      <p className="text-xs text-muted">
        {accountOverview.accounts.length} akun tersedia pada sumber akun PostgreSQL. GMV, escrow, dan payout belum tersedia sampai model transaksi ditambahkan.
      </p>
    </section>
  );
}

export default function AdminDashboardPage() {
  return (
    <Suspense fallback={<DashboardFallback />}>
      <AdminDashboardContent />
    </Suspense>
  );
}
