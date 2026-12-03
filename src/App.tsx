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
  'Bawa foto simulasi HD dari BACKYARD GARAGE agar tone warna body dan velg tidak meleset',
  'Pastikan bengkel melepas piringan cakram (disc brake) dan menutup area bearing roda',
  'Untuk body plastik PP/ABS, gunakan PP Primer atau Epoxy agar cat menempel kuat',
  'Konfirmasi pemakaian pernis PU 2K (dengan hardener) Gloss, Satin, atau Doff agar tahan bensin dan cuaca',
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
    <div className="min-h-screen bg-[var(--bg-page)] text-[var(--ink-primary)]">
      {/* Masthead Header */}
      <header className="sticky top-0 z-40 border-b border-[var(--hairline)] bg-[var(--bg-surface)]">
        <div className="mx-auto grid max-w-[1280px] grid-cols-[auto_1fr_auto] items-center gap-2 px-4 py-3 sm:grid-cols-[1fr_auto_1fr] sm:gap-4 sm:px-6 lg:px-8">
          {/* Left Zone: Main Circular HD Logo + Made in Indonesia + Desktop Nav */}
          <div className="flex items-center gap-4 min-w-0">
            <div className="flex items-center gap-2 shrink-0">
              <a
                href="#simulasi"
                aria-label="Backyard Garage Beranda"
                className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white ring-1 ring-[var(--hairline)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink-primary)] sm:h-10 sm:w-10 lg:h-11 lg:w-11"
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
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white sm:h-10 sm:w-10 lg:h-11 lg:w-11"
              >
                <MadeInIndonesiaLogo className="h-9 w-9 sm:h-10 sm:w-10 lg:h-11 lg:w-11" />
              </div>
            </div>

            <nav
              aria-label="Navigasi utama"
              className="hidden xl:flex items-center gap-5 text-sm font-normal text-[var(--ink-secondary)]"
            >
              <a
                href="#simulasi"
                className="transition-colors duration-150 hover:text-[var(--ink-primary)] whitespace-nowrap shrink-0"
              >
                Simulasi
              </a>
              <a
                href="#bandingkan"
                className="transition-colors duration-150 hover:text-[var(--ink-primary)] whitespace-nowrap shrink-0"
              >
                Bandingkan
              </a>
              <a
                href="#galeri"
                className="transition-colors duration-150 hover:text-[var(--ink-primary)] whitespace-nowrap shrink-0"
              >
                Galeri
              </a>
              <a
                href="#resep"
                className="transition-colors duration-150 hover:text-[var(--ink-primary)] whitespace-nowrap shrink-0"
              >
                Resep Cat
              </a>
            </nav>
          </div>

          {/* Center Zone: Centered Brand Title + #BACKGROUNDPINKWORKS */}
          <a
            href="#simulasi"
            className="flex min-w-0 flex-col items-center text-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--ink-primary)] sm:whitespace-nowrap sm:shrink-0"
          >
            <span className="truncate font-display text-sm font-semibold text-[var(--ink-primary)] sm:text-lg">
              BACKYARD GARAGE{' '}
              <span className="font-normal text-[var(--ink-secondary)]">by Taufiq</span>
            </span>
            <span className="mt-0.5 truncate font-mono text-[11px] text-[var(--ink-muted)] sm:text-xs">
              #BACKGROUNDPINKWORKS
            </span>
          </a>

          {/* Right Zone: Instagram, TikTok, Google Maps + Saved Builds + Primary Order CTA */}
          <div className="flex items-center justify-end gap-1.5 sm:gap-2">
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram BACKYARD GARAGE"
              title="Instagram @backyardgarage31"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--hairline)] bg-[var(--bg-surface)] transition-colors duration-150 hover:border-[var(--hairline-strong)] hover:bg-[var(--bg-page)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink-primary)] sm:h-10 sm:w-10"
            >
              <InstagramIcon className="h-4 w-4 sm:h-5 sm:w-5" />
            </a>

            <a
              href={TIKTOK_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="TikTok BACKYARD GARAGE"
              title="TikTok @backyardgarage_31"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--hairline)] bg-[var(--bg-surface)] transition-colors duration-150 hover:border-[var(--hairline-strong)] hover:bg-[var(--bg-page)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink-primary)] sm:h-10 sm:w-10"
            >
              <TikTokIcon className="h-4 w-4 sm:h-5 sm:w-5" variant="light" />
            </a>

            <a
              href={GOOGLE_MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Lokasi Google Maps BACKYARD GARAGE"
              title="Lokasi Bengkel di Google Maps"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--hairline)] bg-[var(--bg-surface)] transition-colors duration-150 hover:border-[var(--hairline-strong)] hover:bg-[var(--bg-page)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink-primary)] sm:h-10 sm:w-10"
            >
              <GoogleMapsIcon className="h-4 w-4 sm:h-5 sm:w-5" />
            </a>

            <button
              type="button"
              onClick={() => setSpecModalOpen(true)}
              aria-label="Catatan Bengkel"
              title="Catatan Bengkel Tersimpan"
              className="relative inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] transition-colors duration-150 hover:border-[var(--hairline-strong)] hover:text-[var(--ink-primary)] shrink-0 sm:h-10 sm:w-10"
            >
              <Bookmark className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              {savedBuilds.length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--ink-primary)] px-1 font-mono text-[10px] font-medium tabular-nums text-[#FDFCFA]">
                  {savedBuilds.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setOrderModalOpen(true)}
              className="inline-flex h-8 items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-3 text-xs font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] transition-[background-color,transform] duration-150 ease-[var(--ease-atelier)] hover:bg-[var(--accent-hover)] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] whitespace-nowrap shrink-0 sm:h-10 sm:px-4"
            >
              <ShoppingBag className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              <span>Order</span>
            </button>
          </div>
        </div>

        {/* Mobile Compact Quick-Nav Bar */}
        <nav
          aria-label="Navigasi cepat mobile"
          className="no-scrollbar flex items-center justify-center gap-5 overflow-x-auto border-t border-[var(--hairline)] bg-[var(--bg-page)] px-4 py-2 text-xs font-medium text-[var(--ink-secondary)] xl:hidden"
        >
          <a href="#simulasi" className="whitespace-nowrap hover:text-[var(--ink-primary)]">
            Simulasi
          </a>
          <a href="#bandingkan" className="whitespace-nowrap hover:text-[var(--ink-primary)]">
            Bandingkan
          </a>
          <a href="#galeri" className="whitespace-nowrap hover:text-[var(--ink-primary)]">
            Galeri
          </a>
          <a href="#resep" className="whitespace-nowrap hover:text-[var(--ink-primary)]">
            Resep Cat
          </a>
        </nav>
      </header>

      <main>
        {/* Main Studio Configurator — Focused Simulation Mode */}
        <section id="simulasi" className="scroll-mt-24 pt-5 pb-16 sm:pt-6">
          <div
            ref={simStageRef}
            className="mx-auto max-w-[1280px] scroll-mt-24 px-4 sm:px-6 lg:px-8"
          >
            {/* Compact Active Motor Bar (Focus Mode) OR Expanded Full Garage Picker */}
            {!isBikePickerOpen ? (
              <div className="mb-5 rounded-2xl border border-[var(--hairline)] bg-[var(--bg-surface)] p-3 shadow-[var(--shadow-card)] sm:px-4">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                  {/* Active Motor Summary + Instant "Ganti Motor" Button */}
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="h-11 w-16 shrink-0 overflow-hidden rounded-lg border border-[var(--hairline)] bg-white">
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
                        <p className="truncate font-mono text-xs tabular-nums text-[var(--ink-muted)]">
                          Motor aktif · {selectedBike.brand} · {selectedGeneration.rimSize}
                        </p>
                        <p className="truncate font-display text-sm font-medium text-[var(--ink-primary)] sm:text-base">
                          {selectedBike.name}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setIsBikePickerOpen(true)}
                      className="inline-flex h-10 shrink-0 items-center gap-2 rounded-lg bg-[var(--ink-primary)] px-4 text-xs font-medium text-[#FDFCFA] transition-colors duration-150 hover:bg-[#2C2A27] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink-primary)] whitespace-nowrap"
                    >
                      <LayoutGrid className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                      <span className="tabular-nums">Ganti Motor ({BIKE_MODELS.length})</span>
                    </button>
                  </div>

                  {/* Quick Inline Generation / Year Switcher */}
                  {selectedBike.generations.length > 1 && (
                    <div className="flex items-center gap-2 border-t border-[var(--hairline)] pt-3 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-4">
                      <span className="hidden items-center gap-1.5 text-xs text-[var(--ink-muted)] whitespace-nowrap sm:inline-flex">
                        <Calendar className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                        Varian
                      </span>
                      <div
                        role="tablist"
                        aria-label={`Pilih varian generasi ${selectedBike.name}`}
                        className="no-scrollbar flex flex-nowrap items-center gap-1.5 overflow-x-auto lg:max-w-[540px]"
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
                              className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                                isGenActive
                                  ? 'border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[#FDFCFA]'
                                  : 'border-[var(--hairline)] bg-[var(--bg-page)] text-[var(--ink-secondary)] hover:border-[var(--hairline-strong)] hover:text-[var(--ink-primary)]'
                              }`}
                            >
                              <span>{gen.label}</span>
                              <span
                                className={`font-mono text-[11px] tabular-nums ${
                                  isGenActive ? 'text-[#AAA398]' : 'text-[var(--ink-muted)]'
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
              <div className="mb-6 overflow-hidden rounded-2xl border border-[var(--hairline)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
                <div className="flex flex-col justify-between gap-4 border-b border-white/10 bg-[#161513] p-4 text-[#EFE9DE] sm:px-6 lg:flex-row lg:items-center">
                  <div className="flex items-start justify-between gap-3 lg:block">
                    <div>
                      <p className="font-mono text-xs tabular-nums text-[#8A847A]">
                        {BIKE_MODELS.length} model motor Indonesia · {totalGenerations} varian tahun
                      </p>
                      <h2 className="mt-1 font-display text-base font-medium text-[#EFE9DE] sm:text-lg">
                        Pilih Motor untuk Masuk Simulasi Warna
                      </h2>
                    </div>

                    <button
                      type="button"
                      onClick={() => setIsBikePickerOpen(false)}
                      className="inline-flex h-9 shrink-0 items-center gap-2 rounded-lg border border-white/15 bg-white/10 px-3 text-xs font-medium text-[#EFE9DE] transition-colors duration-150 hover:bg-white/20 whitespace-nowrap lg:hidden"
                    >
                      <ArrowLeft className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                      Simulasi
                    </button>
                  </div>

                  <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center">
                    {/* Search Motor */}
                    <div className="relative w-full sm:w-56">
                      <Search
                        className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#8A847A]"
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                      <input
                        type="search"
                        value={bikeSearch}
                        onChange={(e) => setBikeSearch(e.target.value)}
                        placeholder="Cari motor atau tahun"
                        aria-label="Cari nama atau tahun motor"
                        className="h-10 w-full rounded-lg border border-white/15 bg-white/10 pr-3 pl-9 text-base text-[#EFE9DE] placeholder:text-[#8A847A] focus:border-white/35 focus:bg-white/15 focus:outline-none sm:h-9 sm:text-xs"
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
                          className={`h-8 rounded-lg px-3 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                            bikeCategory === cat
                              ? 'bg-[#EFE9DE] text-[#161513]'
                              : 'text-[#AAA398] hover:text-[#EFE9DE]'
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => setIsBikePickerOpen(false)}
                      className="hidden h-9 shrink-0 items-center gap-2 rounded-lg border border-white/15 bg-white/10 px-3 text-xs font-medium text-[#EFE9DE] transition-colors duration-150 hover:bg-white/20 whitespace-nowrap lg:inline-flex"
                    >
                      <ArrowLeft className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                      Kembali ke Simulasi
                    </button>
                  </div>
                </div>

                {/* Full Motorcycle Thumbnail Grid */}
                <div className="p-4 sm:p-5">
                  {filteredBikes.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-[var(--hairline-strong)] py-8 text-center text-xs text-[var(--ink-muted)]">
                      Motor &ldquo;{bikeSearch}&rdquo; tidak ditemukan. Coba kata kunci seperti Vario KZR, RX-King, Ninja R, Supra Fit, KLX, atau pilih kategori Semua
                    </div>
                  ) : (
                    <div className="grid max-h-[58vh] grid-cols-2 gap-3 overflow-y-auto pr-1 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-7">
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
                            className={`flex flex-col overflow-hidden rounded-xl border text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink-primary)] ${
                              isActive
                                ? 'border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[#FDFCFA]'
                                : 'border-[var(--hairline)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:border-[var(--hairline-strong)]'
                            }`}
                          >
                            <div className="aspect-[3/2] w-full overflow-hidden bg-white">
                              <img
                                src={thumbSrc}
                                alt={bike.name}
                                referrerPolicy="no-referrer"
                                loading="lazy"
                                className="h-full w-full object-cover"
                              />
                            </div>
                            <div className="px-3 py-2">
                              <p className="truncate text-xs font-medium">
                                {bike.shortName}
                              </p>
                              <p
                                className={`truncate text-xs tabular-nums ${
                                  isActive ? 'text-[#AAA398]' : 'text-[var(--ink-muted)]'
                                }`}
                              >
                                {bike.brand} · {bike.generations.length} varian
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

            {/* Main 12-Column Studio Stage + Dual Body & Rim Customizer */}
            {!isBikePickerOpen && (
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
                {/* Left 7 Columns: Studio Viewer */}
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
                <div className="flex flex-col gap-4 lg:col-span-5">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-mono text-xs tabular-nums text-[var(--ink-muted)]">
                        {selectedBike.brand} · {selectedBike.category} ·{' '}
                        {selectedGeneration.rimSize} · {selectedGeneration.years}
                      </p>
                      <h1 className="mt-1 font-display text-2xl font-medium text-[var(--ink-primary)] sm:text-3xl [text-wrap:balance]">
                        {selectedGeneration.label}
                      </h1>
                    </div>
                    <button
                      type="button"
                      onClick={handleResetColors}
                      title="Reset warna ke awal"
                      className="inline-flex h-9 items-center gap-2 rounded-lg border border-[var(--hairline)] bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--ink-secondary)] transition-colors duration-150 hover:border-[var(--hairline-strong)] hover:text-[var(--ink-primary)] whitespace-nowrap shrink-0"
                    >
                      <RotateCcw className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                      Reset
                    </button>
                  </div>

                  {/* Primary Switcher: Warna Velg vs Warna Body Motor */}
                  <div className="rounded-2xl border border-[var(--hairline)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-card)] sm:p-5">
                    <div
                      role="tablist"
                      aria-label="Bagian motor yang dicat"
                      className="grid grid-cols-2 gap-1 rounded-xl border border-[var(--hairline)] bg-[var(--bg-raised)] p-1"
                    >
                      <button
                        type="button"
                        role="tab"
                        aria-selected={customizerTab === 'rim'}
                        onClick={() => setCustomizerTab('rim')}
                        className={`flex h-11 items-center justify-center gap-2 rounded-lg px-3 text-xs font-medium whitespace-nowrap transition-colors duration-150 ${
                          customizerTab === 'rim'
                            ? 'bg-[var(--ink-primary)] text-[#FDFCFA]'
                            : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        <span
                          className="h-3.5 w-3.5 shrink-0 rounded-full ring-1 ring-white/35"
                          style={{ background: activeRimColor.swatchGradient }}
                          aria-hidden="true"
                        />
                        <span className="tabular-nums">Warna Velg ({RIM_COLORS.length})</span>
                      </button>

                      <button
                        type="button"
                        role="tab"
                        aria-selected={customizerTab === 'body'}
                        onClick={() => setCustomizerTab('body')}
                        className={`flex h-11 items-center justify-center gap-2 rounded-lg px-3 text-xs font-medium whitespace-nowrap transition-colors duration-150 ${
                          customizerTab === 'body'
                            ? 'bg-[var(--ink-primary)] text-[#FDFCFA]'
                            : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        <span
                          className="h-3.5 w-3.5 shrink-0 rounded-full ring-1 ring-white/35"
                          style={{ background: activeBodyColor.swatchGradient }}
                          aria-hidden="true"
                        />
                        <span className="tabular-nums">Warna Body ({BODY_COLORS.length})</span>
                      </button>
                    </div>

                    {/* TAB 1: WARNA VELG */}
                    {customizerTab === 'rim' ? (
                      <div className="mt-4">
                        <div
                          role="tablist"
                          aria-label="Kategori warna velg"
                          className="flex flex-wrap gap-1 rounded-xl border border-[var(--hairline)] bg-[var(--bg-raised)] p-1"
                        >
                          {COLOR_FAMILIES.map((family) => (
                            <button
                              key={family}
                              type="button"
                              role="tab"
                              aria-selected={rimFamily === family}
                              onClick={() => setRimFamily(family)}
                              className={`h-8 rounded-lg px-3 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                                rimFamily === family
                                  ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-[var(--shadow-card)]'
                                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                              }`}
                            >
                              {family}
                            </button>
                          ))}
                        </div>

                        <div className="mt-4 grid max-h-[264px] grid-cols-2 gap-2 overflow-y-auto pr-1">
                          {filteredRimColors.map((color) => {
                            const isSelected = activeRimColor.id === color.id;
                            return (
                              <button
                                key={color.id}
                                type="button"
                                onClick={() => handleSelectRimColor(color)}
                                aria-pressed={isSelected}
                                className={`flex h-12 items-center gap-2.5 rounded-lg border px-3 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink-primary)] ${
                                  isSelected
                                    ? 'border-[var(--accent)] bg-[var(--accent-tint)] ring-1 ring-[var(--accent)]'
                                    : 'border-[var(--hairline)] bg-[var(--bg-surface)] hover:border-[var(--hairline-strong)]'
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
                                        color.brightness < 0.85 ? 'text-white' : 'text-[#1A1917]'
                                      }`}
                                      strokeWidth={2}
                                    />
                                  )}
                                </span>
                                <div className="min-w-0 flex-1">
                                  <p className="truncate text-xs font-medium text-[var(--ink-primary)]">
                                    {color.shortName}
                                  </p>
                                  <p className="truncate text-[11px] text-[var(--ink-muted)]">
                                    {color.finishLabel}
                                  </p>
                                </div>
                              </button>
                            );
                          })}
                        </div>

                        {/* Custom Rim Color + Clear Finish */}
                        <div className="mt-4 flex flex-col gap-3 border-t border-[var(--hairline)] pt-4 sm:flex-row sm:items-center sm:justify-between">
                          <label className="inline-flex cursor-pointer items-center gap-2.5 text-xs font-medium text-[var(--ink-secondary)]">
                            <span className="relative flex h-8 w-8 items-center justify-center overflow-hidden rounded-lg border border-[var(--hairline-strong)] bg-white">
                              <input
                                type="color"
                                value={customRimHex}
                                aria-label="Pilih warna velg custom"
                                onChange={(e) => handleCustomRimHexChange(e.target.value)}
                                className="absolute -inset-2 h-12 w-12 cursor-pointer border-0"
                              />
                            </span>
                            <span className="flex items-center gap-2">
                              <Palette className="h-4 w-4 text-[var(--ink-muted)]" strokeWidth={1.5} aria-hidden="true" />
                              Velg Custom
                            </span>
                          </label>

                          <div
                            role="group"
                            aria-label="Efek pernis velg"
                            className="inline-flex items-center gap-1 rounded-xl border border-[var(--hairline)] bg-[var(--bg-raised)] p-1"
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
                                className={`h-8 rounded-lg px-3 text-xs font-medium whitespace-nowrap transition-colors duration-150 ${
                                  rimFinish === opt.id
                                    ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-[var(--shadow-card)]'
                                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                                }`}
                              >
                                {opt.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    ) : (
                      /* TAB 2: WARNA BODY MOTOR */
                      <div className="mt-4">
                        <p className="mb-3 text-xs leading-relaxed text-[var(--ink-muted)]">
                          Masking presisi pada panel body halus sehingga jok, lampu, spion, knalpot, dan dek tetap asli
                        </p>

                        <div
                          role="tablist"
                          aria-label="Kategori warna body"
                          className="flex flex-wrap gap-1 rounded-xl border border-[var(--hairline)] bg-[var(--bg-raised)] p-1"
                        >
                          {BODY_COLOR_FAMILIES.map((family) => (
                            <button
                              key={family}
                              type="button"
                              role="tab"
                              aria-selected={bodyFamily === family}
                              onClick={() => setBodyFamily(family)}
                              className={`h-8 rounded-lg px-3 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                                bodyFamily === family
                                  ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-[var(--shadow-card)]'
                                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                              }`}
                            >
                              {family}
                            </button>
                          ))}
                        </div>

                        <div className="mt-4 grid max-h-[244px] grid-cols-2 gap-2 overflow-y-auto pr-1">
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
                                className={`flex h-12 items-center gap-2.5 rounded-lg border px-3 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink-primary)] ${
                                  isSelected
                                    ? 'border-[var(--accent)] bg-[var(--accent-tint)] ring-1 ring-[var(--accent)]'
                                    : 'border-[var(--hairline)] bg-[var(--bg-surface)] hover:border-[var(--hairline-strong)]'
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
                                        isLight ? 'text-[#1A1917]' : 'text-white'
                                      }`}
                                      strokeWidth={2}
                                    />
                                  )}
                                </span>
                                <div className="min-w-0 flex-1">
                                  <p className="truncate text-xs font-medium text-[var(--ink-primary)]">
                                    {color.shortName}
                                  </p>
                                  <p className="truncate text-[11px] text-[var(--ink-muted)]">
                                    {color.finishLabel}
                                  </p>
                                </div>
                              </button>
                            );
                          })}
                        </div>

                        {/* Custom Body Color + Clear Finish */}
                        <div className="mt-4 flex flex-col gap-3 border-t border-[var(--hairline)] pt-4 sm:flex-row sm:items-center sm:justify-between">
                          <label className="inline-flex cursor-pointer items-center gap-2.5 text-xs font-medium text-[var(--ink-secondary)]">
                            <span className="relative flex h-8 w-8 items-center justify-center overflow-hidden rounded-lg border border-[var(--hairline-strong)] bg-white">
                              <input
                                type="color"
                                value={customBodyHex}
                                aria-label="Pilih warna body custom"
                                onChange={(e) => handleCustomBodyHexChange(e.target.value)}
                                className="absolute -inset-2 h-12 w-12 cursor-pointer border-0"
                              />
                            </span>
                            <span className="flex items-center gap-2">
                              <Palette className="h-4 w-4 text-[var(--ink-muted)]" strokeWidth={1.5} aria-hidden="true" />
                              Body Custom
                            </span>
                          </label>

                          <div
                            role="group"
                            aria-label="Efek pernis body"
                            className="inline-flex items-center gap-1 rounded-xl border border-[var(--hairline)] bg-[var(--bg-raised)] p-1"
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
                                className={`h-8 rounded-lg px-3 text-xs font-medium whitespace-nowrap transition-colors duration-150 ${
                                  bodyFinish === opt.id
                                    ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-[var(--shadow-card)]'
                                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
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
                  <div className="rounded-2xl border border-[var(--hairline)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)]">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-mono text-xs tabular-nums text-[var(--ink-muted)]">
                          Kombinasi aktif · {selectedBike.shortName} ({selectedGeneration.years})
                        </p>
                        <h2 className="mt-1 text-base font-medium text-[var(--ink-primary)]">
                          Body {activeBodyColor.shortName} + Velg {activeRimColor.shortName}
                        </h2>
                      </div>
                      <div className="flex items-center shrink-0">
                        <span
                          className="h-6 w-6 rounded-full ring-2 ring-[var(--bg-surface)]"
                          style={{ background: activeBodyColor.swatchGradient }}
                          title={`Body: ${activeBodyColor.name}`}
                        />
                        <span
                          className="-ml-2 h-6 w-6 rounded-full ring-2 ring-[var(--bg-surface)]"
                          style={{ background: activeRimColor.swatchGradient }}
                          title={`Velg: ${activeRimColor.name}`}
                        />
                      </div>
                    </div>

                    <dl className="mt-4 divide-y divide-[var(--hairline)] border-t border-[var(--hairline)] text-xs sm:text-sm">
                      <div className="flex justify-between gap-4 py-2.5">
                        <dt className="text-[var(--ink-muted)]">Warna Body</dt>
                        <dd className="text-right font-medium text-[var(--ink-primary)]">
                          {activeBodyColor.name} ({finishLabelOf(bodyFinish)})
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4 py-2.5">
                        <dt className="text-[var(--ink-muted)]">Warna Velg</dt>
                        <dd className="text-right font-medium text-[var(--ink-primary)]">
                          {activeRimColor.name} ({finishLabelOf(rimFinish)})
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4 py-2.5">
                        <dt className="text-[var(--ink-muted)]">Ref. Cat Velg</dt>
                        <dd className="text-right font-mono text-xs text-[var(--ink-secondary)]">
                          {activeRimColor.colorCodeRef}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4 py-2.5">
                        <dt className="text-[var(--ink-muted)]">Estimasi Velg</dt>
                        <dd className="text-right font-mono text-xs font-medium tabular-nums text-[var(--ink-primary)]">
                          {activeRimColor.estimatedCost}
                        </dd>
                      </div>
                    </dl>

                    {/* Primary Order Flow CTA */}
                    <button
                      type="button"
                      onClick={() => setOrderModalOpen(true)}
                      className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-4 text-sm font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] transition-[background-color,transform] duration-150 ease-[var(--ease-atelier)] hover:bg-[var(--accent-hover)] active:scale-[0.98]"
                    >
                      <ShoppingBag className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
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
                        className={`inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-lg px-4 text-xs font-medium transition-colors duration-150 whitespace-nowrap ${
                          isCurrentSaved
                            ? 'bg-[var(--ink-primary)] text-[#FDFCFA] hover:bg-[#2C2A27]'
                            : 'border border-[var(--hairline)] bg-[var(--bg-page)] text-[var(--ink-primary)] hover:border-[var(--hairline-strong)] hover:bg-[var(--bg-surface)]'
                        }`}
                      >
                        <Bookmark
                          className={`h-4 w-4 ${isCurrentSaved ? 'fill-current' : ''}`}
                          strokeWidth={1.5}
                          aria-hidden="true"
                        />
                        {isCurrentSaved ? 'Tersimpan' : 'Simpan'}
                      </button>

                      <button
                        type="button"
                        onClick={handleQuickCopySpec}
                        className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-lg border border-[var(--hairline)] bg-[var(--bg-page)] px-4 text-xs font-medium text-[var(--ink-primary)] transition-colors duration-150 hover:border-[var(--hairline-strong)] hover:bg-[var(--bg-surface)] whitespace-nowrap"
                      >
                        {copiedKey === currentBuildId ? (
                          <>
                            <Check className="h-4 w-4 text-[#16A34A]" strokeWidth={1.5} aria-hidden="true" />
                            Resep Tersalin
                          </>
                        ) : (
                          <>
                            <Copy className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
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

        {/* Section 2: Side-by-Side Rim Comparator */}
        <CompareSection
          bike={selectedBike}
          generation={selectedGeneration}
          bodyColor={activeBodyColor}
          bodyFinish={bodyFinish}
          onSelectColor={handleSelectRimColor}
        />

        {/* Section 3: Full 22-Rim Color HD Gallery */}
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
        <section id="resep" className="scroll-mt-24 border-t border-[var(--hairline)] bg-[var(--bg-surface)] py-16">
          <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <p className="font-mono text-xs text-[var(--ink-muted)]">
                  Panduan Bengkel · BACKYARD GARAGE
                </p>
                <h2 className="mt-2 text-2xl font-medium text-[var(--ink-primary)] sm:text-3xl [text-wrap:balance]">
                  Standar repaint body dan velg agar awet dan mulus
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                  Berlaku untuk motor Matik, Maxi Skutik, Bebek, Retro, Sport, maupun Supermoto. Persiapan permukaan dan penggunaan clear coat PU 2K menjadi kunci hasil akhir sekelas pabrikan.
                </p>

                <ol className="mt-8 divide-y divide-[var(--hairline)] border-t border-[var(--hairline)]">
                  {PAINT_STEPS.map((item) => (
                    <li key={item.step} className="flex gap-5 py-5">
                      <span className="font-mono text-sm font-medium tabular-nums text-[var(--ink-muted)]">
                        {item.step}
                      </span>
                      <div>
                        <h3 className="text-sm font-medium text-[var(--ink-primary)]">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-sm leading-relaxed text-[var(--ink-secondary)]">
                          {item.detail}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="lg:col-span-5">
                <div className="rounded-2xl border border-[var(--hairline)] bg-[var(--bg-page)] p-6">
                  <h3 className="text-base font-medium text-[var(--ink-primary)]">
                    Checklist Sebelum Repaint
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--ink-secondary)]">
                    Tandai persiapan berikut sebelum membawa motor ke bengkel agar hasil body dan velg rapi maksimal
                  </p>

                  <div className="mt-5 divide-y divide-[var(--hairline)] border-y border-[var(--hairline)]">
                    {CHECKLIST_ITEMS.map((label, idx) => {
                      const isChecked = !!checkedSteps[idx];
                      return (
                        <label
                          key={label}
                          className="flex cursor-pointer items-start gap-3 py-3.5 transition-colors duration-150"
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleChecklist(idx)}
                            className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-[var(--accent)]"
                          />
                          <span
                            className={`text-xs leading-relaxed ${
                              isChecked
                                ? 'text-[var(--ink-muted)] line-through'
                                : 'text-[var(--ink-primary)]'
                            }`}
                          >
                            {label}
                          </span>
                        </label>
                      );
                    })}
                  </div>

                  {/* Direct Booking Summary (flat integration, no nested dark card) */}
                  <div className="mt-6">
                    <p className="text-sm font-medium text-[var(--ink-primary)]">
                      Siap Repaint di BACKYARD GARAGE
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--ink-secondary)]">
                      Buat pesanan warna body dan velg pilihanmu, lalu konfirmasi jadwal pengerjaan langsung ke WhatsApp Taufiq Muhammad.
                    </p>
                    <button
                      type="button"
                      onClick={() => setOrderModalOpen(true)}
                      className="mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-4 text-xs font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] transition-[background-color,transform] duration-150 ease-[var(--ease-atelier)] hover:bg-[var(--accent-hover)] active:scale-[0.98]"
                    >
                      <ShoppingBag className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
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
      <footer className="border-t border-[var(--hairline)] bg-[var(--bg-surface)] pt-10 pb-24 lg:pb-10">
        <div className="mx-auto grid max-w-[1280px] grid-cols-1 items-center gap-6 px-4 sm:px-6 lg:grid-cols-[1fr_auto_1fr] lg:px-8">
          <div className="flex items-center justify-center gap-4 lg:justify-start">
            <div className="flex items-center gap-2 shrink-0">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white ring-1 ring-[var(--hairline)]">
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
              <p className="font-display text-sm font-medium text-[var(--ink-primary)]">
                BACKYARD GARAGE <span className="font-normal text-[var(--ink-secondary)]">by Taufiq</span>
              </p>
              <p className="font-mono text-xs text-[var(--ink-secondary)]">
                #BACKGROUNDPINKWORKS
              </p>
              <p className="mt-0.5 font-mono text-xs tabular-nums text-[var(--ink-muted)]">
                Order WA: Taufiq Muhammad · 082117144939
              </p>
            </div>
          </div>

          {/* Center: Engineer / Developer Credit */}
          <div className="flex flex-col items-center border-y border-[var(--hairline)] py-4 text-center lg:border-y-0 lg:border-x lg:px-8 lg:py-1">
            <p className="text-xs font-medium text-[var(--ink-muted)]">
              More Further
            </p>
            <p className="mt-1 font-display text-sm font-medium text-[var(--ink-primary)]">
              <span className="font-normal text-[var(--ink-secondary)]">Engineer · </span>
              Wandi Maulana
            </p>
            <a
              href="mailto:wandi@pts.sc"
              className="mt-0.5 font-mono text-xs text-[var(--ink-secondary)] transition-colors duration-150 hover:text-[var(--ink-primary)] hover:underline underline-offset-4"
            >
              wandi@pts.sc
            </a>
          </div>

          <div className="flex flex-col items-center justify-center gap-3 sm:flex-row lg:justify-end">
            <div className="text-center sm:text-right">
              <p className="text-xs font-medium text-[var(--ink-primary)]">
                Made in Indonesia
              </p>
              <p className="text-xs text-[var(--ink-muted)]">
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
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--hairline)] bg-[var(--bg-surface)] transition-colors duration-150 hover:border-[var(--hairline-strong)] hover:bg-[var(--bg-page)]"
              >
                <InstagramIcon className="h-5 w-5" />
              </a>
              <a
                href={TIKTOK_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TikTok BACKYARD GARAGE"
                title="TikTok @backyardgarage_31"
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--hairline)] bg-[var(--bg-surface)] transition-colors duration-150 hover:border-[var(--hairline-strong)] hover:bg-[var(--bg-page)]"
              >
                <TikTokIcon className="h-5 w-5" variant="light" />
              </a>
              <a
                href={GOOGLE_MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Lokasi Google Maps BACKYARD GARAGE"
                title="Lokasi Bengkel di Google Maps"
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--hairline)] bg-[var(--bg-surface)] transition-colors duration-150 hover:border-[var(--hairline-strong)] hover:bg-[var(--bg-page)]"
              >
                <GoogleMapsIcon className="h-5 w-5" />
              </a>
            </div>
          </div>
        </div>
      </footer>

      {/* Sticky Mobile Bottom Quick-Order Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--hairline)] bg-[var(--bg-surface)] px-4 py-3 shadow-[0_-4px_16px_rgba(26,25,23,0.06)] lg:hidden">
        <div className="mx-auto flex max-w-lg items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex shrink-0 items-center">
              <span
                className="h-6 w-6 rounded-full ring-2 ring-[var(--bg-surface)]"
                style={{ background: activeBodyColor.swatchGradient }}
                aria-hidden="true"
              />
              <span
                className="-ml-2 h-6 w-6 rounded-full ring-2 ring-[var(--bg-surface)]"
                style={{ background: activeRimColor.swatchGradient }}
                aria-hidden="true"
              />
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-medium tabular-nums text-[var(--ink-primary)]">
                {selectedBike.shortName} ({selectedGeneration.years})
              </p>
              <p className="truncate text-[11px] text-[var(--ink-muted)]">
                {activeBodyColor.shortName} · Velg {activeRimColor.shortName}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setOrderModalOpen(true)}
            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-4 text-xs font-medium text-white active:scale-[0.98] whitespace-nowrap"
          >
            <ShoppingBag className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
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
