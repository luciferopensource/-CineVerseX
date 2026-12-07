import type { Title } from "@/lib/types";
import {
  getOmdbRatings,
  getTmdbCredits,
  getTmdbGallery,
  getTmdbKeywords,
  getTmdbRelated,
  getTmdbReviews,
  getTmdbTitle,
  getTmdbVideos,
} from "./metadata";
import type { OmdbRatings, TmdbTitleDetail } from "./metadata";
import type {
  ProviderCertification,
  ProviderCredits,
  ProviderGallery,
  ProviderKeyword,
  ProviderPublicReviewsPage,
  ProviderRelatedTitle,
  ProviderVideo,
} from "./providers";

export interface TitleExperience {
  credits: ProviderCredits | null;
  videos: ProviderVideo[];
  gallery: ProviderGallery | null;
  publicReviews: ProviderPublicReviewsPage | null;
  tmdb: TmdbTitleDetail | null;
  omdb: OmdbRatings | null;
  certifications: ProviderCertification[];
  recommendations: ProviderRelatedTitle[];
  keywords: ProviderKeyword[];
}

function emptyExperience(): TitleExperience {
  return {
    credits: null,
    videos: [],
    gallery: null,
    publicReviews: null,
    tmdb: null,
    omdb: null,
    certifications: [],
    recommendations: [],
    keywords: [],
  };
}

/**
 * Loads the extra detail-page payloads from the configured providers.
 * Every provider call is individually cached and failures are isolated: a
 * reviews outage must not take down cast, and a credits outage must not hide
 * the rest of the page.
 */
export async function getTitleExperience(title: Title): Promise<TitleExperience> {
  const base = emptyExperience();
  const omdbPromise = title.imdbId
    ? getOmdbRatings(title.imdbId).catch(() => null)
    : Promise.resolve(null);

  if (!title.tmdbId) {
    return { ...base, omdb: await omdbPromise };
  }

  const [credits, videos, gallery, publicReviews, tmdb, omdb, related, keywords] =
    await Promise.allSettled([
      getTmdbCredits(title.tmdbId, title.kind),
      getTmdbVideos(title.tmdbId, title.kind),
      getTmdbGallery(title.tmdbId, title.kind),
      getTmdbReviews(title.tmdbId, title.kind, 1),
      getTmdbTitle(title.tmdbId, title.kind),
      omdbPromise,
      getTmdbRelated(title.tmdbId, title.kind),
      getTmdbKeywords(title.tmdbId, title.kind),
    ]);

  return {
    credits: credits.status === "fulfilled" ? credits.value : null,
    videos: videos.status === "fulfilled" ? videos.value : [],
    gallery: gallery.status === "fulfilled" ? gallery.value : null,
    publicReviews: publicReviews.status === "fulfilled" ? publicReviews.value : null,
    tmdb: tmdb.status === "fulfilled" ? tmdb.value : null,
    omdb: omdb.status === "fulfilled" ? omdb.value : null,
    certifications: tmdb.status === "fulfilled" ? tmdb.value.certifications : [],
    recommendations: related.status === "fulfilled" ? related.value : [],
    keywords: keywords.status === "fulfilled" ? keywords.value : [],
  };
}
