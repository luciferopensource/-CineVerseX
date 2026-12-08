import { NextResponse } from "next/server";
import { createInvitation, listInvitations } from "@/lib/server/accounts";
import { HttpError, jsonError } from "@/lib/server/access";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const invitations = await listInvitations(request.headers);
    return NextResponse.json({ invitations });
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { maxUses?: number; expiresAt?: string };
    if (!body.expiresAt) throw new HttpError(400, "Choose an expiry date.");
    const invitation = await createInvitation(request.headers, {
      maxUses: body.maxUses ?? 1,
      expiresAt: body.expiresAt,
    });
    return NextResponse.json({ invitation });
  } catch (error) {
    return jsonError(error);
  }
}
