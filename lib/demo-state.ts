import { currentMemberId, memberById } from "@/lib/fixtures";
import { episodeStates, memberStates } from "@/lib/fixtures/library";
import { collections, polls } from "@/lib/fixtures/polls";
import { activity, notifications, recommendations, reviews } from "@/lib/fixtures/social";
import type { DemoState } from "@/lib/types";

export const DEMO_VERSION = 4;
export const DEMO_STORAGE_KEY = "cineversex:demo-state:v4";

export function createInitialState(): DemoState {
  return structuredClone({
    version: DEMO_VERSION,
    members: memberStates,
    episodes: episodeStates,
    importedTitles: {},
    reviews,
    activity,
    polls,
    collections,
    recommendations,
    notifications,
    settings: {
      accent: "pink",
      density: 5,
      artwork: true,
      notificationPrefs: {
        activity: true,
        reviews: true,
        recommendations: true,
        polls: true,
        browserPush: false,
      },
      visibility: "group" as const,
    },
    profile: {
      displayName: memberById[currentMemberId].name,
      email: "lucifer@cineverse.local",
      bio: memberById[currentMemberId].bio,
      avatarDataUrl: null,
      avatarPreset: "halo",
    },
    collectionsCreated: 0,
  });
}

export const demoNow = new Date("2026-12-05T21:30:00+05:30");
