import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import InvoicePageClient from '@/components/pages/packages/invoice-page-client';
import SiteLayout from '@/components/site/site-layout';
import { getCatalogPackage } from '@/server/lib/public-package-catalog';

async function InvoiceContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const item = await getCatalogPackage(id);
  if (!item) notFound();

  return <InvoicePageClient item={item} />;
}

export default function InvoicePage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<SiteLayout activeHref="/dashboard"><main /></SiteLayout>}>
      <InvoiceContent params={params} />
    </Suspense>
  );
}
