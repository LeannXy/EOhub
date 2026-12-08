'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

type Decision = 'VERIFIED' | 'REJECTED';

export function VerificationActions({
  userId,
  businessName,
}: {
  userId: string;
  businessName: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState<Decision | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function review(status: Decision) {
    const decisionLabel = status === 'VERIFIED' ? 'menyetujui' : 'menolak';
    if (!window.confirm(`Apakah Anda yakin ingin ${decisionLabel} pendaftaran ${businessName}?`)) {
      return;
    }

    setLoading(status);
    setError(null);
    try {
      const response = await fetch(`/api/admin/verifications/${encodeURIComponent(userId)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const data = await response.json();
      if (!response.ok || !data.ok) {
        setError(data.error ?? 'Keputusan verifikasi gagal disimpan.');
        return;
      }

      router.refresh();
    } catch {
      setError('Gagal terhubung ke server.');
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        disabled={loading !== null}
        onClick={() => review('VERIFIED')}
        className="rounded-[9px] bg-[#397247] px-3 py-2 text-[11px] font-bold text-white transition hover:bg-[#285b35] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading === 'VERIFIED' ? 'Menyetujui...' : 'Setujui'}
      </button>
      <button
        type="button"
        disabled={loading !== null}
        onClick={() => review('REJECTED')}
        className="rounded-[9px] border border-[#e6b5b0] px-3 py-2 text-[11px] font-bold text-[#9d3127] transition hover:bg-[#fff1ef] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading === 'REJECTED' ? 'Menolak...' : 'Tolak'}
      </button>
      {error && <p role="alert" className="w-full text-[11px] text-red-700">{error}</p>}
    </div>
  );
}