import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { findTitle } from "@/lib/fixtures";
import { getLiveTitle } from "@/lib/server/live-title";
import { getTitleExperience } from "@/lib/server/title-experience";
import type { Title } from "@/lib/types";
import { MovieDetailView } from "@/components/titles/detail-views";

async function resolveMovie(id: string): Promise<Title | null> {
  const local = findTitle(id);
  if (local) return local.kind === "movie" ? local : null;

  const match = /^tmdb-(\d+)$/.exec(id);
  if (!match) return null;

  try {
    return await getLiveTitle("movie", Number(match[1]));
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
  const title = await resolveMovie(id);
  return {
    title: title?.title ?? "Film",
    description: title?.overview.slice(0, 155),
  };
}

export default async function MoviePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const title = await resolveMovie(id);
  if (!title) notFound();
  const experience = await getTitleExperience(title);
  return <MovieDetailView title={title} experience={experience} />;
}
