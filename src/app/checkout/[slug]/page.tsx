import { Suspense } from 'react';
import { redirect } from 'next/navigation';

async function CheckoutRedirect({ params }: { params: Promise<{ slug: string }> }): Promise<never> {
  const { slug } = await params;
  redirect(`/packages/${encodeURIComponent(slug)}/booking`);
}

export default function CheckoutPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={null}>
      <CheckoutRedirect params={params} />
    </Suspense>
  );
}
