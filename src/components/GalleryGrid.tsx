import React, { useState } from 'react';
import { Bookmark, ArrowUpRight } from 'lucide-react';
import { BikeGeneration, BikeModel } from '../data/bikes';
import {
  BodyColor,
  COLOR_FAMILIES,
  ClearFinishMode,
  ColorFamily,
  RIM_COLORS,
  RimColor,
} from '../data/colors';
import { useRenderedBike } from '../hooks/useRenderedBike';

interface GalleryGridProps {
  bike: BikeModel;
  generation: BikeGeneration;
  bodyColor: BodyColor;
  bodyFinish: ClearFinishMode;
  activeColorId: string;
  savedBuildIds: string[];
  onSelectColor: (color: RimColor) => void;
  onToggleSaveColor: (color: RimColor) => void;
}

const GalleryColorCard: React.FC<{
  bike: BikeModel;
  generation: BikeGeneration;
  bodyColor: BodyColor;
  bodyFinish: ClearFinishMode;
  color: RimColor;
  isSelected: boolean;
  isSaved: boolean;
  onSelect: () => void;
  onToggleSave: () => void;
}> = ({
  bike,
  generation,
  bodyColor,
  bodyFinish,
  color,
  isSelected,
  isSaved,
  onSelect,
  onToggleSave,
}) => {
  const { src } = useRenderedBike(
    generation,
    color,
    color.defaultFinish,
    bodyColor,
    bodyFinish
  );

  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-2xl border bg-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm ${
        isSelected
          ? 'border-zinc-950 ring-1 ring-zinc-950'
          : 'border-zinc-200/90 hover:border-zinc-400'
      }`}
    >
      <button
        type="button"
        onClick={onSelect}
        className="relative aspect-[3/2] w-full overflow-hidden bg-white text-left focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-zinc-950"
      >
        <img
          src={src}
          alt={`Simulasi ${bike.name} ${generation.years} body ${bodyColor.shortName} velg ${color.name}`}
          referrerPolicy="no-referrer"
          loading="lazy"
          style={{ transform: 'scale(1.015)' }}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.05]"
        />
      </button>

      <div className="flex flex-1 flex-col justify-between gap-4 border-t border-zinc-100 p-5">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-zinc-500">
            <span>
              {color.family} · {color.finishLabel}
            </span>
            <span
              className="h-3.5 w-3.5 shrink-0 rounded-full ring-1 ring-black/15"
              style={{ background: color.swatchGradient }}
              aria-hidden="true"
            />
          </div>

          <h3 className="mt-1.5 text-base font-semibold text-zinc-950">
            {color.name}
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">
            {color.summary}
          </p>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-zinc-100 pt-3.5">
          <span className="font-mono text-xs tabular-nums text-zinc-600">
            {color.estimatedCost}
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleSave}
              aria-label={
                isSaved
                  ? `Hapus ${color.name} dari catatan`
                  : `Simpan ${color.name} ke catatan`
              }
              className={`flex h-9 w-9 items-center justify-center rounded-lg border transition-colors ${
                isSaved
                  ? 'border-zinc-950 bg-zinc-950 text-white'
                  : 'border-zinc-200 text-zinc-500 hover:border-zinc-400 hover:text-zinc-950'
              }`}
            >
              <Bookmark
                className={`h-3.5 w-3.5 ${isSaved ? 'fill-current' : ''}`}
                aria-hidden="true"
              />
            </button>
            <button
              type="button"
              onClick={onSelect}
              className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-zinc-100 px-3 py-1.5 text-xs font-medium text-zinc-900 transition-colors hover:bg-zinc-950 hover:text-white whitespace-nowrap"
            >
              Preview
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};

export const GalleryGrid: React.FC<GalleryGridProps> = ({
  bike,
  generation,
  bodyColor,
  bodyFinish,
  activeColorId,
  savedBuildIds,
  onSelectColor,
  onToggleSaveColor,
}) => {
  const [familyFilter, setFamilyFilter] = useState<'Semua' | ColorFamily>('Semua');

  const filteredColors =
    familyFilter === 'Semua'
      ? RIM_COLORS
      : RIM_COLORS.filter((c) => c.family === familyFilter);

  return (
    <section id="galeri" className="scroll-mt-28 border-t border-zinc-200/80 py-16">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-zinc-500">
              02 · Katalog Warna Velg · {generation.label} ({generation.years}) · Body {bodyColor.shortName}
            </p>
            <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-zinc-950 sm:text-3xl [text-wrap:balance]">
              Semua {RIM_COLORS.length} warna velg pada {bike.shortName}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-zinc-600">
              Mulai dari 5 varian Silver, Gold Marchesini, Bronze Doff, Candy Red, Racing Blue, Tosca Mint, hingga Nardo Grey. Klik kartu mana saja untuk langsung menguji di studio utama.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter kategori warna galeri"
            className="inline-flex flex-wrap items-center gap-1 rounded-xl bg-zinc-200/70 p-1"
          >
            {COLOR_FAMILIES.map((family) => (
              <button
                key={family}
                type="button"
                role="tab"
                aria-selected={familyFilter === family}
                onClick={() => setFamilyFilter(family)}
                className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  familyFilter === family
                    ? 'bg-white text-zinc-950 shadow-xs'
                    : 'text-zinc-600 hover:text-zinc-950'
                }`}
              >
                {family}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredColors.map((color) => {
            const buildId = `${bike.id}:${generation.id}__R:${color.id}:${color.defaultFinish}__B:${bodyColor.id}:${bodyFinish}`;
            return (
              <GalleryColorCard
                key={`${generation.id}-${bodyColor.id}-${color.id}`}
                bike={bike}
                generation={generation}
                bodyColor={bodyColor}
                bodyFinish={bodyFinish}
                color={color}
                isSelected={activeColorId === color.id}
                isSaved={savedBuildIds.includes(buildId)}
                onSelect={() => {
                  onSelectColor(color);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onToggleSave={() => onToggleSaveColor(color)}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
};
