import React, { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import {
  BACKYARD_LOGO_SRC,
  GOOGLE_MAPS_URL,
  INSTAGRAM_URL,
  TAUFIQ_BANNER_SRC,
  TIKTOK_URL,
} from '../data/bikes';
import { MadeInIndonesiaLogo } from './MadeInIndonesiaLogo';
import { GoogleMapsIcon, InstagramIcon, TikTokIcon } from './SocialIcons';

interface WelcomeBannerProps {
  isOpen: boolean;
  onDismiss: () => void;
}

export const WelcomeBanner: React.FC<WelcomeBannerProps> = ({
  isOpen,
  onDismiss,
}) => {
  const [isClosing, setIsClosing] = useState(false);

  const handleClose = () => {
    if (isClosing) return;
    setIsClosing(true);
    window.setTimeout(() => {
      onDismiss();
      setIsClosing(false);
    }, 220);
  };

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, isClosing]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-banner-title"
      className={`fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/82 p-3 sm:p-6 backdrop-blur-md transition-opacity duration-200 ${
        isClosing ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <div
        className={`relative flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-white/15 bg-zinc-950 text-white shadow-2xl transition-all duration-200 md:grid md:grid-cols-12 ${
          isClosing ? 'scale-95 opacity-0' : 'scale-100 opacity-100'
        }`}
      >
        {/* Left / Top Editorial Action Photography of Taufiq */}
        <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-zinc-900 md:col-span-6 md:aspect-auto md:min-h-[470px]">
          <img
            src={TAUFIQ_BANNER_SRC}
            alt="Taufiq Muhammad — Founder BACKYARD GARAGE"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-center"
          />
          {/* Subtle editorial vignette for contrast & mood */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/20 to-zinc-950/25 md:bg-gradient-to-r md:from-transparent md:via-zinc-950/15 md:to-zinc-950"
          />

          {/* Top-left floating circular emblem pair */}
          <div className="absolute top-4 left-4 flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-white shadow-md ring-2 ring-white/25">
              <img
                src={BACKYARD_LOGO_SRC}
                alt="Logo BACKYARD GARAGE"
                referrerPolicy="no-referrer"
                className="h-full w-full scale-[1.14] rounded-full object-cover"
              />
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-md ring-2 ring-white/25">
              <MadeInIndonesiaLogo className="h-10 w-10" />
            </div>
          </div>

          {/* Photo signature caption */}
          <div className="absolute right-4 bottom-3.5 left-4 flex items-end justify-between gap-2 md:bottom-5 md:left-5">
            <div>
              <p className="font-mono text-[10px] tracking-widest text-zinc-300 uppercase">
                Founder &amp; Custom Painter
              </p>
              <p className="font-display text-sm font-bold text-white sm:text-base">
                Taufiq Muhammad
              </p>
            </div>
          </div>
        </div>

        {/* Right / Bottom Story Copy & OK Action */}
        <div className="flex flex-1 flex-col justify-between overflow-y-auto px-6 py-6 sm:px-8 sm:py-8 md:col-span-6">
          <div>
            <p className="font-mono text-[11px] font-medium tracking-widest text-zinc-400">
              BACKYARD GARAGE · #BACKGROUNDPINKWORKS
            </p>

            <h1
              id="welcome-banner-title"
              className="mt-3 font-display text-2xl font-bold leading-tight tracking-tight text-white sm:text-3xl [text-wrap:balance]"
            >
              Dibuat dengan Seni &amp; Keterampilan yang Mendalam
            </h1>

            <div className="mt-4 space-y-3.5 text-sm leading-relaxed text-zinc-300">
              <p>
                Setiap lapisan warna bukan sekadar cat — ini tentang karakter,
                presisi, dan jiwa di balik kendaraan yang kamu banggakan setiap
                hari. Mulai dari racikan warna hingga sentuhan pernis terakhir,
                semuanya kami garap penuh ketelitian tanpa kompromi.
              </p>
              <p className="font-medium text-zinc-100">
                Rasakan taste dari terbaik yang terbaik. Eksplorasi kombinasi
                warna body &amp; velg impianmu di studio simulasi kami, lalu
                biarkan karya tangan rumahan kami mewujudkannya dengan hasil
                kelas pabrikan.
              </p>
            </div>
          </div>

          {/* Bottom CTA + Social Redirects */}
          <div className="mt-7 space-y-4 border-t border-white/10 pt-5">
            <button
              type="button"
              onClick={handleClose}
              className="group inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-zinc-950 shadow-lg transition-all hover:bg-zinc-200 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <span>OK, Masuk Studio</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </button>

            <div className="flex items-center justify-between gap-3 text-xs text-zinc-400">
              <span>Ikuti karya terbaru kami:</span>
              <div className="flex items-center gap-2">
                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram BACKYARD GARAGE"
                  title="Instagram @backyardgarage31"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/10 transition-all hover:scale-105 hover:border-white/35 hover:bg-white/20"
                >
                  <InstagramIcon className="h-5 w-5" />
                </a>
                <a
                  href={TIKTOK_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="TikTok BACKYARD GARAGE"
                  title="TikTok @backyardgarage_31"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/10 transition-all hover:scale-105 hover:border-white/35 hover:bg-white/20"
                >
                  <TikTokIcon className="h-5 w-5" variant="dark" />
                </a>
                <a
                  href={GOOGLE_MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Lokasi Google Maps BACKYARD GARAGE"
                  title="Lokasi Bengkel di Google Maps"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/10 transition-all hover:scale-105 hover:border-white/35 hover:bg-white/20"
                >
                  <GoogleMapsIcon className="h-5 w-5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
