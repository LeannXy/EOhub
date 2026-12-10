import VendorPackageManager from "@/components/vendor/vendor-package-manager";

export default function Page() {
  return (
    <main>
      <h2 className="text-lg font-bold">Paket & Penawaran</h2>
      <p className="mt-1 text-xs text-muted">Atur paket partner dan persentase DP yang akan menjadi dasar penawaran gabungan.</p>
      <VendorPackageManager query="" />
    </main>
  );
}
