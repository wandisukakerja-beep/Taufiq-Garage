import React, { useEffect, useMemo, useState } from 'react';
import {
  X,
  CheckCircle2,
  Camera,
  ArrowLeft,
  ShoppingBag,
  Sparkles,
  User,
  MapPin,
  FileText,
  ExternalLink,
  Copy,
  Check,
} from 'lucide-react';
import {
  BACKYARD_LOGO_SRC,
  BIKE_MODELS,
  BikeGeneration,
  BikeModel,
  TAUFIQ_PHOTO_SRC,
} from '../data/bikes';
import {
  BODY_COLORS,
  BodyColor,
  ClearFinishMode,
  RIM_COLORS,
  RimColor,
} from '../data/colors';
import { useRenderedBike } from '../hooks/useRenderedBike';

export type OrderPackageType = 'velg' | 'body' | 'full';

interface OrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialBike: BikeModel;
  initialGeneration: BikeGeneration;
  initialBodyColor: BodyColor;
  initialBodyFinish: ClearFinishMode;
  initialRimColor: RimColor;
  initialRimFinish: ClearFinishMode;
}

const TAUFIQ_NAME = 'Taufiq Muhammad';
const TAUFIQ_PHONE_DISPLAY = '082117144939';
const TAUFIQ_WA_NUMBER = '6282117144939';

const WhatsAppIcon: React.FC<{ className?: string }> = ({ className = 'h-5 w-5' }) => (
  <svg
    viewBox="0 0 32 32"
    fill="currentColor"
    aria-hidden="true"
    className={className}
  >
    <path d="M16.004 3.2c-7.058 0-12.8 5.742-12.8 12.8 0 2.257.59 4.46 1.71 6.398L3.2 28.8l6.58-1.682a12.74 12.74 0 0 0 6.224 1.622h.006c7.057 0 12.796-5.742 12.796-12.8 0-3.42-1.333-6.635-3.752-9.052A12.716 12.716 0 0 0 16.004 3.2Zm0 23.38h-.005a10.57 10.57 0 0 1-5.39-1.477l-.386-.23-3.904 1 1.042-3.806-.252-.4a10.556 10.556 0 0 1-1.62-5.667c0-5.84 4.753-10.59 10.6-10.59 2.83 0 5.49 1.103 7.49 3.105a10.528 10.528 0 0 1 3.1 7.493c-.002 5.84-4.756 10.572-10.675 10.572Zm5.808-7.93c-.318-.16-1.884-.93-2.176-1.036-.292-.106-.504-.16-.716.16-.212.318-.822 1.036-1.008 1.248-.186.212-.372.238-.69.08-.318-.16-1.344-.495-2.56-1.578-.946-.844-1.585-1.886-1.77-2.205-.186-.318-.02-.49.14-.648.143-.142.318-.372.478-.558.16-.186.212-.318.318-.53.106-.212.053-.398-.027-.558-.08-.16-.716-1.726-.982-2.364-.258-.62-.52-.536-.716-.546-.185-.01-.398-.012-.61-.012-.212 0-.558.08-.85.398-.292.318-1.114 1.088-1.114 2.654 0 1.566 1.14 3.078 1.3 3.29.16.212 2.245 3.428 5.438 4.806.76.328 1.352.524 1.814.67.762.243 1.456.208 2.004.126.612-.092 1.884-.77 2.15-1.514.265-.744.265-1.38.186-1.514-.08-.132-.292-.212-.61-.372Z" />
  </svg>
);

const finishLabelOf = (m: ClearFinishMode) =>
  m === 'gloss' ? 'Gloss 2K' : m === 'satin' ? 'Semi-Gloss' : 'Satin Doff';

function generateOrderCode(): string {
  const now = new Date();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `BG-${mm}${dd}-${rand}`;
}

export const OrderModal: React.FC<OrderModalProps> = ({
  isOpen,
  onClose,
  initialBike,
  initialGeneration,
  initialBodyColor,
  initialBodyFinish,
  initialRimColor,
  initialRimFinish,
}) => {
  const [step, setStep] = useState<'form' | 'confirmed'>('form');
  const [orderCode, setOrderCode] = useState<string>(() => generateOrderCode());

  const [bikeId, setBikeId] = useState<string>(initialBike.id);
  const [genId, setGenId] = useState<string>(initialGeneration.id);
  const [pkg, setPkg] = useState<OrderPackageType>(
    initialBodyColor.isOriginal ? 'velg' : 'full'
  );
  const [bodyColorId, setBodyColorId] = useState<string>(initialBodyColor.id);
  const [bodyFinish, setBodyFinish] = useState<ClearFinishMode>(initialBodyFinish);
  const [rimColorId, setRimColorId] = useState<string>(initialRimColor.id);
  const [rimFinish, setRimFinish] = useState<ClearFinishMode>(initialRimFinish);

  const [customerName, setCustomerName] = useState<string>('');
  const [customerCity, setCustomerCity] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [nameError, setNameError] = useState<boolean>(false);
  const [copiedTemplate, setCopiedTemplate] = useState<boolean>(false);

  // Sync modal defaults whenever opened with latest studio selections
  useEffect(() => {
    if (isOpen) {
      setStep('form');
      setOrderCode(generateOrderCode());
      setBikeId(initialBike.id);
      setGenId(initialGeneration.id);
      setPkg(initialBodyColor.isOriginal ? 'velg' : 'full');
      setBodyColorId(initialBodyColor.id);
      setBodyFinish(initialBodyFinish);
      setRimColorId(initialRimColor.id);
      setRimFinish(initialRimFinish);
      setNameError(false);
    }
  }, [
    isOpen,
    initialBike,
    initialGeneration,
    initialBodyColor,
    initialBodyFinish,
    initialRimColor,
    initialRimFinish,
  ]);

  const selectedBike = useMemo(
    () => BIKE_MODELS.find((b) => b.id === bikeId) ?? initialBike,
    [bikeId, initialBike]
  );

  const selectedGen = useMemo(
    () =>
      selectedBike.generations.find((g) => g.id === genId) ??
      selectedBike.generations[0],
    [selectedBike, genId]
  );

  const selectedBodyColor = useMemo(() => {
    if (bodyColorId === initialBodyColor.id) return initialBodyColor;
    return BODY_COLORS.find((c) => c.id === bodyColorId) ?? BODY_COLORS[0];
  }, [bodyColorId, initialBodyColor]);

  const selectedRimColor = useMemo(() => {
    if (rimColorId === initialRimColor.id) return initialRimColor;
    return RIM_COLORS.find((c) => c.id === rimColorId) ?? RIM_COLORS[0];
  }, [rimColorId, initialRimColor]);

  // Visual preview matches selected package (e.g. if only rim, show original body; if only body, show black OEM rim)
  const previewBodyColor =
    pkg === 'velg' ? BODY_COLORS[0] : selectedBodyColor;
  const previewBodyFinish = pkg === 'velg' ? 'gloss' : bodyFinish;
  const previewRimColor =
    pkg === 'body'
      ? RIM_COLORS.find((r) => r.id === 'black-oem') ?? selectedRimColor
      : selectedRimColor;
  const previewRimFinish = pkg === 'body' ? 'satin' : rimFinish;

  const { src: previewSrc } = useRenderedBike(
    selectedGen,
    previewRimColor,
    previewRimFinish,
    previewBodyColor,
    previewBodyFinish
  );

  if (!isOpen) return null;

  const packageLabel =
    pkg === 'velg'
      ? 'Repaint Velg Saja (Depan + Belakang)'
      : pkg === 'body'
      ? 'Repaint Full Body Halus Saja'
      : 'Paket Full Body Halus + 2 Velg';

  const estimatedPriceLabel =
    pkg === 'velg'
      ? selectedRimColor.estimatedCost
      : pkg === 'body'
      ? selectedBodyColor.isOriginal
        ? 'Rp 850.000 – Rp 1.150.000'
        : selectedBodyColor.estimatedCost
      : 'Rp 1.150.000 – Rp 1.750.000 (Paket Hemat)';

  const handleBikeChange = (newBikeId: string) => {
    setBikeId(newBikeId);
    const nextBike = BIKE_MODELS.find((b) => b.id === newBikeId);
    if (nextBike && nextBike.generations.length > 0) {
      setGenId(nextBike.generations[0].id);
    }
  };

  const handleConfirmOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim()) {
      setNameError(true);
      return;
    }
    setNameError(false);
    setOrderCode(generateOrderCode());
    setStep('confirmed');
  };

  const buildWhatsAppMessage = () => {
    const lines = [
      `Halo Mas Taufiq, saya mau order repaint di *BACKYARD GARAGE* (#BACKGROUNDPINKWORKS).`,
      ``,
      `*DETAIL ORDER CHECKOUT*`,
      `• No. Order: *${orderCode}*`,
      `• Nama Pemesan: *${customerName.trim() || '-'}*`,
      ...(customerCity.trim() ? [`• Domisili: ${customerCity.trim()}`] : []),
      `• Jenis Motor: *${selectedBike.name}* (${selectedBike.category})`,
      `• Tahun / Generasi: *${selectedGen.label} (${selectedGen.years})*`,
      `• Ukuran Velg: ${selectedGen.rimSize}`,
      `• Paket Layanan: *${packageLabel}*`,
      ...(pkg !== 'velg'
        ? [
            `• Warna Body: *${selectedBodyColor.name}* — Finishing *${finishLabelOf(bodyFinish)}*`,
            `  (Ref. Cat Body: ${selectedBodyColor.codeRef})`,
          ]
        : []),
      ...(pkg !== 'body'
        ? [
            `• Warna Velg: *${selectedRimColor.name}* — Finishing *${finishLabelOf(rimFinish)}*`,
            `  (Ref. Cat Velg: ${selectedRimColor.colorCodeRef})`,
          ]
        : []),
      `• Estimasi Biaya: *${estimatedPriceLabel}*`,
      ...(notes.trim() ? [`• Catatan Tambahan: ${notes.trim()}`] : []),
      ``,
      `Saya juga sudah screenshot bukti order & hasil simulasinya. Mohon info jadwal pengerjaan ya Mas Taufiq!`,
    ];
    return lines.join('\n');
  };

  const buildWhatsAppHref = () =>
    `https://api.whatsapp.com/send?phone=${TAUFIQ_WA_NUMBER}&text=${encodeURIComponent(
      buildWhatsAppMessage()
    )}`;

  const handleCopyTemplate = async () => {
    try {
      await navigator.clipboard.writeText(buildWhatsAppMessage());
      setCopiedTemplate(true);
      setTimeout(() => setCopiedTemplate(false), 2000);
    } catch {
      setCopiedTemplate(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/70 p-3 sm:p-5 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-modal-title"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Top Header */}
        <div className="flex items-center justify-between border-b border-zinc-200/80 bg-zinc-950 px-5 py-4 text-white sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/25 bg-white">
              <img
                src={BACKYARD_LOGO_SRC}
                alt="Logo Backyard Garage"
                referrerPolicy="no-referrer"
                className="h-full w-full scale-[1.14] rounded-full object-cover"
              />
            </div>
            <div className="min-w-0">
              <h2
                id="order-modal-title"
                className="truncate font-display text-base font-bold tracking-tight text-white"
              >
                {step === 'form'
                  ? 'Order Repaint · BACKYARD GARAGE'
                  : 'Order Dikonfirmasi · Screenshot Bukti Ini'}
              </h2>
              <p className="truncate font-mono text-[11px] text-zinc-300">
                by Taufiq · #BACKGROUNDPINKWORKS
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup jendela order"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-zinc-300 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* STEP 1: ORDER FORM */}
        {step === 'form' ? (
          <form
            onSubmit={handleConfirmOrder}
            className="flex flex-1 flex-col overflow-hidden"
          >
            <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
              {/* Live Preview Card */}
              <div className="grid grid-cols-1 gap-4 rounded-2xl border border-zinc-200/90 bg-zinc-50/70 p-3.5 sm:grid-cols-[200px_1fr] sm:items-center">
                <div className="aspect-[3/2] w-full overflow-hidden rounded-xl border border-zinc-200 bg-white">
                  <img
                    src={previewSrc}
                    alt={`Preview order ${selectedBike.name}`}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                    Preview Pesanan Anda
                  </p>
                  <p className="mt-0.5 truncate text-base font-semibold text-zinc-950">
                    {selectedBike.name}
                  </p>
                  <p className="text-xs text-zinc-600">
                    {selectedGen.label} ({selectedGen.years}) · {selectedGen.rimSize}
                  </p>
                  <div className="mt-2.5 flex flex-wrap items-center gap-3 text-xs text-zinc-700">
                    {pkg !== 'velg' && (
                      <span className="inline-flex items-center gap-1.5">
                        <span
                          className="h-3 w-3 rounded-full ring-1 ring-black/15"
                          style={{ background: selectedBodyColor.swatchGradient }}
                        />
                        Body {selectedBodyColor.shortName}
                      </span>
                    )}
                    {pkg !== 'body' && (
                      <span className="inline-flex items-center gap-1.5">
                        <span
                          className="h-3 w-3 rounded-full ring-1 ring-black/15"
                          style={{ background: selectedRimColor.swatchGradient }}
                        />
                        Velg {selectedRimColor.shortName}
                      </span>
                    )}
                  </div>
                  <p className="mt-2 font-mono text-xs font-semibold text-zinc-950">
                    Estimasi: {estimatedPriceLabel}
                  </p>
                </div>
              </div>

              {/* Package Selector */}
              <div>
                <label className="block text-xs font-semibold text-zinc-900">
                  1. Pilih Paket Repaint
                </label>
                <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {(
                    [
                      {
                        id: 'velg',
                        title: 'Cat Velg Saja',
                        desc: 'Depan + Belakang (2 Velg)',
                      },
                      {
                        id: 'body',
                        title: 'Cat Body Saja',
                        desc: 'Full Body Halus Motor',
                      },
                      {
                        id: 'full',
                        title: 'Full Body + Velg',
                        desc: 'Paket Lengkap Hemat',
                      },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPkg(opt.id)}
                      aria-pressed={pkg === opt.id}
                      className={`rounded-xl border px-3.5 py-2.5 text-left transition-all ${
                        pkg === opt.id
                          ? 'border-zinc-950 bg-zinc-950 text-white shadow-xs'
                          : 'border-zinc-200 bg-white text-zinc-900 hover:border-zinc-400'
                      }`}
                    >
                      <p className="text-xs font-semibold">{opt.title}</p>
                      <p
                        className={`mt-0.5 text-[11px] ${
                          pkg === opt.id ? 'text-zinc-300' : 'text-zinc-500'
                        }`}
                      >
                        {opt.desc}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Motor & Generation Selector */}
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="order-bike"
                    className="block text-xs font-semibold text-zinc-900"
                  >
                    2. Jenis Motor
                  </label>
                  <select
                    id="order-bike"
                    value={selectedBike.id}
                    onChange={(e) => handleBikeChange(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 text-base font-medium text-zinc-950 focus:border-zinc-950 focus:bg-white focus:outline-none sm:h-10 sm:text-xs"
                  >
                    {BIKE_MODELS.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name} ({b.category})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="order-gen"
                    className="block text-xs font-semibold text-zinc-900"
                  >
                    3. Tahun / Generasi Motor
                  </label>
                  <select
                    id="order-gen"
                    value={selectedGen.id}
                    onChange={(e) => setGenId(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 text-base font-medium text-zinc-950 focus:border-zinc-950 focus:bg-white focus:outline-none sm:h-10 sm:text-xs"
                  >
                    {selectedBike.generations.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.label} ({g.years})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Colors Selection */}
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                {pkg !== 'velg' && (
                  <div className="space-y-2 rounded-xl border border-zinc-200/80 bg-zinc-50/50 p-3.5">
                    <label
                      htmlFor="order-body-color"
                      className="block text-xs font-semibold text-zinc-900"
                    >
                      Warna Body Motor
                    </label>
                    <select
                      id="order-body-color"
                      value={selectedBodyColor.id}
                      onChange={(e) => setBodyColorId(e.target.value)}
                      className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-2.5 text-xs font-medium text-zinc-950 focus:border-zinc-950 focus:outline-none"
                    >
                      {initialBodyColor.id.startsWith('custom-body-') && (
                        <option value={initialBodyColor.id}>
                          {initialBodyColor.name}
                        </option>
                      )}
                      {BODY_COLORS.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                    <div className="flex gap-1 pt-0.5">
                      {(['gloss', 'satin', 'doff'] as const).map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setBodyFinish(m)}
                          className={`flex-1 rounded-md py-1.5 text-[11px] font-medium transition-colors ${
                            bodyFinish === m
                              ? 'bg-zinc-950 text-white'
                              : 'bg-white text-zinc-600 ring-1 ring-zinc-200 hover:text-zinc-950'
                          }`}
                        >
                          {finishLabelOf(m)}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {pkg !== 'body' && (
                  <div className="space-y-2 rounded-xl border border-zinc-200/80 bg-zinc-50/50 p-3.5">
                    <label
                      htmlFor="order-rim-color"
                      className="block text-xs font-semibold text-zinc-900"
                    >
                      Warna Velg
                    </label>
                    <select
                      id="order-rim-color"
                      value={selectedRimColor.id}
                      onChange={(e) => setRimColorId(e.target.value)}
                      className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-2.5 text-xs font-medium text-zinc-950 focus:border-zinc-950 focus:outline-none"
                    >
                      {initialRimColor.id.startsWith('custom-rim-') && (
                        <option value={initialRimColor.id}>
                          {initialRimColor.name}
                        </option>
                      )}
                      {RIM_COLORS.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                    <div className="flex gap-1 pt-0.5">
                      {(['gloss', 'satin', 'doff'] as const).map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setRimFinish(m)}
                          className={`flex-1 rounded-md py-1.5 text-[11px] font-medium transition-colors ${
                            rimFinish === m
                              ? 'bg-zinc-950 text-white'
                              : 'bg-white text-zinc-600 ring-1 ring-zinc-200 hover:text-zinc-950'
                          }`}
                        >
                          {finishLabelOf(m)}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Customer Info */}
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="order-customer-name"
                    className="flex items-center gap-1.5 text-xs font-semibold text-zinc-900"
                  >
                    <User className="h-3.5 w-3.5 text-zinc-500" aria-hidden="true" />
                    Nama Pemesan <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="order-customer-name"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => {
                      setCustomerName(e.target.value);
                      if (nameError) setNameError(false);
                    }}
                    placeholder="Contoh: Reza Pratama"
                    className={`mt-1.5 h-11 w-full rounded-xl border bg-zinc-50 px-3 text-base text-zinc-950 placeholder:text-zinc-400 focus:bg-white focus:outline-none sm:h-10 sm:text-xs ${
                      nameError
                        ? 'border-red-500 ring-1 ring-red-500'
                        : 'border-zinc-200 focus:border-zinc-950'
                    }`}
                  />
                  {nameError && (
                    <p className="mt-1 text-[11px] text-red-600">
                      Mohon isi nama pemesan terlebih dahulu.
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="order-customer-city"
                    className="flex items-center gap-1.5 text-xs font-semibold text-zinc-900"
                  >
                    <MapPin className="h-3.5 w-3.5 text-zinc-500" aria-hidden="true" />
                    Kota / Domisili (Opsional)
                  </label>
                  <input
                    id="order-customer-city"
                    type="text"
                    value={customerCity}
                    onChange={(e) => setCustomerCity(e.target.value)}
                    placeholder="Contoh: Bandung / Jakarta"
                    className="mt-1.5 h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 text-base text-zinc-950 placeholder:text-zinc-400 focus:border-zinc-950 focus:bg-white focus:outline-none sm:h-10 sm:text-xs"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="order-notes"
                  className="flex items-center gap-1.5 text-xs font-semibold text-zinc-900"
                >
                  <FileText className="h-3.5 w-3.5 text-zinc-500" aria-hidden="true" />
                  Catatan Tambahan (Opsional)
                </label>
                <textarea
                  id="order-notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Contoh: Mau sekalian cat kaliper rem, rencana antar motor hari Sabtu..."
                  className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-base text-zinc-950 placeholder:text-zinc-400 focus:border-zinc-950 focus:bg-white focus:outline-none sm:text-xs"
                />
              </div>
            </div>

            {/* Footer Actions */}
            <div className="flex items-center justify-between gap-3 border-t border-zinc-200/80 bg-zinc-50 px-5 py-4 sm:px-6">
              <div>
                <p className="text-[11px] text-zinc-500">Estimasi Biaya</p>
                <p className="font-mono text-xs font-semibold text-zinc-950 sm:text-sm">
                  {estimatedPriceLabel}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[42px] rounded-xl px-4 py-2 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-200/70 hover:text-zinc-950 whitespace-nowrap"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-zinc-950 px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-zinc-800 whitespace-nowrap"
                >
                  <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                  Konfirmasi Order
                </button>
              </div>
            </div>
          </form>
        ) : (
          /* STEP 2: CONFIRMED POP-UP WITH TAUFIQ MUHAMMAD CIRCULAR PHOTO & WHATSAPP LINK */
          <div className="flex flex-1 flex-col overflow-hidden">
            <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
              {/* Screenshot Instruction Banner */}
              <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/90 p-4 text-emerald-950">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white">
                  <Camera className="h-4 w-4" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs font-bold sm:text-sm">
                    Silakan hubungi WhatsApp Taufiq Muhammad dan screenshot order ini!
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-emerald-800">
                    Kirimkan screenshot kartu order di bawah ke WhatsApp Taufiq agar jadwal pengecatan dan warna yang dipilih langsung diproses sesuai simulasi.
                  </p>
                </div>
              </div>

              {/* Screenshot-Ready Order Summary Ticket */}
              <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">
                <div className="flex items-center justify-between border-b border-zinc-100 bg-zinc-50 px-4 py-3">
                  <div className="flex items-center gap-2">
                    <CheckCircle2
                      className="h-4 w-4 text-emerald-600"
                      aria-hidden="true"
                    />
                    <span className="text-xs font-semibold text-zinc-950">
                      BUKTI ORDER REPAINT
                    </span>
                  </div>
                  <span className="font-mono text-xs font-bold text-zinc-900">
                    {orderCode}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-[195px_1fr] sm:items-center">
                  <div className="aspect-[3/2] w-full overflow-hidden rounded-xl border border-zinc-200 bg-white">
                    <img
                      src={previewSrc}
                      alt={`Hasil simulasi order ${selectedBike.name}`}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <dl className="space-y-1.5 text-xs">
                    <div className="flex justify-between gap-3">
                      <dt className="text-zinc-500">Pemesan</dt>
                      <dd className="text-right font-semibold text-zinc-950">
                        {customerName.trim()}
                        {customerCity.trim() ? ` (${customerCity.trim()})` : ''}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-zinc-500">Motor</dt>
                      <dd className="text-right font-semibold text-zinc-950">
                        {selectedBike.name}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-zinc-500">Tahun / Gen</dt>
                      <dd className="text-right font-medium text-zinc-800">
                        {selectedGen.label} ({selectedGen.years})
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-zinc-500">Paket</dt>
                      <dd className="text-right font-medium text-zinc-900">
                        {packageLabel}
                      </dd>
                    </div>
                    {pkg !== 'velg' && (
                      <div className="flex items-center justify-between gap-3">
                        <dt className="text-zinc-500">Warna Body</dt>
                        <dd className="inline-flex items-center gap-1.5 text-right font-semibold text-zinc-950">
                          <span
                            className="h-3 w-3 rounded-full ring-1 ring-black/15"
                            style={{ background: selectedBodyColor.swatchGradient }}
                          />
                          {selectedBodyColor.shortName} ({finishLabelOf(bodyFinish)})
                        </dd>
                      </div>
                    )}
                    {pkg !== 'body' && (
                      <div className="flex items-center justify-between gap-3">
                        <dt className="text-zinc-500">Warna Velg</dt>
                        <dd className="inline-flex items-center gap-1.5 text-right font-semibold text-zinc-950">
                          <span
                            className="h-3 w-3 rounded-full ring-1 ring-black/15"
                            style={{ background: selectedRimColor.swatchGradient }}
                          />
                          {selectedRimColor.shortName} ({finishLabelOf(rimFinish)})
                        </dd>
                      </div>
                    )}
                    <div className="flex justify-between gap-3 border-t border-zinc-100 pt-1.5">
                      <dt className="text-zinc-500">Estimasi</dt>
                      <dd className="text-right font-mono font-semibold text-zinc-950">
                        {estimatedPriceLabel}
                      </dd>
                    </div>
                    {notes.trim() && (
                      <div className="flex justify-between gap-3 pt-0.5">
                        <dt className="text-zinc-500">Catatan</dt>
                        <dd className="text-right text-zinc-700">{notes.trim()}</dd>
                      </div>
                    )}
                  </dl>
                </div>
              </div>

              {/* Taufiq Muhammad Direct WhatsApp Card with Circular Face Photo */}
              <div className="flex flex-col items-center gap-4 rounded-2xl border border-zinc-200 bg-zinc-950 p-5 text-white sm:flex-row sm:justify-between">
                <div className="flex flex-col items-center gap-3.5 text-center sm:flex-row sm:text-left">
                  <div className="relative shrink-0">
                    <img
                      src={TAUFIQ_PHOTO_SRC}
                      alt="Taufiq Muhammad — Owner BACKYARD GARAGE"
                      referrerPolicy="no-referrer"
                      className="h-20 w-20 rounded-full border-2 border-emerald-400 object-cover object-top shadow-lg"
                    />
                    <span
                      className="absolute -right-0.5 -bottom-0.5 flex h-7 w-7 items-center justify-center rounded-full border-2 border-zinc-950 bg-[#25D366] text-white shadow-xs"
                      aria-hidden="true"
                    >
                      <WhatsAppIcon className="h-4 w-4" />
                    </span>
                  </div>

                  <div>
                    <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                      Owner &amp; Painter · BACKYARD GARAGE
                    </p>
                    <p className="mt-0.5 font-display text-lg font-bold text-white">
                      {TAUFIQ_NAME}
                    </p>
                    <p className="mt-0.5 font-mono text-sm font-medium tracking-wide text-emerald-400">
                      {TAUFIQ_PHONE_DISPLAY}
                    </p>
                    <p className="mt-1 text-[11px] text-zinc-400">
                      #BACKGROUNDPINKWORKS
                    </p>
                  </div>
                </div>

                <div className="flex w-full flex-col items-center gap-1.5 sm:w-auto sm:items-end">
                  <a
                    href={buildWhatsAppHref()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-xl bg-[#25D366] px-5 py-3 text-sm font-bold text-zinc-950 shadow-md transition-all hover:bg-[#20bd5a] active:scale-[0.99] sm:w-auto whitespace-nowrap shrink-0"
                  >
                    <WhatsAppIcon className="h-5 w-5" />
                    <span>Kirim Order via WhatsApp</span>
                    <ExternalLink className="h-3.5 w-3.5 opacity-75" aria-hidden="true" />
                  </a>
                  <span className="text-[11px] text-zinc-400">
                    Template chat otomatis terisi sesuai form checkout
                  </span>
                </div>
              </div>

              {/* Auto-Filled WhatsApp Message Preview */}
              <div className="rounded-xl border border-zinc-200 bg-zinc-50/80 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-zinc-700">
                    Preview Template Pesan WhatsApp Otomatis
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyTemplate}
                    className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-zinc-600 transition-colors hover:bg-zinc-200/70 hover:text-zinc-950"
                  >
                    {copiedTemplate ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-600" aria-hidden="true" />
                        Tersalin
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" aria-hidden="true" />
                        Salin Template
                      </>
                    )}
                  </button>
                </div>
                <pre className="mt-2 max-h-32 overflow-y-auto whitespace-pre-wrap rounded-lg border border-zinc-200/80 bg-white p-2.5 font-mono text-[11px] leading-relaxed text-zinc-700">
                  {buildWhatsAppMessage()}
                </pre>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="flex items-center justify-between gap-3 border-t border-zinc-200/80 bg-zinc-50 px-5 py-3.5 sm:px-6">
              <button
                type="button"
                onClick={() => setStep('form')}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-200/70 hover:text-zinc-950 whitespace-nowrap"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                Ubah Pesanan
              </button>

              <button
                type="button"
                onClick={onClose}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-zinc-950 px-4 py-1.5 text-xs font-medium text-white transition-colors hover:bg-zinc-800 whitespace-nowrap"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Selesai
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
