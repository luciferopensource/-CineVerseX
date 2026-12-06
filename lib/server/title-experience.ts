import type { Title } from "@/lib/types";
import {
  getTmdbCredits,
  getTmdbGallery,
  getTmdbReviews,
  getTmdbVideos,
} from "./metadata";
import type {
  ProviderCredits,
  ProviderGallery,
  ProviderPublicReviewsPage,
  ProviderVideo,
} from "./providers";

export interface TitleExperience {
  credits: ProviderCredits | null;
  videos: ProviderVideo[];
  gallery: ProviderGallery | null;
  publicReviews: ProviderPublicReviewsPage | null;
}

/**
 * Loads the extra detail-page payloads from TMDB. Every provider call is
 * individually cached and failures are isolated: a reviews outage must not
 * take down cast, and a credits outage must not hide the rest of the page.
 */
export async function getTitleExperience(title: Title): Promise<TitleExperience> {
  if (!title.tmdbId) {
    return { credits: null, videos: [], gallery: null, publicReviews: null };
  }

  const [credits, videos, gallery, publicReviews] = await Promise.allSettled([
    getTmdbCredits(title.tmdbId, title.kind),
    getTmdbVideos(title.tmdbId, title.kind),
    getTmdbGallery(title.tmdbId, title.kind),
    getTmdbReviews(title.tmdbId, title.kind, 1),
  ]);

  return {
    credits: credits.status === "fulfilled" ? credits.value : null,
    videos: videos.status === "fulfilled" ? videos.value : [],
    gallery: gallery.status === "fulfilled" ? gallery.value : null,
    publicReviews: publicReviews.status === "fulfilled" ? publicReviews.value : null,
  };
}
