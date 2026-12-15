export type CoverPresetKey =
  | 'project-cover'
  | 'landscape-4-3'
  | 'portrait-4-5'
  | 'square-1-1'
  | 'original'
  | 'custom';

export type CoverFitMode = 'fill' | 'fit';
export type CoverRotation = 0 | 90 | 180 | 270;

export interface CoverCropRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface CoverImageTransform {
  version: 1;
  mediaId: string | null;
  preset: CoverPresetKey;
  fitMode: CoverFitMode;
  aspectRatio: number | null;
  lockAspectRatio: boolean;
  outputWidth: number | null;
  outputHeight: number | null;
  crop: CoverCropRect;
  zoom: number;
  position: {
    x: number;
    y: number;
  };
  rotation: CoverRotation;
  flipX: boolean;
  flipY: boolean;
  optimizedMediaId?: string | null;
}

export interface CaseStudyCoverTransform extends CoverImageTransform {
  mode: 'original' | 'custom';
}

export interface ProjectCoverPresentation {
  card?: CoverImageTransform;
  caseStudy?: CaseStudyCoverTransform;
}

export interface ComputedCoverRenderGeometry {
  rotatedWidth: number;
  rotatedHeight: number;
  cropAspect: number;
  useCroppedStage: boolean;
  stageStyle: {
    position: 'relative';
    width: string;
    height: string;
    maxWidth: string;
    maxHeight: string;
    aspectRatio?: string;
    overflow: 'hidden';
  };
  rotBoxStyle: {
    position: 'absolute';
    left: string;
    top: string;
    width: string;
    height: string;
    transform: string;
  };
  imgStyle: {
    position: 'absolute';
    left: string;
    top: string;
    width: string;
    height: string;
    maxWidth: 'none';
    maxHeight: 'none';
    transform: string;
    transformOrigin: 'center center';
  };
}

const VALID_PRESETS = new Set<CoverPresetKey>([
  'project-cover',
  'landscape-4-3',
  'portrait-4-5',
  'square-1-1',
  'original',
  'custom',
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === 'object' && !Array.isArray(value));
}

function asFinite(value: unknown, fallback: number, min: number, max: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, value));
}

function parseTransform(raw: unknown): CoverImageTransform | undefined {
  if (!isRecord(raw)) return undefined;
  const rawCrop = isRecord(raw.crop) ? raw.crop : {};
  const rawPos = isRecord(raw.position) ? raw.position : {};
  const rotation =
    raw.rotation === 90 || raw.rotation === 180 || raw.rotation === 270
      ? raw.rotation
      : 0;
  const preset =
    typeof raw.preset === 'string' && VALID_PRESETS.has(raw.preset as CoverPresetKey)
      ? (raw.preset as CoverPresetKey)
      : 'project-cover';
  const fitMode: CoverFitMode = raw.fitMode === 'fit' ? 'fit' : 'fill';

  const x = asFinite(rawCrop.x, 0, 0, 99.9);
  const y = asFinite(rawCrop.y, 0, 0, 99.9);
  const width = asFinite(rawCrop.width, 100, 0.1, 100);
  const height = asFinite(rawCrop.height, 100, 0.1, 100);

  return {
    version: 1,
    mediaId: typeof raw.mediaId === 'string' && raw.mediaId ? raw.mediaId : null,
    preset,
    fitMode,
    aspectRatio:
      typeof raw.aspectRatio === 'number' && Number.isFinite(raw.aspectRatio) && raw.aspectRatio > 0
        ? raw.aspectRatio
        : null,
    lockAspectRatio: typeof raw.lockAspectRatio === 'boolean' ? raw.lockAspectRatio : true,
    outputWidth:
      typeof raw.outputWidth === 'number' && Number.isFinite(raw.outputWidth)
        ? Math.round(raw.outputWidth)
        : null,
    outputHeight:
      typeof raw.outputHeight === 'number' && Number.isFinite(raw.outputHeight)
        ? Math.round(raw.outputHeight)
        : null,
    crop: {
      x,
      y,
      width: Math.min(100 - x, width),
      height: Math.min(100 - y, height),
    },
    zoom: asFinite(raw.zoom, 1, 1, 8),
    position: {
      x: asFinite(rawPos.x, 0, -200, 200),
      y: asFinite(rawPos.y, 0, -200, 200),
    },
    rotation,
    flipX: Boolean(raw.flipX),
    flipY: Boolean(raw.flipY),
    optimizedMediaId:
      typeof raw.optimizedMediaId === 'string' && raw.optimizedMediaId
        ? raw.optimizedMediaId
        : null,
  };
}

export function parseProjectCoverPresentation(raw: unknown): ProjectCoverPresentation {
  if (!isRecord(raw)) return {};
  const result: ProjectCoverPresentation = {};

  const card = parseTransform(raw.card);
  if (card) {
    result.card = card;
  }

  if (isRecord(raw.caseStudy)) {
    const base = parseTransform(raw.caseStudy);
    if (base) {
      result.caseStudy = {
        ...base,
        mode: raw.caseStudy.mode === 'custom' ? 'custom' : 'original',
      };
    }
  }

  return result;
}

/**
 * Deterministic, aspect-safe CSS geometry matching Control Center live previews.
 * Never stretches or distorts the source image.
 */
export function computeCoverRenderGeometry(params: {
  transform: CoverImageTransform;
  naturalWidth: number;
  naturalHeight: number;
  frameAspect?: number;
}): ComputedCoverRenderGeometry {
  const wNat = Math.max(1, params.naturalWidth);
  const hNat = Math.max(1, params.naturalHeight);
  const { transform } = params;
  const isQuarterTurn = transform.rotation === 90 || transform.rotation === 270;

  const rotatedWidth = isQuarterTurn ? hNat : wNat;
  const rotatedHeight = isQuarterTurn ? wNat : hNat;

  const cropX = Math.min(99.9, Math.max(0, transform.crop.x));
  const cropY = Math.min(99.9, Math.max(0, transform.crop.y));
  const cropW = Math.min(100 - cropX, Math.max(0.1, transform.crop.width));
  const cropH = Math.min(100 - cropY, Math.max(0.1, transform.crop.height));

  const cropAspect = (cropW / cropH) * (rotatedWidth / rotatedHeight);
  const frameAspect = params.frameAspect ?? 16 / 9;

  const cx = (cropX + cropW / 2) / 100;
  const cy = (cropY + cropH / 2) / 100;

  const rotBoxWidthPct = (100 / cropW) * 100;
  const rotBoxHeightPct = (100 / cropH) * 100;

  const imgWidthPct = (wNat / rotatedWidth) * 100;
  const imgHeightPct = (hNat / rotatedHeight) * 100;

  const sx = transform.flipX ? -1 : 1;
  const sy = transform.flipY ? -1 : 1;

  const isFullUneditedCrop =
    cropX < 0.1 &&
    cropY < 0.1 &&
    cropW > 99.9 &&
    cropH > 99.9 &&
    transform.rotation === 0 &&
    !transform.flipX &&
    !transform.flipY;

  const stageMatchesFrameWidth =
    transform.fitMode === 'fill'
      ? cropAspect <= frameAspect
      : cropAspect >= frameAspect;

  return {
    rotatedWidth,
    rotatedHeight,
    cropAspect,
    useCroppedStage: !isFullUneditedCrop || transform.fitMode === 'fill',
    stageStyle:
      transform.fitMode === 'fill'
        ? {
            position: 'relative',
            width: stageMatchesFrameWidth ? '100%' : 'auto',
            height: stageMatchesFrameWidth ? 'auto' : '100%',
            maxWidth: 'none',
            maxHeight: 'none',
            aspectRatio: `${cropAspect}`,
            overflow: 'hidden',
          }
        : {
            position: 'relative',
            width: stageMatchesFrameWidth ? '100%' : 'auto',
            height: stageMatchesFrameWidth ? 'auto' : '100%',
            maxWidth: '100%',
            maxHeight: '100%',
            aspectRatio: `${cropAspect}`,
            overflow: 'hidden',
          },
    rotBoxStyle: {
      position: 'absolute',
      left: '50%',
      top: '50%',
      width: `${rotBoxWidthPct.toFixed(4)}%`,
      height: `${rotBoxHeightPct.toFixed(4)}%`,
      transform: `translate(${(-cx * 100).toFixed(4)}%, ${(-cy * 100).toFixed(4)}%)`,
    },
    imgStyle: {
      position: 'absolute',
      left: '50%',
      top: '50%',
      width: `${imgWidthPct.toFixed(4)}%`,
      height: `${imgHeightPct.toFixed(4)}%`,
      maxWidth: 'none',
      maxHeight: 'none',
      transform: `translate(-50%, -50%) scale(${sx}, ${sy}) rotate(${transform.rotation}deg)`,
      transformOrigin: 'center center',
    },
  };
}
