import React, { useState } from 'react';
import { X, Copy, Check, Trash2, ShoppingBag } from 'lucide-react';
import { BACKYARD_LOGO_SRC, BikeGeneration, BikeModel } from '../data/bikes';
import { BodyColor, ClearFinishMode, RimColor } from '../data/colors';

export interface SavedBuild {
  id: string;
  bike: BikeModel;
  generation: BikeGeneration;
  rimColor: RimColor;
  rimFinish: ClearFinishMode;
  bodyColor: BodyColor;
  bodyFinish: ClearFinishMode;
}

interface SpecModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentBuild: SavedBuild;
  savedBuilds: SavedBuild[];
  onRemoveBuild: (id: string) => void;
  onLoadBuild: (build: SavedBuild) => void;
  onProceedToOrder: (build: SavedBuild) => void;
}

export const SpecModal: React.FC<SpecModalProps> = ({
  isOpen,
  onClose,
  currentBuild,
  savedBuilds,
  onRemoveBuild,
  onLoadBuild,
  onProceedToOrder,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const listToExport = savedBuilds.length > 0 ? savedBuilds : [currentBuild];

  const finishName = (m: ClearFinishMode) =>
    m === 'gloss' ? 'Gloss 2K' : m === 'satin' ? 'Semi-Gloss' : 'Satin Doff';

  const generateWorkshopNote = () => {
    const lines = [
      'BACKYARD GARAGE by Taufiq',
      '#BACKGROUNDPINKWORKS · MADE IN INDONESIA',
      'Rencana Repaint Body & Velg Motor',
      '--------------------------------------------------',
      ...listToExport.map(
        (b, idx) =>
          `${idx + 1}. ${b.bike.name} — ${b.generation.label} (${b.generation.years}, ${b.generation.rimSize})\n   - Body: ${b.bodyColor.name} (${finishName(b.bodyFinish)}) | Ref: ${b.bodyColor.codeRef}\n   - Velg: ${b.rimColor.name} (${finishName(b.rimFinish)}) | Ref: ${b.rimColor.colorCodeRef}\n   - Primer Velg: ${b.rimColor.primerBase}\n   - Pernis: ${b.rimColor.clearCoat}\n   - Estimasi Velg: ${b.rimColor.estimatedCost}${b.bodyColor.isOriginal ? '' : ` | Estimasi Body: ${b.bodyColor.estimatedCost}`}`
      ),
      '--------------------------------------------------',
      'Kontak Order WhatsApp: Taufiq Muhammad (082117144939)',
    ];
    return lines.join('\n');
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generateWorkshopNote());
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="spec-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-zinc-100 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-zinc-200 bg-white">
              <img
                src={BACKYARD_LOGO_SRC}
                alt="Logo Backyard Garage"
                referrerPolicy="no-referrer"
                className="h-full w-full scale-[1.14] rounded-full object-cover"
              />
            </div>
            <div>
              <h3 id="spec-modal-title" className="text-base font-semibold text-zinc-950">
                Catatan Bengkel · BACKYARD GARAGE
              </h3>
              <p className="text-xs text-zinc-500">
                by Taufiq · #BACKGROUNDPINKWORKS
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup jendela"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="max-h-[65vh] overflow-y-auto px-6 py-5">
          <div className="space-y-3">
            {listToExport.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-4 rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-3.5"
              >
                <div className="relative flex h-11 w-14 shrink-0 items-center">
                  <span
                    className="h-9 w-9 rounded-full ring-2 ring-white shadow-xs"
                    style={{ background: item.bodyColor.swatchGradient }}
                    title={`Body: ${item.bodyColor.name}`}
                    aria-hidden="true"
                  />
                  <span
                    className="-ml-3.5 h-9 w-9 rounded-full ring-2 ring-white shadow-xs"
                    style={{ background: item.rimColor.swatchGradient }}
                    title={`Velg: ${item.rimColor.name}`}
                    aria-hidden="true"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onLoadBuild(item);
                        onClose();
                      }}
                      className="truncate text-left text-sm font-semibold text-zinc-950 hover:underline"
                    >
                      {item.bike.name} · {item.generation.years}
                    </button>
                    {savedBuilds.length > 0 && (
                      <button
                        type="button"
                        onClick={() => onRemoveBuild(item.id)}
                        aria-label={`Hapus ${item.bike.shortName} dari catatan`}
                        className="rounded-md p-1 text-zinc-400 transition-colors hover:bg-zinc-200/70 hover:text-zinc-900"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-zinc-600">
                    {item.generation.label} · Body{' '}
                    <strong className="font-medium text-zinc-900">
                      {item.bodyColor.shortName}
                    </strong>{' '}
                    ({finishName(item.bodyFinish)}) · Velg{' '}
                    <strong className="font-medium text-zinc-900">
                      {item.rimColor.shortName}
                    </strong>{' '}
                    ({finishName(item.rimFinish)})
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    {item.generation.rimSize} · Velg{' '}
                    <span className="font-mono tabular-nums">
                      {item.rimColor.estimatedCost}
                    </span>
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-5">
            <label
              htmlFor="workshop-note-preview"
              className="block text-xs font-medium text-zinc-600"
            >
              Teks ringkasan resep cat
            </label>
            <textarea
              id="workshop-note-preview"
              readOnly
              rows={8}
              value={generateWorkshopNote()}
              className="mt-2 w-full rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 font-mono text-xs leading-relaxed text-zinc-800 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-zinc-100 px-6 py-4">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-xs font-medium text-zinc-800 transition-colors hover:border-zinc-400 hover:text-zinc-950 whitespace-nowrap"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                Tersalin
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                Salin Teks
              </>
            )}
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] rounded-lg px-3.5 py-2 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950 whitespace-nowrap"
            >
              Tutup
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onProceedToOrder(currentBuild);
              }}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 whitespace-nowrap"
            >
              <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
              Order via WA Taufiq
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
