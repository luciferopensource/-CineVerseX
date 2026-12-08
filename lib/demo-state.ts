import type { DemoState } from "@/lib/types";

export const DEMO_VERSION = 5;
export const DEMO_STORAGE_KEY = "cineversex:demo-state:v5";

export function createInitialState(): DemoState {
  return {
    version: DEMO_VERSION,
    members: {},
    episodes: {},
    importedTitles: {},
    reviews: [],
    activity: [],
    polls: [],
    collections: [],
    recommendations: [],
    notifications: [],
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
      visibility: "group",
    },
    profile: {
      displayName: "",
      email: "",
      bio: "",
      avatarDataUrl: null,
      avatarPreset: "halo",
    },
    collectionsCreated: 0,
  };
}

export const demoNow = new Date();
