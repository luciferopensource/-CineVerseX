import { toNextJsHandler } from "better-auth/next-js";
import { getAuth } from "@/lib/server/auth";

const handler = async (request: Request) => {
  try {
    const auth = await getAuth();
    return await auth.handler(request);
  } catch (error) {
    console.error("[CineVerseX auth]", error);
    return Response.json({ error: "Authentication is temporarily unavailable." }, { status: 500 });
  }
};

export const { GET, POST, PATCH, PUT, DELETE } = toNextJsHandler(handler);
