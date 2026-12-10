import type { Metadata } from "next";
import { redirect } from "next/navigation";

export function generateStaticParams() {
  return [{ section: "permintaan" }];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ section: string }>;
}): Promise<Metadata> {
  const { section } = await params;
  return { title: `${section} - Corporate Partner - EOHub` };
}

export default function Page() {
  redirect("/dashboard");
}
