import React, { useState } from 'react';
import { ZoomIn, ArrowLeftRight } from 'lucide-react';
import { BikeGeneration, BikeModel } from '../data/bikes';
import { BodyColor, ClearFinishMode, RIM_COLORS, RimColor } from '../data/colors';
import { useRenderedBike } from '../hooks/useRenderedBike';

interface CompareSectionProps {
  bike: BikeModel;
  generation: BikeGeneration;
  bodyColor: BodyColor;
  bodyFinish: ClearFinishMode;
  onSelectColor: (color: RimColor) => void;
}

const CompareCard: React.FC<{
  label: string;
  bike: BikeModel;
  generation: BikeGeneration;
  bodyColor: BodyColor;
  bodyFinish: ClearFinishMode;
  color: RimColor;
  zoomWheel: boolean;
  onChangeColorId: (id: string) => void;
  onOpenInStudio: (color: RimColor) => void;
}> = ({
  label,
  bike,
  generation,
  bodyColor,
  bodyFinish,
  color,
  zoomWheel,
  onChangeColorId,
  onOpenInStudio,
}) => {
  const { src } = useRenderedBike(
    generation,
    color,
    color.defaultFinish,
    bodyColor,
    bodyFinish
  );

  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-zinc-200/90 bg-white shadow-2xs">
      <div className="flex items-center justify-between gap-3 border-b border-zinc-100 px-5 py-3.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className="h-4 w-4 shrink-0 rounded-full ring-1 ring-black/15"
            style={{ background: color.swatchGradient }}
            aria-hidden="true"
          />
          <span className="text-xs font-medium text-zinc-500 whitespace-nowrap">
            {label}
          </span>
        </div>
        <select
          aria-label={`Pilih warna velg untuk ${label}`}
          value={color.id}
          onChange={(e) => onChangeColorId(e.target.value)}
          className="min-h-[36px] max-w-[240px] rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-900 focus:border-zinc-900 focus:outline-none"
        >
          {RIM_COLORS.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
      </div>

      <div className="relative aspect-[3/2] w-full overflow-hidden bg-white">
        <img
          src={src}
          alt={`Perbandingan ${bike.name} ${generation.years} velg ${color.name}`}
          referrerPolicy="no-referrer"
          style={
            zoomWheel
              ? {
                  transform: 'scale(2.15)',
                  transformOrigin: generation.visual.zoomFrontOrigin,
                }
              : { transform: 'scale(1.015)', transformOrigin: '50% 50%' }
          }
          className="h-full w-full object-cover transition-transform duration-300 ease-out"
        />
      </div>

      <div className="flex flex-1 flex-col justify-between gap-4 border-t border-zinc-100 p-5">
        <div>
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="text-base font-semibold text-zinc-950">{color.name}</h3>
            <span className="text-xs text-zinc-500 whitespace-nowrap">
              {color.finishLabel}
            </span>
          </div>
          <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">
            {color.characterOnBlack}
          </p>
        </div>

        <div className="flex items-center justify-between border-t border-zinc-100 pt-3.5 text-xs">
          <span className="font-mono tabular-nums text-zinc-600">
            {color.estimatedCost}
          </span>
          <button
            type="button"
            onClick={() => onOpenInStudio(color)}
            className="font-medium text-zinc-950 underline decoration-zinc-300 underline-offset-4 transition-colors hover:decoration-zinc-950 whitespace-nowrap"
          >
            Buka di Simulasi Utama
          </button>
        </div>
      </div>
    </div>
  );
};

export const CompareSection: React.FC<CompareSectionProps> = ({
  bike,
  generation,
  bodyColor,
  bodyFinish,
  onSelectColor,
}) => {
  const [leftId, setLeftId] = useState<string>('metallic-silver');
  const [rightId, setRightId] = useState<string>('gold-marchesini');
  const [zoomWheel, setZoomWheel] = useState<boolean>(false);

  const leftColor = RIM_COLORS.find((c) => c.id === leftId) ?? RIM_COLORS[0];
  const rightColor = RIM_COLORS.find((c) => c.id === rightId) ?? RIM_COLORS[5];

  const handleSwap = () => {
    setLeftId(rightColor.id);
    setRightId(leftColor.id);
  };

  const handleOpenInStudio = (color: RimColor) => {
    onSelectColor(color);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section id="bandingkan" className="scroll-mt-28 border-t border-zinc-200/80 py-16">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-zinc-500">
              01 · Perbandingan Berdampingan · {bike.shortName} ({generation.years}) · Body {bodyColor.shortName}
            </p>
            <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-zinc-950 sm:text-3xl [text-wrap:balance]">
              Adu dua warna velg secara langsung
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-zinc-600">
              Bandingkan dua warna velg berbeda dengan warna body{' '}
              <strong className="font-medium text-zinc-900">{bodyColor.name}</strong>{' '}
              pada <strong className="font-medium text-zinc-900">{generation.label} ({generation.years})</strong>.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleSwap}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-xs font-medium text-zinc-700 transition-colors hover:border-zinc-300 hover:text-zinc-950 whitespace-nowrap shrink-0"
            >
              <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
              Tukar Posisi
            </button>
            <button
              type="button"
              onClick={() => setZoomWheel((z) => !z)}
              className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                zoomWheel
                  ? 'border-zinc-950 bg-zinc-950 text-white'
                  : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 hover:text-zinc-950'
              }`}
            >
              <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
              {zoomWheel ? 'Tampilkan Motor Penuh' : 'Zoom Velg Depan'}
            </button>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <CompareCard
            label="Pilihan A"
            bike={bike}
            generation={generation}
            bodyColor={bodyColor}
            bodyFinish={bodyFinish}
            color={leftColor}
            zoomWheel={zoomWheel}
            onChangeColorId={setLeftId}
            onOpenInStudio={handleOpenInStudio}
          />
          <CompareCard
            label="Pilihan B"
            bike={bike}
            generation={generation}
            bodyColor={bodyColor}
            bodyFinish={bodyFinish}
            color={rightColor}
            zoomWheel={zoomWheel}
            onChangeColorId={setRightId}
            onOpenInStudio={handleOpenInStudio}
          />
        </div>

        <div className="mt-6 overflow-x-auto rounded-2xl border border-zinc-200/90 bg-white">
          <table className="w-full min-w-[600px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-zinc-200/80 text-xs font-medium text-zinc-500">
                <th className="px-5 py-3.5 font-medium">Aspek</th>
                <th className="px-5 py-3.5 font-semibold text-zinc-950">
                  {leftColor.name}
                </th>
                <th className="px-5 py-3.5 font-semibold text-zinc-950">
                  {rightColor.name}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 text-xs sm:text-sm">
              <tr>
                <td className="px-5 py-3 text-zinc-500">Kontras Visual</td>
                <td className="px-5 py-3 font-medium text-zinc-900">
                  {leftColor.contrastLevel}
                </td>
                <td className="px-5 py-3 font-medium text-zinc-900">
                  {rightColor.contrastLevel}
                </td>
              </tr>
              <tr>
                <td className="px-5 py-3 text-zinc-500">Ketahanan Debu Rem</td>
                <td className="px-5 py-3 text-zinc-800">
                  {leftColor.brakeDustResistance}
                </td>
                <td className="px-5 py-3 text-zinc-800">
                  {rightColor.brakeDustResistance}
                </td>
              </tr>
              <tr>
                <td className="px-5 py-3 text-zinc-500">Rekomendasi Clear Coat</td>
                <td className="px-5 py-3 text-zinc-800">{leftColor.clearCoat}</td>
                <td className="px-5 py-3 text-zinc-800">{rightColor.clearCoat}</td>
              </tr>
              <tr>
                <td className="px-5 py-3 text-zinc-500">Gaya Modifikasi</td>
                <td className="px-5 py-3 text-zinc-800">{leftColor.matchingStyle}</td>
                <td className="px-5 py-3 text-zinc-800">{rightColor.matchingStyle}</td>
              </tr>
              <tr>
                <td className="px-5 py-3 text-zinc-500">Estimasi Repaint 2 Velg</td>
                <td className="px-5 py-3 font-mono tabular-nums text-zinc-900">
                  {leftColor.estimatedCost}
                </td>
                <td className="px-5 py-3 font-mono tabular-nums text-zinc-900">
                  {rightColor.estimatedCost}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};
