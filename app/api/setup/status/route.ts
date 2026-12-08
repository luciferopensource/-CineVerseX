import { NextResponse } from "next/server";
import { getBootstrapStatus } from "@/lib/server/accounts";
import { jsonError } from "@/lib/server/access";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const status = await getBootstrapStatus();
    return NextResponse.json({ complete: status.complete });
  } catch (error) {
    return jsonError(error);
  }
}
