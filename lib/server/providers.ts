import type { MetadataKind } from "@/lib/server/metadata";

/**
 * Normalized provider payloads for the title-detail experience.
 * These shapes are intentionally independent of TMDB response quirks so the
 * UI never has to guess whether a field came from movie or aggregate credits.
 */

export interface ProviderCastMember {
  id: number;
  name: string;
  character: string | null;
  department: string | null;
  order: number;
  profileUrl: string | null;
  episodeCount: number | null;
}

export interface ProviderCrewMember {
  id: number;
  name: string;
  job: string;
  department: string;
  profileUrl: string | null;
  episodeCount: number | null;
}

export interface ProviderCredits {
  cast: ProviderCastMember[];
  crew: ProviderCrewMember[];
}

export interface ProviderVideo {
  id: string;
  key: string;
  name: string;
  site: string;
  type: string;
  official: boolean;
  publishedAt: string | null;
}

export interface ProviderGalleryImage {
  id: string;
  type: "poster" | "backdrop" | "logo";
  url: string;
  width: number;
  height: number;
  language: string | null;
  voteAverage: number;
}

export interface ProviderGallery {
  images: ProviderGalleryImage[];
  counts: { posters: number; backdrops: number; logos: number };
}

export interface ProviderCertification {
  region: string;
  certification: string;
  releaseDate: string | null;
  type: string | null;
  note: string | null;
  source: "TMDB";
}

export interface ProviderCompany {
  id: number;
  name: string;
  logoUrl: string | null;
  originCountry: string | null;
}

export interface ProviderRelatedTitle {
  tmdbId: number;
  kind: MetadataKind;
  title: string;
  year: string | null;
  posterUrl: string | null;
  rating: number;
  source: "TMDB Recommendations" | "TMDB Similar";
}

export interface ProviderKeyword {
  id: number;
  name: string;
}

export interface ProviderPublicReview {
  id: string;
  author: string;
  avatarUrl: string | null;
  rating: number | null;
  content: string;
  createdAt: string | null;
  url: string | null;
  source: "TMDB Community Review";
}

export interface ProviderPublicReviewsPage {
  page: number;
  totalPages: number;
  totalResults: number;
  results: ProviderPublicReview[];
}

export interface ProviderPersonCredit {
  id: number;
  kind: MetadataKind;
  title: string;
  character: string | null;
  year: string | null;
  posterUrl: string | null;
  popularity: number;
}

export interface ProviderPersonDetail {
  id: number;
  name: string;
  biography: string;
  birthday: string | null;
  deathday: string | null;
  placeOfBirth: string | null;
  knownForDepartment: string;
  profileUrl: string | null;
  homepage: string | null;
  imdbId: string | null;
  credits: ProviderPersonCredit[];
}
