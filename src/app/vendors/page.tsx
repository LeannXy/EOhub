import type { Metadata } from "next";
import { Suspense } from "react";
import { VendorDirectory } from "@/components/pages/vendor-directory";
import { listPublicBusinessDirectory } from "@/server/services/vendor-package.service";

export const metadata: Metadata = {
  title: "Vendor & Partner Terverifikasi | EOHub",
  description: "Temukan vendor dan partner terverifikasi beserta produk dan layanan mereka.",
};

export default function Page() {
  return (
    <Suspense
      fallback={
        <main className="min-h-[65vh] bg-canvas">
          <div className="mx-auto max-w-360 px-4 py-12 md:px-8">
            <div className="h-8 w-64 animate-pulse rounded bg-[#e6e9ee]" />
            <div className="mt-6 h-12 animate-pulse rounded-[9px] bg-white" />
            <div className="mt-8 grid gap-5 min-[621px]:grid-cols-2 min-[901px]:grid-cols-3">
              {Array.from({ length: 6 }, (_, index) => (
                <div key={index} className="h-72 animate-pulse rounded-[6px] bg-white" />
              ))}
            </div>
          </div>
        </main>
      }
    >
      <VendorDirectoryContent />
    </Suspense>
  );
}

async function VendorDirectoryContent() {
  const businesses = await listPublicBusinessDirectory();
  return <VendorDirectory businesses={businesses} />;
}
