"use client";

import { useEffect, useState } from "react";
import { ageLabel, formatDate } from "@/lib/format";

/**
 * Renders an absolute date on the server and swaps to a relative label after
 * mount, so the markup is identical on both sides of hydration.
 */
export function RelativeTime({ iso, className }: { iso: string; className?: string }) {
  const [label, setLabel] = useState<string | null>(null);

  useEffect(() => {
    // A relative label can only be computed on the client; the server renders the
    // absolute date, so both sides start with identical markup.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLabel(ageLabel(iso, new Date()));
  }, [iso]);

  return (
    <time dateTime={iso} title={formatDate(iso)} className={className}>
      {label ?? formatDate(iso)}
    </time>
  );
}
