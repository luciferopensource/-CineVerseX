import { members, titleById, titles } from "@/lib/fixtures";
import type { MemberId } from "@/lib/types";
import {
  ServiceNotConfiguredError,
  type ServiceContainer,
} from "./types";

/**
 * Read-only fixture implementation of the service contracts.
 *
 * It exists so the UI and the eventual API have the same vocabulary. The
 * interactive demo does not use these objects — it uses the local demo store
 * (`components/demo-provider.tsx`) — and every write throws, so no screen can
 * accidentally claim data was persisted.
 */
export function createFixtureServices(): ServiceContainer {
  const notConfigured = (operation: string): never => {
    throw new ServiceNotConfiguredError(operation);
  };

  return {
    auth: {
      getSession: async () => null,
      signIn: async () => notConfigured("signIn"),
      signOut: async () => notConfigured("signOut"),
      redeemInvite: async () => notConfigured("redeemInvite"),
    },
    users: {
      list: async () => members,
      get: async (id: MemberId) => members.find((member) => member.id === id) ?? null,
      updateProfile: async () => notConfigured("users.updateProfile"),
    },
    titles: {
      list: async (filters) =>
        titles.filter(
          (title) =>
            (!filters?.kind || title.kind === filters.kind) &&
            (!filters?.genre || title.genres.includes(filters.genre)) &&
            (!filters?.minImdb || title.imdb >= filters.minImdb) &&
            (!filters?.query ||
              `${title.title} ${title.overview}`.toLowerCase().includes(filters.query.toLowerCase())),
        ),
      get: async (id) => titleById[id] ?? null,
      search: async (query, filters) =>
        titles.filter(
          (title) =>
            (!filters?.kind || title.kind === filters.kind) &&
            `${title.title} ${[...title.cast, title.director ?? "", ...(title.creators ?? [])].join(" ")}`
              .toLowerCase()
              .includes(query.toLowerCase()),
        ),
      refreshFromProviders: async () => notConfigured("titles.refreshFromProviders"),
    },
    library: {
      get: async () => notConfigured("library.get"),
      setWatched: async () => notConfigured("library.setWatched"),
      setRating: async () => notConfigured("library.setRating"),
      setWatchlist: async () => notConfigured("library.setWatchlist"),
      toggleEpisode: async () => notConfigured("library.toggleEpisode"),
    },
    reviews: {
      listForTitle: async () => notConfigured("reviews.listForTitle"),
      listForMember: async () => notConfigured("reviews.listForMember"),
      create: async () => notConfigured("reviews.create"),
      remove: async () => notConfigured("reviews.remove"),
    },
    recommendations: {
      listForMember: async () => notConfigured("recommendations.listForMember"),
      create: async () => notConfigured("recommendations.create"),
      respond: async () => notConfigured("recommendations.respond"),
    },
    notifications: {
      list: async () => notConfigured("notifications.list"),
      markRead: async () => notConfigured("notifications.markRead"),
      markAllRead: async () => notConfigured("notifications.markAllRead"),
      subscribePush: async () => notConfigured("notifications.subscribePush"),
    },
    polls: {
      list: async () => notConfigured("polls.list"),
      create: async () => notConfigured("polls.create"),
      vote: async () => notConfigured("polls.vote"),
    },
    collections: {
      list: async () => notConfigured("collections.list"),
      create: async () => notConfigured("collections.create"),
      update: async () => notConfigured("collections.update"),
      remove: async () => notConfigured("collections.remove"),
    },
  };
}
