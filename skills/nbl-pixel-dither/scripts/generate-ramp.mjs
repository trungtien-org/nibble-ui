#!/usr/bin/env node
/**
 * nbl-pixel-dither — 24h Sky Lighting Ramp & Bayer 4x4 Threshold Generator
 * Zero-dependency Node >= 22 script.
 */

const BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

const PRESET_HOURS = {
  dawn: 5.5,
  "morning-haze": 8.5,
  midday: 12.5,
  sunset: 18.5,
  night: 23.0,
};

const KEYFRAMES = [
  {
    hour: 0.0,
    label: "night",
    stops: ["#0b1026", "#121a38", "#1a254b", "#24335e", "#2d3c6e", "#36457a"],
    horizonGlow: "#48588f",
  },
  {
    hour: 5.5,
    label: "dawn",
    stops: ["#2c3063", "#584880", "#9c6282", "#d9827b", "#f0a98d", "#fcd7b6"],
    horizonGlow: "#ffebd1",
  },
  {
    hour: 8.5,
    label: "morning-haze",
    stops: ["#479be0", "#69b4ed", "#8ecaf5", "#b6dcf9", "#e0e6f7", "#fce3f0"],
    horizonGlow: "#fff0f7",
  },
  {
    hour: 12.5,
    label: "midday",
    stops: ["#2f7fd9", "#4fa3ee", "#7bc4f8", "#a8dcff", "#d0eeff", "#eef8ff"],
    horizonGlow: "#ffffff",
  },
  {
    hour: 18.5,
    label: "sunset",
    stops: ["#2a2252", "#5c3468", "#9e4b64", "#d46e59", "#f09a64", "#ffd08c"],
    horizonGlow: "#ffe8b6",
  },
  {
    hour: 23.0,
    label: "night",
    stops: ["#0b1026", "#121a38", "#1a254b", "#24335e", "#2d3c6e", "#36457a"],
    horizonGlow: "#48588f",
  },
  {
    hour: 24.0,
    label: "night",
    stops: ["#0b1026", "#121a38", "#1a254b", "#24335e", "#2d3c6e", "#36457a"],
    horizonGlow: "#48588f",
  },
];

function parseArgs(argv) {
  const args = { preset: null, hour: null, steps: 6, json: false };
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token === "--preset" && argv[i + 1]) {
      args.preset = argv[++i].toLowerCase();
    } else if (token === "--hour" && argv[i + 1]) {
      args.hour = Number.parseFloat(argv[++i]);
    } else if (token === "--steps" && argv[i + 1]) {
      args.steps = Number.parseInt(argv[++i], 10);
    } else if (token === "--json") {
      args.json = true;
    } else if (token === "--help" || token === "-h") {
      console.log(
        "Usage: node generate-ramp.mjs [--preset dawn|morning-haze|midday|sunset|night] [--hour 0..23.9] [--steps 2..12] [--json]",
      );
      process.exit(0);
    }
  }
  return args;
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function hexToRgb(hex) {
  const clean = hex.replace(/^#/, "");
  const n = Number.parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbToHex([r, g, b]) {
  return (
    "#" +
    [r, g, b]
      .map((c) => clamp(Math.round(c), 0, 255).toString(16).padStart(2, "0"))
      .join("")
  );
}

function mixHex(a, b, t) {
  const [ar, ag, ab] = hexToRgb(a);
  const [br, bg, bb] = hexToRgb(b);
  const k = clamp(t, 0, 1);
  return rgbToHex([
    ar + (br - ar) * k,
    ag + (bg - ag) * k,
    ab + (bb - ab) * k,
  ]);
}

function sampleStops(stops, steps) {
  if (steps <= 1) return [stops[0]];
  const out = [];
  for (let i = 0; i < steps; i++) {
    const pos = (i / (steps - 1)) * (stops.length - 1);
    const idx = Math.floor(pos);
    const next = Math.min(stops.length - 1, idx + 1);
    out.push(mixHex(stops[idx], stops[next], pos - idx));
  }
  return out;
}

function interpolatePalette(hour, steps) {
  const wrapped = ((hour % 24) + 24) % 24;
  let prev = KEYFRAMES[0];
  let next = KEYFRAMES[KEYFRAMES.length - 1];

  for (let i = 0; i < KEYFRAMES.length - 1; i++) {
    if (wrapped >= KEYFRAMES[i].hour && wrapped <= KEYFRAMES[i + 1].hour) {
      prev = KEYFRAMES[i];
      next = KEYFRAMES[i + 1];
      break;
    }
  }

  const span = Math.max(0.0001, next.hour - prev.hour);
  const t = clamp((wrapped - prev.hour) / span, 0, 1);
  const baseStops = prev.stops.map((c, idx) => mixHex(c, next.stops[idx], t));
  const resampled = sampleStops(baseStops, steps);
  const horizonGlow = mixHex(prev.horizonGlow, next.horizonGlow, t);

  return {
    hour: Number(wrapped.toFixed(2)),
    nearestLabel: t < 0.5 ? prev.label : next.label,
    steps,
    stops: resampled,
    horizonGlow,
  };
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  let hour = PRESET_HOURS.dawn;
  let presetName = "dawn";

  if (args.preset !== null) {
    if (!(args.preset in PRESET_HOURS)) {
      console.error(
        `Unknown preset "${args.preset}". Valid presets: ${Object.keys(PRESET_HOURS).join(", ")}`,
      );
      process.exit(1);
    }
    hour = PRESET_HOURS[args.preset];
    presetName = args.preset;
  }

  if (args.hour !== null) {
    if (!Number.isFinite(args.hour) || args.hour < 0 || args.hour >= 24) {
      console.error("--hour must be a number between 0 and 23.99.");
      process.exit(1);
    }
    hour = args.hour;
    presetName = "custom";
  }

  const steps = Number.isFinite(args.steps) ? clamp(args.steps, 2, 12) : 6;
  const palette = interpolatePalette(hour, steps);
  const bayerThresholds = BAYER_4X4.map((row) =>
    row.map((val) => Number(((val + 0.5) / 16).toFixed(4))),
  );

  const cssVars = [
    `:root[data-nibble-sky="${presetName === "custom" ? palette.nearestLabel : presetName}"] {`,
    ...palette.stops.map((hex, idx) => `  --nb-sky-${idx}: ${hex};`),
    `  --nb-horizon-glow: ${palette.horizonGlow};`,
    "}",
  ].join("\n");

  const payload = {
    preset: presetName,
    hour: palette.hour,
    nearestLabel: palette.nearestLabel,
    steps: palette.steps,
    stops: palette.stops,
    horizonGlow: palette.horizonGlow,
    bayer4x4: BAYER_4X4,
    bayerThresholds,
    css: cssVars,
  };

  if (args.json) {
    console.log(JSON.stringify(payload, null, 2));
    return;
  }

  const hh = String(Math.floor(palette.hour)).padStart(2, "0");
  const mm = String(Math.floor((palette.hour % 1) * 60)).padStart(2, "0");
  console.log(`Nibble UI Sky Ramp — ${payload.preset} (${hh}:${mm}, ${steps} stops)`);
  console.log(`Stops: ${palette.stops.join(" -> ")}`);
  console.log(`Horizon Glow: ${palette.horizonGlow}`);
  console.log("\nBayer 4x4 Thresholds:");
  for (const row of bayerThresholds) {
    console.log(`  ${row.map((v) => v.toFixed(4)).join("  ")}`);
  }
  console.log("\nCSS Custom Properties:\n" + cssVars);
}

main();
