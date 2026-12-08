'use client';

import Link from 'next/link';
import { ArrowLeft, Download, Printer } from 'lucide-react';
import SiteLayout from '@/components/site/site-layout';
import { Container } from '@/components/site/ui';
import type { CatalogPackage } from './catalog-data';

export default function InvoicePageClient({ item }: { item: CatalogPackage }) {
  const itemName = item.name;
  const itemPrice = item.price;
  const dp = Math.round(itemPrice * 0.3);
  const invoiceNumber = `INV-${item.slug.toUpperCase()}`;

  function downloadInvoice() {
    const contents = [
      `Invoice ${invoiceNumber}`,
      `Paket: ${itemName}`,
      `Subtotal: Rp${itemPrice.toLocaleString('id-ID')}`,
      `Down Payment: Rp${dp.toLocaleString('id-ID')}`,
      `Sisa pembayaran: Rp${(itemPrice - dp).toLocaleString('id-ID')}`,
      'Pratinjau simulasi frontend EOHub.',
    ].join('\n');
    const file = new Blob([contents], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(file);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${invoiceNumber}.txt`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <SiteLayout activeHref="/dashboard">
      <main className="bg-canvas">
        <Container className="py-8 min-[621px]:py-12">
          <div className="mx-auto max-w-[760px] rounded-[16px] border border-line bg-white p-5 min-[621px]:p-8">
            <div className="flex items-start justify-between gap-4 border-b border-line pb-5">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[.12em] text-electric">Invoice</p>
                <h1 className="mt-2 text-[24px] font-bold text-navy">{invoiceNumber}</h1>
                <p className="mt-1 text-[9px] text-muted">7 Desember 2026 · Simulasi transaksi</p>
              </div>
              <span className="rounded-full bg-[#edf3ff] px-3 py-1.5 text-[9px] font-semibold text-electric">Menunggu pembayaran</span>
            </div>
            <div className="mt-6 grid gap-5 text-[11px] min-[621px]:grid-cols-2">
              <div><p className="text-[9px] text-muted">Pemesan</p><p className="mt-1 font-semibold text-navy">Rina &amp; Bima</p></div>
              <div><p className="text-[9px] text-muted">Acara</p><p className="mt-1 font-semibold text-navy">Wedding Yani &amp; Partner</p></div>
              <div><p className="text-[9px] text-muted">Paket</p><p className="mt-1 font-semibold text-navy">{itemName}</p></div>
              <div><p className="text-[9px] text-muted">Metode pembayaran</p><p className="mt-1 font-semibold text-navy">Virtual Account · Simulasi</p></div>
            </div>
            <div className="mt-7 rounded-[12px] border border-line">
              {[["Subtotal", itemPrice], ["Down Payment", dp], ["Sisa pembayaran", itemPrice - dp]].map(([label, value]) => (
                <div key={String(label)} className="flex items-center justify-between border-b border-line px-4 py-3 text-[11px] last:border-b-0">
                  <span className="text-muted">{String(label)}</span>
                  <strong>Rp{Number(value).toLocaleString('id-ID')}</strong>
                </div>
              ))}
            </div>
            <div className="no-print mt-6 flex flex-wrap gap-3">
              <button type="button" onClick={() => window.print()} className="flex h-10 items-center gap-2 rounded-[9px] border border-line px-4 text-[10px] font-semibold"><Printer size={14} />Cetak</button>
              <button type="button" onClick={downloadInvoice} className="flex h-10 items-center gap-2 rounded-[9px] border border-line px-4 text-[10px] font-semibold"><Download size={14} />Unduh ringkasan</button>
              <Link href="/dashboard/acara-saya" className="ml-auto flex h-10 items-center gap-2 rounded-[9px] bg-navy px-4 text-[10px] font-semibold text-white"><ArrowLeft size={14} />Kembali ke acara</Link>
            </div>
          </div>
        </Container>
      </main>
    </SiteLayout>
  );
}
