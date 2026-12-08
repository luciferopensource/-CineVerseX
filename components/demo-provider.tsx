"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createInitialState } from "@/lib/demo-state";
import { syncRuntimeCatalog } from "@/lib/fixtures";
import type {
  ActivityEvent,
  AppNotification,
  Collection,
  DemoProfile,
  DemoSettings,
  DemoState,
  Member,
  MemberId,
  MemberTitleState,
  Poll,
  Recommendation,
  Review,
  Title,
} from "@/lib/types";

export type SessionMember = {
  id: string;
  name: string;
  username: string;
  email: string;
  role: "owner" | "member";
  groupId: string;
  joinedAt: string;
};

interface DemoContextValue {
  state: DemoState;
  hydrated: boolean;
  currentMemberId: MemberId;
  members: Member[];
  sessionMember: SessionMember;
  refresh: () => Promise<void>;
  importTitle: (title: Title) => Promise<void>;
  setWatched: (titleId: string, watched: boolean) => void;
  toggleWatchlist: (titleId: string) => void;
  setRating: (titleId: string, rating: number) => void;
  toggleFavourite: (titleId: string) => void;
  toggleEpisode: (titleId: string, season: number, episode: number) => void;
  setSeasonWatched: (titleId: string, season: number, watched: boolean) => void;
  addReview: (input: {
    titleId: string;
    rating: number;
    body: string;
    title?: string;
    spoiler?: boolean;
  }) => void;
  updateReview: (
    reviewId: string,
    input: { rating?: number; body?: string; title?: string; spoiler?: boolean },
  ) => void;
  deleteReview: (reviewId: string) => void;
  toggleReviewLike: (reviewId: string) => void;
  votePoll: (pollId: string, optionId: string) => void;
  createPoll: (input: { question: string; titleIds: string[]; closesAt: string }) => void;
  createCollection: (input: { name: string; description: string; titleIds: string[] }) => void;
  addRecommendation: (input: { to: MemberId; titleId: string; note: string }) => void;
  respondRecommendation: (id: string, status: "accepted" | "seen") => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  updateSettings: (patch: Partial<DemoSettings>) => void;
  updateNotificationPrefs: (patch: Partial<DemoSettings["notificationPrefs"]>) => void;
  updateProfile: (patch: Partial<DemoState["profile"]>) => void;
  resetDemo: () => void;
}

const DemoContext = createContext<DemoContextValue | null>(null);

function memberFromSession(session: SessionMember): Member {
  return {
    id: session.id,
    name: session.name,
    handle: session.username,
    role: session.role,
    joinedAt: session.joinedAt,
    bio: "",
    avatar: {
      motif: "halo",
      bg: "#201421",
      fg: "#f4e7ef",
      accent: "#ff5fa8",
      align: "center",
    },
    favouriteGenres: [],
  };
}

function initialStateFor(session: SessionMember): DemoState {
  return {
    ...createInitialState(),
    members: { [session.id]: {} },
    episodes: { [session.id]: {} },
    profile: {
      displayName: session.name,
      email: session.email,
      bio: "",
      avatarDataUrl: null,
      avatarPreset: "halo",
    },
  };
}

function allEpisodeKeys(title: Title): string[] {
  return (
    title.seasons?.flatMap((season) =>
      season.episodes.map((episode) => `${season.number}:${episode.number}`),
    ) ?? []
  );
}

function patchStatus(
  state: DemoState,
  memberId: MemberId,
  titleId: string,
  patch: Partial<MemberTitleState>,
): DemoState {
  const forMember = { ...(state.members[memberId] ?? {}) };
  const previous = forMember[titleId] ?? { status: "none" as const, rating: 0 };
  forMember[titleId] = { ...previous, ...patch };
  return { ...state, members: { ...state.members, [memberId]: forMember } };
}

function patchEpisodes(
  state: DemoState,
  memberId: MemberId,
  titleId: string,
  keys: string[],
): DemoState {
  const forMember = { ...(state.episodes[memberId] ?? {}) };
  forMember[titleId] = keys;
  return { ...state, episodes: { ...state.episodes, [memberId]: forMember } };
}

function event(
  memberId: MemberId,
  kind: ActivityEvent["kind"],
  detail: string,
  titleId?: string,
): ActivityEvent {
  return {
    id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    memberId,
    kind,
    detail,
    titleId,
    createdAt: new Date().toISOString(),
  };
}

export function DemoProvider({
  children,
  initialMember,
}: {
  children: ReactNode;
  initialMember: SessionMember;
}) {
  const [state, setState] = useState<DemoState>(() => initialStateFor(initialMember));
  const [members, setMembers] = useState<Member[]>(() => [memberFromSession(initialMember)]);
  const [currentMemberId, setCurrentMemberId] = useState<MemberId>(initialMember.id);
  const [hydrated, setHydrated] = useState(false);
  const stateRef = useRef(state);
  const membersRef = useRef(members);
  const titlePromises = useRef(new Map<string, Promise<void>>());

  useEffect(() => {
    stateRef.current = state;
    membersRef.current = members;
  }, [state, members]);

  const applyState = useCallback((next: DemoState, nextMembers?: Member[], nextMemberId?: MemberId) => {
    const memberList = nextMembers ?? membersRef.current;
    const activeId = nextMemberId ?? currentMemberId;
    stateRef.current = next;
    setState(next);
    setMembers(memberList);
    setCurrentMemberId(activeId);
    syncRuntimeCatalog({
      members: memberList,
      titles: Object.values(next.importedTitles),
      currentMemberId: activeId,
    });
  }, [currentMemberId]);

  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/state", { cache: "no-store" });
      if (!response.ok) throw new Error("state-unavailable");
      const body = (await response.json()) as {
        member: SessionMember;
        members: Member[];
        state: DemoState;
      };
      applyState(body.state, body.members, body.member.id);
    } catch {
      // The route guard handles a missing session; this call must never replace
      // real data with a fixture.
      applyState(initialStateFor(initialMember), membersRef.current, initialMember.id);
    } finally {
      setHydrated(true);
    }
  }, [applyState, initialMember]);

  useEffect(() => {
    // Retire known CineVerseX demo keys narrowly. The production state lives in
    // D1; an old browser snapshot must never hydrate the app again.
    try {
      for (const key of [
        "cineversex:demo-state:v4",
        "cineversex:demo-state:v3",
        "cineversex:demo-state:v2",
        "cineversex:demo-state:v1",
      ]) {
        window.localStorage.removeItem(key);
      }
    } catch {
      // Storage can be unavailable in private mode; it is not a dependency.
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  useEffect(() => {
    document.documentElement.dataset.accent = state.settings.accent;
  }, [state.settings.accent]);

  const ensureTitle = useCallback(
    async (titleId: string) => {
      if (stateRef.current.importedTitles[titleId]) return;
      const pending = titlePromises.current.get(titleId);
      if (pending) {
        await pending;
        return;
      }
      const match = /^tmdb-(\d+)$/.exec(titleId);
      if (!match) return;
      const kind = window.location.pathname.startsWith("/series") ? "series" : "movie";
      const promise = (async () => {
        const response = await fetch("/api/titles", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ kind, tmdbId: Number(match[1]) }),
        });
        const body = (await response.json()) as { state?: DemoState; error?: string };
        if (!response.ok) throw new Error(body.error ?? "Could not add that title.");
        if (body.state) applyState(body.state);
      })().finally(() => {
        titlePromises.current.delete(titleId);
      });
      titlePromises.current.set(titleId, promise);
      await promise;
    },
    [applyState],
  );

  const mutate = useCallback(
    async (action: Record<string, unknown>, optimistic?: (previous: DemoState) => DemoState) => {
      const titleId = typeof action.titleId === "string" ? action.titleId : null;
      try {
        if (titleId) await ensureTitle(titleId);
        const previous = stateRef.current;
        if (optimistic) {
          const next = optimistic(previous);
          stateRef.current = next;
          setState(next);
        }
        const response = await fetch("/api/actions", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(action),
        });
        const body = (await response.json()) as { state?: DemoState; error?: string };
        if (!response.ok) throw new Error(body.error ?? "The action failed.");
        if (body.state) applyState(body.state);
      } catch {
        // Re-read from the server so the optimistic state cannot become a fake
        // success. If the read fails too, the visible state remains unchanged.
        void load();
      }
    },
    [applyState, ensureTitle, load],
  );

  const importTitle = useCallback(
    async (title: Title) => {
      if (stateRef.current.importedTitles[title.id]) return;
      const optimistic = {
        ...stateRef.current,
        importedTitles: { ...stateRef.current.importedTitles, [title.id]: title },
      };
      applyState(optimistic);
      if (!title.tmdbId) return;
      const promise = (async () => {
        const response = await fetch("/api/titles", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ kind: title.kind, tmdbId: title.tmdbId }),
        });
        const body = (await response.json()) as { state?: DemoState; error?: string };
        if (!response.ok) throw new Error(body.error ?? "Could not add that title.");
        if (body.state) applyState(body.state);
      })();
      titlePromises.current.set(title.id, promise);
      try {
        await promise;
      } finally {
        titlePromises.current.delete(title.id);
      }
    },
    [applyState],
  );

  const setWatched = useCallback(
    (titleId: string, watched: boolean) => {
      const title = stateRef.current.importedTitles[titleId];
      void mutate(
        { type: "watched", titleId, watched },
        (prev) => {
          if (!title) return prev;
          const keys = title.kind === "series" ? allEpisodeKeys(title) : [];
          let next = patchStatus(prev, currentMemberId, titleId, {
            status: watched ? "watched" : "none",
            watchedAt: watched ? new Date().toISOString().slice(0, 10) : undefined,
          });
          next = patchEpisodes(next, currentMemberId, titleId, watched ? keys : []);
          if (!watched) return next;
          return {
            ...next,
            activity: [event(currentMemberId, "watched", `marked ${title.title} as watched`, titleId), ...next.activity],
          };
        },
      );
    },
    [currentMemberId, mutate],
  );

  const toggleWatchlist = useCallback(
    (titleId: string) => {
      const title = stateRef.current.importedTitles[titleId];
      const current = stateRef.current.members[currentMemberId]?.[titleId];
      const queued = current?.status !== "watchlist";
      void mutate(
        { type: "watchlist", titleId, queued },
        (prev) => {
          if (!title) return prev;
          return patchStatus(prev, currentMemberId, titleId, {
            status: queued ? "watchlist" : "none",
          });
        },
      );
    },
    [currentMemberId, mutate],
  );

  const setRating = useCallback(
    (titleId: string, rating: number) => {
      const value = Math.max(0, Math.min(5, Math.round(rating)));
      const title = stateRef.current.importedTitles[titleId];
      void mutate(
        { type: "rating", titleId, rating: value },
        (prev) => {
          if (!title) return prev;
          const previous = prev.members[currentMemberId]?.[titleId];
          const status =
            value === 0
              ? "none"
              : previous?.status === "watching" || previous?.status === "watched"
                ? previous.status
                : "watched";
          return patchStatus(prev, currentMemberId, titleId, {
            rating: value,
            status,
            watchedAt: status === "watched" ? new Date().toISOString().slice(0, 10) : undefined,
          });
        },
      );
    },
    [currentMemberId, mutate],
  );

  const toggleFavourite = useCallback(
    (titleId: string) => {
      const current = stateRef.current.members[currentMemberId]?.[titleId];
      void mutate(
        { type: "favourite", titleId, favourite: !current?.favourite },
        (prev) =>
          patchStatus(prev, currentMemberId, titleId, { favourite: !current?.favourite }),
      );
    },
    [currentMemberId, mutate],
  );

  const toggleEpisode = useCallback(
    (titleId: string, season: number, episode: number) => {
      const title = stateRef.current.importedTitles[titleId];
      if (!title) return;
      const key = `${season}:${episode}`;
      void mutate(
        { type: "episode", titleId, season, episode },
        (prev) => {
          const current = new Set(prev.episodes[currentMemberId]?.[titleId] ?? []);
          if (current.has(key)) current.delete(key);
          else current.add(key);
          const keys = [...current];
          const total = allEpisodeKeys(title).length;
          const status: MemberTitleState["status"] =
            keys.length === total && total > 0
              ? "watched"
              : keys.length > 0
                ? "watching"
                : "none";
          return patchStatus(
            patchEpisodes(prev, currentMemberId, titleId, keys),
            currentMemberId,
            titleId,
            { status },
          );
        },
      );
    },
    [currentMemberId, mutate],
  );

  const setSeasonWatched = useCallback(
    (titleId: string, seasonNumber: number, watched: boolean) => {
      const title = stateRef.current.importedTitles[titleId];
      const season = title?.seasons?.find((entry) => entry.number === seasonNumber);
      if (!title || !season) return;
      void mutate(
        { type: "season", titleId, season: seasonNumber, watched },
        (prev) => {
          const current = new Set(prev.episodes[currentMemberId]?.[titleId] ?? []);
          for (const episode of season.episodes) {
            const key = `${season.number}:${episode.number}`;
            if (watched) current.add(key);
            else current.delete(key);
          }
          const keys = [...current];
          const total = allEpisodeKeys(title).length;
          return patchStatus(
            patchEpisodes(prev, currentMemberId, titleId, keys),
            currentMemberId,
            titleId,
            {
              status:
                keys.length === total && total > 0
                  ? "watched"
                  : keys.length > 0
                    ? "watching"
                    : "none",
            },
          );
        },
      );
    },
    [currentMemberId, mutate],
  );

  const addReview = useCallback(
    (input: { titleId: string; rating: number; body: string; title?: string; spoiler?: boolean }) => {
      const title = stateRef.current.importedTitles[input.titleId];
      if (!title || !input.body.trim()) return;
      const temp: Review = {
        id: `pending-${Date.now()}`,
        memberId: currentMemberId,
        titleId: input.titleId,
        rating: input.rating,
        title: input.title?.trim() || undefined,
        body: input.body.trim(),
        createdAt: new Date().toISOString(),
        likes: 0,
        likedBy: [],
        spoiler: Boolean(input.spoiler),
      };
      void mutate(
        {
          type: "review.create",
          titleId: input.titleId,
          rating: input.rating,
          headline: input.title,
          body: input.body,
          spoiler: input.spoiler,
        },
        (prev) => ({
          ...prev,
          reviews: [temp, ...prev.reviews.filter((entry) => !(entry.memberId === currentMemberId && entry.titleId === input.titleId))],
          members: {
            ...prev.members,
            [currentMemberId]: {
              ...(prev.members[currentMemberId] ?? {}),
              [input.titleId]: {
                ...(prev.members[currentMemberId]?.[input.titleId] ?? { status: "watched", rating: 0 }),
                rating: input.rating,
                status: "watched",
              },
            },
          },
        }),
      );
    },
    [currentMemberId, mutate],
  );

  const updateReview = useCallback(
    (reviewId: string, input: { rating?: number; body?: string; title?: string; spoiler?: boolean }) => {
      void mutate(
        { type: "review.update", reviewId, ...input },
        (prev) => ({
          ...prev,
          reviews: prev.reviews.map((review) =>
            review.id === reviewId && review.memberId === currentMemberId
              ? {
                  ...review,
                  rating: input.rating ?? review.rating,
                  title: input.title ?? review.title,
                  body: input.body ?? review.body,
                  spoiler: input.spoiler ?? review.spoiler,
                  updatedAt: new Date().toISOString(),
                }
              : review,
          ),
        }),
      );
    },
    [currentMemberId, mutate],
  );

  const deleteReview = useCallback(
    (reviewId: string) => {
      void mutate(
        { type: "review.delete", reviewId },
        (prev) => ({
          ...prev,
          reviews: prev.reviews.filter(
            (review) => review.id !== reviewId || review.memberId !== currentMemberId,
          ),
        }),
      );
    },
    [currentMemberId, mutate],
  );

  const toggleReviewLike = useCallback(
    (reviewId: string) => {
      void mutate(
        { type: "review.like", reviewId },
        (prev) => ({
          ...prev,
          reviews: prev.reviews.map((review) => {
            if (review.id !== reviewId) return review;
            const likedBy = review.likedBy ?? [];
            const liked = likedBy.includes(currentMemberId);
            return {
              ...review,
              likedBy: liked
                ? likedBy.filter((member) => member !== currentMemberId)
                : [...likedBy, currentMemberId],
              likes: Math.max(0, review.likes + (liked ? -1 : 1)),
            };
          }),
        }),
      );
    },
    [currentMemberId, mutate],
  );

  const votePoll = useCallback(
    (pollId: string, optionId: string) => {
      const poll = stateRef.current.polls.find((entry) => entry.id === pollId);
      if (!poll) return;
      void mutate(
        { type: "poll.vote", titleId: poll.options.find((option) => option.id === optionId)?.titleId, optionId },
        (prev) => ({
          ...prev,
          polls: prev.polls.map((entry) =>
            entry.id === pollId
              ? { ...entry, votes: { ...entry.votes, [currentMemberId]: optionId } }
              : entry,
          ),
        }),
      );
    },
    [currentMemberId, mutate],
  );

  const createPoll = useCallback(
    (input: { question: string; titleIds: string[]; closesAt: string }) => {
      if (!input.question.trim() || input.titleIds.length < 2) return;
      const options = input.titleIds.map((titleId, index) => ({
        id: `pending-${Date.now()}-${index}`,
        titleId,
      }));
      const poll: Poll = {
        id: `pending-${Date.now()}`,
        question: input.question.trim(),
        createdBy: currentMemberId,
        closesAt: input.closesAt,
        createdAt: new Date().toISOString(),
        options,
        votes: {},
      };
      void mutate(
        { type: "poll.create", ...input },
        (prev) => ({ ...prev, polls: [poll, ...prev.polls] }),
      );
    },
    [currentMemberId, mutate],
  );

  const createCollection = useCallback(
    (input: { name: string; description: string; titleIds: string[] }) => {
      if (!input.name.trim()) return;
      const collection: Collection = {
        id: `pending-${Date.now()}`,
        name: input.name.trim(),
        description: input.description.trim(),
        ownerId: currentMemberId,
        titleIds: input.titleIds,
        createdAt: new Date().toISOString(),
      };
      void mutate(
        { type: "collection.create", ...input },
        (prev) => ({
          ...prev,
          collections: [collection, ...prev.collections],
          collectionsCreated: prev.collectionsCreated + 1,
        }),
      );
    },
    [currentMemberId, mutate],
  );

  const addRecommendation = useCallback(
    (input: { to: MemberId; titleId: string; note: string }) => {
      if (input.to === currentMemberId) return;
      const recommendation: Recommendation = {
        id: `pending-${Date.now()}`,
        from: currentMemberId,
        to: input.to,
        titleId: input.titleId,
        note: input.note.trim(),
        createdAt: new Date().toISOString(),
        status: "pending",
      };
      void mutate(
        { type: "recommendation.create", ...input },
        (prev) => ({ ...prev, recommendations: [recommendation, ...prev.recommendations] }),
      );
    },
    [currentMemberId, mutate],
  );

  const respondRecommendation = useCallback(
    (id: string, status: "accepted" | "seen") => {
      void mutate(
        { type: "recommendation.respond", recommendationId: id, status },
        (prev) => ({
          ...prev,
          recommendations: prev.recommendations.map((entry) =>
            entry.id === id ? { ...entry, status } : entry,
          ),
        }),
      );
    },
    [mutate],
  );

  const markNotificationRead = useCallback(
    (id: string) => {
      void mutate(
        { type: "notifications.read", notificationId: id },
        (prev) => ({
          ...prev,
          notifications: prev.notifications.map((entry) =>
            entry.id === id ? { ...entry, read: true } : entry,
          ),
        }),
      );
    },
    [mutate],
  );

  const markAllNotificationsRead = useCallback(() => {
    void mutate(
      { type: "notifications.read-all" },
      (prev) => ({
        ...prev,
        notifications: prev.notifications.map((entry) => ({ ...entry, read: true })),
      }),
    );
  }, [mutate]);

  const updateSettings = useCallback(
    (patch: Partial<DemoSettings>) => {
      const next = { ...stateRef.current.settings, ...patch };
      void mutate(
        { type: "settings.update", settings: next },
        (prev) => ({ ...prev, settings: next }),
      );
    },
    [mutate],
  );

  const updateNotificationPrefs = useCallback(
    (patch: Partial<DemoSettings["notificationPrefs"]>) => {
      const next = {
        ...stateRef.current.settings,
        notificationPrefs: { ...stateRef.current.settings.notificationPrefs, ...patch },
      };
      void mutate(
        { type: "settings.update", settings: next },
        (prev) => ({ ...prev, settings: next }),
      );
    },
    [mutate],
  );

  const updateProfile = useCallback(
    (patch: Partial<DemoProfile>) => {
      const profile = { ...stateRef.current.profile, ...patch };
      void mutate(
        {
          type: "profile.update",
          displayName: patch.displayName,
          bio: patch.bio,
          avatarPreset: patch.avatarPreset,
        },
        (prev) => ({ ...prev, profile }),
      );
    },
    [mutate],
  );

  const resetDemo = useCallback(() => {
    void load();
  }, [load]);

  const value = useMemo<DemoContextValue>(
    () => ({
      state,
      hydrated,
      currentMemberId,
      members,
      sessionMember: initialMember,
      refresh: load,
      importTitle,
      setWatched,
      toggleWatchlist,
      setRating,
      toggleFavourite,
      toggleEpisode,
      setSeasonWatched,
      addReview,
      updateReview,
      deleteReview,
      toggleReviewLike,
      votePoll,
      createPoll,
      createCollection,
      addRecommendation,
      respondRecommendation,
      markNotificationRead,
      markAllNotificationsRead,
      updateSettings,
      updateNotificationPrefs,
      updateProfile,
      resetDemo,
    }),
    [
      state,
      hydrated,
      currentMemberId,
      members,
      initialMember,
      load,
      importTitle,
      setWatched,
      toggleWatchlist,
      setRating,
      toggleFavourite,
      toggleEpisode,
      setSeasonWatched,
      addReview,
      updateReview,
      deleteReview,
      toggleReviewLike,
      votePoll,
      createPoll,
      createCollection,
      addRecommendation,
      respondRecommendation,
      markNotificationRead,
      markAllNotificationsRead,
      updateSettings,
      updateNotificationPrefs,
      updateProfile,
      resetDemo,
    ],
  );

  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}

export function useDemo(): DemoContextValue {
  const context = useContext(DemoContext);
  if (!context) throw new Error("useDemo must be used inside <DemoProvider>");
  return context;
}

export function useDemoMember() {
  const { currentMemberId } = useDemo();
  return currentMemberId;
}

export type { AppNotification };
