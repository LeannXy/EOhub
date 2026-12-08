'use client';

import { useState } from 'react';
import { LogOut } from 'lucide-react';
import { logoutAndRedirect } from './logout';

export function LogoutButton({
  className,
  label = 'Logout',
}: {
  className?: string;
  label?: string;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleLogout() {
    setError('');
    setLoading(true);
    try {
      const success = await logoutAndRedirect();
      if (!success) setError('Gagal keluar. Silakan coba lagi.');
    } catch {
      setError('Gagal keluar. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleLogout}
        disabled={loading}
        className={className ?? 'inline-flex items-center gap-2 rounded border border-neutral-300 px-4 py-2 text-sm font-medium hover:bg-neutral-100 disabled:opacity-50'}
      >
        <LogOut size={16} aria-hidden="true" />
        {loading ? 'Keluar...' : label}
      </button>
      {error && <p role="alert" className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
