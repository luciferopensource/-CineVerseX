import type { Artwork } from "@/lib/types";

export interface AvatarPreset {
  id: string;
  label: string;
  artwork: Artwork;
}

export const avatarPresets: AvatarPreset[] = [
  {
    id: "halo",
    label: "Halo",
    artwork: { motif: "halo", bg: "#2a1020", fg: "#ffe8f2", accent: "#ff5fa8", align: "center" },
  },
  {
    id: "arch",
    label: "Arch",
    artwork: { motif: "arch", bg: "#10202a", fg: "#e8f4ff", accent: "#7ad7f0", align: "center" },
  },
  {
    id: "orbit",
    label: "Orbit",
    artwork: { motif: "orbit", bg: "#231a0d", fg: "#fff1cf", accent: "#e8c37a", align: "center" },
  },
  {
    id: "sun",
    label: "Sun",
    artwork: { motif: "sun", bg: "#1b0f08", fg: "#f3d9a4", accent: "#e2703a", align: "center" },
  },
  {
    id: "flame",
    label: "Flame",
    artwork: { motif: "flame", bg: "#0f2427", fg: "#f2e3c6", accent: "#e05a3a", align: "center" },
  },
  {
    id: "grid",
    label: "Grid",
    artwork: { motif: "grid", bg: "#12233a", fg: "#e7f0fa", accent: "#b8b3ff", align: "center" },
  },
  {
    id: "wave",
    label: "Wave",
    artwork: { motif: "wave", bg: "#12313d", fg: "#f9e7e2", accent: "#f28c8c", align: "center" },
  },
  {
    id: "eye",
    label: "Eye",
    artwork: { motif: "eye", bg: "#0d2b2a", fg: "#ffe8f2", accent: "#ff4f9a", align: "center" },
  },
];

export const avatarPresetById = Object.fromEntries(
  avatarPresets.map((preset) => [preset.id, preset]),
) as Record<string, AvatarPreset>;
