"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { titleById, currentMemberId as seedMemberId } from "@/lib/fixtures";
import { createInitialState, DEMO_STORAGE_KEY, DEMO_VERSION } from "@/lib/demo-state";
import type {
  ActivityEvent,
  DemoSettings,
  DemoState,
  MemberId,
  MemberTitleState,
  Title,
} from "@/lib/types";

interface DemoContextValue {
  state: DemoState;
  hydrated: boolean;
  currentMemberId: MemberId;
  importTitle: (title: Title) => void;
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

function allEpisodeKeys(title: Title): string[] {
  return (
    title.seasons?.flatMap((season) =>
      season.episodes.map((episode) => `${season.number}:${episode.number}`),
    ) ?? []
  );
}

function resolveTitle(state: DemoState, titleId: string): Title | undefined {
  return titleById[titleId] ?? state.importedTitles?.[titleId];
}

function makeEvent(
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

function withEvent(state: DemoState, event: ActivityEvent): DemoState {
  return { ...state, activity: [event, ...state.activity].slice(0, 80) };
}

function patchMemberState(
  state: DemoState,
  titleId: string,
  patch: Partial<MemberTitleState>,
): DemoState {
  const forMember = { ...(state.members[currentMemberIdSeed] ?? {}) };
  const previous = forMember[titleId] ?? { status: "none" as const, rating: 0 };
  forMember[titleId] = { ...previous, ...patch };
  return {
    ...state,
    members: { ...state.members, [currentMemberIdSeed]: forMember },
  };
}

function patchEpisodes(
  state: DemoState,
  titleId: string,
  keys: string[],
): DemoState {
  const forMember = { ...(state.episodes[currentMemberIdSeed] ?? {}) };
  forMember[titleId] = keys;
  return {
    ...state,
    episodes: { ...state.episodes, [currentMemberIdSeed]: forMember },
  };
}

const currentMemberIdSeed = seedMemberId;

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Rating a title is also a statement that you watched it. If the title was
 * only queued, move it to the watched shelf; for a series, tick the episodes
 * so progress and status cannot contradict each other. Titles already in
 * progress keep their "watching" status.
 */
function scoreTitle(state: DemoState, title: Title, value: number): DemoState {
  const titleId = title.id;
  const record = state.members[currentMemberIdSeed]?.[titleId];
  const keepStatus = record?.status === "watched" || record?.status === "watching";
  const status: MemberTitleState["status"] = keepStatus ? record.status : "watched";
  let next = patchMemberState(state, titleId, {
    rating: value,
    status,
    watchedAt:
      status === "watched" ? (record?.watchedAt ?? today()) : record?.watchedAt,
  });
  if (title?.kind === "series" && status === "watched" && !keepStatus) {
    next = patchEpisodes(next, titleId, allEpisodeKeys(title));
  }
  return next;
}

export function DemoProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DemoState>(createInitialState);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(DEMO_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as DemoState;
        if (parsed && parsed.version === DEMO_VERSION && parsed.members && parsed.settings) {
          // Hydrating persisted demo state after mount is deliberate: reading it during
          // render would make the server HTML and the first client render disagree.
          // eslint-disable-next-line react-hooks/set-state-in-effect
          setState({
            ...createInitialState(),
            ...parsed,
            importedTitles: parsed.importedTitles ?? {},
          });
        }
      }
    } catch {
      // A corrupt or unavailable store just means the fixtures are used.
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Private mode / quota: keep working in memory.
    }
  }, [state, hydrated]);

  useEffect(() => {
    document.documentElement.dataset.accent = state.settings.accent;
  }, [state.settings.accent]);

  const importTitle = useCallback((title: Title) => {
    setState((prev) => {
      if (prev.importedTitles?.[title.id]) return prev;
      return {
        ...prev,
        importedTitles: { ...(prev.importedTitles ?? {}), [title.id]: title },
      };
    });
  }, []);

  const setWatched = useCallback((titleId: string, watched: boolean) => {
    setState((prev) => {
      const title = resolveTitle(prev, titleId);
      if (!title) return prev;
      const next = patchMemberState(prev, titleId, {
        status: watched ? "watched" : "none",
        watchedAt: watched ? today() : undefined,
      });
      const withEpisodes =
        title.kind === "series"
          ? patchEpisodes(next, titleId, watched ? allEpisodeKeys(title) : [])
          : next;
      if (!watched) return withEpisodes;
      return withEvent(
        withEpisodes,
        makeEvent(
          currentMemberIdSeed,
          "watched",
          `marked ${title.title} as watched`,
          titleId,
        ),
      );
    });
  }, []);

  const toggleWatchlist = useCallback((titleId: string) => {
    setState((prev) => {
      const title = resolveTitle(prev, titleId);
      if (!title) return prev;
      const record = prev.members[currentMemberIdSeed]?.[titleId];
      const onWatchlist = record?.status === "watchlist";
      const next = patchMemberState(prev, titleId, {
        status: onWatchlist ? "none" : "watchlist",
      });
      if (onWatchlist) return next;
      return withEvent(
        next,
        makeEvent(currentMemberIdSeed, "added", `added ${title.title} to the watchlist`, titleId),
      );
    });
  }, []);

  const setRating = useCallback((titleId: string, rating: number) => {
    const value = Math.max(0, Math.min(5, Math.round(rating)));
    setState((prev) => {
      const title = resolveTitle(prev, titleId);
      if (!title) return prev;
      const next = scoreTitle(prev, title, value);
      return withEvent(
        next,
        makeEvent(
          currentMemberIdSeed,
          "rated",
          value > 0 ? `rated ${title.title} ${value} stars` : `cleared their rating for ${title.title}`,
          titleId,
        ),
      );
    });
  }, []);

  const toggleFavourite = useCallback((titleId: string) => {
    setState((prev) => {
      const record = prev.members[currentMemberIdSeed]?.[titleId];
      return patchMemberState(prev, titleId, { favourite: !record?.favourite });
    });
  }, []);

  const toggleEpisode = useCallback((titleId: string, season: number, episode: number) => {
    const key = `${season}:${episode}`;
    setState((prev) => {
      const title = resolveTitle(prev, titleId);
      if (!title) return prev;
      const seen = new Set(prev.episodes[currentMemberIdSeed]?.[titleId] ?? []);
      const wasSeen = seen.has(key);
      if (wasSeen) seen.delete(key);
      else seen.add(key);
      const keys = [...seen];
      const total = allEpisodeKeys(title).length;
      const next = patchEpisodes(prev, titleId, keys);
      const record = prev.members[currentMemberIdSeed]?.[titleId];
      const status: MemberTitleState["status"] =
        keys.length === total && total > 0
          ? "watched"
          : keys.length > 0
            ? "watching"
            : record?.status === "watchlist"
              ? "watchlist"
              : "none";
      const withStatus = patchMemberState(next, titleId, {
        status,
        watchedAt: status === "watched" ? (record?.watchedAt ?? today()) : undefined,
      });
      if (wasSeen) return withStatus;
      return withEvent(
        withStatus,
        makeEvent(
          currentMemberIdSeed,
          "watched",
          `watched S${String(season).padStart(2, "0")}E${String(episode).padStart(2, "0")} of ${title.title}`,
          titleId,
        ),
      );
    });
  }, []);

  const setSeasonWatched = useCallback((titleId: string, seasonNumber: number, watched: boolean) => {
    setState((prev) => {
      const title = resolveTitle(prev, titleId);
      const season = title?.seasons?.find((entry) => entry.number === seasonNumber);
      if (!title || !season) return prev;
      const current = new Set(prev.episodes[currentMemberIdSeed]?.[titleId] ?? []);
      for (const episode of season.episodes) {
        const key = `${season.number}:${episode.number}`;
        if (watched) current.add(key);
        else current.delete(key);
      }
      const keys = [...current];
      const total = allEpisodeKeys(title).length;
      const status: MemberTitleState["status"] =
        keys.length === total && total > 0 ? "watched" : keys.length > 0 ? "watching" : "none";
      return patchMemberState(patchEpisodes(prev, titleId, keys), titleId, {
        status,
        watchedAt: status === "watched" ? today() : undefined,
      });
    });
  }, []);

  const addReview = useCallback(
    (input: {
      titleId: string;
      rating: number;
      body: string;
      title?: string;
      spoiler?: boolean;
    }) => {
      setState((prev) => {
        const title = resolveTitle(prev, input.titleId);
        if (!title) return prev;
        const review = {
          id: `rv-${Date.now()}`,
          memberId: currentMemberIdSeed,
          titleId: input.titleId,
          rating: input.rating,
          title: input.title?.trim() || undefined,
          body: input.body.trim(),
          createdAt: new Date().toISOString(),
          likes: 0,
          likedBy: [],
          spoiler: Boolean(input.spoiler),
        };
        const next = {
          ...prev,
          reviews: [review, ...prev.reviews],
        };
        const rated = scoreTitle(next, title, Math.max(1, Math.min(5, input.rating)));
        return withEvent(
          rated,
          makeEvent(currentMemberIdSeed, "reviewed", `reviewed ${title.title}`, input.titleId),
        );
      });
    },
    [],
  );

  const updateReview = useCallback(
    (
      reviewId: string,
      input: { rating?: number; body?: string; title?: string; spoiler?: boolean },
    ) => {
      setState((prev) => ({
        ...prev,
        reviews: prev.reviews.map((review) => {
          if (review.id !== reviewId) return review;
          if (review.memberId !== currentMemberIdSeed) return review;
          return {
            ...review,
            rating:
              typeof input.rating === "number"
                ? Math.max(1, Math.min(5, Math.round(input.rating)))
                : review.rating,
            body: input.body !== undefined ? input.body.trim() : review.body,
            title: input.title !== undefined ? input.title.trim() || undefined : review.title,
            spoiler: input.spoiler !== undefined ? input.spoiler : review.spoiler,
            updatedAt: new Date().toISOString(),
          };
        }),
      }));
    },
    [],
  );

  const deleteReview = useCallback((reviewId: string) => {
    setState((prev) => ({
      ...prev,
      reviews: prev.reviews.filter(
        (review) => review.id !== reviewId || review.memberId !== currentMemberIdSeed,
      ),
    }));
  }, []);

  const toggleReviewLike = useCallback((reviewId: string) => {
    setState((prev) => ({
      ...prev,
      reviews: prev.reviews.map((review) => {
        if (review.id !== reviewId) return review;
        const likedBy = review.likedBy ?? [];
        const liked = likedBy.includes(currentMemberIdSeed);
        return {
          ...review,
          likedBy: liked
            ? likedBy.filter((member) => member !== currentMemberIdSeed)
            : [...likedBy, currentMemberIdSeed],
          likes: Math.max(0, review.likes + (liked ? -1 : 1)),
        };
      }),
    }));
  }, []);

  const votePoll = useCallback((pollId: string, optionId: string) => {
    setState((prev) => {
      const poll = prev.polls.find((entry) => entry.id === pollId);
      if (!poll) return prev;
      const nextPoll = {
        ...poll,
        votes: { ...poll.votes, [currentMemberIdSeed]: optionId },
      };
      return withEvent(
        { ...prev, polls: prev.polls.map((entry) => (entry.id === pollId ? nextPoll : entry)) },
        makeEvent(currentMemberIdSeed, "poll", `voted in “${poll.question}”`),
      );
    });
  }, []);

  const createPoll = useCallback(
    (input: { question: string; titleIds: string[]; closesAt: string }) => {
      const options = input.titleIds
        .filter((id) => titleById[id])
        .map((titleId, index) => ({ id: `opt-${Date.now()}-${index}`, titleId }));
      if (!input.question.trim() || options.length < 2) return;
      const poll = {
        id: `poll-${Date.now()}`,
        question: input.question.trim(),
        createdBy: currentMemberIdSeed,
        createdAt: new Date().toISOString(),
        closesAt: input.closesAt || new Date(Date.now() + 7 * 86400000).toISOString(),
        options,
        votes: { lucifer: undefined, arpan: undefined, kingsuk: undefined },
      };
      setState((prev) =>
        withEvent(
          { ...prev, polls: [poll, ...prev.polls] },
          makeEvent(currentMemberIdSeed, "poll", `started the poll “${poll.question}”`),
        ),
      );
    },
    [],
  );

  const createCollection = useCallback(
    (input: { name: string; description: string; titleIds: string[] }) => {
      if (!input.name.trim()) return;
      setState((prev) => {
        const collection = {
          id: `col-${Date.now()}`,
          name: input.name.trim(),
          description: input.description.trim(),
          ownerId: currentMemberIdSeed,
          titleIds: input.titleIds.filter((id) => titleById[id]),
          createdAt: new Date().toISOString(),
        };
        return withEvent(
          {
            ...prev,
            collections: [collection, ...prev.collections],
            collectionsCreated: prev.collectionsCreated + 1,
          },
          makeEvent(currentMemberIdSeed, "collection", `created the collection ${collection.name}`),
        );
      });
    },
    [],
  );

  const addRecommendation = useCallback(
    (input: { to: MemberId; titleId: string; note: string }) => {
      if (input.to === currentMemberIdSeed) return;
      setState((prev) => {
        const title = resolveTitle(prev, input.titleId);
        if (!title) return prev;
        const recommendation = {
          id: `rec-${Date.now()}`,
          from: currentMemberIdSeed,
          to: input.to,
          titleId: input.titleId,
          note: input.note.trim(),
          createdAt: new Date().toISOString(),
          status: "pending" as const,
        };
        return withEvent(
          { ...prev, recommendations: [recommendation, ...prev.recommendations] },
          makeEvent(
            currentMemberIdSeed,
            "recommended",
            `recommended ${title.title} to ${input.to === "arpan" ? "Arpan" : "Kingsuk"}`,
            input.titleId,
          ),
        );
      });
    },
    [],
  );

  const respondRecommendation = useCallback((id: string, status: "accepted" | "seen") => {
    setState((prev) => {
      const recommendation = prev.recommendations.find((entry) => entry.id === id);
      if (!recommendation) return prev;
      const next = {
        ...prev,
        recommendations: prev.recommendations.map((entry) =>
          entry.id === id ? { ...entry, status } : entry,
        ),
      };
      if (status !== "accepted") return next;
      const title = resolveTitle(next, recommendation.titleId);
      if (!title) return next;
      return patchMemberState(next, recommendation.titleId, { status: "watchlist" });
    });
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((entry) =>
        entry.id === id ? { ...entry, read: true } : entry,
      ),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((entry) => ({ ...entry, read: true })),
    }));
  }, []);

  const updateSettings = useCallback((patch: Partial<DemoSettings>) => {
    setState((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }));
  }, []);

  const updateNotificationPrefs = useCallback(
    (patch: Partial<DemoSettings["notificationPrefs"]>) => {
      setState((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          notificationPrefs: { ...prev.settings.notificationPrefs, ...patch },
        },
      }));
    },
    [],
  );

  const updateProfile = useCallback((patch: Partial<DemoState["profile"]>) => {
    setState((prev) => ({ ...prev, profile: { ...prev.profile, ...patch } }));
  }, []);

  const resetDemo = useCallback(() => {
    try {
      window.localStorage.removeItem(DEMO_STORAGE_KEY);
    } catch {
      // ignore
    }
    setState(createInitialState());
  }, []);

  const value = useMemo<DemoContextValue>(
    () => ({
      state,
      hydrated,
      currentMemberId: currentMemberIdSeed,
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
