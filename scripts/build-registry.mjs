#!/usr/bin/env node
/**
 * Nibble UI Registry & llms.txt Generator
 *
 * Scans packages/ui/src/components/*.tsx and packages/ui/src/blocks/*.tsx for @registry
 * JSDoc pragmas, combines them with core base items (nibble-styles, nibble-provider,
 * pixel-icons), and emits shadcn-compatible JSON files plus llms.txt into apps/web/public/.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "..");
const UI_SRC = path.join(ROOT, "packages", "ui", "src");
const PUBLIC_DIR = path.join(ROOT, "apps", "web", "public");
const REGISTRY_DIR = path.join(PUBLIC_DIR, "r");

const ITEM_SCHEMA = "https://ui.shadcn.com/schema/registry-item.json";
const REGISTRY_SCHEMA = "https://ui.shadcn.com/schema/registry.json";

const DEFAULT_BASE_URL = (
  process.env.NIBBLE_REGISTRY_BASE_URL ||
  "https://trungtien-org.github.io/nibble-ui"
).replace(/\/+$/, "");

/**
 * Parses @registry pragma key="value" attributes from a source file's JSDoc block.
 */
function parseRegistryPragma(source) {
  const blockMatch = source.match(/\/\*\*[\s\S]*?@registry([\s\S]*?)\*\//);
  if (!blockMatch) return null;

  const body = blockMatch[1];
  const attrs = {};
  const attrRegex = /(\w+)\s*=\s*"([^"]*)"/g;
  let match;
  while ((match = attrRegex.exec(body)) !== null) {
    attrs[match[1]] = match[2].trim();
  }

  if (!attrs.name) return null;
  return attrs;
}

function splitCsv(value) {
  if (!value) return [];
  return value
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

function toRegistryType(rawType) {
  switch (rawType) {
    case "block":
      return "registry:block";
    case "style":
      return "registry:style";
    case "lib":
      return "registry:lib";
    case "ui":
    default:
      return "registry:ui";
  }
}

function toFileType(relPath, fallback) {
  if (relPath.endsWith(".css")) return "registry:file";
  if (relPath.startsWith("lib/")) return "registry:lib";
  return fallback;
}

function readUiFile(relPath) {
  const fullPath = path.join(UI_SRC, relPath);
  return fs.readFileSync(fullPath, "utf8");
}

function countPixelIcons() {
  const source = readUiFile("icons/PixelIcon.tsx");
  const mapMatch = source.match(
    /export const PIXEL_ICONS\s*=\s*\{([\s\S]*?)\}\s*as const;/,
  );
  if (!mapMatch) {
    throw new Error("Could not locate PIXEL_ICONS map in icons/PixelIcon.tsx");
  }
  const entries = mapMatch[1].match(/^\s*[A-Za-z0-9_]+Icon\s*(?::|,)/gm);
  return entries ? entries.length : 0;
}

const PIXEL_ICON_COUNT = countPixelIcons();

function collectBaseItems() {
  const themeNames = ["8bit", "gameboy", "rpg", "win98", "neo"];
  const styleFiles = [
    "styles/tokens.css",
    ...themeNames.map((t) => `styles/themes/${t}.css`),
    "styles/index.css",
  ].map((relPath) => ({
    path: `nibble-ui/${relPath}`,
    type: "registry:file",
    target: `src/${relPath}`,
    content: readUiFile(relPath),
  }));

  const providerFiles = [
    "lib/types.ts",
    "lib/cn.ts",
    "lib/sound.ts",
    "lib/pixel-engine.ts",
    "lib/pixel-stamps.ts",
    "lib/use-viewport-animation.ts",
    "provider/NibbleProvider.tsx",
  ].map((relPath) => ({
    path: `nibble-ui/${relPath}`,
    type: toFileType(relPath, "registry:ui"),
    content: readUiFile(relPath),
  }));

  const iconFiles = ["icons/PixelIcon.tsx", "icons/index.ts"].map((relPath) => ({
    path: `nibble-ui/${relPath}`,
    type: "registry:ui",
    content: readUiFile(relPath),
  }));

  return [
    {
      $schema: ITEM_SCHEMA,
      name: "nibble-styles",
      type: "registry:style",
      title: "Nibble Styles & Themes",
      description:
        "Core --nb-* CSS tokens, pixel primitives (.nb-surface, .nb-frame, .nb-inset, .nb-interactive, .nb-titlebar), CRT overlay, and all 5 pixel themes (8bit, gameboy, rpg, win98, neo) in Light & Dark modes.",
      dependencies: [],
      registryDependencies: [],
      files: styleFiles,
    },
    {
      $schema: ITEM_SCHEMA,
      name: "nibble-provider",
      type: "registry:ui",
      title: "NibbleProvider & Audio Synth",
      description:
        "Context provider for switching 5 pixel themes, light/dark modes, root or scoped preview stages (target='self'), CRT scanlines, and optional SSR-safe 8-bit Web Audio synth.",
      dependencies: ["clsx", "tailwind-merge"],
      registryDependencies: ["nibble-styles"],
      files: providerFiles,
    },
    {
      $schema: ITEM_SCHEMA,
      name: "pixel-icons",
      type: "registry:ui",
      title: `Pixel Icons (${PIXEL_ICON_COUNT} × 16x16)`,
      description: `${PIXEL_ICON_COUNT} hand-crafted crisp-edge 16x16 SVG pixel icons with PIXEL_ICONS map, PIXEL_ICON_NAMES array, and category metadata.`,
      dependencies: [],
      registryDependencies: [],
      files: iconFiles,
    },
  ];
}

function inferRegistryDeps(content, declared) {
  const deps = new Set(declared);
  const importRe = /(?:from|import)\s+["'](\.[^"']+)["']/g;
  let match;
  while ((match = importRe.exec(content)) !== null) {
    const spec = match[1];
    if (spec.startsWith("../lib/") || spec.startsWith("../provider/")) {
      deps.add("nibble-provider");
    } else if (spec.startsWith("../icons")) {
      deps.add("pixel-icons");
    } else if (spec.startsWith("../components/")) {
      const target = spec.slice("../components/".length).split("/")[0];
      if (target && target !== "index") {
        deps.add(target.replace(/\.(ts|tsx)$/, ""));
      }
    }
  }
  return Array.from(deps);
}

function scanDirectoryItems(subdir, defaultType) {
  const dir = path.join(UI_SRC, subdir);
  if (!fs.existsSync(dir)) return [];

  const entries = fs
    .readdirSync(dir)
    .filter(
      (file) =>
        file.endsWith(".tsx") &&
        !file.endsWith(".test.tsx") &&
        !file.endsWith(".spec.tsx") &&
        file !== "index.tsx",
    )
    .sort();

  const items = [];
  for (const file of entries) {
    const fullPath = path.join(dir, file);
    const content = fs.readFileSync(fullPath, "utf8");
    const pragma = parseRegistryPragma(content);
    if (!pragma) {
      console.warn(`[build-registry] Skipping ${subdir}/${file}: missing @registry pragma`);
      continue;
    }

    const type = toRegistryType(pragma.type || defaultType);
    const registryDependencies = inferRegistryDeps(
      content,
      splitCsv(pragma.registryDependencies),
    );
    items.push({
      $schema: ITEM_SCHEMA,
      name: pragma.name,
      type,
      title: pragma.title || pragma.name,
      description: pragma.description || "",
      dependencies: splitCsv(pragma.dependencies),
      registryDependencies,
      files: [
        {
          path: `nibble-ui/${subdir}/${file}`,
          type,
          content,
        },
      ],
    });
  }

  return items;
}

function generateLlmsTxt(items) {
  const baseItems = items.filter((item) =>
    ["nibble-styles", "nibble-provider", "pixel-icons"].includes(item.name),
  );
  const uiItems = items.filter(
    (item) =>
      item.type === "registry:ui" &&
      !["nibble-provider", "pixel-icons"].includes(item.name),
  );
  const blockItems = items.filter((item) => item.type === "registry:block");

  const formatList = (list) => {
    if (list.length === 0) return "- (none yet in this build)";
    return list
      .map(
        (item) =>
          `- **${item.title}** (\`${item.name}\`): ${item.description} — Registry: \`${DEFAULT_BASE_URL}/r/${item.name}.json\``,
      )
      .join("\n");
  };

  return `# Nibble UI

> Multi-era pixel component library for React 19 & Tailwind CSS v4. One unified API that transforms across 5 iconic pixel eras (\`8bit\`, \`gameboy\`, \`rpg\`, \`win98\`, \`neo\`) in both Light and Dark modes, with optional CRT scanlines, 8-bit Web Audio FX, and ${PIXEL_ICON_COUNT} crisp 16×16 pixel SVG icons.

## Installation

### Option 1: Standalone npm package (zero Tailwind config required)
\`\`\`bash
npm install nibble-ui
\`\`\`

\`\`\`tsx
import { NibbleProvider, HeartIcon, TerminalIcon } from "nibble-ui";
import "nibble-ui/styles.css";

export function App() {
  return (
    <NibbleProvider defaultTheme="8bit" defaultMode="light">
      <div className="nb-frame p-4">
        <HeartIcon size={20} /> Ready Player One
      </div>
    </NibbleProvider>
  );
}
\`\`\`

### Option 2: Nibble UI CLI
\`\`\`bash
npx @nibble-ui/cli init
npx @nibble-ui/cli add nibble-provider pixel-icons
npx @nibble-ui/cli list
\`\`\`

### Option 3: shadcn-compatible Registry JSON
Install any item from \`/r/{name}.json\`:
\`\`\`bash
npx shadcn@latest add ${DEFAULT_BASE_URL}/r/nibble-provider.json
\`\`\`

## Themes & Attributes

Switch themes and modes by setting HTML attributes (handled automatically by \`NibbleProvider\` with \`target="root"\` or scoped with \`target="self"\`):

- \`data-nibble-theme\`: \`"8bit"\` | \`"gameboy"\` | \`"rpg"\` | \`"win98"\` | \`"neo"\`
- \`data-nibble-mode\`: \`"light"\` | \`"dark"\`
- \`data-nibble-crt\`: \`"true"\` | \`"false"\`

### Themes
- **8bit** (NES / Arcade): stepped pixel corners, ink borders, 45° hard shadows, arcade accents
- **gameboy** (DMG-01): classic 4-shade olive LCD palette, subtle dot-matrix screen texture
- **rpg** (16-bit SNES / JRPG): double ornamental royal/gold frames, hard 2px text shadows
- **win98** (Retro OS 95/98): 3D outset/inset bevels, navy-to-blue gradient titlebars
- **neo** (Modern Neo-Pixel): crisp 0px corners, clean 2px borders, high legibility for apps

### Core CSS Tokens
\`--nb-unit\`, \`--nb-bg\`, \`--nb-surface\`, \`--nb-surface-alt\`, \`--nb-fg\`, \`--nb-muted\`, \`--nb-border\`, \`--nb-accent\`, \`--nb-accent-fg\`, \`--nb-bevel-light\`, \`--nb-bevel-dark\`, \`--nb-shadow-color\`, \`--nb-danger\`, \`--nb-success\`, \`--nb-warning\`, \`--nb-info\`, \`--nb-font-display\`, \`--nb-font-body\`, \`--nb-font-mono\`.

### Shared Pixel Primitive Classes
- \`.nb-surface\`: themed panel background, border, and subtle surface treatment
- \`.nb-frame\` / \`.nb-box\`: signature era frame (stepped corners, double gold, 3D bevel, or hard shadow)
- \`.nb-inset\`: recessed surface for inputs, tracks, and terminal screens
- \`.nb-interactive\` / \`.nb-btn\`: hover/active mechanical pixel press behavior
- \`.nb-titlebar\`: themed window header bar
- \`[data-nibble-crt="true"]\`: non-interactive CRT scanline overlay

## Foundation Registry Items
${formatList(baseItems)}

## Base Components
${formatList(uiItems)}

## Signature Pixel Blocks
${formatList(blockItems)}

## Full Registry Index
- Registry JSON: \`${DEFAULT_BASE_URL}/r/registry.json\`
- LLMs guide: \`${DEFAULT_BASE_URL}/llms.txt\`
`;
}

function main() {
  const baseItems = collectBaseItems();
  const componentItems = scanDirectoryItems("components", "ui");
  const blockItems = scanDirectoryItems("blocks", "block");
  const allItems = [...baseItems, ...componentItems, ...blockItems];

  // Clean and recreate output directory for deterministic builds
  fs.rmSync(REGISTRY_DIR, { recursive: true, force: true });
  fs.mkdirSync(REGISTRY_DIR, { recursive: true });

  for (const item of allItems) {
    const outPath = path.join(REGISTRY_DIR, `${item.name}.json`);
    fs.writeFileSync(outPath, `${JSON.stringify(item, null, 2)}\n`, "utf8");
  }

  const registryIndex = {
    $schema: REGISTRY_SCHEMA,
    name: "nibble-ui",
    homepage: DEFAULT_BASE_URL,
    items: allItems.map(({ $schema: _s, files, ...meta }) => ({
      ...meta,
      files: files.map(({ path: filePath, type, target }) => ({
        path: filePath,
        type,
        ...(target ? { target } : {}),
      })),
    })),
  };

  fs.writeFileSync(
    path.join(REGISTRY_DIR, "registry.json"),
    `${JSON.stringify(registryIndex, null, 2)}\n`,
    "utf8",
  );

  fs.writeFileSync(
    path.join(PUBLIC_DIR, "llms.txt"),
    generateLlmsTxt(allItems),
    "utf8",
  );

  console.log(
    `[build-registry] Generated ${allItems.length} registry items (${baseItems.length} base, ${componentItems.length} ui, ${blockItems.length} blocks), registry.json, and llms.txt`,
  );
}

main();
