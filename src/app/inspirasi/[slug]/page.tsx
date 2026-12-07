import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import ArticleDetail from "@/components/pages/inspirasi/article-detail";
import { articles } from "@/components/pages/inspirasi/data";
import SiteLayout from "@/components/site/site-layout";

export function generateStaticParams() {
  return articles.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = articles.find((item) => item.slug === slug);
  return {
    title: article ? `${article.title} - EOHub` : "Artikel - EOHub",
    description: article?.excerpt,
  };
}

async function ArticleRoute({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = articles.find((item) => item.slug === slug);
  if (!article) notFound();

  return (
    <SiteLayout activeHref="/inspirasi">
      <ArticleDetail article={article} />
    </SiteLayout>
  );
}

export default function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<SiteLayout activeHref="/inspirasi"><main /></SiteLayout>}>
      <ArticleRoute params={params} />
    </Suspense>
  );
}
