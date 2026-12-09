'use client';

import { useEffect, useState } from 'react';
import { AuthField, AuthInput } from '@/components/ui/auth-controls';
import { fieldInputClass } from '../constants';
import type { BusinessStepValues } from './BusinessStep';

type LocationMatch = {
  kind: string;
  provinceCode: string;
  province: string;
  regencyCode: string;
  regency: string;
  districtCode: string;
  district: string;
};

interface LocationFieldsProps {
  values: BusinessStepValues;
  fieldErrors: Record<string, string>;
  onChange: <K extends keyof BusinessStepValues>(key: K, value: BusinessStepValues[K]) => void;
}

export function LocationFields({ values, fieldErrors, onChange }: LocationFieldsProps) {
  const selectedLabel = values.district || values.regency || values.province || '';
  const [query, setQuery] = useState(() => selectedLabel);
  const [matches, setMatches] = useState<LocationMatch[]>([]);
  const [searching, setSearching] = useState(false);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    const normalized = query.trim();
    if (normalized.length < 2 || normalized === selectedLabel) return;

    let active = true;
    const timer = window.setTimeout(() => {
      setSearching(true);
      void fetch(`/api/regions?level=search&q=${encodeURIComponent(normalized)}`)
        .then(async (response) => {
          if (!response.ok) throw new Error('Gagal mencari wilayah.');
          return response.json() as Promise<{ data?: LocationMatch[] }>;
        })
        .then((result) => {
          if (active) {
            setMatches(result.data ?? []);
            setLoadError('');
          }
        })
        .catch(() => {
          if (active) setLoadError('Data wilayah tidak dapat dimuat. Coba lagi.');
        })
        .finally(() => {
          if (active) setSearching(false);
        });
    }, 250);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [query, selectedLabel]);

  function chooseLocation(location: LocationMatch) {
    onChange('provinceCode', location.provinceCode);
    onChange('province', location.province);
    onChange('regencyCode', location.regencyCode);
    onChange('regency', location.regency);
    onChange('districtCode', location.districtCode);
    onChange('district', location.district);
    setQuery(location.district || location.regency || location.province);
    setMatches([]);
    setLoadError('');
  }

  function clearLocation(value: string) {
    setQuery(value);
    setMatches([]);
    onChange('provinceCode', '');
    onChange('province', '');
    onChange('regencyCode', '');
    onChange('regency', '');
    onChange('districtCode', '');
    onChange('district', '');
  }

  return (
    <fieldset className="space-y-3">
      <legend className="text-[12px] font-semibold text-navy">Daerah / Kota *</legend>
      <AuthField label="Cari kecamatan atau kabupaten/kota *" htmlFor="register-location">
        <AuthInput
          id="register-location"
          type="search"
          value={query}
          onChange={(event) => clearLocation(event.target.value)}
          placeholder="Ketik contoh: Bangsri atau Jakarta Selatan"
          autoComplete="off"
          aria-invalid={Boolean(fieldErrors.district)}
          className={fieldInputClass(fieldErrors.district)}
        />
        {searching && <p className="mt-1 text-[11px] text-muted">Mencari wilayah…</p>}
        {query.trim().length >= 2 && matches.length > 0 && (
          <ul className="mt-1 max-h-52 overflow-y-auto rounded-lg border border-line bg-white shadow-lg" role="listbox">
            {matches.map((item) => (
              <li key={`${item.kind}:${item.districtCode || item.regencyCode || item.provinceCode}`}>
                <button
                  type="button"
                  role="option"
                  aria-selected="false"
                  onClick={() => chooseLocation(item)}
                  className="w-full px-3 py-2 text-left text-xs hover:bg-canvas"
                >
                  <span className="font-medium text-navy">{item.district || item.regency || item.province}</span>
                  <span className="ml-2 text-muted">{[item.regency, item.province].filter(Boolean).join(', ')} · {item.kind}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        {values.province && (
          <p className="mt-1 text-[11px] text-muted">{[values.district, values.regency, values.province].filter(Boolean).join(' · ')}</p>
        )}
      </AuthField>
      {(fieldErrors.province || fieldErrors.regency || fieldErrors.district) && (
        <p className="text-[11px] font-medium text-red-600">{fieldErrors.district ?? fieldErrors.regency ?? fieldErrors.province}</p>
      )}
      {loadError && <p role="alert" className="text-[11px] text-red-600">{loadError}</p>}
      <p className="text-[10px] text-muted">Pilih kecamatan untuk lokasi yang lebih rinci, atau kabupaten/kota. Provinsi dan wilayah induk akan terisi otomatis.</p>
    </fieldset>
  );
}
