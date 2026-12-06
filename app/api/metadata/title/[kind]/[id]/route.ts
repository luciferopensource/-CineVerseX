import { NextResponse } from "next/server";

import {
  MetadataError,
  getOmdbRatings,
  getTmdbTitle,
  type MetadataKind,
} from "@/lib/server/metadata";

type RouteContext = { params: Promise<{ kind: string; id: string }> };

export async function GET(_request: Request, { params }: RouteContext) {
  const { kind: rawKind, id: rawId } = await params;
  if (rawKind !== "movie" && rawKind !== "series") {
    return NextResponse.json({ error: "Unknown title kind." }, { status: 404 });
  }

  const tmdbId = Number(rawId);
  if (!Number.isInteger(tmdbId) || tmdbId <= 0) {
    return NextResponse.json({ error: "Invalid title id." }, { status: 400 });
  }

  const kind = rawKind as MetadataKind;

  try {
    const title = await getTmdbTitle(tmdbId, kind);

    let omdb = null;
    if (title.imdbId) {
      try {
        omdb = await getOmdbRatings(title.imdbId);
      } catch (error) {
        // A ratings outage must not take the whole title response down.
        console.error(
          "[api/metadata/title] OMDb",
          error instanceof MetadataError ? error.message : error,
        );
      }
    }

    return NextResponse.json(
      { title, omdb },
      { headers: { "cache-control": "private, max-age=1800" } },
    );
  } catch (error) {
    console.error(
      "[api/metadata/title]",
      error instanceof MetadataError ? `${error.provider}: ${error.message}` : error,
    );

    const status = error instanceof MetadataError ? error.status : 502;
    const message =
      status === 503
        ? "Metadata provider is not configured."
        : status === 404
          ? "Title not found."
          : "Metadata provider unavailable.";

    return NextResponse.json({ error: message }, { status });
  }
}
