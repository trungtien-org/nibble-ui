import fs from "node:fs";
import path from "node:path";
import {
  filterModularSkills,
  findLocalRegistryDir,
  loadModularSkill,
  loadSkillByTopic,
  loadSkillCatalog,
  loadSkillFile,
  type SkillTopic,
} from "./skill";

const MCP_PROTOCOL_VERSION = "2024-11-05";
const SERVER_INFO = {
  name: "nibble-ui-mcp",
  version: "0.13.0",
};

const BASE_ITEM_NAMES = new Set([
  "nibble-styles",
  "nibble-provider",
  "pixel-icons",
]);

type FramingMode = "ndjson" | "content-length";

interface JsonRpcRequest {
  jsonrpc: "2.0";
  id?: string | number | null;
  method: string;
  params?: Record<string, unknown>;
}

interface RegistryIndexItem {
  name: string;
  type: string;
  title?: string;
  description?: string;
}

interface RegistryFile {
  path: string;
  type: string;
  target?: string;
  content: string;
}

interface RegistryItemPayload extends RegistryIndexItem {
  dependencies?: string[];
  registryDependencies?: string[];
  files?: RegistryFile[];
}

interface RegistryIndex {
  name?: string;
  homepage?: string;
  items: RegistryIndexItem[];
}

const OFFLINE_FALLBACK_ITEMS: RegistryIndexItem[] = [
  {
    name: "nibble-styles",
    type: "registry:style",
    title: "Nibble Styles & Themes",
    description: "Core --nb-* CSS tokens, 5 Light/Dark themes, CRT overlay, and PixelCursor.",
  },
  {
    name: "nibble-provider",
    type: "registry:ui",
    title: "NibbleProvider & Audio Synth",
    description: "Theme, mode, density, cursor, CRT, and 8-bit Web Audio context provider.",
  },
  {
    name: "pixel-icons",
    type: "registry:ui",
    title: "Pixel Icons",
    description: "Hand-crafted crisp 16x16 SVG pixel icons.",
  },
];

const VFX_PALETTES = {
  smoke: ["#181425", "#262b44", "#3a4466", "#5a6988", "#8b9bb4", "#c0cbdc"],
  fire: ["#3b1219", "#7a1c1c", "#c93b1a", "#f57c20", "#ffd166", "#fff8d6"],
  sparks: ["#4d2318", "#9e4b16", "#f59e0b", "#fde047", "#ffffff"],
  magic: ["#1e1342", "#43258c", "#7c3aed", "#c084fc", "#f5d0fe", "#ffffff"],
  "water-splash": ["#0c2f59", "#1565c0", "#29a3e8", "#7bdff2", "#d8f8ff", "#ffffff"],
  "fusion-core": ["#131838", "#1d4ed8", "#06b6d4", "#67e8f9", "#fef08a", "#ffffff"],
} as const;

type VfxEffect = keyof typeof VFX_PALETTES;

const VFX_EFFECT_DEFAULTS: Record<
  VfxEffect,
  { bloomThreshold: number; baseParticles: number; outlineColor: string; loopStyle: string }
> = {
  smoke: {
    bloomThreshold: 0.92,
    baseParticles: 14,
    outlineColor: "#181425",
    loopStyle: "buoyant-curl",
  },
  fire: {
    bloomThreshold: 0.68,
    baseParticles: 20,
    outlineColor: "#3b1219",
    loopStyle: "rising-lick",
  },
  sparks: {
    bloomThreshold: 0.55,
    baseParticles: 26,
    outlineColor: "#4d2318",
    loopStyle: "ballistic-burst",
  },
  magic: {
    bloomThreshold: 0.6,
    baseParticles: 18,
    outlineColor: "#1e1342",
    loopStyle: "orbital-swirl",
  },
  "water-splash": {
    bloomThreshold: 0.8,
    baseParticles: 16,
    outlineColor: "#0c2f59",
    loopStyle: "crown-drop",
  },
  "fusion-core": {
    bloomThreshold: 0.52,
    baseParticles: 24,
    outlineColor: "#131838",
    loopStyle: "radial-pulse",
  },
};

const VALID_TOPICS: readonly SkillTopic[] = [
  "overview",
  "bit-depth",
  "animation-vfx",
  "micro-pixel-engine",
  "theming",
  "mcp",
];

const THEMES_AND_TOKENS_PAYLOAD = {
  themes: [
    {
      name: "8bit",
      era: "NES / Arcade",
      geometry: "Stepped pixel corners, bold ink borders, tight 45-degree hard shadow",
      light: { bg: "#f7f3e3", surface: "#fffdf5", fg: "#17141f", border: "#17141f", accent: "#d93025" },
      dark: { bg: "#141021", surface: "#211a34", fg: "#faf4e4", border: "#faf4e4", accent: "#ff6b35" },
    },
    {
      name: "gameboy",
      era: "DMG-01 LCD",
      geometry: "Classic 4-shade olive palette with subtle micro dot-matrix texture",
      light: { bg: "#9bbc0f", surface: "#a7c81e", fg: "#0f380f", border: "#0f380f", accent: "#306230" },
      dark: { bg: "#0f380f", surface: "#174517", fg: "#c2e048", border: "#9bbc0f", accent: "#9bbc0f" },
    },
    {
      name: "rpg",
      era: "16-bit SNES / JRPG",
      geometry: "Double royal/gold filigree border, subtle surface gradient, crisp text shadow",
      light: { bg: "#eef1f7", surface: "#fffaf0", fg: "#141a38", border: "#1e317a", accent: "#1e317a" },
      dark: { bg: "#080d26", surface: "#14215c", fg: "#f0f4ff", border: "#f5d76e", accent: "#f5d76e" },
    },
    {
      name: "win98",
      era: "Retro OS 95/98",
      geometry: "Stacked 3D outset/inset bevels and navy-to-blue gradient titlebars",
      light: { bg: "#c0c0c0", surface: "#d4d0c8", fg: "#000000", border: "#000000", accent: "#000080" },
      dark: { bg: "#2b2d31", surface: "#36393f", fg: "#f0f2f5", border: "#0d0e10", accent: "#1060b0" },
    },
    {
      name: "neo",
      era: "Modern Neo-Pixel",
      geometry: "Surgical 0px corners, crisp 2px ink borders, clean high-legibility shadow",
      light: { bg: "#f8fafc", surface: "#ffffff", fg: "#0f172a", border: "#0f172a", accent: "#4f46e5" },
      dark: { bg: "#0b0f19", surface: "#131a2a", fg: "#f1f5f9", border: "#cbd5e1", accent: "#818cf8" },
    },
  ],
  densities: [
    { name: "micro", unit: "1px", px: "1px", borderWidth: "1px", useCase: "Dense dashboards & tables" },
    { name: "crisp", unit: "2px", px: "1px", borderWidth: "2px", useCase: "Balanced default for apps & docs" },
    { name: "classic", unit: "3px", px: "2px", borderWidth: "2px", useCase: "Retro dialogs & arcade UI" },
    { name: "chunky", unit: "4px", px: "2px", borderWidth: "3px", useCase: "Bold hero banners & displays" },
  ],
  bitDepths: [
    { name: "8bit", width: 160, height: 90, guidance: "Chunky silhouettes, 4-12 colors" },
    { name: "16bit", width: 320, height: 180, guidance: "Layered parallax, Bayer 4x4 dithering" },
    { name: "32bit", width: 480, height: 270, guidance: "HD-2D atmosphere, selective outlines" },
  ],
  cursors: [
    { name: "native", description: "Standard OS/browser cursors (default)" },
    {
      name: "pixel",
      description: "Crisp 16x16 SVG pixel cursors legible on Light & Dark modes",
      states: ["default-arrow", "pointer-hand", "text-ibeam", "wait-hourglass", "crosshair", "not-allowed"],
    },
  ],
  skyPalettes: {
    Dawn: {
      hour: "05:30",
      skyStops: ["#2c3063", "#584880", "#9c6282", "#d9827b", "#f0a98d", "#fcd7b6"],
      horizonGlow: "#ffebd1",
      sun: "#ffe49e",
      sunGlow: "#ffb47d",
    },
    "Morning Haze": {
      hour: "08:30",
      skyStops: ["#479be0", "#69b4ed", "#8ecaf5", "#b6dcf9", "#e0e6f7", "#fce3f0"],
      horizonGlow: "#fff0f7",
      mtnMist: "#dbe2f5",
      sun: "#fff4c2",
    },
    Midday: {
      hour: "12:30",
      skyStops: ["#2f7fd9", "#4fa3ee", "#7bc4f8", "#a8dcff", "#d0eeff", "#eef8ff"],
      horizonGlow: "#eef8ff",
      sun: "#fff9db",
    },
    Dusk: {
      hour: "18:30",
      skyStops: ["#2a2252", "#5c3468", "#9e4b64", "#d46e59", "#f09a64", "#ffd08c"],
      horizonGlow: "#ffd08c",
      ambientWash: "rgba(255, 128, 72, 0.08)",
    },
    Night: {
      hour: "23:00",
      skyStops: ["#0b1026", "#121a38", "#1a254b", "#24335e"],
      moon: "#fef6d8",
      moonHalo: "#6e7fa8",
      windowGlow: "#fde68a",
    },
  },
  cssTokens: [
    "--nb-unit",
    "--nb-px",
    "--nb-bg",
    "--nb-surface",
    "--nb-surface-alt",
    "--nb-fg",
    "--nb-muted",
    "--nb-border",
    "--nb-accent",
    "--nb-accent-fg",
    "--nb-bevel-light",
    "--nb-bevel-dark",
    "--nb-shadow-color",
    "--nb-danger",
    "--nb-success",
    "--nb-warning",
    "--nb-info",
    "--nb-font-display",
    "--nb-font-body",
    "--nb-font-mono",
    "--nb-border-width",
    "--nb-shadow-offset",
    "--nb-radius",
  ],
  primitives: [
    ".nb-surface",
    ".nb-frame",
    ".nb-box",
    ".nb-inset",
    ".nb-interactive",
    ".nb-btn",
    ".nb-titlebar",
    ".nb-pixelated",
    ".nb-crt",
    ".nb-cursor-crosshair",
  ],
  sounds: [
    "click",
    "confirm",
    "toggle",
    "error",
    "blip",
    "hover",
    "open",
    "close",
    "success",
    "levelup",
    "equip",
  ],
};

const MCP_TOOLS = [
  {
    name: "list_components",
    description: "List Nibble UI registry components and signature blocks, optionally filtered by type.",
    inputSchema: {
      type: "object",
      properties: {
        type: {
          type: "string",
          enum: ["all", "base", "ui", "block"],
          description: "Filter items by group (default: all).",
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: "search_components",
    description: "Search Nibble UI components and blocks by name, title, or description.",
    inputSchema: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: "Case-insensitive search keyword.",
        },
      },
      required: ["query"],
      additionalProperties: false,
    },
  },
  {
    name: "get_component",
    description: "Fetch metadata, dependencies, file paths, and optional source code for one registry item.",
    inputSchema: {
      type: "object",
      properties: {
        name: {
          type: "string",
          description: "Registry item name (e.g., pixel-window, button, nibble-provider).",
        },
        includeCode: {
          type: "boolean",
          description: "Include full source file contents when true (default: false).",
        },
      },
      required: ["name"],
      additionalProperties: false,
    },
  },
  {
    name: "list_themes_and_tokens",
    description: "Return Nibble UI's 5 era themes, 4 micro-pixel densities, 3 bit-depths, 2 cursor modes, curated Dawn & Morning Haze sky palettes, CSS tokens, and primitive classes.",
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
  },
  {
    name: "get_pixel_art_guide",
    description: "Read practical Nibble UI pixel-art, animation/VFX, micro-pixel engine, theming, or MCP guides from skills/nibble-ui/.",
    inputSchema: {
      type: "object",
      properties: {
        topic: {
          type: "string",
          enum: ["overview", "bit-depth", "animation-vfx", "micro-pixel-engine", "theming", "mcp"],
          description: "Guide topic to load (default: overview).",
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: "generate_pixel_vfx_spec",
    description: "Generate deterministic seeded pixel VFX frame specifications and a ready-to-use <PixelVfxStudio /> JSX snippet.",
    inputSchema: {
      type: "object",
      properties: {
        effect: {
          type: "string",
          enum: ["smoke", "fire", "sparks", "magic", "water-splash", "fusion-core"],
          description: "Procedural pixel VFX effect preset.",
        },
        seed: {
          type: "number",
          description: "Deterministic integer seed (default: 42).",
        },
        frames: {
          type: "number",
          description: "Number of looping frames, 1-32 (default: 8).",
        },
        frameSize: {
          type: "number",
          description: "Square logical pixel size per frame, 16-128 (default: 32).",
        },
        palette: {
          type: "string",
          description: "Optional palette preset name or comma-separated hex colors.",
        },
      },
      required: ["effect"],
      additionalProperties: false,
    },
  },
  {
    name: "list_skills",
    description: "List Nibble UI's 12 modular nbl-* agent skills (6 executable scripts + 6 playbooks), filtered by kind, category, or search query.",
    inputSchema: {
      type: "object",
      properties: {
        kind: {
          type: "string",
          enum: ["all", "executable", "playbook"],
          description: "Filter skills by execution kind (default: all).",
        },
        category: {
          type: "string",
          description: "Filter skills by category (pixel-art, ui-architecture, tooling-audit).",
        },
        query: {
          type: "string",
          description: "Optional case-insensitive keyword filter across title, summary, and tags.",
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: "get_skill",
    description: "Read the full SKILL.md content and optional executable script source for one modular nbl-* skill.",
    inputSchema: {
      type: "object",
      properties: {
        name: {
          type: "string",
          description: "Skill slug or full name (e.g., pixel-dither or nbl-pixel-dither).",
        },
        includeScript: {
          type: "boolean",
          description: "When true, include the bundled scripts/*.mjs source code for executable skills (default: false).",
        },
      },
      required: ["name"],
      additionalProperties: false,
    },
  },
] as const;

const MCP_RESOURCES = [
  {
    uri: "nibble://llms.txt",
    name: "Nibble UI llms.txt",
    description: "Generated Nibble UI overview and full component registry catalog.",
    mimeType: "text/markdown",
  },
  {
    uri: "nibble://registry.json",
    name: "Nibble UI Registry Index",
    description: "shadcn-compatible registry JSON index of all Nibble UI items.",
    mimeType: "application/json",
  },
  {
    uri: "nibble://skills/SKILL.md",
    name: "Nibble UI AI Skill",
    description: "Open-source Nibble UI AI design and engineering skill guide.",
    mimeType: "text/markdown",
  },
] as const;

function isRemote(target: string): boolean {
  return target.startsWith("http://") || target.startsWith("https://");
}

function classifyGroup(item: RegistryIndexItem): "base" | "ui" | "block" {
  if (item.type === "registry:block") return "block";
  if (item.type === "registry:style" || BASE_ITEM_NAMES.has(item.name)) {
    return "base";
  }
  return "ui";
}

function normalizeName(raw: string): string {
  return raw.trim().replace(/^@nibble-ui\//, "").replace(/\.json$/, "");
}

function resolveRegistrySource(explicitRegistry: string | undefined, cwd: string): string {
  if (explicitRegistry) {
    return explicitRegistry.replace(/\/\{name\}\.json$/, "").replace(/\/+$/, "");
  }
  const local = findLocalRegistryDir(cwd);
  if (local) return local;
  return "https://trungtien-org.github.io/nibble-ui/r";
}

async function readRegistryJson<T>(source: string, filename: string): Promise<T> {
  if (!isRemote(source)) {
    const filePath = path.resolve(source, filename);
    if (!fs.existsSync(filePath)) {
      throw new Error(`Local registry file not found: ${filePath}`);
    }
    return JSON.parse(fs.readFileSync(filePath, "utf8")) as T;
  }

  const url = `${source.replace(/\/+$/, "")}/${filename}`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch ${url} (HTTP ${response.status})`);
  }
  return (await response.json()) as T;
}

async function loadRegistryIndex(
  source: string,
): Promise<{ index: RegistryIndex; origin: string; degraded?: boolean }> {
  try {
    const index = await readRegistryJson<RegistryIndex>(source, "registry.json");
    return { index, origin: source };
  } catch {
    return {
      index: { name: "nibble-ui", items: OFFLINE_FALLBACK_ITEMS },
      origin: "offline-fallback",
      degraded: true,
    };
  }
}

async function loadLlmsText(source: string): Promise<string> {
  try {
    if (!isRemote(source)) {
      const candidate = path.resolve(source, "..", "llms.txt");
      if (fs.existsSync(candidate)) {
        return fs.readFileSync(candidate, "utf8");
      }
    } else {
      const url = `${source.replace(/\/+$/, "")}/../llms.txt`;
      const response = await fetch(url);
      if (response.ok) {
        return await response.text();
      }
    }
  } catch {
    // Fall back to SKILL.md below.
  }
  return loadSkillFile("SKILL.md", { registry: source }).content;
}

function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clampInt(value: unknown, fallback: number, min: number, max: number): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return fallback;
  return Math.max(min, Math.min(max, Math.round(value)));
}

function resolveVfxPalette(effect: VfxEffect, paletteArg?: string): string[] {
  if (paletteArg && paletteArg.trim()) {
    const trimmed = paletteArg.trim().toLowerCase();
    if (trimmed in VFX_PALETTES) {
      return [...VFX_PALETTES[trimmed as VfxEffect]];
    }
    const parsed = paletteArg
      .split(",")
      .map((s) => s.trim())
      .filter((s) => /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(s));
    if (parsed.length >= 2) {
      return parsed;
    }
  }
  return [...VFX_PALETTES[effect]];
}

function generatePixelVfxSpec(args: Record<string, unknown>) {
  const rawEffect = String(args.effect ?? "").trim() as VfxEffect;
  if (!(rawEffect in VFX_PALETTES)) {
    throw new Error(
      `Unsupported effect "${rawEffect}". Expected one of: ${Object.keys(VFX_PALETTES).join(", ")}`,
    );
  }

  const seed = clampInt(args.seed, 42, 0, 0x7fffffff);
  const frameCount = clampInt(args.frames, 8, 1, 32);
  const frameSize = clampInt(args.frameSize, 32, 16, 128);
  const paletteArg = typeof args.palette === "string" ? args.palette : undefined;
  const colors = resolveVfxPalette(rawEffect, paletteArg);
  const defaults = VFX_EFFECT_DEFAULTS[rawEffect];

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
        y: rawEffect === "fire" || rawEffect === "smoke" ? Math.round(frameSize * 0.78) : Math.round(frameSize / 2),
      },
      frameSeed: Math.floor(rng() * 0xfffffff),
    };
  });

  const paletteProp = paletteArg
    ? ` palette={${JSON.stringify(colors)}}`
    : "";
  const jsxSnippet = `<PixelVfxStudio
  effect="${rawEffect}"
  seed={${seed}}
  frames={${frameCount}}
  frameSize={${frameSize}}${paletteProp}
/>`;

  return {
    effect: rawEffect,
    seed,
    frameCount,
    frameSize,
    pipeline: ["Source", "Distort", "Colorize", "Bloom", "Outline", "Posterize"],
    loopStyle: defaults.loopStyle,
    outlineColor: defaults.outlineColor,
    palette: colors,
    frames,
    jsxSnippet,
  };
}

function writeResponse(
  framing: FramingMode,
  payload: Record<string, unknown>,
): void {
  const json = JSON.stringify(payload);
  if (framing === "content-length") {
    const byteLength = Buffer.byteLength(json, "utf8");
    process.stdout.write(`Content-Length: ${byteLength}\r\n\r\n${json}`);
  } else {
    process.stdout.write(`${json}\n`);
  }
}

export interface McpServerOptions {
  registry?: string;
  cwd: string;
}

export async function runMcpServer(options: McpServerOptions): Promise<void> {
  const registrySource = resolveRegistrySource(options.registry, options.cwd);
  let framing: FramingMode = "ndjson";

  const handleToolCall = async (
    toolName: string,
    args: Record<string, unknown>,
  ): Promise<{ content: Array<{ type: "text"; text: string }>; isError?: boolean }> => {
    const textResult = (data: unknown) => ({
      content: [
        {
          type: "text" as const,
          text: typeof data === "string" ? data : JSON.stringify(data, null, 2),
        },
      ],
    });

    switch (toolName) {
      case "list_components": {
        const filterType = String(args.type ?? "all");
        const { index, origin, degraded } = await loadRegistryIndex(registrySource);
        const mapped = index.items
          .map((item) => ({
            name: item.name,
            group: classifyGroup(item),
            type: item.type,
            title: item.title ?? item.name,
            description: item.description ?? "",
          }))
          .filter((item) => filterType === "all" || item.group === filterType);

        return textResult({
          source: origin,
          degraded: Boolean(degraded),
          filter: filterType,
          total: mapped.length,
          items: mapped,
        });
      }

      case "search_components": {
        const query = String(args.query ?? "").trim().toLowerCase();
        if (!query) {
          return {
            content: [{ type: "text", text: "Parameter 'query' must be a non-empty string." }],
            isError: true,
          };
        }
        const { index, origin } = await loadRegistryIndex(registrySource);
        const matches = index.items
          .filter((item) => {
            const hay = `${item.name} ${item.title ?? ""} ${item.description ?? ""}`.toLowerCase();
            return hay.includes(query);
          })
          .map((item) => ({
            name: item.name,
            group: classifyGroup(item),
            title: item.title ?? item.name,
            description: item.description ?? "",
          }));

        return textResult({
          source: origin,
          query,
          total: matches.length,
          matches,
        });
      }

      case "get_component": {
        const rawName = String(args.name ?? "");
        const name = normalizeName(rawName);
        if (!name) {
          return {
            content: [{ type: "text", text: "Parameter 'name' is required." }],
            isError: true,
          };
        }
        const includeCode = Boolean(args.includeCode);
        const payload = await readRegistryJson<RegistryItemPayload>(
          registrySource,
          `${name}.json`,
        );
        const files = (payload.files ?? []).map((file) =>
          includeCode
            ? file
            : {
                path: file.path,
                type: file.type,
                target: file.target,
                bytes: Buffer.byteLength(file.content ?? "", "utf8"),
              },
        );
        return textResult({
          name: payload.name,
          group: classifyGroup(payload),
          type: payload.type,
          title: payload.title,
          description: payload.description,
          dependencies: payload.dependencies ?? [],
          registryDependencies: payload.registryDependencies ?? [],
          files,
        });
      }

      case "list_themes_and_tokens":
        return textResult(THEMES_AND_TOKENS_PAYLOAD);

      case "get_pixel_art_guide": {
        const rawTopic = typeof args.topic === "string" ? args.topic : "overview";
        const topic: SkillTopic = VALID_TOPICS.includes(rawTopic as SkillTopic)
          ? (rawTopic as SkillTopic)
          : "overview";
        const guide = loadSkillByTopic(topic, {
          cwd: options.cwd,
          registry: registrySource,
        });
        return textResult(
          `<!-- source: ${guide.source} | file: ${guide.spec.relPath} -->\n\n${guide.content}`,
        );
      }

      case "generate_pixel_vfx_spec":
        return textResult(generatePixelVfxSpec(args));

      case "list_skills": {
        const { catalog, source } = loadSkillCatalog(options.cwd);
        const kind = typeof args.kind === "string" ? args.kind : "all";
        const category = typeof args.category === "string" ? args.category : undefined;
        const query = typeof args.query === "string" ? args.query : undefined;
        const skills = filterModularSkills(catalog, { kind, category, query });
        return textResult({
          source,
          total: skills.length,
          catalogTotal: catalog.total,
          counts: catalog.counts,
          categories: catalog.categories,
          skills,
        });
      }

      case "get_skill": {
        const rawName = String(args.name ?? "").trim();
        if (!rawName) {
          return {
            content: [{ type: "text", text: "Parameter 'name' is required." }],
            isError: true,
          };
        }
        const includeScript = Boolean(args.includeScript);
        const loaded = loadModularSkill(rawName, {
          cwd: options.cwd,
          includeScript,
        });
        return textResult({
          source: loaded.source,
          skill: loaded.entry,
          markdown: loaded.content,
          scriptPath: loaded.scriptPath,
          ...(includeScript ? { scriptSource: loaded.scriptSource } : {}),
        });
      }

      default:
        return {
          content: [{ type: "text", text: `Unknown tool: ${toolName}` }],
          isError: true,
        };
    }
  };

  const handleMessage = async (msg: JsonRpcRequest): Promise<void> => {
    const hasId = msg.id !== undefined && msg.id !== null;
    if (!msg.method) {
      if (hasId) {
        writeResponse(framing, {
          jsonrpc: "2.0",
          id: msg.id,
          error: { code: -32600, message: "Invalid Request: missing method" },
        });
      }
      return;
    }

    // Notifications require no response
    if (!hasId || msg.method === "notifications/initialized") {
      return;
    }

    try {
      switch (msg.method) {
        case "initialize":
          writeResponse(framing, {
            jsonrpc: "2.0",
            id: msg.id,
            result: {
              protocolVersion: MCP_PROTOCOL_VERSION,
              capabilities: {
                tools: {},
                resources: {},
              },
              serverInfo: SERVER_INFO,
            },
          });
          return;

        case "ping":
          writeResponse(framing, {
            jsonrpc: "2.0",
            id: msg.id,
            result: {},
          });
          return;

        case "tools/list":
          writeResponse(framing, {
            jsonrpc: "2.0",
            id: msg.id,
            result: { tools: MCP_TOOLS },
          });
          return;

        case "tools/call": {
          const toolName = String(msg.params?.name ?? "");
          const toolArgs =
            msg.params?.arguments && typeof msg.params.arguments === "object"
              ? (msg.params.arguments as Record<string, unknown>)
              : {};
          try {
            const result = await handleToolCall(toolName, toolArgs);
            writeResponse(framing, {
              jsonrpc: "2.0",
              id: msg.id,
              result,
            });
          } catch (toolError) {
            const message =
              toolError instanceof Error ? toolError.message : String(toolError);
            writeResponse(framing, {
              jsonrpc: "2.0",
              id: msg.id,
              result: {
                content: [{ type: "text", text: `Error: ${message}` }],
                isError: true,
              },
            });
          }
          return;
        }

        case "resources/list":
          writeResponse(framing, {
            jsonrpc: "2.0",
            id: msg.id,
            result: { resources: MCP_RESOURCES },
          });
          return;

        case "resources/read": {
          const uri = String(msg.params?.uri ?? "");
          if (uri === "nibble://llms.txt") {
            const text = await loadLlmsText(registrySource);
            writeResponse(framing, {
              jsonrpc: "2.0",
              id: msg.id,
              result: {
                contents: [{ uri, mimeType: "text/markdown", text }],
              },
            });
            return;
          }
          if (uri === "nibble://registry.json") {
            const { index } = await loadRegistryIndex(registrySource);
            writeResponse(framing, {
              jsonrpc: "2.0",
              id: msg.id,
              result: {
                contents: [
                  {
                    uri,
                    mimeType: "application/json",
                    text: JSON.stringify(index, null, 2),
                  },
                ],
              },
            });
            return;
          }
          if (uri === "nibble://skills/SKILL.md") {
            const skill = loadSkillFile("SKILL.md", {
              cwd: options.cwd,
              registry: registrySource,
            });
            writeResponse(framing, {
              jsonrpc: "2.0",
              id: msg.id,
              result: {
                contents: [{ uri, mimeType: "text/markdown", text: skill.content }],
              },
            });
            return;
          }
          writeResponse(framing, {
            jsonrpc: "2.0",
            id: msg.id,
            error: { code: -32002, message: `Resource not found: ${uri}` },
          });
          return;
        }

        default:
          writeResponse(framing, {
            jsonrpc: "2.0",
            id: msg.id,
            error: { code: -32601, message: `Method not found: ${msg.method}` },
          });
          return;
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      writeResponse(framing, {
        jsonrpc: "2.0",
        id: msg.id,
        error: { code: -32603, message },
      });
    }
  };

  let buffer: Buffer = Buffer.alloc(0);
  let queue: Promise<void> = Promise.resolve();

  const enqueue = (rawJson: string): void => {
    const trimmed = rawJson.trim();
    if (!trimmed) return;
    let parsed: JsonRpcRequest;
    try {
      parsed = JSON.parse(trimmed) as JsonRpcRequest;
    } catch {
      writeResponse(framing, {
        jsonrpc: "2.0",
        id: null,
        error: { code: -32700, message: "Parse error" },
      });
      return;
    }
    queue = queue.then(() => handleMessage(parsed));
  };

  const drainBuffer = (): void => {
    while (buffer.length > 0) {
      const preview = buffer.subarray(0, Math.min(buffer.length, 32)).toString("ascii");

      // Handle LSP / Content-Length header framing
      if (/^Content-Length:/i.test(preview)) {
        const headerEndCrlf = buffer.indexOf("\r\n\r\n");
        const headerEndLf = buffer.indexOf("\n\n");
        let headerEnd = -1;
        let sepLen = 0;

        if (headerEndCrlf !== -1 && (headerEndLf === -1 || headerEndCrlf < headerEndLf)) {
          headerEnd = headerEndCrlf;
          sepLen = 4;
        } else if (headerEndLf !== -1) {
          headerEnd = headerEndLf;
          sepLen = 2;
        }

        if (headerEnd === -1) return;

        const headerText = buffer.subarray(0, headerEnd).toString("ascii");
        const match = /Content-Length:\s*(\d+)/i.exec(headerText);
        if (!match) {
          buffer = buffer.subarray(headerEnd + sepLen);
          continue;
        }
        const contentLen = Number.parseInt(match[1], 10);
        const bodyStart = headerEnd + sepLen;
        if (buffer.length < bodyStart + contentLen) return;

        framing = "content-length";
        const body = buffer.subarray(bodyStart, bodyStart + contentLen).toString("utf8");
        buffer = buffer.subarray(bodyStart + contentLen);
        enqueue(body);
        continue;
      }

      // Skip leading blank CR/LF bytes
      if (buffer[0] === 0x0a || buffer[0] === 0x0d) {
        buffer = buffer.subarray(1);
        continue;
      }

      // Handle NDJSON line-delimited framing
      const newlineIdx = buffer.indexOf(0x0a);
      if (newlineIdx === -1) return;

      framing = "ndjson";
      const line = buffer.subarray(0, newlineIdx).toString("utf8");
      buffer = buffer.subarray(newlineIdx + 1);
      enqueue(line);
    }
  };

  await new Promise<void>((resolve) => {
    process.stdin.on("data", (chunk: Buffer | string) => {
      const next = typeof chunk === "string" ? Buffer.from(chunk, "utf8") : chunk;
      buffer = Buffer.concat([buffer, next]);
      drainBuffer();
    });

    process.stdin.on("end", () => {
      if (buffer.length > 0) {
        const trailing = buffer.toString("utf8").trim();
        buffer = Buffer.alloc(0);
        if (trailing && !/^Content-Length:/i.test(trailing)) {
          enqueue(trailing);
        }
      }
      queue.finally(() => resolve());
    });

    process.stdin.resume();
  });
}
