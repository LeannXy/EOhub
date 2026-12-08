import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { LogoutButton } from '@/components/auth/LogoutButton';
import { plusJakartaSans } from '@/components/site/fonts';
import { VerificationActions } from '@/components/admin/verification-actions';
import { AuthError, getAdminDashboardOverview } from '@/server/services/auth.service';

export const metadata: Metadata = {
  title: 'Verifikasi Vendor & Partner - EOHub Admin',
};

async function AdminVerificationsContent() {
  let overview;
  try {
    overview = await getAdminDashboardOverview();
  } catch (error) {
    if (error instanceof AuthError && error.statusCode === 403) redirect('/');
    redirect('/login');
  }

  const applications = overview.accounts.filter(
    (account) =>
      (account.role === 'VENDOR' || account.role === 'PARTNER') &&
      account.businessProfile?.verificationStatus === 'PENDING'
  );

  return (
    <main className={`${plusJakartaSans.variable} min-h-screen bg-canvas font-eohub text-navy`}>
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-[1180px] items-center justify-between gap-4 px-4 py-4 sm:px-7">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[.12em] text-electric">
              EOHub Admin Console
            </p>
            <h1 className="text-[18px] font-bold text-navy">Verifikasi Vendor &amp; Partner</h1>
            <p className="text-[11px] text-muted">Masuk sebagai {overview.admin.username}</p>
          </div>
          <LogoutButton />
        </div>
      </header>

      <div className="mx-auto max-w-[1180px] space-y-5 px-4 py-6 sm:px-7">
        <Link
          href="/admin/dashboard"
          className="inline-flex text-[12px] font-semibold text-electric hover:text-navy"
        >
          ← Kembali ke dashboard
        </Link>

        <section className="rounded-[14px] border border-line bg-white p-5 sm:p-6">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3 border-b border-line pb-4">
            <div>
              <h2 className="text-[16px] font-bold">Pendaftaran menunggu verifikasi</h2>
              <p className="mt-1 text-[12px] text-muted">
                Akun hanya dapat masuk dan menggunakan portal setelah disetujui.
              </p>
            </div>
            <span className="rounded-full bg-[#fff4df] px-3 py-1 text-[11px] font-bold text-[#9a6500]">
              {applications.length} menunggu
            </span>
          </div>

          {applications.length === 0 ? (
            <div className="rounded-[10px] bg-canvas px-4 py-8 text-center text-[13px] text-muted">
              Belum ada pendaftaran Vendor atau Partner yang menunggu verifikasi.
            </div>
          ) : (
            <div className="space-y-4">
              {applications.map((account) => {
                const profile = account.businessProfile!;
                const category =
                  profile.businessCategory === 'Lainnya' && profile.customCategory
                    ? `Lainnya (${profile.customCategory})`
                    : profile.businessCategory;

                return (
                  <article
                    key={account.id}
                    className="rounded-[12px] border border-line p-4 sm:p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-[15px] font-bold">{profile.businessName}</h3>
                          <span className="rounded-full bg-[#edf3ff] px-2.5 py-1 text-[10px] font-bold text-electric">
                            {account.role}
                          </span>
                        </div>
                        <p className="mt-1 text-[12px] text-muted">
                          {category} · Didaftarkan{' '}
                          {new Date(account.createdAt).toLocaleDateString('id-ID')}
                        </p>
                      </div>
                      <VerificationActions
                        userId={account.id}
                        businessName={profile.businessName}
                      />
                    </div>

                    <dl className="mt-4 grid gap-x-6 gap-y-3 border-t border-line pt-4 text-[12px] sm:grid-cols-2 lg:grid-cols-3">
                      <div>
                        <dt className="text-[10px] font-bold uppercase text-muted">Pemilik akun</dt>
                        <dd className="mt-1 font-semibold">{account.username}</dd>
                        <dd className="text-muted">{account.email} · {account.phone}</dd>
                      </div>
                      <div>
                        <dt className="text-[10px] font-bold uppercase text-muted">Lokasi</dt>
                        <dd className="mt-1">
                          {[profile.city, profile.country].filter(Boolean).join(', ') || '-'}
                        </dd>
                        <dd className="text-muted">{profile.businessAddress ?? '-'}</dd>
                      </div>
                      <div>
                        <dt className="text-[10px] font-bold uppercase text-muted">Kontak bisnis</dt>
                        <dd className="mt-1">{profile.businessPhone ?? '-'}</dd>
                        <dd className="text-muted">{profile.website ?? '-'}</dd>
                      </div>
                      <div>
                        <dt className="text-[10px] font-bold uppercase text-muted">Rentang harga</dt>
                        <dd className="mt-1">{profile.priceRange ?? '-'}</dd>
                      </div>
                      <div>
                        <dt className="text-[10px] font-bold uppercase text-muted">Sumber referral</dt>
                        <dd className="mt-1">
                          {profile.referralSource
                            ? `${profile.referralSource}${profile.referralDetail ? ` (${profile.referralDetail})` : ''}`
                            : '-'}
                        </dd>
                      </div>
                    </dl>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

export default function AdminVerificationsPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-canvas font-eohub text-sm text-muted">
          Memuat pendaftaran untuk diverifikasi...
        </main>
      }
    >
      <AdminVerificationsContent />
    </Suspense>
  );
}