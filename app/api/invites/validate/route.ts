import { NextResponse } from "next/server";
import { validateInvitation } from "@/lib/server/accounts";
import { HttpError, jsonError } from "@/lib/server/access";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { token?: string };
    if (!body.token) throw new HttpError(400, "Enter an invitation token.");
    const invitation = await validateInvitation(body.token);
    const now = new Date().toISOString();
    const valid = Boolean(
      invitation &&
        !invitation.revoked_at &&
        invitation.redeemed_count < invitation.max_uses &&
        invitation.expires_at > now,
    );
    return NextResponse.json({
      valid,
      expiresAt: invitation?.expires_at ?? null,
    });
  } catch (error) {
    return jsonError(error);
  }
}
