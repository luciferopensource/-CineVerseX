"use client";

import { RotateCcw } from "lucide-react";
import { SakugaCheckbox, SakugaSlider } from "@/components/sakuga/controls";

export function FilterPanel({
  genres,
  selectedGenres,
  onToggleGenre,
  minImdb,
  onMinImdb,
  onReset,
}: {
  genres: string[];
  selectedGenres: string[];
  onToggleGenre: (genre: string) => void;
  minImdb: number;
  onMinImdb: (value: number) => void;
  onReset: () => void;
}) {
  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow mb-3.5">Genre</p>
        <div className="flex flex-col gap-2.5">
          {genres.map((genre) => (
            <SakugaCheckbox
              key={genre}
              checked={selectedGenres.includes(genre)}
              onChange={() => onToggleGenre(genre)}
              className="sk-check--sm"
            >
              {genre}
            </SakugaCheckbox>
          ))}
        </div>
      </div>

      <div className="border-t border-line pt-5">
        <div className="mb-5 flex items-baseline justify-between">
          <p className="eyebrow">Minimum IMDb</p>
          <span className="tabular text-[11px] text-muted">{minImdb.toFixed(1)}</span>
        </div>
        <div className="sakuga-field">
          <SakugaSlider
            value={minImdb}
            min={0}
            max={10}
            step={0.5}
            unit="/10"
            label="Minimum IMDb rating"
            onInput={onMinImdb}
            onChange={onMinImdb}
          />
        </div>
      </div>

      <button
        type="button"
        onClick={onReset}
        className="inline-flex items-center gap-1.5 text-[10.5px] text-faint transition-colors hover:text-ink"
      >
        <RotateCcw className="size-3" />
        Reset filters
      </button>
    </div>
  );
}
