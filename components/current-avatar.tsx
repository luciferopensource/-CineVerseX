"use client";

import { memberById } from "@/lib/fixtures";
import { useDemo } from "@/components/demo-provider";
import { MemberAvatar } from "@/components/ui-kit";

export function CurrentAvatar({
  size = "md",
  className,
}: {
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  className?: string;
}) {
  const { state, currentMemberId } = useDemo();
  const member = memberById[currentMemberId];
  return (
    <MemberAvatar
      member={member}
      size={size}
      src={state.profile.avatarDataUrl}
      className={className}
    />
  );
}
