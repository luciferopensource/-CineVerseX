import { NextResponse } from "next/server";
import { jsonError, requireMember } from "@/lib/server/access";
import { loadGroupMembers, loadStateForMember } from "@/lib/server/state";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const member = await requireMember(request.headers);
    const [state, members] = await Promise.all([
      loadStateForMember(member),
      loadGroupMembers(member.groupId),
    ]);
    return NextResponse.json({
      member: {
        id: member.userId,
        name: member.displayName,
        username: member.username,
        email: member.email,
        role: member.role,
        groupId: member.groupId,
        joinedAt: member.joinedAt,
      },
      members,
      state,
    });
  } catch (error) {
    return jsonError(error);
  }
}
