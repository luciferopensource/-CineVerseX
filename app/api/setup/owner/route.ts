import { NextResponse } from "next/server";
import { bootstrapOwner } from "@/lib/server/accounts";
import { jsonError, HttpError } from "@/lib/server/access";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      secret?: string;
      displayName?: string;
      username?: string;
      email?: string;
      password?: string;
    };
    if (
      !body.secret ||
      !body.displayName ||
      !body.username ||
      !body.email ||
      !body.password
    ) {
      throw new HttpError(400, "Complete every field to create the owner account.");
    }
    const result = await bootstrapOwner({
      secret: body.secret,
      displayName: body.displayName,
      username: body.username,
      email: body.email,
      password: body.password,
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
