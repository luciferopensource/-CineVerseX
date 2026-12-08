import { NextResponse } from "next/server";
import { jsonError, requireMember } from "@/lib/server/access";
import { runAction } from "@/lib/server/actions";
import { loadStateForMember } from "@/lib/server/state";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const member = await requireMember(request.headers);
    const body = (await request.json()) as Record<string, unknown>;
    await runAction(member, body);
    const state = await loadStateForMember(member);
    return NextResponse.json({ ok: true, state });
  } catch (error) {
    return jsonError(error);
  }
}
