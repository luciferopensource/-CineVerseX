import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { findTitle } from "@/lib/fixtures";
import { getLiveTitle } from "@/lib/server/live-title";
import { getTitleExperience } from "@/lib/server/title-experience";
import type { Title } from "@/lib/types";
import { SeriesDetailView } from "@/components/titles/detail-views";

async function resolveSeries(id: string): Promise<Title | null> {
  const local = findTitle(id);
  if (local) return local.kind === "series" ? local : null;

  const match = /^tmdb-(\d+)$/.exec(id);
  if (!match) return null;

  try {
    return await getLiveTitle("series", Number(match[1]));
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const title = await resolveSeries(id);
  return {
    title: title?.title ?? "Series",
    description: title?.overview.slice(0, 155),
  };
}

export default async function SeriesDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const title = await resolveSeries(id);
  if (!title) notFound();
  const experience = await getTitleExperience(title);
  return <SeriesDetailView title={title} experience={experience} />;
}
