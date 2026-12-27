#!/usr/bin/env node
/**
 * nbl-vfx-composer — Deterministic Procedural Pixel VFX Frame Spec Generator
 * Uses Mulberry32 PRNG and outputs JSON + <PixelVfxStudio /> JSX snippet.
 * Zero-dependency Node >= 22 script.
 */

const PALETTES = {
  amber: ["#3b1219", "#7a1c1c", "#c93b1a", "#f57c20", "#ffd166", "#fff8d6"],
  cyan: ["#0c2f59", "#1565c0", "#06b6d4", "#67e8f9", "#cffafe", "#ffffff"],
  magenta: ["#2e1042", "#6b21a8", "#c026d3", "#e879f9", "#fae8ff", "#ffffff"],
  emerald: ["#0d2e24", "#115e46", "#10b981", "#6ee7b7", "#d1fae5", "#ffffff"],
  ash: ["#181425", "#262b44", "#3a4466", "#5a6988", "#8b9bb4", "#c0cbdc"],
  plasma: ["#131838", "#1d4ed8", "#06b6d4", "#67e8f9", "#fef08a", "#ffffff"],
};

const EFFECT_DEFAULTS = {
  smoke: { palette: "ash", bloomThreshold: 0.92, baseParticles: 14, outlineColor: "#181425", loopStyle: "buoyant-curl" },
  fire: { palette: "amber", bloomThreshold: 0.68, baseParticles: 20, outlineColor: "#3b1219", loopStyle: "rising-lick" },
  sparks: { palette: "amber", bloomThreshold: 0.55, baseParticles: 26, outlineColor: "#4d2318", loopStyle: "ballistic-burst" },
  magic: { palette: "magenta", bloomThreshold: 0.6, baseParticles: 18, outlineColor: "#1e1342", loopStyle: "orbital-swirl" },
  "water-splash": { palette: "cyan", bloomThreshold: 0.8, baseParticles: 16, outlineColor: "#0c2f59", loopStyle: "crown-drop" },
  "fusion-core": { palette: "plasma", bloomThreshold: 0.52, baseParticles: 24, outlineColor: "#131838", loopStyle: "radial-pulse" },
};

const VALID_FRAME_COUNTS = [6, 8, 12, 16];
const VALID_FRAME_SIZES = [24, 32, 48, 64];

function mulberry32(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clampInt(val, fallback, min, max) {
  if (!Number.isFinite(val)) return fallback;
  return Math.max(min, Math.min(max, Math.round(val)));
}

function nearestPreset(val, allowed) {
  return allowed.reduce((best, cur) =>
    Math.abs(cur - val) < Math.abs(best - val) ? cur : best,
  );
}

function parseArgs(argv) {
  const args = {
    effect: "fusion-core",
    seed: 4096,
    frames: 12,
    size: 48,
    palette: null,
    json: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token === "--effect" && argv[i + 1]) {
      args.effect = argv[++i].trim().toLowerCase();
    } else if (token === "--seed" && argv[i + 1]) {
      args.seed = Number.parseInt(argv[++i], 10);
    } else if (token === "--frames" && argv[i + 1]) {
      args.frames = Number.parseInt(argv[++i], 10);
    } else if ((token === "--size" || token === "--frame-size") && argv[i + 1]) {
      args.size = Number.parseInt(argv[++i], 10);
    } else if (token === "--palette" && argv[i + 1]) {
      args.palette = argv[++i].trim();
    } else if (token === "--json") {
      args.json = true;
    } else if (token === "--help" || token === "-h") {
      console.log(
        "Usage: node vfx-spec.mjs --effect fusion-core|fire|smoke|sparks|magic|water-splash [--seed 4096] [--frames 12] [--size 48] [--palette plasma] [--json]",
      );
      process.exit(0);
    }
  }
  return args;
}

function resolvePalette(effect, rawPalette) {
  const fallbackName = EFFECT_DEFAULTS[effect].palette;
  if (!rawPalette) {
    return { name: fallbackName, colors: [...PALETTES[fallbackName]] };
  }
  const lower = rawPalette.toLowerCase();
  if (lower in PALETTES) {
    return { name: lower, colors: [...PALETTES[lower]] };
  }
  const custom = rawPalette
    .split(",")
    .map((s) => s.trim())
    .filter((s) => /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(s));
  if (custom.length >= 2) {
    return { name: fallbackName, colors: custom };
  }
  console.error(
    `Invalid palette "${rawPalette}". Expected one of ${Object.keys(PALETTES).join(", ")} or comma-separated hex colors.`,
  );
  process.exit(1);
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!(args.effect in EFFECT_DEFAULTS)) {
    console.error(
      `Unsupported effect "${args.effect}". Valid: ${Object.keys(EFFECT_DEFAULTS).join(", ")}`,
    );
    process.exit(1);
  }

  const seed = clampInt(args.seed, 4096, 0, 0x7fffffff);
  const frameCount = clampInt(args.frames, 12, 1, 32);
  const frameSize = clampInt(args.size, 48, 16, 128);
  const defaults = EFFECT_DEFAULTS[args.effect];
  const palette = resolvePalette(args.effect, args.palette);

  const rng = mulberry32(seed);
  const frames = Array.from({ length: frameCount }, (_, index) => {
    const progress = index / frameCount;
    const theta = Number((progress * Math.PI * 2).toFixed(4));
    const energy = Number((0.65 + Math.sin(theta) * 0.25 + (rng() - 0.5) * 0.1).toFixed(3));
    const distortX = Number((Math.sin(theta) * 2.5 + (rng() - 0.5) * 0.8).toFixed(2));
    const distortY = Number((Math.cos(theta) * 2.0 + (rng() - 0.5) * 0.8).toFixed(2));
    const particleCount = Math.max(
      4,
      Math.round(defaults.baseParticles * (0.85 + rng() * 0.3)),
    );
    return {
      index,
      theta,
      energy,
      distortionOffset: { x: distortX, y: distortY },
      bloomThreshold: defaults.bloomThreshold,
      particleCount,
      anchor: {
        x: Math.round(frameSize / 2),
        y:
          args.effect === "fire" || args.effect === "smoke"
            ? Math.round(frameSize * 0.78)
            : Math.round(frameSize / 2),
      },
      frameSeed: Math.floor(rng() * 0xfffffff),
    };
  });

  const studioFrames = nearestPreset(frameCount, VALID_FRAME_COUNTS);
  const studioSize = nearestPreset(frameSize, VALID_FRAME_SIZES);
  const jsxSnippet = `<PixelVfxStudio
  defaultEffect="${args.effect}"
  defaultSeed={${seed}}
  defaultFrames={${studioFrames}}
  defaultFrameSize={${studioSize}}
  defaultPalette="${palette.name}"
  showPipeline
  autoPlay
/>`;

  const spec = {
    effect: args.effect,
    seed,
    frameCount,
    frameSize,
    pipeline: ["Source", "Distort", "Colorize", "Bloom", "Outline", "Posterize"],
    loopStyle: defaults.loopStyle,
    outlineColor: defaults.outlineColor,
    paletteName: palette.name,
    palette: palette.colors,
    frames,
    jsxSnippet,
  };

  if (args.json) {
    console.log(JSON.stringify(spec, null, 2));
    return;
  }

  console.log(JSON.stringify(spec, null, 2));
  console.log("\n// Ready-to-use JSX snippet:\n" + jsxSnippet);
}

main();
