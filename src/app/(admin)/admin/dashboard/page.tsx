import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { LogoutButton } from '@/components/auth/LogoutButton';
import { plusJakartaSans } from '@/components/site/fonts';
import { AuthError, getAdminDashboardOverview } from '@/server/services/auth.service';
import { ROLE_DEFAULT_REDIRECT, ROLES } from '@/types/auth';

export const metadata: Metadata = {
  title: 'Admin Dashboard - EOHub',
  description: 'Ringkasan akun dan profil bisnis terdaftar EOHub.',
};

async function AdminDashboardContent() {
  let overview;
  try {
    overview = await getAdminDashboardOverview();
  } catch (error) {
    if (error instanceof AuthError && error.statusCode === 403) {
      redirect('/');
    }
    redirect('/login');
  }

  const { admin, accounts } = overview;
  const countsByRole = ROLES.map((role) => ({
    role,
    total: accounts.filter((acc) => acc.role === role).length,
  }));

  return (
    <main className={`${plusJakartaSans.variable} min-h-screen bg-canvas font-eohub text-navy`}>
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-[1180px] items-center justify-between px-4 py-4 sm:px-7">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[.12em] text-electric">
              EOHub Admin Console
            </p>
            <h1 className="text-[18px] font-bold text-navy">
              Manajemen Akun &amp; Profil Bisnis
            </h1>
            <p className="text-[11px] text-muted">
              Masuk sebagai <strong>{admin.username}</strong> ({admin.email})
            </p>
          </div>
          <LogoutButton />
        </div>
      </header>

      <div className="mx-auto max-w-[1180px] space-y-6 px-4 py-6 sm:px-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-[12px] text-muted">Kelola akun dan proses pendaftaran bisnis.</p>
          <Link
            href="/admin/verifications"
            className="rounded-[10px] bg-electric px-4 py-2.5 text-[12px] font-bold text-white transition hover:bg-navy"
          >
            Verifikasi Vendor / Partner
          </Link>
        </div>

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {countsByRole.map((item) => (
            <div
              key={item.role}
              className="rounded-[12px] border border-line bg-white p-4"
            >
              <p className="text-[10px] font-bold uppercase tracking-wider text-muted">
                Total {item.role}
              </p>
              <p className="mt-2 text-[26px] font-bold text-navy">{item.total}</p>
            </div>
          ))}
        </section>

        <section className="overflow-hidden rounded-[14px] border border-line bg-white">
          <div className="border-b border-line px-5 py-4">
            <h2 className="text-[14px] font-bold text-navy">Daftar Akun Terdaftar</h2>
            <p className="mt-0.5 text-[11px] text-muted">
              Data langsung dari PostgreSQL (`users` &amp; `business_profiles`).
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-[12px]">
              <thead className="border-b border-line bg-canvas text-[10px] font-bold uppercase text-muted">
                <tr>
                  <th className="px-5 py-3">Akun</th>
                  <th className="px-5 py-3">Role</th>
                  <th className="px-5 py-3">Bisnis / Kategori</th>
                  <th className="px-5 py-3">Kota &amp; Harga</th>
                  <th className="px-5 py-3">Referral</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {accounts.map((acc) => {
                  const biz = acc.businessProfile;
                  const categoryLabel = biz
                    ? biz.businessCategory === 'Lainnya' && biz.customCategory
                      ? `Lainnya (${biz.customCategory})`
                      : biz.businessCategory
                    : '-';
                  return (
                    <tr key={acc.id} className="hover:bg-canvas/60">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-navy">{acc.username}</p>
                        <p className="text-[11px] text-muted">
                          {acc.email} · {acc.phone}
                        </p>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="rounded-full bg-[#edf3ff] px-2.5 py-1 text-[10px] font-bold text-electric">
                          {acc.role}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        {biz ? (
                          <>
                            <p className="font-semibold text-navy">{biz.businessName}</p>
                            <p className="text-[11px] text-muted">{categoryLabel}</p>
                          </>
                        ) : (
                          <span className="text-muted">-</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5">
                        {biz ? (
                          <>
                            <p className="text-navy">
                              {[biz.city, biz.country].filter(Boolean).join(', ') || '-'}
                            </p>
                            <p className="text-[11px] text-muted">{biz.priceRange ?? '-'}</p>
                          </>
                        ) : (
                          <span className="text-muted">-</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-[11px] text-muted">
                        {biz?.referralSource
                          ? `${biz.referralSource}${biz.referralDetail ? ` (${biz.referralDetail})` : ''}`
                          : '-'}
                      </td>
                      <td className="px-5 py-3.5">
                        {biz ? (
                          <span
                            className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                              biz.verificationStatus === 'VERIFIED'
                                ? 'bg-[#edf7ef] text-[#397247]'
                                : biz.verificationStatus === 'REJECTED'
                                  ? 'bg-[#fff1ef] text-[#9d3127]'
                                  : 'bg-[#fff4df] text-[#9a6500]'
                            }`}
                          >
                            {biz.verificationStatus}
                          </span>
                        ) : (
                          <span className="text-[11px] text-muted">
                            {ROLE_DEFAULT_REDIRECT[acc.role]}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}

export default function AdminDashboardPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-canvas font-eohub text-sm text-muted">
          Memuat dashboard admin...
        </main>
      }
    >
      <AdminDashboardContent />
    </Suspense>
  );
}
