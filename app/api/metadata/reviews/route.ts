import { NextResponse } from "next/server";

import { MetadataError, getTmdbReviews } from "@/lib/server/metadata";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const kind = searchParams.get("kind") === "series" ? "series" : "movie";
  const tmdbId = Number(searchParams.get("id"));
  const page = Math.max(1, Math.min(50, Number(searchParams.get("page") ?? 1) || 1));

  if (!Number.isInteger(tmdbId) || tmdbId <= 0) {
    return NextResponse.json({ error: "Invalid title id." }, { status: 400 });
  }

  try {
    const reviews = await getTmdbReviews(tmdbId, kind, page);
    return NextResponse.json(reviews, {
      headers: { "cache-control": "private, max-age=1800" },
    });
  } catch (error) {
    console.error(
      "[api/metadata/reviews]",
      error instanceof MetadataError ? error.message : error,
    );
    const status = error instanceof MetadataError ? error.status : 502;
    return NextResponse.json(
      { error: status === 503 ? "TMDB is not configured." : "Reviews are unavailable." },
      { status },
    );
  }
}
