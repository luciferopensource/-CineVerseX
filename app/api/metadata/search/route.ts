import { NextResponse } from "next/server";

import {
  MetadataError,
  searchTmdb,
  searchTvdb,
  type MetadataKind,
} from "@/lib/server/metadata";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q")?.trim() ?? "";
  const provider = searchParams.get("provider") === "tvdb" ? "tvdb" : "tmdb";
  const kind: MetadataKind = searchParams.get("kind") === "series" ? "series" : "movie";

  if (query.length < 2) {
    return NextResponse.json({ error: "Enter at least two characters." }, { status: 400 });
  }
  if (query.length > 120) {
    return NextResponse.json({ error: "Search is too long." }, { status: 400 });
  }

  try {
    const results =
      provider === "tvdb" ? await searchTvdb(query) : await searchTmdb(query, kind);

    return NextResponse.json(
      { provider, kind: provider === "tvdb" ? "series" : kind, query, results },
      { headers: { "cache-control": "private, max-age=300" } },
    );
  } catch (error) {
    console.error(
      "[api/metadata/search]",
      error instanceof MetadataError ? `${error.provider}: ${error.message}` : error,
    );

    const status = error instanceof MetadataError ? error.status : 502;
    const message =
      status === 503
        ? "Metadata provider is not configured."
        : status === 400
          ? "Invalid search."
          : "Metadata provider unavailable.";

    return NextResponse.json({ error: message }, { status });
  }
}
