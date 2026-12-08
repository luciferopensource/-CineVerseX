import { NextResponse } from "next/server";
import { revokeInvitation } from "@/lib/server/accounts";
import { jsonError } from "@/lib/server/access";

export const dynamic = "force-dynamic";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    await revokeInvitation(request.headers, id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
