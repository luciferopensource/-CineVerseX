import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { findTitle, moviesOnly } from "@/lib/fixtures";
import { MovieDetailView } from "@/components/titles/detail-views";

export function generateStaticParams() {
  return moviesOnly.map((title) => ({ id: title.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const title = findTitle(id);
  return {
    title: title?.title ?? "Film",
    description: title?.overview.slice(0, 155),
  };
}

export default async function MoviePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const title = findTitle(id);
  if (!title || title.kind !== "movie") notFound();
  return <MovieDetailView title={title} />;
}
