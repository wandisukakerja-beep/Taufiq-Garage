export type BikeCategory =
  | 'Matik'
  | 'Maxi Skutik'
  | 'Bebek'
  | 'Retro'
  | 'Sport'
  | 'Supermoto';

export interface WheelEllipse {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  rot?: number;
}

export interface WheelZone {
  outer: WheelEllipse;
  excludes?: WheelEllipse[];
}

export type Point2D = [number, number];

export interface BikeVisualTemplate {
  baseImage: string;
  beforeImage?: string;
  useDiffMask?: boolean;
  preRenderedFinishes?: Record<string, string>;
  frontWheel: WheelZone;
  rearWheel: WheelZone;
  zoomFrontOrigin: string;
  zoomRearOrigin: string;
  /** Explicit normalized polygons tracing ONLY painted body panels (excludes seat, lights, exhaust, floorboard, mirrors, tires) */
  bodyPolygons: Point2D[][];
  /** Optional holes punched out of bodyPolygons (e.g. headlight glass, turn signal lenses, silver vents) */
  bodyExcludes?: WheelEllipse[];
  bodyLumScale?: number;
}

export interface BikeGeneration {
  id: string;
  label: string;
  years: string;
  rimSize: string;
  visual: BikeVisualTemplate;
}

export interface BikeModel {
  id: string;
  name: string;
  shortName: string;
  brand: string;
  category: BikeCategory;
  rimSize: string;
  generations: BikeGeneration[];
}

export const BIKE_CATEGORIES: Array<'Semua' | BikeCategory> = [
  'Semua',
  'Matik',
  'Maxi Skutik',
  'Bebek',
  'Retro',
  'Sport',
  'Supermoto',
];

export const BACKYARD_LOGO_SRC =
  '/src/assets/images/logo_sunrise_hd_round_1795774188200.jpg';

export const TAUFIQ_PHOTO_SRC =
  '/assets/aistudio/WhatsApp_Image_2026-11-27_at_14.37.37_2f630d1d.jpeg';

export const TAUFIQ_BANNER_SRC =
  '/assets/aistudio/WhatsApp_Image_2026-11-27_at_18.10.30_af6afc8b.jpeg';

export const INSTAGRAM_URL =
  'https://www.instagram.com/backyardgarage31?cnvx=MWcya2tlb2ZyM3Z3ZA==';

export const TIKTOK_URL = 'https://www.tiktok.com/@backyardgarage_31';

// ============================================================================
// PRECISION BODY-ONLY POLYGON TEMPLATES FOR EACH SUPER HD STUDIO MOTORCYCLE
// ============================================================================

const VISUAL_NMAX_TURBO: BikeVisualTemplate = {
  baseImage: '/src/assets/images/nmax_silver_metallic_1795762870787.jpg',
  beforeImage: '/assets/aistudio/image_215b0c0f.png',
  useDiffMask: true,
  preRenderedFinishes: {
    'black-oem': '/assets/aistudio/image_215b0c0f.png',
    'metallic-silver': '/src/assets/images/nmax_silver_metallic_1795762870787.jpg',
    'hyper-silver': '/src/assets/images/nmax_hyper_silver_1795762870650.jpg',
    'satin-silver': '/src/assets/images/nmax_satin_silver_1795762873364.jpg',
    'gunmetal-silver': '/src/assets/images/nmax_gunmetal_silver_1795762874903.jpg',
    'champagne-silver': '/src/assets/images/nmax_champagne_silver_1795762875039.jpg',
  },
  frontWheel: { outer: { cx: 0.785, cy: 0.78, rx: 0.115, ry: 0.175 } },
  rearWheel: { outer: { cx: 0.255, cy: 0.695, rx: 0.088, ry: 0.148 } },
  zoomFrontOrigin: '80% 80%',
  zoomRearOrigin: '24% 73%',
  bodyLumScale: 1.08,
  bodyPolygons: [
    // Rear side fairing & boomerang side body (below black seat, above exhaust & lower footboard)
    [
      [0.185, 0.375],
      [0.215, 0.320],
      [0.335, 0.420],
      [0.490, 0.455],
      [0.575, 0.515],
      [0.648, 0.550],
      [0.618, 0.725],
      [0.540, 0.770],
      [0.395, 0.730],
      [0.352, 0.595],
      [0.285, 0.475],
      [0.205, 0.435],
    ],
    // Front fairing / cowling around Yamaha emblem (below dark windshield, excluding twin LED headlight)
    [
      [0.555, 0.250],
      [0.608, 0.205],
      [0.728, 0.285],
      [0.798, 0.425],
      [0.780, 0.515],
      [0.710, 0.575],
      [0.635, 0.555],
      [0.595, 0.415],
    ],
    // Front fender above front tire
    [
      [0.708, 0.580],
      [0.768, 0.538],
      [0.835, 0.568],
      [0.875, 0.642],
      [0.838, 0.652],
      [0.775, 0.615],
      [0.722, 0.635],
    ],
  ],
  bodyExcludes: [
    // Twin LED headlight glass
    { cx: 0.735, cy: 0.378, rx: 0.068, ry: 0.062, rot: 0.22 },
  ],
};

const VISUAL_NMAX_OLD: BikeVisualTemplate = {
  baseImage: '/src/assets/images/hd_yamaha_nmax_old_1795765548879.jpg',
  frontWheel: {
    outer: { cx: 0.79, cy: 0.775, rx: 0.088, ry: 0.135 },
    excludes: [{ cx: 0.782, cy: 0.775, rx: 0.048, ry: 0.072 }],
  },
  rearWheel: {
    outer: { cx: 0.245, cy: 0.732, rx: 0.078, ry: 0.12 },
    excludes: [{ cx: 0.245, cy: 0.735, rx: 0.036, ry: 0.056 }],
  },
  zoomFrontOrigin: '79% 78%',
  zoomRearOrigin: '24% 74%',
  bodyPolygons: [
    // Rear side cover & boomerang body (below seat, above exhaust)
    [
      [0.175, 0.435],
      [0.215, 0.392],
      [0.375, 0.455],
      [0.555, 0.535],
      [0.655, 0.515],
      [0.678, 0.640],
      [0.648, 0.805],
      [0.550, 0.802],
      [0.415, 0.755],
      [0.330, 0.585],
      [0.245, 0.505],
      [0.185, 0.478],
    ],
    // Front shield / cowling (below windshield, excluding headlight & clear turn signal)
    [
      [0.582, 0.315],
      [0.648, 0.268],
      [0.738, 0.320],
      [0.802, 0.440],
      [0.775, 0.525],
      [0.675, 0.560],
      [0.620, 0.425],
    ],
    // Front fender
    [
      [0.735, 0.580],
      [0.792, 0.565],
      [0.858, 0.618],
      [0.880, 0.658],
      [0.828, 0.658],
      [0.758, 0.622],
    ],
  ],
  bodyExcludes: [
    // Headlight lens
    { cx: 0.768, cy: 0.418, rx: 0.045, ry: 0.058, rot: -0.35 },
    // Lower white turn signal lens
    { cx: 0.732, cy: 0.538, rx: 0.032, ry: 0.044, rot: 0.55 },
  ],
};

const VISUAL_BEAT_NEW: BikeVisualTemplate = {
  baseImage: '/src/assets/images/hd_honda_beat_1795764196865.jpg',
  frontWheel: {
    outer: { cx: 0.815, cy: 0.76, rx: 0.095, ry: 0.145 },
    excludes: [{ cx: 0.818, cy: 0.76, rx: 0.044, ry: 0.066 }],
  },
  rearWheel: { outer: { cx: 0.23, cy: 0.742, rx: 0.095, ry: 0.145 } },
  zoomFrontOrigin: '82% 76%',
  zoomRearOrigin: '23% 74%',
  bodyPolygons: [
    // Rear side fairing below black seat, above exhaust & black lower deck
    [
      [0.148, 0.400],
      [0.215, 0.382],
      [0.398, 0.468],
      [0.515, 0.520],
      [0.502, 0.678],
      [0.435, 0.672],
      [0.325, 0.560],
      [0.215, 0.492],
      [0.155, 0.445],
    ],
    // Front shield / sayap depan (excluding upper headlight glass & inner black legshield)
    [
      [0.648, 0.340],
      [0.708, 0.325],
      [0.808, 0.440],
      [0.808, 0.505],
      [0.728, 0.555],
      [0.678, 0.620],
      [0.655, 0.535],
      [0.645, 0.415],
    ],
    // Front fender
    [
      [0.740, 0.540],
      [0.818, 0.508],
      [0.885, 0.548],
      [0.905, 0.592],
      [0.842, 0.578],
      [0.758, 0.575],
    ],
  ],
  bodyExcludes: [
    { cx: 0.762, cy: 0.392, rx: 0.065, ry: 0.052, rot: 0.62 },
  ],
};

const VISUAL_BEAT_OLD: BikeVisualTemplate = {
  baseImage: '/src/assets/images/hd_honda_beat_old_1795765547798.jpg',
  frontWheel: {
    outer: { cx: 0.785, cy: 0.77, rx: 0.095, ry: 0.145 },
    excludes: [{ cx: 0.788, cy: 0.77, rx: 0.044, ry: 0.066 }],
  },
  rearWheel: { outer: { cx: 0.238, cy: 0.74, rx: 0.092, ry: 0.14 } },
  zoomFrontOrigin: '79% 77%',
  zoomRearOrigin: '24% 74%',
  bodyPolygons: [
    // Rear side cover (below black seat, above exhaust & black inner deck)
    [
      [0.172, 0.412],
      [0.235, 0.400],
      [0.415, 0.482],
      [0.512, 0.535],
      [0.505, 0.688],
      [0.422, 0.675],
      [0.332, 0.575],
      [0.228, 0.502],
      [0.175, 0.448],
    ],
    // Front shield / sayap depan
    [
      [0.622, 0.345],
      [0.685, 0.332],
      [0.775, 0.460],
      [0.778, 0.515],
      [0.688, 0.578],
      [0.638, 0.665],
      [0.618, 0.545],
      [0.615, 0.415],
    ],
    // Front fender
    [
      [0.718, 0.558],
      [0.788, 0.522],
      [0.848, 0.562],
      [0.865, 0.602],
      [0.805, 0.585],
      [0.735, 0.588],
    ],
  ],
  bodyExcludes: [
    { cx: 0.728, cy: 0.410, rx: 0.062, ry: 0.055, rot: 0.62 },
  ],
};

const VISUAL_SCOOPY: BikeVisualTemplate = {
  baseImage: '/src/assets/images/hd_honda_scoopy_1795764197950.jpg',
  frontWheel: {
    outer: { cx: 0.735, cy: 0.768, rx: 0.074, ry: 0.122 },
    excludes: [{ cx: 0.742, cy: 0.766, rx: 0.036, ry: 0.058 }],
  },
  rearWheel: { outer: { cx: 0.282, cy: 0.718, rx: 0.062, ry: 0.105 } },
  zoomFrontOrigin: '74% 77%',
  zoomRearOrigin: '28% 72%',
  bodyPolygons: [
    // Rear side curved body (STRICTLY below black seat, excluding exhaust & black floorboard)
    [
      [0.212, 0.518],
      [0.228, 0.436],
      [0.285, 0.415],
      [0.358, 0.440],
      [0.405, 0.525],
      [0.406, 0.648],
      [0.376, 0.668],
      [0.355, 0.602],
      [0.320, 0.568],
      [0.258, 0.558],
      [0.214, 0.545],
    ],
    // Front shield / apron (excludes oval headlight & turn signal lenses & mirrors)
    [
      [0.590, 0.328],
      [0.645, 0.268],
      [0.708, 0.288],
      [0.736, 0.438],
      [0.732, 0.502],
      [0.644, 0.532],
      [0.622, 0.662],
      [0.588, 0.695],
      [0.578, 0.608],
      [0.598, 0.455],
    ],
    // Front fender (spakbor depan)
    [
      [0.642, 0.580],
      [0.692, 0.514],
      [0.762, 0.522],
      [0.822, 0.588],
      [0.818, 0.614],
      [0.732, 0.606],
      [0.658, 0.618],
    ],
  ],
  bodyExcludes: [
    // Oval headlight glass
    { cx: 0.696, cy: 0.358, rx: 0.036, ry: 0.072, rot: -0.16 },
    // Side turn signal lens
    { cx: 0.644, cy: 0.382, rx: 0.021, ry: 0.044, rot: -0.24 },
  ],
};

const VISUAL_STYLO: BikeVisualTemplate = {
  baseImage: '/src/assets/images/hd_honda_stylo160_1795764199159.jpg',
  frontWheel: {
    outer: { cx: 0.762, cy: 0.778, rx: 0.078, ry: 0.125 },
    excludes: [{ cx: 0.768, cy: 0.778, rx: 0.04, ry: 0.064 }],
  },
  rearWheel: { outer: { cx: 0.29, cy: 0.715, rx: 0.066, ry: 0.108 } },
  zoomFrontOrigin: '76% 78%',
  zoomRearOrigin: '29% 72%',
  bodyPolygons: [
    // Rear side curved body (below black seat, above exhaust & black footboard)
    [
      [0.212, 0.502],
      [0.232, 0.422],
      [0.298, 0.415],
      [0.375, 0.442],
      [0.422, 0.530],
      [0.422, 0.655],
      [0.385, 0.675],
      [0.362, 0.605],
      [0.318, 0.562],
      [0.248, 0.548],
      [0.214, 0.532],
    ],
    // Front shield
    [
      [0.614, 0.325],
      [0.668, 0.268],
      [0.734, 0.288],
      [0.758, 0.440],
      [0.752, 0.505],
      [0.668, 0.535],
      [0.648, 0.672],
      [0.612, 0.702],
      [0.605, 0.602],
      [0.625, 0.455],
    ],
    // Front fender
    [
      [0.665, 0.582],
      [0.715, 0.518],
      [0.790, 0.525],
      [0.850, 0.592],
      [0.844, 0.622],
      [0.760, 0.610],
      [0.680, 0.622],
    ],
  ],
  bodyExcludes: [
    { cx: 0.720, cy: 0.358, rx: 0.036, ry: 0.072, rot: -0.16 },
    { cx: 0.668, cy: 0.382, rx: 0.022, ry: 0.044, rot: -0.24 },
  ],
};

const VISUAL_VARIO_160: BikeVisualTemplate = {
  baseImage: '/src/assets/images/hd_honda_vario160_1795763450633.jpg',
  frontWheel: {
    outer: { cx: 0.772, cy: 0.768, rx: 0.09, ry: 0.136 },
    excludes: [{ cx: 0.775, cy: 0.768, rx: 0.046, ry: 0.07 }],
  },
  rearWheel: {
    outer: { cx: 0.236, cy: 0.732, rx: 0.076, ry: 0.125 },
    excludes: [{ cx: 0.305, cy: 0.695, rx: 0.032, ry: 0.048 }],
  },
  zoomFrontOrigin: '78% 77%',
  zoomRearOrigin: '23% 74%',
  bodyPolygons: [
    // Rear side fairing below black seat
    [
      [0.165, 0.398],
      [0.235, 0.392],
      [0.375, 0.458],
      [0.448, 0.545],
      [0.435, 0.690],
      [0.370, 0.668],
      [0.305, 0.555],
      [0.205, 0.478],
      [0.168, 0.435],
    ],
    // Front body shield & side wing
    [
      [0.605, 0.335],
      [0.672, 0.295],
      [0.775, 0.378],
      [0.812, 0.468],
      [0.762, 0.510],
      [0.675, 0.560],
      [0.648, 0.715],
      [0.602, 0.688],
      [0.608, 0.485],
    ],
    // Front fender
    [
      [0.698, 0.558],
      [0.765, 0.515],
      [0.835, 0.542],
      [0.860, 0.592],
      [0.805, 0.585],
      [0.720, 0.588],
    ],
  ],
  bodyExcludes: [
    { cx: 0.748, cy: 0.415, rx: 0.065, ry: 0.056, rot: 0.52 },
  ],
};

const VISUAL_VARIO_OLD: BikeVisualTemplate = {
  baseImage: '/src/assets/images/hd_honda_vario_old_1795765549904.jpg',
  frontWheel: {
    outer: { cx: 0.78, cy: 0.772, rx: 0.09, ry: 0.136 },
    excludes: [{ cx: 0.782, cy: 0.772, rx: 0.046, ry: 0.07 }],
  },
  rearWheel: {
    outer: { cx: 0.252, cy: 0.735, rx: 0.076, ry: 0.125 },
  },
  zoomFrontOrigin: '78% 77%',
  zoomRearOrigin: '25% 74%',
  bodyPolygons: [
    // Rear side fairing
    [
      [0.192, 0.398],
      [0.252, 0.390],
      [0.395, 0.468],
      [0.468, 0.548],
      [0.455, 0.705],
      [0.390, 0.678],
      [0.325, 0.562],
      [0.232, 0.482],
      [0.195, 0.435],
    ],
    // Front shield
    [
      [0.598, 0.335],
      [0.678, 0.292],
      [0.785, 0.382],
      [0.822, 0.472],
      [0.772, 0.512],
      [0.682, 0.565],
      [0.648, 0.712],
      [0.602, 0.690],
      [0.605, 0.495],
    ],
    // Front fender
    [
      [0.705, 0.562],
      [0.772, 0.518],
      [0.842, 0.548],
      [0.865, 0.598],
      [0.808, 0.588],
      [0.725, 0.592],
    ],
  ],
  bodyExcludes: [
    { cx: 0.745, cy: 0.415, rx: 0.075, ry: 0.062, rot: 0.55 },
  ],
};

const VISUAL_AEROX: BikeVisualTemplate = {
  baseImage: '/src/assets/images/hd_yamaha_aerox155_1795763449139.jpg',
  frontWheel: {
    outer: { cx: 0.79, cy: 0.728, rx: 0.082, ry: 0.132 },
    excludes: [{ cx: 0.798, cy: 0.722, rx: 0.044, ry: 0.068 }],
  },
  rearWheel: { outer: { cx: 0.244, cy: 0.745, rx: 0.092, ry: 0.142 } },
  zoomFrontOrigin: '80% 74%',
  zoomRearOrigin: '24% 75%',
  bodyPolygons: [
    // Sharp rear & middle boomerang side fairing (below black seat)
    [
      [0.215, 0.318],
      [0.285, 0.312],
      [0.455, 0.422],
      [0.578, 0.535],
      [0.648, 0.595],
      [0.605, 0.685],
      [0.495, 0.635],
      [0.375, 0.505],
      [0.248, 0.388],
    ],
    // Front aggressive fairing cowling
    [
      [0.618, 0.305],
      [0.715, 0.268],
      [0.798, 0.352],
      [0.828, 0.468],
      [0.755, 0.548],
      [0.662, 0.548],
      [0.638, 0.418],
    ],
    // Front fender
    [
      [0.768, 0.542],
      [0.825, 0.535],
      [0.865, 0.578],
      [0.860, 0.598],
      [0.795, 0.578],
    ],
  ],
};

const VISUAL_PCX: BikeVisualTemplate = {
  baseImage: '/src/assets/images/hd_honda_pcx160_1795763449497.jpg',
  frontWheel: {
    outer: { cx: 0.783, cy: 0.785, rx: 0.088, ry: 0.138 },
    excludes: [{ cx: 0.798, cy: 0.775, rx: 0.046, ry: 0.072 }],
  },
  rearWheel: {
    outer: { cx: 0.255, cy: 0.735, rx: 0.074, ry: 0.118 },
    excludes: [{ cx: 0.264, cy: 0.71, rx: 0.058, ry: 0.044, rot: 0.52 }],
  },
  zoomFrontOrigin: '79% 79%',
  zoomRearOrigin: '25% 74%',
  bodyPolygons: [
    // Sweeping PCX side body (below black seat, above lower black footboard & exhaust)
    [
      [0.182, 0.425],
      [0.225, 0.388],
      [0.395, 0.465],
      [0.545, 0.562],
      [0.648, 0.585],
      [0.625, 0.712],
      [0.445, 0.692],
      [0.345, 0.578],
      [0.232, 0.502],
      [0.182, 0.462],
    ],
    // Front fairing (below dark windscreen, excluding white LED headlight)
    [
      [0.605, 0.308],
      [0.665, 0.275],
      [0.782, 0.365],
      [0.822, 0.495],
      [0.752, 0.565],
      [0.652, 0.585],
      [0.622, 0.435],
    ],
    // Front fender
    [
      [0.728, 0.618],
      [0.798, 0.582],
      [0.865, 0.615],
      [0.880, 0.655],
      [0.818, 0.642],
      [0.740, 0.648],
    ],
  ],
  bodyExcludes: [
    { cx: 0.778, cy: 0.462, rx: 0.058, ry: 0.052, rot: 0.32 },
  ],
};

const VISUAL_ADV: BikeVisualTemplate = {
  baseImage: '/src/assets/images/hd_honda_adv160_1795764200078.jpg',
  frontWheel: {
    outer: { cx: 0.744, cy: 0.778, rx: 0.082, ry: 0.13 },
    excludes: [{ cx: 0.75, cy: 0.778, rx: 0.044, ry: 0.068 }],
  },
  rearWheel: {
    outer: { cx: 0.265, cy: 0.748, rx: 0.068, ry: 0.105 },
    excludes: [{ cx: 0.262, cy: 0.75, rx: 0.032, ry: 0.05 }],
  },
  zoomFrontOrigin: '74% 78%',
  zoomRearOrigin: '26% 75%',
  bodyPolygons: [
    // Rear & side adventure fairing (below black seat, above gold shocks & lower black plastics)
    [
      [0.205, 0.412],
      [0.265, 0.405],
      [0.442, 0.505],
      [0.578, 0.535],
      [0.642, 0.558],
      [0.618, 0.715],
      [0.545, 0.642],
      [0.422, 0.622],
      [0.325, 0.525],
      [0.228, 0.462],
    ],
    // Front adventure fairing (below clear tall windscreen, excluding twin LED headlight)
    [
      [0.572, 0.315],
      [0.655, 0.295],
      [0.768, 0.398],
      [0.775, 0.495],
      [0.695, 0.545],
      [0.612, 0.525],
      [0.585, 0.415],
    ],
    // Front fender
    [
      [0.698, 0.592],
      [0.765, 0.578],
      [0.818, 0.605],
      [0.808, 0.625],
      [0.728, 0.615],
    ],
  ],
  bodyExcludes: [
    { cx: 0.718, cy: 0.435, rx: 0.055, ry: 0.058, rot: 0.48 },
  ],
};

const VISUAL_XMAX: BikeVisualTemplate = {
  baseImage: '/src/assets/images/hd_yamaha_xmax250_1795763454512.jpg',
  frontWheel: {
    outer: { cx: 0.788, cy: 0.775, rx: 0.085, ry: 0.135 },
    excludes: [{ cx: 0.788, cy: 0.775, rx: 0.047, ry: 0.072 }],
  },
  rearWheel: {
    outer: { cx: 0.24, cy: 0.752, rx: 0.075, ry: 0.118 },
    excludes: [{ cx: 0.24, cy: 0.755, rx: 0.036, ry: 0.056 }],
  },
  zoomFrontOrigin: '79% 78%',
  zoomRearOrigin: '24% 76%',
  bodyPolygons: [
    // Rear & boomerang side fairing (below black seat, above exhaust & black deck)
    [
      [0.185, 0.445],
      [0.245, 0.422],
      [0.425, 0.505],
      [0.605, 0.558],
      [0.665, 0.595],
      [0.642, 0.718],
      [0.435, 0.688],
      [0.345, 0.582],
      [0.228, 0.508],
    ],
    // Front fairing (below dark windscreen, excluding LED headlight)
    [
      [0.592, 0.325],
      [0.668, 0.275],
      [0.785, 0.345],
      [0.805, 0.478],
      [0.728, 0.558],
      [0.642, 0.562],
      [0.605, 0.435],
    ],
    // Front fender
    [
      [0.742, 0.618],
      [0.812, 0.592],
      [0.875, 0.628],
      [0.882, 0.658],
      [0.812, 0.645],
      [0.752, 0.652],
    ],
  ],
  bodyExcludes: [
    { cx: 0.752, cy: 0.428, rx: 0.048, ry: 0.048, rot: 0.28 },
  ],
};

const VISUAL_LEXI: BikeVisualTemplate = {
  baseImage: '/src/assets/images/hd_yamaha_lexi155_1795764203449.jpg',
  frontWheel: {
    outer: { cx: 0.8, cy: 0.77, rx: 0.088, ry: 0.138 },
    excludes: [{ cx: 0.795, cy: 0.768, rx: 0.046, ry: 0.072 }],
  },
  rearWheel: { outer: { cx: 0.246, cy: 0.728, rx: 0.076, ry: 0.122 } },
  zoomFrontOrigin: '80% 77%',
  zoomRearOrigin: '25% 73%',
  bodyPolygons: [
    // Rear body below black seat
    [
      [0.185, 0.415],
      [0.245, 0.398],
      [0.422, 0.468],
      [0.468, 0.535],
      [0.422, 0.635],
      [0.342, 0.572],
      [0.235, 0.482],
      [0.185, 0.445],
    ],
    // Front fairing (below windscreen, excluding LED headlight)
    [
      [0.625, 0.302],
      [0.688, 0.265],
      [0.805, 0.398],
      [0.818, 0.485],
      [0.735, 0.562],
      [0.665, 0.655],
      [0.642, 0.525],
      [0.642, 0.395],
    ],
    // Front fender
    [
      [0.742, 0.578],
      [0.818, 0.550],
      [0.882, 0.592],
      [0.895, 0.632],
      [0.825, 0.615],
      [0.758, 0.618],
    ],
  ],
  bodyExcludes: [
    { cx: 0.775, cy: 0.412, rx: 0.055, ry: 0.068, rot: -0.45 },
  ],
};

const VISUAL_FILANO: BikeVisualTemplate = {
  baseImage: '/src/assets/images/hd_yamaha_filano_1795764200177.jpg',
  frontWheel: {
    outer: { cx: 0.775, cy: 0.788, rx: 0.075, ry: 0.118 },
    excludes: [{ cx: 0.77, cy: 0.79, rx: 0.038, ry: 0.062 }],
  },
  rearWheel: { outer: { cx: 0.262, cy: 0.745, rx: 0.068, ry: 0.108 } },
  zoomFrontOrigin: '78% 79%',
  zoomRearOrigin: '26% 75%',
  bodyPolygons: [
    // Rear side curved body (below black seat, above exhaust & lower footboard)
    [
      [0.182, 0.525],
      [0.215, 0.445],
      [0.325, 0.442],
      [0.418, 0.525],
      [0.435, 0.688],
      [0.365, 0.678],
      [0.312, 0.602],
      [0.238, 0.585],
      [0.185, 0.562],
    ],
    // Front shield (excludes turn signal lens & mirrors)
    [
      [0.618, 0.342],
      [0.668, 0.302],
      [0.742, 0.365],
      [0.768, 0.522],
      [0.725, 0.568],
      [0.662, 0.725],
      [0.612, 0.725],
      [0.625, 0.525],
    ],
    // Front fender
    [
      [0.692, 0.622],
      [0.748, 0.552],
      [0.822, 0.578],
      [0.865, 0.652],
      [0.838, 0.662],
      [0.768, 0.635],
      [0.708, 0.648],
    ],
  ],
  bodyExcludes: [
    { cx: 0.696, cy: 0.448, rx: 0.032, ry: 0.052, rot: -0.42 },
  ],
};

const VISUAL_FAZZIO: BikeVisualTemplate = {
  baseImage: '/src/assets/images/hd_yamaha_fazzio_1795764203013.jpg',
  frontWheel: {
    outer: { cx: 0.746, cy: 0.795, rx: 0.072, ry: 0.118 },
    excludes: [{ cx: 0.738, cy: 0.795, rx: 0.038, ry: 0.062 }],
  },
  rearWheel: { outer: { cx: 0.288, cy: 0.728, rx: 0.06, ry: 0.1 } },
  zoomFrontOrigin: '75% 80%',
  zoomRearOrigin: '29% 73%',
  bodyPolygons: [
    // Rear boxy side body (strictly below black seat, above black exhaust)
    [
      [0.212, 0.525],
      [0.232, 0.438],
      [0.342, 0.452],
      [0.398, 0.525],
      [0.402, 0.678],
      [0.345, 0.642],
      [0.295, 0.585],
      [0.218, 0.562],
    ],
    // Front oval shield (below handlebar headlight)
    [
      [0.592, 0.345],
      [0.658, 0.320],
      [0.732, 0.365],
      [0.752, 0.515],
      [0.655, 0.565],
      [0.622, 0.725],
      [0.582, 0.725],
      [0.598, 0.525],
    ],
    // Front fender
    [
      [0.652, 0.618],
      [0.708, 0.545],
      [0.788, 0.565],
      [0.835, 0.648],
      [0.812, 0.662],
      [0.742, 0.645],
      [0.668, 0.652],
    ],
  ],
  bodyExcludes: [
    { cx: 0.662, cy: 0.402, rx: 0.022, ry: 0.044, rot: -0.25 },
    { cx: 0.715, cy: 0.395, rx: 0.022, ry: 0.052, rot: -0.28 },
  ],
};

const VISUAL_MIO_M3: BikeVisualTemplate = {
  baseImage: '/src/assets/images/hd_yamaha_miom3_1795764205190.jpg',
  // Faces LEFT
  frontWheel: {
    outer: { cx: 0.232, cy: 0.73, rx: 0.09, ry: 0.135 },
    excludes: [{ cx: 0.228, cy: 0.728, rx: 0.042, ry: 0.065 }],
  },
  rearWheel: { outer: { cx: 0.768, cy: 0.702, rx: 0.08, ry: 0.128 } },
  zoomFrontOrigin: '23% 73%',
  zoomRearOrigin: '77% 70%',
  bodyPolygons: [
    // Rear side fairing (on right side, below black seat)
    [
      [0.832, 0.395],
      [0.775, 0.388],
      [0.608, 0.478],
      [0.542, 0.595],
      [0.585, 0.635],
      [0.678, 0.545],
      [0.785, 0.478],
      [0.832, 0.435],
    ],
    // Front shield (on left side)
    [
      [0.375, 0.315],
      [0.305, 0.315],
      [0.225, 0.438],
      [0.245, 0.515],
      [0.335, 0.562],
      [0.378, 0.675],
      [0.408, 0.525],
    ],
    // Front fender (on left side)
    [
      [0.295, 0.538],
      [0.215, 0.515],
      [0.148, 0.555],
      [0.135, 0.592],
      [0.198, 0.578],
      [0.278, 0.578],
    ],
  ],
  bodyExcludes: [
    { cx: 0.268, cy: 0.432, rx: 0.055, ry: 0.048, rot: -0.58 },
  ],
};

const VISUAL_MIO_SPORTY: BikeVisualTemplate = {
  baseImage: '/src/assets/images/hd_yamaha_mio_sporty_1795765549937.jpg',
  frontWheel: {
    outer: { cx: 0.79, cy: 0.76, rx: 0.092, ry: 0.142 },
    excludes: [{ cx: 0.798, cy: 0.76, rx: 0.042, ry: 0.064 }],
  },
  rearWheel: { outer: { cx: 0.238, cy: 0.73, rx: 0.092, ry: 0.14 } },
  zoomFrontOrigin: '79% 76%',
  zoomRearOrigin: '24% 73%',
  bodyPolygons: [
    // Rear side fairing (below black seat)
    [
      [0.175, 0.415],
      [0.228, 0.398],
      [0.388, 0.478],
      [0.468, 0.578],
      [0.435, 0.618],
      [0.345, 0.555],
      [0.225, 0.482],
      [0.175, 0.448],
    ],
    // Front smiling shield (amber signal auto-protected by chroma > 36!)
    [
      [0.625, 0.325],
      [0.688, 0.305],
      [0.778, 0.388],
      [0.818, 0.485],
      [0.752, 0.545],
      [0.678, 0.648],
      [0.652, 0.535],
      [0.635, 0.415],
    ],
    // Front fender
    [
      [0.742, 0.562],
      [0.805, 0.532],
      [0.868, 0.572],
      [0.885, 0.612],
      [0.822, 0.595],
      [0.755, 0.592],
    ],
  ],
};

const VISUAL_VESPA: BikeVisualTemplate = {
  baseImage: '/src/assets/images/hd_vespa_sprint150_1795763451889.jpg',
  frontWheel: { outer: { cx: 0.703, cy: 0.788, rx: 0.072, ry: 0.116 } },
  rearWheel: { outer: { cx: 0.285, cy: 0.715, rx: 0.058, ry: 0.098 } },
  zoomFrontOrigin: '71% 79%',
  zoomRearOrigin: '28% 72%',
  bodyPolygons: [
    // Vespa steel monocoque rear body & under-seat body (strictly below black seat, above black exhaust)
    [
      [0.215, 0.562],
      [0.225, 0.475],
      [0.285, 0.435],
      [0.365, 0.445],
      [0.445, 0.488],
      [0.482, 0.545],
      [0.495, 0.685],
      [0.615, 0.685],
      [0.625, 0.745],
      [0.475, 0.772],
      [0.365, 0.702],
      [0.335, 0.645],
      [0.258, 0.615],
      [0.215, 0.588],
    ],
    // Vespa front steel legshield (below handlebar, excluding clear LED turn signal)
    [
      [0.558, 0.322],
      [0.618, 0.292],
      [0.668, 0.348],
      [0.712, 0.535],
      [0.638, 0.592],
      [0.618, 0.725],
      [0.568, 0.725],
      [0.578, 0.515],
    ],
    // Vespa front fender
    [
      [0.625, 0.635],
      [0.678, 0.558],
      [0.748, 0.582],
      [0.785, 0.662],
      [0.758, 0.675],
      [0.692, 0.648],
      [0.635, 0.665],
    ],
  ],
  bodyExcludes: [
    { cx: 0.616, cy: 0.472, rx: 0.024, ry: 0.056, rot: -0.32 },
  ],
};

const VISUAL_SUPRAX: BikeVisualTemplate = {
  baseImage: '/src/assets/images/hd_honda_suprax125_1795764206480.jpg',
  frontWheel: {
    outer: { cx: 0.782, cy: 0.702, rx: 0.102, ry: 0.158 },
    excludes: [{ cx: 0.778, cy: 0.702, rx: 0.048, ry: 0.074 }],
  },
  rearWheel: {
    outer: { cx: 0.268, cy: 0.68, rx: 0.092, ry: 0.145 },
    excludes: [
      { cx: 0.266, cy: 0.682, rx: 0.036, ry: 0.056 },
      { cx: 0.29, cy: 0.64, rx: 0.095, ry: 0.042, rot: 0.42 },
    ],
  },
  zoomFrontOrigin: '78% 70%',
  zoomRearOrigin: '27% 68%',
  bodyPolygons: [
    // Rear side fairing (below black seat)
    [
      [0.205, 0.425],
      [0.275, 0.405],
      [0.445, 0.468],
      [0.545, 0.562],
      [0.468, 0.592],
      [0.372, 0.535],
      [0.248, 0.478],
    ],
    // Front legshield & sayap samping
    [
      [0.615, 0.302],
      [0.688, 0.308],
      [0.742, 0.415],
      [0.695, 0.495],
      [0.625, 0.725],
      [0.555, 0.665],
      [0.555, 0.515],
      [0.615, 0.425],
    ],
    // Front fender
    [
      [0.695, 0.488],
      [0.768, 0.448],
      [0.838, 0.478],
      [0.858, 0.515],
      [0.798, 0.502],
      [0.715, 0.515],
    ],
  ],
  bodyExcludes: [
    { cx: 0.702, cy: 0.388, rx: 0.035, ry: 0.032, rot: 0.45 },
  ],
};

const VISUAL_MXKING: BikeVisualTemplate = {
  baseImage: '/src/assets/images/hd_yamaha_mxking_1795763454750.jpg',
  frontWheel: {
    outer: { cx: 0.78, cy: 0.735, rx: 0.104, ry: 0.168 },
    excludes: [{ cx: 0.78, cy: 0.735, rx: 0.056, ry: 0.092 }],
  },
  rearWheel: {
    outer: { cx: 0.228, cy: 0.698, rx: 0.095, ry: 0.155 },
    excludes: [{ cx: 0.228, cy: 0.698, rx: 0.038, ry: 0.06 }],
  },
  zoomFrontOrigin: '78% 74%',
  zoomRearOrigin: '23% 70%',
  bodyPolygons: [
    // Rear tail fairing (below black seat)
    [
      [0.215, 0.365],
      [0.315, 0.388],
      [0.445, 0.485],
      [0.412, 0.548],
      [0.295, 0.468],
      [0.215, 0.415],
    ],
    // Front aggressive sport shield & side fairing (excludes lower black engine)
    [
      [0.602, 0.285],
      [0.695, 0.278],
      [0.792, 0.388],
      [0.805, 0.445],
      [0.692, 0.505],
      [0.625, 0.665],
      [0.545, 0.605],
      [0.468, 0.515],
      [0.545, 0.422],
    ],
    // Front fender
    [
      [0.728, 0.525],
      [0.795, 0.502],
      [0.865, 0.542],
      [0.885, 0.578],
      [0.818, 0.562],
      [0.742, 0.565],
    ],
  ],
  bodyExcludes: [
    { cx: 0.725, cy: 0.462, rx: 0.055, ry: 0.025, rot: -0.25 },
  ],
};

const VISUAL_SATRIA: BikeVisualTemplate = {
  baseImage: '/src/assets/images/hd_suzuki_satria150_1795764206919.jpg',
  frontWheel: {
    outer: { cx: 0.745, cy: 0.728, rx: 0.102, ry: 0.168 },
    excludes: [{ cx: 0.738, cy: 0.728, rx: 0.058, ry: 0.092 }],
  },
  rearWheel: {
    outer: { cx: 0.244, cy: 0.658, rx: 0.082, ry: 0.142 },
    excludes: [{ cx: 0.242, cy: 0.66, rx: 0.036, ry: 0.058 }],
  },
  zoomFrontOrigin: '75% 73%',
  zoomRearOrigin: '24% 66%',
  bodyPolygons: [
    // Sharp tail fairing (below black seat)
    [
      [0.215, 0.345],
      [0.325, 0.388],
      [0.445, 0.478],
      [0.398, 0.535],
      [0.295, 0.462],
      [0.222, 0.395],
    ],
    // Middle hyper-underbone fairing & undercowl
    [
      [0.542, 0.352],
      [0.618, 0.348],
      [0.628, 0.465],
      [0.568, 0.565],
      [0.598, 0.748],
      [0.528, 0.738],
      [0.495, 0.605],
      [0.452, 0.515],
    ],
    // Headlamp cowling top & front fender
    [
      [0.615, 0.235],
      [0.688, 0.238],
      [0.722, 0.295],
      [0.648, 0.315],
    ],
    [
      [0.688, 0.515],
      [0.752, 0.495],
      [0.808, 0.525],
      [0.815, 0.548],
      [0.742, 0.542],
    ],
  ],
};

const VISUAL_SUPERCUB: BikeVisualTemplate = {
  baseImage: '/src/assets/images/hd_honda_supercub_1795764208144.jpg',
  frontWheel: {
    outer: { cx: 0.808, cy: 0.702, rx: 0.102, ry: 0.155 },
    excludes: [{ cx: 0.808, cy: 0.702, rx: 0.048, ry: 0.074 }],
  },
  rearWheel: {
    outer: { cx: 0.256, cy: 0.682, rx: 0.102, ry: 0.155 },
    excludes: [{ cx: 0.3, cy: 0.71, rx: 0.14, ry: 0.038, rot: 0.08 }],
  },
  zoomFrontOrigin: '81% 70%',
  zoomRearOrigin: '26% 68%',
  bodyPolygons: [
    // Classic Super Cub rear fender + main frame + legshield (excludes quilted seat, chrome engine & exhaust)
    [
      [0.135, 0.525],
      [0.175, 0.425],
      [0.325, 0.412],
      [0.495, 0.445],
      [0.555, 0.535],
      [0.625, 0.445],
      [0.655, 0.285],
      [0.715, 0.295],
      [0.742, 0.445],
      [0.695, 0.625],
      [0.628, 0.735],
      [0.585, 0.645],
      [0.495, 0.618],
      [0.382, 0.618],
      [0.335, 0.542],
      [0.245, 0.495],
      [0.168, 0.558],
    ],
    // Front classic fender
    [
      [0.742, 0.468],
      [0.818, 0.428],
      [0.885, 0.465],
      [0.898, 0.495],
      [0.835, 0.492],
      [0.758, 0.498],
    ],
  ],
};

const VISUAL_NINJA: BikeVisualTemplate = {
  baseImage: '/src/assets/images/hd_kawasaki_zx25r_1795763452788.jpg',
  frontWheel: {
    outer: { cx: 0.788, cy: 0.735, rx: 0.115, ry: 0.188 },
    excludes: [{ cx: 0.788, cy: 0.735, rx: 0.068, ry: 0.112 }],
  },
  rearWheel: {
    outer: { cx: 0.186, cy: 0.675, rx: 0.1, ry: 0.168 },
    excludes: [{ cx: 0.186, cy: 0.675, rx: 0.044, ry: 0.07 }],
  },
  zoomFrontOrigin: '79% 74%',
  zoomRearOrigin: '19% 68%',
  bodyPolygons: [
    // Tail fairing
    [
      [0.135, 0.285],
      [0.225, 0.285],
      [0.325, 0.385],
      [0.265, 0.412],
      [0.165, 0.345],
    ],
    // Fuel tank
    [
      [0.392, 0.282],
      [0.448, 0.185],
      [0.548, 0.182],
      [0.592, 0.245],
      [0.495, 0.325],
      [0.415, 0.335],
    ],
    // Full front & side supersport fairing (excludes clear windscreen, headlight & black engine block)
    [
      [0.525, 0.325],
      [0.648, 0.228],
      [0.798, 0.258],
      [0.868, 0.375],
      [0.838, 0.425],
      [0.688, 0.465],
      [0.625, 0.785],
      [0.442, 0.745],
      [0.495, 0.525],
    ],
    // Front fender
    [
      [0.735, 0.505],
      [0.818, 0.482],
      [0.885, 0.502],
      [0.855, 0.525],
      [0.768, 0.538],
    ],
  ],
  bodyExcludes: [
    { cx: 0.798, cy: 0.335, rx: 0.058, ry: 0.036, rot: 0.22 },
  ],
};

const VISUAL_CRF: BikeVisualTemplate = {
  baseImage: '/src/assets/images/hd_honda_crf_supermoto_1795763453685.jpg',
  frontWheel: {
    outer: { cx: 0.784, cy: 0.722, rx: 0.092, ry: 0.148 },
    excludes: [{ cx: 0.784, cy: 0.722, rx: 0.068, ry: 0.108 }],
  },
  rearWheel: {
    outer: { cx: 0.232, cy: 0.705, rx: 0.092, ry: 0.145 },
    excludes: [{ cx: 0.232, cy: 0.705, rx: 0.066, ry: 0.104 }],
  },
  zoomFrontOrigin: '79% 72%',
  zoomRearOrigin: '23% 71%',
  bodyPolygons: [
    // Rear tail & side number plate (below black seat)
    [
      [0.145, 0.325],
      [0.245, 0.325],
      [0.425, 0.425],
      [0.415, 0.515],
      [0.275, 0.425],
      [0.165, 0.365],
    ],
    // Tank shroud / side fairing (above black engine)
    [
      [0.445, 0.345],
      [0.545, 0.285],
      [0.642, 0.325],
      [0.605, 0.475],
      [0.485, 0.455],
    ],
    // High front supermoto fender & headlamp mask
    [
      [0.688, 0.355],
      [0.778, 0.355],
      [0.865, 0.425],
      [0.855, 0.442],
      [0.758, 0.395],
      [0.695, 0.388],
    ],
    [
      [0.645, 0.215],
      [0.702, 0.205],
      [0.718, 0.285],
      [0.665, 0.295],
    ],
  ],
};

// ============================================================================
// COMPLETE INDONESIAN MOTORCYCLE CATALOG WITH GROUPED MODEL GENERATIONS / YEARS
// ============================================================================

export const BIKE_MODELS: BikeModel[] = [
  // === MAXI SKUTIK ===
  {
    id: 'yamaha-nmax',
    name: 'Yamaha NMAX',
    shortName: 'NMAX',
    brand: 'Yamaha',
    category: 'Maxi Skutik',
    rimSize: 'Ring 13',
    generations: [
      {
        id: 'nmax-neo-turbo',
        label: 'NMAX Neo / Turbo',
        years: '2024–2025',
        rimSize: 'Ring 13',
        visual: VISUAL_NMAX_TURBO,
      },
      {
        id: 'nmax-connected',
        label: 'All New NMAX Connected',
        years: '2020–2023',
        rimSize: 'Ring 13',
        visual: VISUAL_NMAX_TURBO,
      },
      {
        id: 'nmax-old',
        label: 'NMAX Old (Gen 1)',
        years: '2015–2019',
        rimSize: 'Ring 13',
        visual: VISUAL_NMAX_OLD,
      },
    ],
  },
  {
    id: 'honda-pcx',
    name: 'Honda PCX',
    shortName: 'PCX',
    brand: 'Honda',
    category: 'Maxi Skutik',
    rimSize: 'Ring 14 / 13',
    generations: [
      {
        id: 'pcx-160',
        label: 'PCX 160 (eSP+)',
        years: '2021–2025',
        rimSize: 'Ring 14 / 13',
        visual: VISUAL_PCX,
      },
      {
        id: 'pcx-150',
        label: 'PCX 150 Lokal',
        years: '2018–2020',
        rimSize: 'Ring 14',
        visual: VISUAL_PCX,
      },
    ],
  },
  {
    id: 'honda-adv',
    name: 'Honda ADV',
    shortName: 'ADV',
    brand: 'Honda',
    category: 'Maxi Skutik',
    rimSize: 'Ring 14 / 13',
    generations: [
      {
        id: 'adv-160',
        label: 'ADV 160',
        years: '2022–2025',
        rimSize: 'Ring 14 / 13',
        visual: VISUAL_ADV,
      },
      {
        id: 'adv-150',
        label: 'ADV 150',
        years: '2019–2021',
        rimSize: 'Ring 14 / 13',
        visual: VISUAL_ADV,
      },
    ],
  },
  {
    id: 'yamaha-xmax',
    name: 'Yamaha XMAX 250',
    shortName: 'XMAX 250',
    brand: 'Yamaha',
    category: 'Maxi Skutik',
    rimSize: 'Ring 15 / 14',
    generations: [
      {
        id: 'xmax-connected',
        label: 'XMAX 250 Connected',
        years: '2023–2025',
        rimSize: 'Ring 15 / 14',
        visual: VISUAL_XMAX,
      },
      {
        id: 'xmax-old',
        label: 'XMAX 250 Old',
        years: '2017–2022',
        rimSize: 'Ring 15 / 14',
        visual: VISUAL_XMAX,
      },
    ],
  },
  {
    id: 'yamaha-lexi',
    name: 'Yamaha Lexi',
    shortName: 'Lexi',
    brand: 'Yamaha',
    category: 'Maxi Skutik',
    rimSize: 'Ring 14',
    generations: [
      {
        id: 'lexi-lx-155',
        label: 'Lexi LX 155',
        years: '2024–2025',
        rimSize: 'Ring 14',
        visual: VISUAL_LEXI,
      },
      {
        id: 'lexi-125',
        label: 'Lexi 125 VVA',
        years: '2018–2023',
        rimSize: 'Ring 14',
        visual: VISUAL_LEXI,
      },
    ],
  },

  // === MATIK INDONESIA (LENGKAP SEMUA GENERASI / TAHUN) ===
  {
    id: 'honda-beat',
    name: 'Honda BeAT',
    shortName: 'BeAT',
    brand: 'Honda',
    category: 'Matik',
    rimSize: 'Ring 14',
    generations: [
      {
        id: 'beat-2024',
        label: 'All New BeAT Smart Key / Deluxe',
        years: '2024–2025',
        rimSize: 'Ring 14',
        visual: VISUAL_BEAT_NEW,
      },
      {
        id: 'beat-2020',
        label: 'BeAT Deluxe / Street LED',
        years: '2020–2023',
        rimSize: 'Ring 14',
        visual: VISUAL_BEAT_NEW,
      },
      {
        id: 'beat-2016',
        label: 'BeAT New eSP / Street Eco',
        years: '2016–2019',
        rimSize: 'Ring 14',
        visual: VISUAL_BEAT_OLD,
      },
      {
        id: 'beat-2013',
        label: 'BeAT FI / eSP (Gen 2)',
        years: '2013–2016',
        rimSize: 'Ring 14',
        visual: VISUAL_BEAT_OLD,
      },
    ],
  },
  {
    id: 'honda-vario',
    name: 'Honda Vario',
    shortName: 'Vario',
    brand: 'Honda',
    category: 'Matik',
    rimSize: 'Ring 14',
    generations: [
      {
        id: 'vario-160',
        label: 'Vario 160 (eSP+)',
        years: '2022–2025',
        rimSize: 'Ring 14',
        visual: VISUAL_VARIO_160,
      },
      {
        id: 'vario-125-new',
        label: 'Vario 125 / 150 LED New',
        years: '2018–2025',
        rimSize: 'Ring 14',
        visual: VISUAL_VARIO_160,
      },
      {
        id: 'vario-led-old',
        label: 'Vario 125 / 150 LED Old',
        years: '2015–2017',
        rimSize: 'Ring 14',
        visual: VISUAL_VARIO_OLD,
      },
    ],
  },
  {
    id: 'yamaha-aerox',
    name: 'Yamaha Aerox 155',
    shortName: 'Aerox 155',
    brand: 'Yamaha',
    category: 'Matik',
    rimSize: 'Ring 14',
    generations: [
      {
        id: 'aerox-alpha',
        label: 'Aerox Alpha / Connected',
        years: '2021–2025',
        rimSize: 'Ring 14',
        visual: VISUAL_AEROX,
      },
      {
        id: 'aerox-old',
        label: 'Aerox 155 VVA Old',
        years: '2017–2020',
        rimSize: 'Ring 14',
        visual: VISUAL_AEROX,
      },
    ],
  },
  {
    id: 'honda-scoopy',
    name: 'Honda Scoopy',
    shortName: 'Scoopy',
    brand: 'Honda',
    category: 'Matik',
    rimSize: 'Ring 12',
    generations: [
      {
        id: 'scoopy-2021',
        label: 'Scoopy Prestige / New',
        years: '2021–2025',
        rimSize: 'Ring 12',
        visual: VISUAL_SCOOPY,
      },
      {
        id: 'scoopy-2017',
        label: 'Scoopy eSP Donat',
        years: '2017–2020',
        rimSize: 'Ring 12',
        visual: VISUAL_SCOOPY,
      },
      {
        id: 'scoopy-2013',
        label: 'Scoopy FI Ring 14',
        years: '2013–2016',
        rimSize: 'Ring 14',
        visual: VISUAL_SCOOPY,
      },
    ],
  },
  {
    id: 'honda-stylo',
    name: 'Honda Stylo 160',
    shortName: 'Stylo 160',
    brand: 'Honda',
    category: 'Matik',
    rimSize: 'Ring 12',
    generations: [
      {
        id: 'stylo-160',
        label: 'Stylo 160 CBS / ABS',
        years: '2024–2025',
        rimSize: 'Ring 12',
        visual: VISUAL_STYLO,
      },
    ],
  },
  {
    id: 'yamaha-filano',
    name: 'Yamaha Grand Filano',
    shortName: 'Grand Filano',
    brand: 'Yamaha',
    category: 'Matik',
    rimSize: 'Ring 12',
    generations: [
      {
        id: 'filano-hybrid',
        label: 'Grand Filano Hybrid Neo / Lux',
        years: '2023–2025',
        rimSize: 'Ring 12',
        visual: VISUAL_FILANO,
      },
    ],
  },
  {
    id: 'yamaha-fazzio',
    name: 'Yamaha Fazzio',
    shortName: 'Fazzio',
    brand: 'Yamaha',
    category: 'Matik',
    rimSize: 'Ring 12',
    generations: [
      {
        id: 'fazzio-hybrid',
        label: 'Fazzio Hybrid Neo / Lux',
        years: '2022–2025',
        rimSize: 'Ring 12',
        visual: VISUAL_FAZZIO,
      },
    ],
  },
  {
    id: 'yamaha-mio',
    name: 'Yamaha Mio',
    shortName: 'Mio',
    brand: 'Yamaha',
    category: 'Matik',
    rimSize: 'Ring 14',
    generations: [
      {
        id: 'mio-m3',
        label: 'Mio M3 / S / Z / Gear 125',
        years: '2015–2025',
        rimSize: 'Ring 14',
        visual: VISUAL_MIO_M3,
      },
      {
        id: 'mio-sporty',
        label: 'Mio Sporty / Smile (Karbu)',
        years: '2004–2012',
        rimSize: 'Ring 14',
        visual: VISUAL_MIO_SPORTY,
      },
    ],
  },

  // === BEBEK / UNDERBONE INDONESIA ===
  {
    id: 'honda-suprax',
    name: 'Honda Supra X 125',
    shortName: 'Supra X 125',
    brand: 'Honda',
    category: 'Bebek',
    rimSize: 'Ring 17',
    generations: [
      {
        id: 'suprax-fi',
        label: 'Supra X 125 FI / Helm-In',
        years: '2014–2025',
        rimSize: 'Ring 17',
        visual: VISUAL_SUPRAX,
      },
      {
        id: 'suprax-batman',
        label: 'Supra X 125 Karbu / Batman',
        years: '2007–2013',
        rimSize: 'Ring 17',
        visual: VISUAL_SUPRAX,
      },
    ],
  },
  {
    id: 'yamaha-mxking',
    name: 'Yamaha MX King 150',
    shortName: 'MX King 150',
    brand: 'Yamaha',
    category: 'Bebek',
    rimSize: 'Ring 17',
    generations: [
      {
        id: 'mxking-v2',
        label: 'MX King 150 V2 (LED)',
        years: '2019–2025',
        rimSize: 'Ring 17',
        visual: VISUAL_MXKING,
      },
      {
        id: 'mxking-v1',
        label: 'MX King 150 V1',
        years: '2015–2018',
        rimSize: 'Ring 17',
        visual: VISUAL_MXKING,
      },
    ],
  },
  {
    id: 'suzuki-satria',
    name: 'Suzuki Satria F150',
    shortName: 'Satria F150',
    brand: 'Suzuki',
    category: 'Bebek',
    rimSize: 'Ring 17',
    generations: [
      {
        id: 'satria-fi',
        label: 'Satria F150 FI (Injeksi)',
        years: '2016–2025',
        rimSize: 'Ring 17',
        visual: VISUAL_SATRIA,
      },
      {
        id: 'satria-karbu',
        label: 'Satria FU 150 Karbu',
        years: '2009–2015',
        rimSize: 'Ring 17',
        visual: VISUAL_SATRIA,
      },
    ],
  },
  {
    id: 'honda-supercub',
    name: 'Honda Super Cub',
    shortName: 'Super Cub',
    brand: 'Honda',
    category: 'Bebek',
    rimSize: 'Ring 17',
    generations: [
      {
        id: 'supercub-c125',
        label: 'Super Cub C125',
        years: '2018–2025',
        rimSize: 'Ring 17',
        visual: VISUAL_SUPERCUB,
      },
    ],
  },

  // === RETRO / VESPA ===
  {
    id: 'vespa-sprint',
    name: 'Vespa Sprint 150',
    shortName: 'Vespa Sprint',
    brand: 'Vespa',
    category: 'Retro',
    rimSize: 'Ring 12',
    generations: [
      {
        id: 'sprint-iget',
        label: 'Sprint 150 S i-Get ABS',
        years: '2017–2025',
        rimSize: 'Ring 12',
        visual: VISUAL_VESPA,
      },
      {
        id: 'sprint-3v',
        label: 'Sprint 150 3V',
        years: '2014–2016',
        rimSize: 'Ring 12',
        visual: VISUAL_VESPA,
      },
    ],
  },

  // === SPORT ===
  {
    id: 'kawasaki-zx25r',
    name: 'Kawasaki Ninja',
    shortName: 'Ninja ZX-25R',
    brand: 'Kawasaki',
    category: 'Sport',
    rimSize: 'Ring 17',
    generations: [
      {
        id: 'ninja-zx25r',
        label: 'Ninja ZX-25R / RR',
        years: '2020–2025',
        rimSize: 'Ring 17',
        visual: VISUAL_NINJA,
      },
      {
        id: 'ninja-250fi',
        label: 'All New Ninja 250 FI',
        years: '2018–2024',
        rimSize: 'Ring 17',
        visual: VISUAL_NINJA,
      },
    ],
  },

  // === SUPERMOTO ===
  {
    id: 'honda-crf-supermoto',
    name: 'Honda CRF150L Supermoto',
    shortName: 'CRF Supermoto',
    brand: 'Honda',
    category: 'Supermoto',
    rimSize: 'Ring 17 Wide',
    generations: [
      {
        id: 'crf-150l',
        label: 'CRF150L Supermoto',
        years: '2017–2025',
        rimSize: 'Ring 17 Wide',
        visual: VISUAL_CRF,
      },
    ],
  },
];
