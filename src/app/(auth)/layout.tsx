import type { ReactNode } from "react";
import { plusJakartaSans } from "@/components/site/fonts";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div
      className={`${plusJakartaSans.variable} auth-page min-h-screen font-eohub`}
    >
      {children}
    </div>
  );
}
