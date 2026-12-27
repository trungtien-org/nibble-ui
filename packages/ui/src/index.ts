export { cn } from "./lib/cn";
export {
  CHIPTUNE_TRACKS,
  createChiptunePlayer,
  playPixelSound,
  resetPixelSoundContext,
} from "./lib/sound";
export {
  NIBBLE_THEMES,
  NIBBLE_MODES,
  NIBBLE_DENSITIES,
  NIBBLE_CURSORS,
  NIBBLE_BIT_DEPTHS,
  NIBBLE_SOUND_KINDS,
  type NibbleTheme,
  type NibbleMode,
  type NibbleDensity,
  type NibbleCursor,
  type PixelBitDepth,
  type NibbleSoundKind,
  type ChiptuneNote,
  type ChiptuneTrack,
  type ChiptunePlayerState,
  type ChiptunePlayerOptions,
  type ChiptunePlayer,
  type RegistryMeta,
} from "./lib/types";
export {
  BAYER_2X2,
  BAYER_4X4,
  BIT_DEPTH_RESOLUTIONS,
  ditherMatrixAt,
  drawDitherBand,
  parsePixelGrid,
  mergePixelLayers,
  pixelsToSvgPaths,
  generateDitherSvgDataUri,
  type PixelPalette,
  type PixelGrid,
  type PixelRun,
  type PixelLayer,
  type PixelPathGroup,
  type ParsedPixelGrid,
  type MergedPixelSprite,
  type PixelDitherPattern,
} from "./lib/pixel-engine";
export {
  PIXEL_STAMP_CATALOG,
  PIXEL_STAMP_CATEGORIES,
  getPixelStampMeta,
  drawPixelStamp,
  renderPixelStampRgba,
  type PixelStampCategory,
  type PixelStampCategoryMeta,
  type PixelStampId,
  type PixelStampMeta,
  type DrawPixelStampOptions,
  type RenderPixelStampBufferOptions,
} from "./lib/pixel-stamps";
export {
  DEFAULT_VIEWPORT_ROOT_MARGIN,
  observeCanvasVisibility,
  observeTabVisibility,
  shouldAnimateTab,
  startViewportRafLoop,
  useViewportAnimation,
  type StartViewportRafOptions,
  type UseViewportAnimationOptions,
  type UseViewportAnimationResult,
} from "./lib/use-viewport-animation";

export {
  NibbleProvider,
  useNibble,
  usePixelSound,
  type NibbleProviderProps,
  type NibbleContextValue,
} from "./provider/NibbleProvider";

export * from "./icons";
export * from "./components";
export * from "./blocks";
