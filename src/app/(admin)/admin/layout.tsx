import type { ReactNode } from "react";
import { Suspense } from "react";
import AdminShell from "@/components/admin/admin-shell";
import { requireRolePage } from "@/server/lib/require-role-page";

export const instant = false;

async function AdminLayoutContent({ children }: { children: ReactNode }) {
  await requireRolePage(["ADMIN"]);
  return <AdminShell>{children}</AdminShell>;
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#f7f9fb] text-sm text-[#75777e]">
          Memuat dashboard admin...
        </main>
      }
    >
      <AdminLayoutContent>{children}</AdminLayoutContent>
    </Suspense>
  );
}
