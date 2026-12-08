import { NextResponse } from "next/server";
import { HttpError, jsonError, requireMember } from "@/lib/server/access";
import { addTitleToGroup } from "@/lib/server/library";
import { loadStateForMember } from "@/lib/server/state";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const member = await requireMember(request.headers);
    const body = (await request.json()) as { kind?: string; tmdbId?: number };
    if ((body.kind !== "movie" && body.kind !== "series") || !body.tmdbId) {
      throw new HttpError(400, "Choose a movie or series from TMDB.");
    }
    const result = await addTitleToGroup(member, {
      kind: body.kind,
      tmdbId: Number(body.tmdbId),
    });
    const state = await loadStateForMember(member);
    return NextResponse.json({ ...result, state });
  } catch (error) {
    return jsonError(error);
  }
}
