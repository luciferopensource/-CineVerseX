import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { findTitle, seriesOnly } from "@/lib/fixtures";
import { SeriesDetailView } from "@/components/titles/detail-views";

export function generateStaticParams() {
  return seriesOnly.map((title) => ({ id: title.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const title = findTitle(id);
  return {
    title: title?.title ?? "Series",
    description: title?.overview.slice(0, 155),
  };
}

export default async function SeriesDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const title = findTitle(id);
  if (!title || title.kind !== "series") notFound();
  return <SeriesDetailView title={title} />;
}
