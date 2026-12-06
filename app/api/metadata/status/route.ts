import { headers } from "next/headers";
import { NextResponse } from "next/server";

import { metadataConfigured, requiredServerEnv } from "@/lib/server/metadata";

/**
 * Reports which providers have credentials on the server. It never returns a
 * key, and the request-time `headers()` call keeps the answer fresh instead of
 * freezing the build-time environment into a static response.
 */
export async function GET() {
  await headers();
  const configured = metadataConfigured();

  return NextResponse.json(
    {
      configured,
      ready: Object.values(configured).every(Boolean),
      requiredEnv: requiredServerEnv,
      checkedAt: new Date().toISOString(),
    },
    { headers: { "cache-control": "no-store" } },
  );
}
