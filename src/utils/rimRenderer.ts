import {
  BACKYARD_LOGO_SRC,
  BikeVisualTemplate,
  WheelEllipse,
  WheelZone,
} from '../data/bikes';
import { BodyColor, ClearFinishMode, RimColor } from '../data/colors';

const imageCache = new Map<string, Promise<HTMLImageElement>>();
const renderCache = new Map<string, string>();

function loadImage(src: string): Promise<HTMLImageElement> {
  const cached = imageCache.get(src);
  if (cached) return cached;

  const promise = new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
  imageCache.set(src, promise);
  return promise;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function ellipseNormDist(nx: number, ny: number, e: WheelEllipse): number {
  let dx = nx - e.cx;
  let dy = ny - e.cy;
  if (e.rot) {
    const cos = Math.cos(-e.rot);
    const sin = Math.sin(-e.rot);
    const rx = dx * cos - dy * sin;
    const ry = dx * sin + dy * cos;
    dx = rx;
    dy = ry;
  }
  const ux = dx / e.rx;
  const uy = dy / e.ry;
  return Math.sqrt(ux * ux + uy * uy);
}

function getZoneMaskAlpha(nx: number, ny: number, zone: WheelZone): number {
  const dOuter = ellipseNormDist(nx, ny, zone.outer);
  if (dOuter >= 1.0) return 0;

  let alpha = dOuter > 0.93 ? (1.0 - dOuter) / 0.07 : 1.0;

  if (zone.excludes) {
    for (const ex of zone.excludes) {
      const dEx = ellipseNormDist(nx, ny, ex);
      if (dEx < 0.94) return 0;
      if (dEx < 1.02) {
        const exAlpha = (dEx - 0.94) / 0.08;
        alpha = Math.min(alpha, exAlpha);
      }
    }
  }
  return alpha;
}

function clamp255(v: number): number {
  return v < 0 ? 0 : v > 255 ? 255 : v;
}

/**
 * Rasterizes the bike's explicit painted body panel polygons into a softly feathered
 * alpha mask canvas, punching out headlights, turn signals, and wheels so that seats,
 * mirrors, exhausts, engines, floorboards, tires, and shadows NEVER change color.
 */
function buildBodyMaskData(
  visual: BikeVisualTemplate,
  w: number,
  h: number
): Uint8ClampedArray | null {
  if (!visual.bodyPolygons || visual.bodyPolygons.length === 0) return null;

  const maskCanvas = document.createElement('canvas');
  maskCanvas.width = w;
  maskCanvas.height = h;
  const mctx = maskCanvas.getContext('2d', { willReadFrequently: true });
  if (!mctx) return null;

  // Draw painted body panel polygons with subtle anti-aliased edge feathering
  mctx.save();
  mctx.filter = `blur(${Math.max(1.5, Math.round(w * 0.0022))}px)`;
  mctx.fillStyle = '#FFFFFF';
  for (const poly of visual.bodyPolygons) {
    if (poly.length < 3) continue;
    mctx.beginPath();
    mctx.moveTo(poly[0][0] * w, poly[0][1] * h);
    for (let i = 1; i < poly.length; i++) {
      mctx.lineTo(poly[i][0] * w, poly[i][1] * h);
    }
    mctx.closePath();
    mctx.fill();
  }
  mctx.restore();

  // Punch out headlight glass, turn signal lenses, and wheels/tires
  mctx.save();
  mctx.globalCompositeOperation = 'destination-out';
  mctx.filter = `blur(${Math.max(1.5, Math.round(w * 0.002))}px)`;
  mctx.fillStyle = '#000000';

  if (visual.bodyExcludes) {
    for (const ex of visual.bodyExcludes) {
      mctx.beginPath();
      mctx.ellipse(
        ex.cx * w,
        ex.cy * h,
        ex.rx * w,
        ex.ry * h,
        ex.rot ?? 0,
        0,
        Math.PI * 2
      );
      mctx.fill();
    }
  }

  // Always punch out tire & rim circles (leaving fender top intact)
  for (const wheel of [visual.frontWheel, visual.rearWheel]) {
    const o = wheel.outer;
    mctx.beginPath();
    mctx.ellipse(
      o.cx * w,
      (o.cy + o.ry * 0.1) * h,
      o.rx * 1.24 * w,
      o.ry * 1.18 * h,
      0,
      0,
      Math.PI * 2
    );
    mctx.fill();
  }

  mctx.restore();
  return mctx.getImageData(0, 0, w, h).data;
}

/**
 * Dual-Zone Super HD Renderer: paints ONLY painted body panels (strictly protecting
 * seat/jok, headlights/lampu, mirrors, exhaust, floorboard, tires, shadow) AND wheel rims.
 */
export async function renderBikeCustomization(
  visualKey: string,
  visual: BikeVisualTemplate,
  rimColor: RimColor,
  rimFinish: ClearFinishMode,
  bodyColor: BodyColor,
  bodyFinish: ClearFinishMode
): Promise<string> {
  const isOriginalBody = Boolean(bodyColor.isOriginal) && bodyFinish === 'gloss';

  if (
    isOriginalBody &&
    visual.preRenderedFinishes &&
    visual.preRenderedFinishes[rimColor.id] &&
    rimFinish === rimColor.defaultFinish
  ) {
    return visual.preRenderedFinishes[rimColor.id];
  }

  if (
    isOriginalBody &&
    !visual.preRenderedFinishes &&
    rimColor.id === 'metallic-silver' &&
    rimFinish === 'gloss'
  ) {
    return visual.baseImage;
  }

  const cacheKey = `${visualKey}__R:${rimColor.id}:${rimColor.hex}:${rimFinish}__B:${bodyColor.id}:${bodyColor.hex}:${bodyFinish}`;
  const cached = renderCache.get(cacheKey);
  if (cached) return cached;

  const startSrc =
    visual.preRenderedFinishes &&
    visual.preRenderedFinishes[rimColor.id] &&
    rimFinish === rimColor.defaultFinish
      ? visual.preRenderedFinishes[rimColor.id]
      : visual.baseImage;

  const rimAlreadyRendered =
    Boolean(
      visual.preRenderedFinishes &&
        visual.preRenderedFinishes[rimColor.id] &&
        rimFinish === rimColor.defaultFinish
    ) ||
    (!visual.preRenderedFinishes &&
      rimColor.id === 'metallic-silver' &&
      rimFinish === 'gloss');

  const baseImg = await loadImage(startSrc);
  const w = baseImg.naturalWidth;
  const h = baseImg.naturalHeight;

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return startSrc;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(baseImg, 0, 0, w, h);

  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;

  // Optional pixel-diff reference image (for NMAX surgical wheel mask)
  let diffData: Uint8ClampedArray | null = null;
  if (!rimAlreadyRendered && visual.useDiffMask && visual.beforeImage) {
    const refImg = await loadImage(visual.beforeImage);
    const refCanvas = document.createElement('canvas');
    refCanvas.width = w;
    refCanvas.height = h;
    const refCtx = refCanvas.getContext('2d', { willReadFrequently: true });
    if (refCtx) {
      refCtx.drawImage(refImg, 0, 0, w, h);
      diffData = refCtx.getImageData(0, 0, w, h).data;
    }
  }

  // =========================================================================
  // PASS 1: PRECISION BODY-ONLY PAINT SHADER (using explicit body polygons)
  // =========================================================================
  if (!isOriginalBody) {
    const bodyMaskData = buildBodyMaskData(visual, w, h);
    if (bodyMaskData) {
      const [br, bg, bb] = hexToRgb(bodyColor.hex);
      const bodyTargetLum = (0.299 * br + 0.587 * bg + 0.114 * bb) / 255;

      const bodySpecBoost =
        bodyFinish === 'gloss' ? 0.42 : bodyFinish === 'satin' ? 0.18 : 0.04;
      const bodyContrastExp =
        bodyFinish === 'gloss' ? 0.92 : bodyFinish === 'satin' ? 0.85 : 0.78;
      const lumScale = visual.bodyLumScale ?? 1.0;

      for (let i = 0; i < data.length; i += 4) {
        const maskAlpha = bodyMaskData[i + 3] / 255;
        if (maskAlpha <= 0.02) continue;

        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];

        const minC = Math.min(r, g, b);
        const maxC = Math.max(r, g, b);
        const chroma = maxC - minC;
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;

        // Protect pure white studio background & bright glass/chrome emblems
        if (minC > 218 && chroma < 16) continue;
        if (lum > 208) continue;
        // Protect colored decals, reflectors, amber turn signals, gold forks
        if (chroma > 32) continue;

        const whiteGuard = lum > 176 ? Math.max(0, (208 - lum) / 32) : 1;
        const chromaGuard = chroma > 18 ? Math.max(0, (32 - chroma) / 14) : 1;
        const darkCreaseGuard = lum < 16 ? Math.max(0.28, lum / 16) : 1;

        const alpha = maskAlpha * whiteGuard * chromaGuard * darkCreaseGuard;
        if (alpha <= 0.02) continue;

        const normShade = Math.max(0, Math.min(1.38, ((lum - 10) / 86) * lumScale));
        const shaped = Math.pow(normShade, bodyContrastExp);
        const spec =
          Math.pow(Math.max(0, (lum - 86) / 112), 1.85) * bodySpecBoost;

        let outR: number;
        let outG: number;
        let outB: number;

        if (bodyColor.id === 'body-matte-black') {
          const matteShade = Math.min(1.0, 0.25 + shaped * 0.62);
          outR = br * (0.42 + matteShade * 0.92) + spec * 55;
          outG = bg * (0.42 + matteShade * 0.92) + spec * 56;
          outB = bb * (0.42 + matteShade * 0.92) + spec * 58;
        } else if (bodyTargetLum > 0.82) {
          const lit = Math.min(1.06, 0.56 + shaped * 0.46);
          outR = br * lit + spec * 65;
          outG = bg * lit + spec * 65;
          outB = bb * lit + spec * 68;
        } else {
          const lit = 0.28 + shaped * 0.86;
          outR = br * lit + spec * (165 + br * 0.35);
          outG = bg * lit + spec * (165 + bg * 0.35);
          outB = bb * lit + spec * (165 + bb * 0.35);
        }

        data[i] = clamp255(r * (1 - alpha) + outR * alpha);
        data[i + 1] = clamp255(g * (1 - alpha) + outG * alpha);
        data[i + 2] = clamp255(b * (1 - alpha) + outB * alpha);
      }
    }
  }

  // =========================================================================
  // PASS 2: WHEEL RIM SHADER
  // =========================================================================
  if (!rimAlreadyRendered) {
    const [tr, tg, tb] = hexToRgb(rimColor.hex);
    const targetLum = (0.299 * tr + 0.587 * tg + 0.114 * tb) / 255;
    const trN = tr / 255;
    const tgN = tg / 255;
    const tbN = tb / 255;

    const specularBoost =
      rimFinish === 'gloss'
        ? 0.24 + rimColor.metallic * 0.28
        : rimFinish === 'satin'
        ? 0.11 + rimColor.metallic * 0.14
        : 0.03 + rimColor.metallic * 0.05;

    const contrastExp =
      rimFinish === 'gloss' ? 1.14 : rimFinish === 'satin' ? 1.02 : 0.9;

    for (const zone of [visual.frontWheel, visual.rearWheel]) {
      const x0 = Math.max(0, Math.floor((zone.outer.cx - zone.outer.rx) * w));
      const x1 = Math.min(w - 1, Math.ceil((zone.outer.cx + zone.outer.rx) * w));
      const y0 = Math.max(0, Math.floor((zone.outer.cy - zone.outer.ry) * h));
      const y1 = Math.min(h - 1, Math.ceil((zone.outer.cy + zone.outer.ry) * h));

      for (let y = y0; y <= y1; y++) {
        const ny = y / h;
        for (let x = x0; x <= x1; x++) {
          const nx = x / w;
          const zoneAlpha = getZoneMaskAlpha(nx, ny, zone);
          if (zoneAlpha <= 0) continue;

          const idx = (y * w + x) * 4;
          const r = data[idx];
          const g = data[idx + 1];
          const b = data[idx + 2];
          const lum = 0.299 * r + 0.587 * g + 0.114 * b;

          let pixelMask = 0;

          if (diffData) {
            const br = diffData[idx];
            const bg = diffData[idx + 1];
            const bb = diffData[idx + 2];
            const bLum = 0.299 * br + 0.587 * bg + 0.114 * bb;
            const delta = lum - bLum;
            if (delta <= 14) continue;
            pixelMask = Math.min(1, (delta - 14) / 36);
          } else {
            const minC = Math.min(r, g, b);
            const maxC = Math.max(r, g, b);
            const chroma = maxC - minC;

            if (lum < 68) continue;
            if (minC > 236 && chroma < 14) continue;
            if (chroma > 44) continue;

            const darkRamp = Math.min(1, (lum - 68) / 34);
            const whiteGuard = minC > 224 ? Math.max(0, (238 - minC) / 14) : 1;
            const chromaGuard = chroma > 24 ? Math.max(0, (44 - chroma) / 20) : 1;

            pixelMask = darkRamp * whiteGuard * chromaGuard;
          }

          const alpha = zoneAlpha * pixelMask;
          if (alpha <= 0.01) continue;

          const baseShade = Math.max(0.08, Math.min(1.18, lum / 215));
          const shapedShade = Math.pow(baseShade, contrastExp);
          const spec = Math.pow(Math.max(0, (lum - 175) / 75), 2.1) * specularBoost;
          const gain = (0.72 + rimColor.brightness * 0.45) * shapedShade;

          let outR: number;
          let outG: number;
          let outB: number;

          if (rimColor.id === 'black-oem' || targetLum < 0.18) {
            const darkScale = 0.24 + rimColor.brightness * 0.25;
            outR = r * darkScale * shapedShade + spec * 155;
            outG = g * darkScale * shapedShade + spec * 158;
            outB = b * darkScale * shapedShade + spec * 165;
          } else if (rimColor.id === 'pearl-white') {
            const whiteLift = Math.min(1.0, 0.58 + shapedShade * 0.45);
            outR = 244 * whiteLift + spec * 35;
            outG = 246 * whiteLift + spec * 35;
            outB = 250 * whiteLift + spec * 38;
          } else {
            const mixR = trN * 255 * gain;
            const mixG = tgN * 255 * gain;
            const mixB = tbN * 255 * gain;
            const mixLum = 0.299 * mixR + 0.587 * mixG + 0.114 * mixB;
            const sat = rimColor.saturation;
            outR = mixLum + (mixR - mixLum) * sat + spec * (170 + trN * 85);
            outG = mixLum + (mixG - mixLum) * sat + spec * (170 + tgN * 85);
            outB = mixLum + (mixB - mixLum) * sat + spec * (170 + tbN * 85);
          }

          data[idx] = clamp255(r * (1 - alpha) + outR * alpha);
          data[idx + 1] = clamp255(g * (1 - alpha) + outG * alpha);
          data[idx + 2] = clamp255(b * (1 - alpha) + outB * alpha);
        }
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);
  const url = canvas.toDataURL('image/jpeg', 0.95);

  if (renderCache.size > 48) {
    const firstKey = renderCache.keys().next().value;
    if (firstKey) renderCache.delete(firstKey);
  }
  renderCache.set(cacheKey, url);
  return url;
}

export async function downloadSimulationHD(
  renderedSrc: string,
  bikeLabel: string,
  bodyName: string,
  rimName: string,
  rimFinishLabel: string
): Promise<void> {
  const img = await loadImage(renderedSrc);
  const w = img.naturalWidth;
  const h = img.naturalHeight;
  const footerH = Math.round(h * 0.095);

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h + footerH;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, w, h);

  ctx.fillStyle = '#09090B';
  ctx.fillRect(0, h, w, footerH);

  const padX = Math.round(w * 0.025);
  const centerY = h + footerH / 2;
  let textStartX = padX;

  try {
    const logoImg = await loadImage(BACKYARD_LOGO_SRC);
    const logoSize = Math.round(footerH * 0.72);
    const logoY = centerY - logoSize / 2;
    ctx.save();
    ctx.beginPath();
    ctx.arc(padX + logoSize / 2, centerY, logoSize / 2, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(logoImg, padX, logoY, logoSize, logoSize);
    ctx.restore();
    textStartX = padX + logoSize + Math.round(w * 0.014);
  } catch {
    // Fallback without logo
  }

  ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 ${Math.max(15, Math.round(footerH * 0.3))}px Outfit, system-ui, sans-serif`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText(
    'BACKYARD GARAGE by Taufiq  ·  #TIKUKUR n BALATER WORKS',
    textStartX,
    centerY
  );

  ctx.fillStyle = '#A1A1AA';
  ctx.font = `500 ${Math.max(13, Math.round(footerH * 0.25))}px "Plus Jakarta Sans", system-ui, sans-serif`;
  ctx.textAlign = 'right';
  ctx.fillText(
    `${bikeLabel}  |  Body: ${bodyName}  |  Velg: ${rimName} (${rimFinishLabel})`,
    w - padX,
    centerY
  );

  const link = document.createElement('a');
  const slug = `${bikeLabel}-${bodyName}-${rimName}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-');
  link.download = `backyard-garage-${slug}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
