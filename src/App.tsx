import { useState, useEffect, useRef } from 'react';
import {
  ArrowLeft,
  Bookmark,
  Calendar,
  Check,
  Copy,
  LayoutGrid,
  Palette,
  RotateCcw,
  Search,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import {
  BACKYARD_LOGO_SRC,
  BIKE_CATEGORIES,
  BIKE_MODELS,
  BikeCategory,
  BikeGeneration,
  BikeModel,
  GOOGLE_MAPS_URL,
  INSTAGRAM_URL,
  TIKTOK_URL,
} from './data/bikes';
import {
  BODY_COLORS,
  BODY_COLOR_FAMILIES,
  BodyColor,
  BodyColorFamily,
  COLOR_FAMILIES,
  ClearFinishMode,
  ColorFamily,
  PAINT_STEPS,
  RIM_COLORS,
  RimColor,
  createCustomBodyColor,
  createCustomRimColor,
} from './data/colors';
import { StudioViewer, ViewerMode } from './components/StudioViewer';
import { CompareSection } from './components/CompareSection';
import { GalleryGrid } from './components/GalleryGrid';
import { SavedBuild, SpecModal } from './components/SpecModal';
import { OrderModal } from './components/OrderModal';
import { MadeInIndonesiaLogo } from './components/MadeInIndonesiaLogo';
import { WelcomeBanner } from './components/WelcomeBanner';
import {
  GoogleMapsIcon,
  InstagramIcon,
  TikTokIcon,
} from './components/SocialIcons';

const CHECKLIST_ITEMS = [
  'Bawa foto simulasi HD dari BACKYARD GARAGE ini agar tone warna body & velg tidak meleset',
  'Pastikan bengkel melepas piringan cakram (disc brake) dan masking area bearing roda',
  'Untuk cat body plastik PP/ABS, pastikan memakai PP Primer / Epoxy agar cat tidak mudah mengelupas',
  'Konfirmasi penggunaan pernis PU 2K (dengan hardener) baik Gloss, Satin, maupun Doff agar tahan bensin & cuaca',
];

interface StoredBuildRef {
  id: string;
  bikeId: string;
  genId: string;
  rimColorId: string;
  rimCustomHex?: string;
  rimFinish: ClearFinishMode;
  bodyColorId: string;
  bodyCustomHex?: string;
  bodyFinish: ClearFinishMode;
}

export default function App() {
  const [selectedBike, setSelectedBike] = useState<BikeModel>(BIKE_MODELS[0]);
  const [selectedGeneration, setSelectedGeneration] = useState<BikeGeneration>(
    BIKE_MODELS[0].generations[0]
  );
  const [bikeCategory, setBikeCategory] = useState<'Semua' | BikeCategory>('Semua');
  const [bikeSearch, setBikeSearch] = useState<string>('');

  // Customizer active tab: Rim vs Body
  const [customizerTab, setCustomizerTab] = useState<'rim' | 'body'>('rim');

  // Rim color state
  const [activeRimColor, setActiveRimColor] = useState<RimColor>(RIM_COLORS[0]);
  const [rimFamily, setRimFamily] = useState<'Semua' | ColorFamily>('Semua');
  const [rimFinish, setRimFinish] = useState<ClearFinishMode>(RIM_COLORS[0].defaultFinish);
  const [customRimHex, setCustomRimHex] = useState<string>('#22C55E');

  // Body color state
  const [activeBodyColor, setActiveBodyColor] = useState<BodyColor>(BODY_COLORS[0]);
  const [bodyFamily, setBodyFamily] = useState<'Semua' | BodyColorFamily>('Semua');
  const [bodyFinish, setBodyFinish] = useState<ClearFinishMode>(BODY_COLORS[0].defaultFinish);
  const [customBodyHex, setCustomBodyHex] = useState<string>('#B91C1C');

  const [viewerMode, setViewerMode] = useState<ViewerMode>('split');
  const [checkedSteps, setCheckedSteps] = useState<Record<number, boolean>>({});
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [specModalOpen, setSpecModalOpen] = useState(false);
  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [welcomeBannerOpen, setWelcomeBannerOpen] = useState(true);
  const [isBikePickerOpen, setIsBikePickerOpen] = useState(false);
  const simStageRef = useRef<HTMLDivElement>(null);

  const [savedRefs, setSavedRefs] = useState<StoredBuildRef[]>(() => {
    try {
      const raw = localStorage.getItem('backyard_garage_builds_v3');
      return raw ? (JSON.parse(raw) as StoredBuildRef[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('backyard_garage_builds_v3', JSON.stringify(savedRefs));
    } catch {
      // Ignore storage errors
    }
  }, [savedRefs]);

  const handleSelectBike = (bike: BikeModel) => {
    const q = bikeSearch.trim().toLowerCase();
    const matchedGen = q
      ? bike.generations.find(
          (g) =>
            g.label.toLowerCase().includes(q) || g.years.toLowerCase().includes(q)
        )
      : undefined;
    setSelectedBike(bike);
    setSelectedGeneration(matchedGen ?? bike.generations[0]);
    setIsBikePickerOpen(false);
    window.requestAnimationFrame(() => {
      simStageRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    });
  };

  const savedBuilds: SavedBuild[] = savedRefs
    .map((ref) => {
      const bike = BIKE_MODELS.find((b) => b.id === ref.bikeId);
      if (!bike) return null;
      const generation =
        bike.generations.find((g) => g.id === ref.genId) ?? bike.generations[0];
      const rimColor = ref.rimCustomHex
        ? createCustomRimColor(ref.rimCustomHex, ref.rimFinish)
        : RIM_COLORS.find((c) => c.id === ref.rimColorId);
      const bodyColor = ref.bodyCustomHex
        ? createCustomBodyColor(ref.bodyCustomHex, ref.bodyFinish)
        : BODY_COLORS.find((c) => c.id === ref.bodyColorId);
      if (!rimColor || !bodyColor) return null;
      return {
        id: ref.id,
        bike,
        generation,
        rimColor,
        rimFinish: ref.rimFinish,
        bodyColor,
        bodyFinish: ref.bodyFinish,
      };
    })
    .filter((item): item is SavedBuild => item !== null);

  const currentBuildId = `${selectedBike.id}:${selectedGeneration.id}__R:${activeRimColor.id}:${rimFinish}__B:${activeBodyColor.id}:${bodyFinish}`;
  const isCurrentSaved = savedRefs.some((r) => r.id === currentBuildId);

  const filteredBikes = BIKE_MODELS.filter((b) => {
    const matchesCat = bikeCategory === 'Semua' || b.category === bikeCategory;
    const q = bikeSearch.trim().toLowerCase();
    const matchesQuery =
      !q ||
      b.name.toLowerCase().includes(q) ||
      b.brand.toLowerCase().includes(q) ||
      b.category.toLowerCase().includes(q) ||
      b.generations.some(
        (g) =>
          g.label.toLowerCase().includes(q) || g.years.toLowerCase().includes(q)
      );
    return matchesCat && matchesQuery;
  });

  const filteredRimColors =
    rimFamily === 'Semua'
      ? RIM_COLORS
      : RIM_COLORS.filter((c) => c.family === rimFamily);

  const filteredBodyColors =
    bodyFamily === 'Semua'
      ? BODY_COLORS
      : BODY_COLORS.filter((c) => c.family === bodyFamily);

  const handleSelectRimColor = (color: RimColor) => {
    setActiveRimColor(color);
    setRimFinish(color.defaultFinish);
  };

  const handleSelectBodyColor = (color: BodyColor) => {
    setActiveBodyColor(color);
    setBodyFinish(color.defaultFinish);
  };

  const handleCustomRimHexChange = (hex: string) => {
    setCustomRimHex(hex);
    setActiveRimColor(createCustomRimColor(hex, rimFinish));
  };

  const handleCustomBodyHexChange = (hex: string) => {
    setCustomBodyHex(hex);
    setActiveBodyColor(createCustomBodyColor(hex, bodyFinish));
  };

  const handleRimFinishChange = (mode: ClearFinishMode) => {
    setRimFinish(mode);
    if (activeRimColor.id.startsWith('custom-rim-')) {
      setActiveRimColor(createCustomRimColor(customRimHex, mode));
    }
  };

  const handleBodyFinishChange = (mode: ClearFinishMode) => {
    setBodyFinish(mode);
    if (activeBodyColor.id.startsWith('custom-body-')) {
      setActiveBodyColor(createCustomBodyColor(customBodyHex, mode));
    }
  };

  const handleResetColors = () => {
    setActiveRimColor(RIM_COLORS[0]);
    setRimFinish(RIM_COLORS[0].defaultFinish);
    setActiveBodyColor(BODY_COLORS[0]);
    setBodyFinish(BODY_COLORS[0].defaultFinish);
  };

  const toggleSaveBuild = (
    bike: BikeModel,
    generation: BikeGeneration,
    rimColor: RimColor,
    rFinish: ClearFinishMode,
    bodyColor: BodyColor,
    bFinish: ClearFinishMode
  ) => {
    const id = `${bike.id}:${generation.id}__R:${rimColor.id}:${rFinish}__B:${bodyColor.id}:${bFinish}`;
    setSavedRefs((prev) => {
      if (prev.some((r) => r.id === id)) {
        return prev.filter((r) => r.id !== id);
      }
      return [
        ...prev,
        {
          id,
          bikeId: bike.id,
          genId: generation.id,
          rimColorId: rimColor.id,
          rimCustomHex: rimColor.id.startsWith('custom-rim-')
            ? rimColor.hex
            : undefined,
          rimFinish: rFinish,
          bodyColorId: bodyColor.id,
          bodyCustomHex: bodyColor.id.startsWith('custom-body-')
            ? bodyColor.hex
            : undefined,
          bodyFinish: bFinish,
        },
      ];
    });
  };

  const handleRemoveSaved = (id: string) => {
    setSavedRefs((prev) => prev.filter((r) => r.id !== id));
  };

  const handleLoadBuild = (build: SavedBuild) => {
    setSelectedBike(build.bike);
    setSelectedGeneration(build.generation);
    setActiveRimColor(build.rimColor);
    setRimFinish(build.rimFinish);
    setActiveBodyColor(build.bodyColor);
    setBodyFinish(build.bodyFinish);
    setIsBikePickerOpen(false);
    if (build.rimColor.id.startsWith('custom-rim-')) {
      setCustomRimHex(build.rimColor.hex);
    }
    if (build.bodyColor.id.startsWith('custom-body-')) {
      setCustomBodyHex(build.bodyColor.hex);
    }
  };

  const finishLabelOf = (m: ClearFinishMode) =>
    m === 'gloss' ? 'Gloss 2K' : m === 'satin' ? 'Semi-Gloss' : 'Satin Doff';

  const handleQuickCopySpec = async () => {
    const text = `BACKYARD GARAGE by Taufiq (#BACKGROUNDPINKWORKS · MADE IN INDONESIA)\nMotor: ${selectedBike.name} — ${selectedGeneration.label} (${selectedGeneration.years}, ${selectedGeneration.rimSize})\nBody: ${activeBodyColor.name} (${finishLabelOf(bodyFinish)}) | Ref: ${activeBodyColor.codeRef}\nVelg: ${activeRimColor.name} (${finishLabelOf(rimFinish)}) | Ref: ${activeRimColor.colorCodeRef}\nPrimer Velg: ${activeRimColor.primerBase}\nPernis: ${activeRimColor.clearCoat}\nEstimasi Velg: ${activeRimColor.estimatedCost}\nWhatsApp Order: Taufiq Muhammad (082117144939)`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(currentBuildId);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      setSpecModalOpen(true);
    }
  };

  const toggleChecklist = (index: number) => {
    setCheckedSteps((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  const totalGenerations = BIKE_MODELS.reduce(
    (sum, b) => sum + b.generations.length,
    0
  );

  return (
    <div className="min-h-screen bg-[#F3F4F6] text-zinc-950">
      {/* Centered Masthead Header: Left Main Logo + Made in Indonesia Side by Side */}
      <header className="sticky top-0 z-40 border-b border-zinc-200/90 bg-white/95 shadow-2xs backdrop-blur-md">
        <div className="mx-auto grid max-w-[1280px] grid-cols-[auto_1fr_auto] items-center gap-2 px-3 py-2.5 sm:grid-cols-[1fr_auto_1fr] sm:gap-4 sm:px-6 lg:px-8">
          {/* Left Zone: Main Circular HD Logo + Made in Indonesia Directly on Its Right + Desktop Nav */}
          <div className="flex items-center gap-3.5 lg:gap-5 min-w-0">
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <a
                href="#simulasi"
                aria-label="Backyard Garage Beranda"
                className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white ring-1 ring-zinc-200 transition-transform duration-200 hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 sm:h-10 sm:w-10 lg:h-12 lg:w-12"
              >
                <img
                  src={BACKYARD_LOGO_SRC}
                  alt="Logo Utama Bulat HD BACKYARD GARAGE"
                  referrerPolicy="no-referrer"
                  className="h-full w-full scale-[1.14] rounded-full object-cover"
                />
              </a>

              <div
                title="Made in Indonesia"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white sm:h-10 sm:w-10 lg:h-12 lg:w-12"
              >
                <MadeInIndonesiaLogo className="h-9 w-9 sm:h-10 sm:w-10 lg:h-12 lg:w-12" />
              </div>
            </div>

            <nav
              aria-label="Navigasi utama"
              className="hidden xl:flex items-center gap-5 text-sm font-medium text-zinc-600"
            >
              <a
                href="#simulasi"
                className="transition-colors hover:text-zinc-950 hover:underline underline-offset-4 whitespace-nowrap shrink-0"
              >
                Simulasi
              </a>
              <a
                href="#bandingkan"
                className="transition-colors hover:text-zinc-950 hover:underline underline-offset-4 whitespace-nowrap shrink-0"
              >
                Bandingkan
              </a>
              <a
                href="#galeri"
                className="transition-colors hover:text-zinc-950 hover:underline underline-offset-4 whitespace-nowrap shrink-0"
              >
                Galeri
              </a>
              <a
                href="#resep"
                className="transition-colors hover:text-zinc-950 hover:underline underline-offset-4 whitespace-nowrap shrink-0"
              >
                Resep Cat
              </a>
            </nav>
          </div>

          {/* Center Zone: Centered Brand Title + #BACKGROUNDPINKWORKS */}
          <a
            href="#simulasi"
            className="flex min-w-0 flex-col items-center text-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-zinc-950 sm:whitespace-nowrap sm:shrink-0"
          >
            <span className="truncate font-display text-[13px] font-extrabold tracking-tight text-zinc-950 sm:text-lg lg:text-xl">
              BACKYARD GARAGE{' '}
              <span className="font-semibold text-zinc-500">by Taufiq</span>
            </span>
            <span className="mt-0.5 truncate font-mono text-[9px] font-semibold tracking-wider text-zinc-600 sm:text-xs sm:tracking-widest">
              #BACKGROUNDPINKWORKS
            </span>
          </a>

          {/* Right Zone: Instagram, TikTok & Google Maps Logo-Only Redirects + Saved Builds + Order CTA */}
          <div className="flex items-center justify-end gap-1 sm:gap-2">
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram BACKYARD GARAGE"
              title="Instagram @backyardgarage31"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-zinc-200 bg-white transition-all hover:scale-105 hover:border-zinc-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 sm:h-10 sm:w-10"
            >
              <InstagramIcon className="h-4 w-4 sm:h-5 sm:w-5" />
            </a>

            <a
              href={TIKTOK_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="TikTok BACKYARD GARAGE"
              title="TikTok @backyardgarage_31"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-zinc-200 bg-white transition-all hover:scale-105 hover:border-zinc-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 sm:h-10 sm:w-10"
            >
              <TikTokIcon className="h-4 w-4 sm:h-5 sm:w-5" variant="light" />
            </a>

            <a
              href={GOOGLE_MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Lokasi Google Maps BACKYARD GARAGE"
              title="Lokasi Bengkel di Google Maps"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-zinc-200 bg-white transition-all hover:scale-105 hover:border-zinc-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 sm:h-10 sm:w-10"
            >
              <GoogleMapsIcon className="h-4 w-4 sm:h-5 sm:w-5" />
            </a>

            <button
              type="button"
              onClick={() => setSpecModalOpen(true)}
              aria-label="Catatan Bengkel"
              title="Catatan Bengkel Tersimpan"
              className="relative inline-flex h-8 w-8 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-700 transition-colors hover:border-zinc-400 hover:text-zinc-950 shrink-0 sm:h-10 sm:w-10"
            >
              <Bookmark className="h-4 w-4" aria-hidden="true" />
              {savedBuilds.length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-zinc-950 px-1 font-mono text-[10px] font-bold text-white">
                  {savedBuilds.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setOrderModalOpen(true)}
              className="inline-flex min-h-[32px] items-center justify-center gap-1.5 rounded-xl bg-zinc-950 px-2.5 py-1.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 whitespace-nowrap shrink-0 sm:min-h-[40px] sm:px-4 sm:py-2"
            >
              <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Order</span>
            </button>
          </div>
        </div>

        {/* Mobile Compact Quick-Nav Bar */}
        <nav
          aria-label="Navigasi cepat mobile"
          className="no-scrollbar flex items-center justify-center gap-4 overflow-x-auto border-t border-zinc-100 bg-zinc-50/90 px-3 py-1.5 text-xs font-medium text-zinc-600 xl:hidden"
        >
          <a href="#simulasi" className="whitespace-nowrap hover:text-zinc-950">
            Simulasi
          </a>
          <a href="#bandingkan" className="whitespace-nowrap hover:text-zinc-950">
            Bandingkan
          </a>
          <a href="#galeri" className="whitespace-nowrap hover:text-zinc-950">
            Galeri
          </a>
          <a href="#resep" className="whitespace-nowrap hover:text-zinc-950">
            Resep Cat
          </a>
        </nav>
      </header>

      <main>
        {/* Main Studio Configurator — Focused Simulation Mode */}
        <section id="simulasi" className="scroll-mt-24 pt-4 pb-16 sm:pt-6">
          <div
            ref={simStageRef}
            className="mx-auto max-w-[1280px] scroll-mt-24 px-4 sm:px-6 lg:px-8"
          >
            {/* Compact Active Motor Bar (Focus Mode) OR Expanded Full Garage Picker */}
            {!isBikePickerOpen ? (
              <div className="mb-5 rounded-2xl border border-zinc-200/90 bg-white px-3.5 py-2.5 shadow-2xs sm:px-4">
                <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
                  {/* Active Motor Summary + Instant "Ganti Motor" Button */}
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="h-11 w-16 shrink-0 overflow-hidden rounded-lg border border-zinc-200 bg-white">
                        <img
                          src={
                            selectedGeneration.visual.beforeImage ??
                            selectedGeneration.visual.baseImage
                          }
                          alt={selectedBike.name}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-[11px] font-medium text-zinc-500">
                          Motor Aktif · {selectedBike.brand} · {selectedGeneration.rimSize}
                        </p>
                        <p className="truncate font-display text-sm font-bold text-zinc-950 sm:text-base">
                          {selectedBike.name}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setIsBikePickerOpen(true)}
                      className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl bg-zinc-950 px-3.5 py-2 text-xs font-semibold text-white shadow-2xs transition-colors hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 whitespace-nowrap"
                    >
                      <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Ganti Motor ({BIKE_MODELS.length})</span>
                    </button>
                  </div>

                  {/* Quick Inline Generation / Year Switcher */}
                  {selectedBike.generations.length > 1 && (
                    <div className="flex items-center gap-2 border-t border-zinc-100 pt-2 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-4">
                      <span className="hidden items-center gap-1 text-[11px] font-medium text-zinc-500 whitespace-nowrap sm:inline-flex">
                        <Calendar className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
                        Varian:
                      </span>
                      <div
                        role="tablist"
                        aria-label={`Pilih varian generasi ${selectedBike.name}`}
                        className="no-scrollbar flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5 lg:max-w-[540px]"
                      >
                        {selectedBike.generations.map((gen) => {
                          const isGenActive = selectedGeneration.id === gen.id;
                          return (
                            <button
                              key={gen.id}
                              type="button"
                              role="tab"
                              aria-selected={isGenActive}
                              onClick={() => setSelectedGeneration(gen)}
                              className={`inline-flex min-h-[32px] items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                                isGenActive
                                  ? 'border-zinc-950 bg-zinc-950 text-white shadow-2xs'
                                  : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:border-zinc-400 hover:bg-white hover:text-zinc-950'
                              }`}
                            >
                              <span>{gen.label}</span>
                              <span
                                className={`font-mono text-[10px] ${
                                  isGenActive ? 'text-zinc-300' : 'text-zinc-500'
                                }`}
                              >
                                ({gen.years})
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              /* Expanded Full Garage Selector Panel */
              <div className="mb-6 overflow-hidden rounded-2xl border border-zinc-200/90 bg-white shadow-sm">
                <div className="flex flex-col justify-between gap-3 bg-zinc-950 px-4 py-4 text-white sm:px-6 lg:flex-row lg:items-center">
                  <div className="flex items-start justify-between gap-3 lg:block">
                    <div>
                      <div className="flex items-center gap-2 text-[11px] font-medium text-zinc-400">
                        <span>{BIKE_MODELS.length} Model Motor Indonesia</span>
                        <span aria-hidden="true">·</span>
                        <span>{totalGenerations} Varian / Tahun</span>
                      </div>
                      <h2 className="mt-0.5 font-display text-base font-bold tracking-tight text-white sm:text-lg">
                        Pilih Motor — Langsung Masuk Simulasi Warna
                      </h2>
                    </div>

                    <button
                      type="button"
                      onClick={() => setIsBikePickerOpen(false)}
                      className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/20 whitespace-nowrap lg:hidden"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      Simulasi
                    </button>
                  </div>

                  <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center">
                    {/* Search Motor (16px on mobile prevents iOS Safari zoom) */}
                    <div className="relative w-full sm:w-60">
                      <Search
                        className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400"
                        aria-hidden="true"
                      />
                      <input
                        type="search"
                        value={bikeSearch}
                        onChange={(e) => setBikeSearch(e.target.value)}
                        placeholder="Cari Vario KZR, RX-King, KLX, Win..."
                        aria-label="Cari nama atau tahun motor"
                        className="h-[40px] w-full rounded-lg border border-white/15 bg-white/10 pr-3 pl-8 text-base text-white placeholder:text-zinc-400 focus:border-white/40 focus:bg-white/15 focus:outline-none sm:h-[36px] sm:text-xs"
                      />
                    </div>

                    {/* Category Tabs */}
                    <div
                      role="tablist"
                      aria-label="Filter kategori motor"
                      className="no-scrollbar flex max-w-full flex-nowrap items-center gap-1 overflow-x-auto rounded-xl bg-white/10 p-1 sm:inline-flex sm:flex-wrap"
                    >
                      {BIKE_CATEGORIES.map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          role="tab"
                          aria-selected={bikeCategory === cat}
                          onClick={() => setBikeCategory(cat)}
                          className={`min-h-[32px] rounded-lg px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                            bikeCategory === cat
                              ? 'bg-white text-zinc-950 shadow-xs'
                              : 'text-zinc-300 hover:text-white'
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => setIsBikePickerOpen(false)}
                      className="hidden min-h-[36px] shrink-0 items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/20 whitespace-nowrap lg:inline-flex"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      Kembali ke Simulasi
                    </button>
                  </div>
                </div>

                {/* Full Motorcycle Thumbnail Grid */}
                <div className="p-4 sm:p-5">
                  {filteredBikes.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-zinc-200 py-8 text-center text-xs text-zinc-500">
                      Motor &ldquo;{bikeSearch}&rdquo; tidak ditemukan. Coba kata kunci lain seperti Vario KZR, RX-King, Ninja R, Supra Fit, KLX, atau pilih kategori &ldquo;Semua&rdquo;.
                    </div>
                  ) : (
                    <div className="grid max-h-[58vh] grid-cols-2 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-7">
                      {filteredBikes.map((bike) => {
                        const isActive = selectedBike.id === bike.id;
                        const thumbSrc =
                          bike.generations[0].visual.beforeImage ??
                          bike.generations[0].visual.baseImage;
                        return (
                          <button
                            key={bike.id}
                            type="button"
                            onClick={() => handleSelectBike(bike)}
                            aria-pressed={isActive}
                            className={`group flex flex-col overflow-hidden rounded-xl border text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 ${
                              isActive
                                ? 'border-zinc-950 bg-zinc-950 text-white shadow-sm ring-1 ring-zinc-950'
                                : 'border-zinc-200/90 bg-white text-zinc-900 hover:border-zinc-400 hover:shadow-2xs'
                            }`}
                          >
                            <div className="aspect-[3/2] w-full overflow-hidden bg-white">
                              <img
                                src={thumbSrc}
                                alt={bike.name}
                                referrerPolicy="no-referrer"
                                loading="lazy"
                                className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                              />
                            </div>
                            <div className="px-2.5 py-2">
                              <p className="truncate text-xs font-semibold">
                                {bike.shortName}
                              </p>
                              <p
                                className={`truncate text-[11px] ${
                                  isActive ? 'text-zinc-300' : 'text-zinc-500'
                                }`}
                              >
                                {bike.brand} · {bike.generations.length} Varian
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Step 2: Main 12-Column Studio Stage + Dual Body & Rim Customizer */}
            {!isBikePickerOpen && (
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
              {/* Left 7 Columns: Super HD Studio Viewer */}
              <div className="lg:col-span-7 lg:sticky lg:top-24">
                <StudioViewer
                  bike={selectedBike}
                  generation={selectedGeneration}
                  activeRimColor={activeRimColor}
                  rimFinish={rimFinish}
                  activeBodyColor={activeBodyColor}
                  bodyFinish={bodyFinish}
                  mode={viewerMode}
                  onModeChange={setViewerMode}
                />
              </div>

              {/* Right 5 Columns: Dual Body + Velg Color Customizer */}
              <div className="flex flex-col gap-5 lg:col-span-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-zinc-500">
                      {selectedBike.brand} · {selectedBike.category} ·{' '}
                      {selectedGeneration.rimSize} · {selectedGeneration.years}
                    </p>
                    <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl [text-wrap:balance]">
                      {selectedGeneration.label}
                    </h1>
                  </div>
                  <button
                    type="button"
                    onClick={handleResetColors}
                    title="Reset warna ke awal"
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-600 transition-colors hover:border-zinc-400 hover:text-zinc-950 whitespace-nowrap shrink-0"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    Reset
                  </button>
                </div>

                {/* Primary Switcher: Warna Velg vs Warna Body Motor */}
                <div className="rounded-2xl border border-zinc-200/90 bg-white p-4 shadow-sm sm:p-5">
                  <div
                    role="tablist"
                    aria-label="Bagian motor yang dicat"
                    className="grid grid-cols-2 gap-1.5 rounded-xl bg-zinc-100 p-1"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={customizerTab === 'rim'}
                      onClick={() => setCustomizerTab('rim')}
                      className={`flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                        customizerTab === 'rim'
                          ? 'bg-zinc-950 text-white shadow-xs'
                          : 'text-zinc-600 hover:text-zinc-950'
                      }`}
                    >
                      <span
                        className="h-3.5 w-3.5 shrink-0 rounded-full ring-1 ring-white/40"
                        style={{ background: activeRimColor.swatchGradient }}
                        aria-hidden="true"
                      />
                      Warna Velg ({RIM_COLORS.length}+)
                    </button>

                    <button
                      type="button"
                      role="tab"
                      aria-selected={customizerTab === 'body'}
                      onClick={() => setCustomizerTab('body')}
                      className={`flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                        customizerTab === 'body'
                          ? 'bg-zinc-950 text-white shadow-xs'
                          : 'text-zinc-600 hover:text-zinc-950'
                      }`}
                    >
                      <span
                        className="h-3.5 w-3.5 shrink-0 rounded-full ring-1 ring-white/40"
                        style={{ background: activeBodyColor.swatchGradient }}
                        aria-hidden="true"
                      />
                      Warna Body ({BODY_COLORS.length}+)
                    </button>
                  </div>

                  {/* TAB 1: WARNA VELG */}
                  {customizerTab === 'rim' ? (
                    <div className="mt-4">
                      <div
                        role="tablist"
                        aria-label="Kategori warna velg"
                        className="flex flex-wrap gap-1 rounded-xl bg-zinc-100 p-1"
                      >
                        {COLOR_FAMILIES.map((family) => (
                          <button
                            key={family}
                            type="button"
                            role="tab"
                            aria-selected={rimFamily === family}
                            onClick={() => setRimFamily(family)}
                            className={`min-h-[30px] rounded-lg px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                              rimFamily === family
                                ? 'bg-white text-zinc-950 shadow-xs'
                                : 'text-zinc-600 hover:text-zinc-950'
                            }`}
                          >
                            {family}
                          </button>
                        ))}
                      </div>

                      <div className="mt-3.5 grid max-h-[268px] grid-cols-2 gap-2 overflow-y-auto pr-1">
                        {filteredRimColors.map((color) => {
                          const isSelected = activeRimColor.id === color.id;
                          return (
                            <button
                              key={color.id}
                              type="button"
                              onClick={() => handleSelectRimColor(color)}
                              aria-pressed={isSelected}
                              className={`flex min-h-[50px] items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 ${
                                isSelected
                                  ? 'border-zinc-950 bg-zinc-50 ring-1 ring-zinc-950'
                                  : 'border-zinc-200/90 bg-white hover:border-zinc-400'
                              }`}
                            >
                              <span
                                className="relative flex h-7 w-7 shrink-0 items-center justify-center rounded-full ring-1 ring-black/15"
                                style={{ background: color.swatchGradient }}
                                aria-hidden="true"
                              >
                                {isSelected && (
                                  <Check
                                    className={`h-3.5 w-3.5 ${
                                      color.brightness < 0.85 ? 'text-white' : 'text-zinc-950'
                                    }`}
                                  />
                                )}
                              </span>
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-xs font-semibold text-zinc-950">
                                  {color.shortName}
                                </p>
                                <p className="truncate text-[11px] text-zinc-500">
                                  {color.finishLabel}
                                </p>
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      {/* Custom Rim Color + Clear Finish */}
                      <div className="mt-4 flex flex-col gap-3 border-t border-zinc-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
                        <label className="inline-flex cursor-pointer items-center gap-2.5 text-xs font-medium text-zinc-700">
                          <span className="relative flex h-8 w-8 items-center justify-center overflow-hidden rounded-lg border border-zinc-300 bg-white shadow-2xs">
                            <input
                              type="color"
                              value={customRimHex}
                              aria-label="Pilih warna velg custom"
                              onChange={(e) => handleCustomRimHexChange(e.target.value)}
                              className="absolute -inset-2 h-12 w-12 cursor-pointer border-0"
                            />
                          </span>
                          <span className="flex items-center gap-1.5">
                            <Palette className="h-3.5 w-3.5 text-zinc-500" aria-hidden="true" />
                            Velg Custom
                          </span>
                        </label>

                        <div
                          role="group"
                          aria-label="Efek pernis velg"
                          className="inline-flex items-center gap-1 rounded-lg bg-zinc-100 p-1"
                        >
                          {(
                            [
                              { id: 'gloss', label: 'Gloss 2K' },
                              { id: 'satin', label: 'Satin' },
                              { id: 'doff', label: 'Doff' },
                            ] as const
                          ).map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => handleRimFinishChange(opt.id)}
                              aria-pressed={rimFinish === opt.id}
                              className={`min-h-[30px] rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                                rimFinish === opt.id
                                  ? 'bg-white text-zinc-950 shadow-xs'
                                  : 'text-zinc-600 hover:text-zinc-950'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    /* TAB 2: WARNA BODY MOTOR (ONLY BODY PANELS PAINTED) */
                    <div className="mt-4">
                      <p className="mb-2.5 text-[11px] leading-relaxed text-zinc-500">
                        Masking presisi: hanya panel body halus yang berubah warna — jok, lampu, spion, knalpot, dan dek tetap asli.
                      </p>

                      <div
                        role="tablist"
                        aria-label="Kategori warna body"
                        className="flex flex-wrap gap-1 rounded-xl bg-zinc-100 p-1"
                      >
                        {BODY_COLOR_FAMILIES.map((family) => (
                          <button
                            key={family}
                            type="button"
                            role="tab"
                            aria-selected={bodyFamily === family}
                            onClick={() => setBodyFamily(family)}
                            className={`min-h-[30px] rounded-lg px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                              bodyFamily === family
                                ? 'bg-white text-zinc-950 shadow-xs'
                                : 'text-zinc-600 hover:text-zinc-950'
                            }`}
                          >
                            {family}
                          </button>
                        ))}
                      </div>

                      <div className="mt-3.5 grid max-h-[248px] grid-cols-2 gap-2 overflow-y-auto pr-1">
                        {filteredBodyColors.map((color) => {
                          const isSelected = activeBodyColor.id === color.id;
                          const isLight =
                            color.id === 'body-pearl-white' ||
                            color.id === 'body-cream-classic' ||
                            color.id === 'body-silver-titanium' ||
                            color.id === 'body-racing-yellow' ||
                            color.id === 'body-mint-pastel' ||
                            color.id === 'body-baby-blue';

                          return (
                            <button
                              key={color.id}
                              type="button"
                              onClick={() => handleSelectBodyColor(color)}
                              aria-pressed={isSelected}
                              className={`flex min-h-[50px] items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 ${
                                isSelected
                                  ? 'border-zinc-950 bg-zinc-50 ring-1 ring-zinc-950'
                                  : 'border-zinc-200/90 bg-white hover:border-zinc-400'
                              }`}
                            >
                              <span
                                className="relative flex h-7 w-7 shrink-0 items-center justify-center rounded-full ring-1 ring-black/15"
                                style={{ background: color.swatchGradient }}
                                aria-hidden="true"
                              >
                                {isSelected && (
                                  <Check
                                    className={`h-3.5 w-3.5 ${
                                      isLight ? 'text-zinc-950' : 'text-white'
                                    }`}
                                  />
                                )}
                              </span>
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-xs font-semibold text-zinc-950">
                                  {color.shortName}
                                </p>
                                <p className="truncate text-[11px] text-zinc-500">
                                  {color.finishLabel}
                                </p>
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      {/* Custom Body Color + Clear Finish */}
                      <div className="mt-4 flex flex-col gap-3 border-t border-zinc-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
                        <label className="inline-flex cursor-pointer items-center gap-2.5 text-xs font-medium text-zinc-700">
                          <span className="relative flex h-8 w-8 items-center justify-center overflow-hidden rounded-lg border border-zinc-300 bg-white shadow-2xs">
                            <input
                              type="color"
                              value={customBodyHex}
                              aria-label="Pilih warna body custom"
                              onChange={(e) => handleCustomBodyHexChange(e.target.value)}
                              className="absolute -inset-2 h-12 w-12 cursor-pointer border-0"
                            />
                          </span>
                          <span className="flex items-center gap-1.5">
                            <Palette className="h-3.5 w-3.5 text-zinc-500" aria-hidden="true" />
                            Body Custom
                          </span>
                        </label>

                        <div
                          role="group"
                          aria-label="Efek pernis body"
                          className="inline-flex items-center gap-1 rounded-lg bg-zinc-100 p-1"
                        >
                          {(
                            [
                              { id: 'gloss', label: 'Gloss 2K' },
                              { id: 'satin', label: 'Satin' },
                              { id: 'doff', label: 'Doff' },
                            ] as const
                          ).map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => handleBodyFinishChange(opt.id)}
                              aria-pressed={bodyFinish === opt.id}
                              className={`min-h-[30px] rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                                bodyFinish === opt.id
                                  ? 'bg-white text-zinc-950 shadow-xs'
                                  : 'text-zinc-600 hover:text-zinc-950'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Combined Body + Velg Workshop Spec Card + Direct Order CTA */}
                <div className="rounded-2xl border border-zinc-200/90 bg-white p-5 shadow-sm">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-zinc-500">
                        Kombinasi Aktif · {selectedBike.shortName} ({selectedGeneration.years})
                      </p>
                      <h2 className="mt-0.5 text-base font-semibold text-zinc-950">
                        Body {activeBodyColor.shortName} + Velg {activeRimColor.shortName}
                      </h2>
                    </div>
                    <div className="flex items-center shrink-0">
                      <span
                        className="h-6 w-6 rounded-full ring-2 ring-white shadow-2xs"
                        style={{ background: activeBodyColor.swatchGradient }}
                        title={`Body: ${activeBodyColor.name}`}
                      />
                      <span
                        className="-ml-2 h-6 w-6 rounded-full ring-2 ring-white shadow-2xs"
                        style={{ background: activeRimColor.swatchGradient }}
                        title={`Velg: ${activeRimColor.name}`}
                      />
                    </div>
                  </div>

                  <dl className="mt-4 divide-y divide-zinc-100 border-t border-zinc-100 text-xs sm:text-sm">
                    <div className="flex justify-between gap-4 py-2">
                      <dt className="text-zinc-500">Warna Body</dt>
                      <dd className="text-right font-medium text-zinc-950">
                        {activeBodyColor.name} ({finishLabelOf(bodyFinish)})
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4 py-2">
                      <dt className="text-zinc-500">Warna Velg</dt>
                      <dd className="text-right font-medium text-zinc-950">
                        {activeRimColor.name} ({finishLabelOf(rimFinish)})
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4 py-2">
                      <dt className="text-zinc-500">Ref. Cat Velg</dt>
                      <dd className="text-right font-mono text-xs text-zinc-700">
                        {activeRimColor.colorCodeRef}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4 py-2">
                      <dt className="text-zinc-500">Estimasi Velg</dt>
                      <dd className="text-right font-mono text-xs font-medium tabular-nums text-zinc-950">
                        {activeRimColor.estimatedCost}
                      </dd>
                    </div>
                  </dl>

                  {/* Primary Order Flow CTA */}
                  <button
                    type="button"
                    onClick={() => setOrderModalOpen(true)}
                    className="mt-4 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-zinc-950 px-4 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-zinc-800 active:scale-[0.99]"
                  >
                    <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                    Order Repaint Ini Sekarang
                  </button>

                  {/* Secondary Actions */}
                  <div className="mt-2.5 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        toggleSaveBuild(
                          selectedBike,
                          selectedGeneration,
                          activeRimColor,
                          rimFinish,
                          activeBodyColor,
                          bodyFinish
                        )
                      }
                      className={`inline-flex min-h-[40px] flex-1 items-center justify-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                        isCurrentSaved
                          ? 'bg-zinc-900 text-white hover:bg-zinc-800'
                          : 'border border-zinc-200 bg-zinc-50 text-zinc-800 hover:border-zinc-400 hover:bg-white'
                      }`}
                    >
                      <Bookmark
                        className={`h-3.5 w-3.5 ${isCurrentSaved ? 'fill-current' : ''}`}
                        aria-hidden="true"
                      />
                      {isCurrentSaved ? 'Tersimpan' : 'Simpan'}
                    </button>

                    <button
                      type="button"
                      onClick={handleQuickCopySpec}
                      className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2 text-xs font-medium text-zinc-800 transition-colors hover:border-zinc-400 hover:bg-white whitespace-nowrap"
                    >
                      {copiedKey === currentBuildId ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                          Resep Tersalin
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          Salin Resep
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
            )}
          </div>
        </section>

        {/* Section 2: Side-by-Side Rim Comparator keeping Active Generation & Body Color */}
        <CompareSection
          bike={selectedBike}
          generation={selectedGeneration}
          bodyColor={activeBodyColor}
          bodyFinish={bodyFinish}
          onSelectColor={handleSelectRimColor}
        />

        {/* Section 3: Full 22-Rim Color HD Gallery for Selected Generation & Body */}
        <GalleryGrid
          bike={selectedBike}
          generation={selectedGeneration}
          bodyColor={activeBodyColor}
          bodyFinish={bodyFinish}
          activeColorId={activeRimColor.id}
          savedBuildIds={savedRefs.map((r) => r.id)}
          onSelectColor={handleSelectRimColor}
          onToggleSaveColor={(color) =>
            toggleSaveBuild(
              selectedBike,
              selectedGeneration,
              color,
              color.defaultFinish,
              activeBodyColor,
              bodyFinish
            )
          }
        />

        {/* Section 4: Workshop Paint Guide & Preparation Checklist */}
        <section id="resep" className="scroll-mt-28 border-t border-zinc-200/80 bg-white py-16">
          <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <p className="text-xs font-medium text-zinc-500">
                  03 · Panduan Bengkel Cat · BACKYARD GARAGE
                </p>
                <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-zinc-950 sm:text-3xl [text-wrap:balance]">
                  Standar repaint body &amp; velg agar awet dan mulus
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-zinc-600">
                  Berlaku untuk semua motor Matik, Maxi Skutik, Bebek, Retro, Sport, maupun Supermoto. Persiapan permukaan dan penggunaan clear coat PU 2K adalah kunci hasil cat sekelas pabrikan.
                </p>

                <ol className="mt-8 divide-y divide-zinc-200/80 border-t border-zinc-200/80">
                  {PAINT_STEPS.map((item) => (
                    <li key={item.step} className="flex gap-5 py-5">
                      <span className="font-mono text-sm font-medium tabular-nums text-zinc-400">
                        {item.step}
                      </span>
                      <div>
                        <h3 className="text-sm font-semibold text-zinc-950">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-sm leading-relaxed text-zinc-600">
                          {item.detail}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="lg:col-span-5">
                <div className="rounded-2xl border border-zinc-200/90 bg-[#F3F4F6] p-6">
                  <h3 className="text-base font-semibold text-zinc-950">
                    Checklist Sebelum Repaint
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-zinc-600">
                    Tandai persiapan berikut sebelum membawa motor ke bengkel agar hasil body &amp; velg rapi maksimal.
                  </p>

                  <div className="mt-5 space-y-3">
                    {CHECKLIST_ITEMS.map((label, idx) => {
                      const isChecked = !!checkedSteps[idx];
                      return (
                        <label
                          key={label}
                          className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors ${
                            isChecked
                              ? 'border-zinc-950 bg-white'
                              : 'border-zinc-200/90 bg-white/80 hover:border-zinc-300'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleChecklist(idx)}
                            className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-zinc-950"
                          />
                          <span
                            className={`text-xs leading-relaxed ${
                              isChecked ? 'text-zinc-500 line-through' : 'text-zinc-800'
                            }`}
                          >
                            {label}
                          </span>
                        </label>
                      );
                    })}
                  </div>

                  {/* Direct Booking Box */}
                  <div className="mt-6 rounded-xl bg-zinc-950 p-4 text-white">
                    <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400">
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      Siap Repaint di BACKYARD GARAGE?
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-zinc-300">
                      Langsung buat pesanan warna motor &amp; velg pilihan Anda, lalu konfirmasi jadwal langsung via WhatsApp Taufiq Muhammad.
                    </p>
                    <button
                      type="button"
                      onClick={() => setOrderModalOpen(true)}
                      className="mt-3.5 inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-lg bg-white px-4 py-2 text-xs font-bold text-zinc-950 transition-colors hover:bg-zinc-200"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                      Buat Order Sekarang
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer with Equal-Size Main Circular Logo + Center Engineer Credit + Social Links */}
      <footer className="border-t border-zinc-200/80 bg-white pt-10 pb-24 lg:pb-10">
        <div className="mx-auto grid max-w-[1280px] grid-cols-1 items-center gap-6 px-4 sm:px-6 lg:grid-cols-[1fr_auto_1fr] lg:px-8">
          <div className="flex items-center justify-center gap-3.5 lg:justify-start">
            <div className="flex items-center gap-2 shrink-0">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white ring-1 ring-zinc-200">
                <img
                  src={BACKYARD_LOGO_SRC}
                  alt="Logo Utama Bulat HD BACKYARD GARAGE"
                  referrerPolicy="no-referrer"
                  className="h-full w-full scale-[1.14] rounded-full object-cover"
                />
              </div>
              <div
                title="Made in Indonesia"
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white"
              >
                <MadeInIndonesiaLogo className="h-12 w-12" />
              </div>
            </div>
            <div>
              <p className="font-display text-sm font-bold text-zinc-950">
                BACKYARD GARAGE <span className="font-medium text-zinc-500">by Taufiq</span>
              </p>
              <p className="font-mono text-xs text-zinc-600">
                #BACKGROUNDPINKWORKS
              </p>
              <p className="mt-0.5 text-xs text-zinc-500">
                Order WA: Taufiq Muhammad · 082117144939
              </p>
            </div>
          </div>

          {/* Center: Engineer / Developer Credit */}
          <div className="flex flex-col items-center border-y border-zinc-100 py-3.5 text-center lg:border-y-0 lg:border-x lg:border-zinc-200/80 lg:px-8 lg:py-0.5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-400">
              More Further
            </p>
            <p className="mt-0.5 font-display text-sm font-bold text-zinc-950">
              <span className="font-medium text-zinc-500">Engineer · </span>
              Wandi Maulana
            </p>
            <a
              href="mailto:wandi@pts.sc"
              className="mt-0.5 font-mono text-xs text-zinc-600 transition-colors hover:text-zinc-950 hover:underline underline-offset-4"
            >
              wandi@pts.sc
            </a>
          </div>

          <div className="flex flex-col items-center justify-center gap-3 sm:flex-row lg:justify-end">
            <div className="text-center sm:text-right">
              <p className="text-xs font-semibold text-zinc-900">
                Made in Indonesia
              </p>
              <p className="text-[11px] text-zinc-500">
                Custom Repaint Body &amp; Velg Studio
              </p>
            </div>
            <div className="flex items-center gap-2">
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram BACKYARD GARAGE"
                title="Instagram @backyardgarage31"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-200 bg-white transition-all hover:scale-105 hover:border-zinc-400"
              >
                <InstagramIcon className="h-5 w-5" />
              </a>
              <a
                href={TIKTOK_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TikTok BACKYARD GARAGE"
                title="TikTok @backyardgarage_31"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-200 bg-white transition-all hover:scale-105 hover:border-zinc-400"
              >
                <TikTokIcon className="h-5 w-5" variant="light" />
              </a>
              <a
                href={GOOGLE_MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Lokasi Google Maps BACKYARD GARAGE"
                title="Lokasi Bengkel di Google Maps"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-200 bg-white transition-all hover:scale-105 hover:border-zinc-400"
              >
                <GoogleMapsIcon className="h-5 w-5" />
              </a>
            </div>
          </div>
        </div>
      </footer>

      {/* Sticky Mobile Bottom Quick-Order Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-zinc-200/90 bg-white/95 px-3.5 py-2.5 shadow-[0_-4px_20px_rgba(0,0,0,0.06)] backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-lg items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex shrink-0 items-center">
              <span
                className="h-6 w-6 rounded-full ring-2 ring-white shadow-xs"
                style={{ background: activeBodyColor.swatchGradient }}
                aria-hidden="true"
              />
              <span
                className="-ml-2 h-6 w-6 rounded-full ring-2 ring-white shadow-xs"
                style={{ background: activeRimColor.swatchGradient }}
                aria-hidden="true"
              />
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-zinc-950">
                {selectedBike.shortName} ({selectedGeneration.years})
              </p>
              <p className="truncate text-[11px] text-zinc-500">
                {activeBodyColor.shortName} · Velg {activeRimColor.shortName}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setOrderModalOpen(true)}
            className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-zinc-950 px-4 py-2 text-xs font-semibold text-white shadow-xs active:scale-[0.98] whitespace-nowrap"
          >
            <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
            Order via WA
          </button>
        </div>
      </div>

      {/* Saved Builds & Workshop Note Modal */}
      <SpecModal
        isOpen={specModalOpen}
        onClose={() => setSpecModalOpen(false)}
        currentBuild={{
          id: currentBuildId,
          bike: selectedBike,
          generation: selectedGeneration,
          rimColor: activeRimColor,
          rimFinish,
          bodyColor: activeBodyColor,
          bodyFinish,
        }}
        savedBuilds={savedBuilds}
        onRemoveBuild={handleRemoveSaved}
        onLoadBuild={handleLoadBuild}
        onProceedToOrder={(build) => {
          handleLoadBuild(build);
          setOrderModalOpen(true);
        }}
      />

      {/* Full Order Flow + WhatsApp Taufiq Confirmation Pop-up */}
      <OrderModal
        isOpen={orderModalOpen}
        onClose={() => setOrderModalOpen(false)}
        initialBike={selectedBike}
        initialGeneration={selectedGeneration}
        initialBodyColor={activeBodyColor}
        initialBodyFinish={bodyFinish}
        initialRimColor={activeRimColor}
        initialRimFinish={rimFinish}
      />
      {/* Editorial Welcome Landing Banner on First Open */}
      <WelcomeBanner
        isOpen={welcomeBannerOpen}
        onDismiss={() => setWelcomeBannerOpen(false)}
      />
    </div>
  );
}
