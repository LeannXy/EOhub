import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import CheckoutPageClient from '@/components/pages/packages/checkout-page-client';
import SiteLayout from '@/components/site/site-layout';
import { getCatalogPackage } from '@/server/lib/public-package-catalog';

async function CheckoutContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const item = await getCatalogPackage(slug);
  if (!item) notFound();

  return <CheckoutPageClient item={item} />;
}

export default function CheckoutPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<SiteLayout activeHref="/packages"><main /></SiteLayout>}>
      <CheckoutContent params={params} />
    </Suspense>
  );
}
