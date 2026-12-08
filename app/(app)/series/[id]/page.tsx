import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { getMemberFromSession } from "@/lib/server/access";
import { getSharedTitle } from "@/lib/server/library";
import { getLiveTitle } from "@/lib/server/live-title";
import { getTitleExperience } from "@/lib/server/title-experience";
import type { Title } from "@/lib/types";
import { SeriesDetailView } from "@/components/titles/detail-views";

async function resolveSeries(id: string): Promise<Title | null> {
  const member = await getMemberFromSession(await headers());
  if (!member) redirect("/login");

  const shared = await getSharedTitle(member, id);
  if (shared) return shared.kind === "series" ? shared : null;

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
