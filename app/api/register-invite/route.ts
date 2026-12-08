import { NextResponse } from "next/server";
import { registerWithInvitation } from "@/lib/server/accounts";
import { HttpError, jsonError } from "@/lib/server/access";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      token?: string;
      displayName?: string;
      username?: string;
      email?: string;
      password?: string;
      avatarPreset?: string;
    };
    if (
      !body.token ||
      !body.displayName ||
      !body.username ||
      !body.email ||
      !body.password
    ) {
      throw new HttpError(400, "Complete every field to join the group.");
    }
    const result = await registerWithInvitation({
      token: body.token,
      displayName: body.displayName,
      username: body.username,
      email: body.email,
      password: body.password,
      avatarPreset: body.avatarPreset || "halo",
      headers: request.headers,
    });
    const response = NextResponse.json({
      ok: true,
      userId: result.userId,
      groupId: result.groupId,
    });
    for (const cookie of result.headers.getSetCookie()) {
      response.headers.append("set-cookie", cookie);
    }
    return response;
  } catch (error) {
    return jsonError(error);
  }
}
