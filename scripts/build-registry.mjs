#!/usr/bin/env node
/**
 * Nibble UI Registry, llms.txt & CLI Bundle Snapshot Generator (v0.14.0)
 *
 * Scans packages/ui/src/components/*.tsx and packages/ui/src/blocks/*.tsx for @registry
 * JSDoc pragmas, combines them with core base items (nibble-styles, nibble-provider,
 * pixel-icons), rewrites all TS/TSX relative imports to shadcn @/ aliases, converts all
 * registryDependencies to full HTTPS URLs, infers npm dependencies, and emits:
 *   - apps/web/public/r/*.json & registry.json
 *   - apps/web/public/llms.txt
 *   - packages/cli/src/generated/bundle-snapshot.ts (offline/standalone CLI & MCP data)
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "..");
const UI_SRC = path.join(ROOT, "packages", "ui", "src");
const SKILLS_SRC = path.join(ROOT, "skills");
const PUBLIC_DIR = path.join(ROOT, "apps", "web", "public");
const REGISTRY_DIR = path.join(PUBLIC_DIR, "r");
const CLI_SNAPSHOT_PATH = path.join(
  ROOT,
  "packages",
  "cli",
  "src",
  "generated",
  "bundle-snapshot.ts",
);

const ROOT_PKG = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8"));
const VERSION = ROOT_PKG.version || "0.14.0";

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

function toRegistryDepUrl(dep) {
  const clean = dep.trim();
  if (!clean) return "";
  if (clean.startsWith("http://") || clean.startsWith("https://")) return clean;
  const slug = clean.replace(/^@nibble-ui\//, "").replace(/\.json$/, "");
  return `${DEFAULT_BASE_URL}/r/${slug}.json`;
}

/**
 * Rewrite all relative TS/TSX module imports into standard shadcn @/ alias imports:
 *  - ../lib/* or ./lib-sibling -> @/lib/nibble/*
 *  - ../provider/NibbleProvider -> @/components/ui/nibble/nibble-provider
 *  - ../icons/PixelIcon -> @/components/ui/nibble/icons/PixelIcon
 *  - ../icons or ../icons/index -> @/components/ui/nibble/icons
 *  - ../components/<x>, ../blocks/<x>, ./<sibling> -> @/components/ui/nibble/<x>
 */
function rewriteImportsForRegistry(content, relPath) {
  const isLib = relPath.startsWith("lib/");
  const isIcons = relPath.startsWith("icons/");

  return content.replace(
    /((?:from|import)\s+["'])(\.[^"']+)(["'])/g,
    (_full, prefix, spec, suffix) => {
      let target = spec;
      if (spec.startsWith("../lib/")) {
        target = `@/lib/nibble/${spec.slice("../lib/".length).replace(/\.(ts|tsx)$/, "")}`;
      } else if (spec.startsWith("../provider/NibbleProvider")) {
        target = "@/components/ui/nibble/nibble-provider";
      } else if (spec.startsWith("../icons/PixelIcon")) {
        target = "@/components/ui/nibble/icons/PixelIcon";
      } else if (spec === "../icons" || spec === "../icons/index") {
        target = "@/components/ui/nibble/icons";
      } else if (spec.startsWith("../components/")) {
        const mod = spec.slice("../components/".length).replace(/\.(ts|tsx)$/, "");
        target = `@/components/ui/nibble/${mod}`;
      } else if (spec.startsWith("../blocks/")) {
        const mod = spec.slice("../blocks/".length).replace(/\.(ts|tsx)$/, "");
        target = `@/components/ui/nibble/${mod}`;
      } else if (spec.startsWith("./")) {
        const mod = spec.slice(2).replace(/\.(ts|tsx)$/, "");
        if (isLib) {
          target = `@/lib/nibble/${mod}`;
        } else if (isIcons) {
          target = `@/components/ui/nibble/icons/${mod}`;
        } else {
          target = `@/components/ui/nibble/${mod}`;
        }
      }
      return `${prefix}${target}${suffix}`;
    },
  );
}

function inferNpmDeps(content, declared) {
  const deps = new Set(declared);
  if (/from\s+["']@base-ui\/react(?:\/[^"']*)?["']/.test(content)) {
    deps.add("@base-ui/react");
  }
  if (/from\s+["']class-variance-authority["']/.test(content)) {
    deps.add("class-variance-authority");
  }
  if (/from\s+["']clsx["']/.test(content)) {
    deps.add("clsx");
  }
  if (/from\s+["']tailwind-merge["']/.test(content)) {
    deps.add("tailwind-merge");
  }
  return Array.from(deps).sort();
}

function buildStemToSlugMap() {
  const map = new Map();
  for (const subdir of ["components", "blocks"]) {
    const dir = path.join(UI_SRC, subdir);
    if (!fs.existsSync(dir)) continue;
    for (const file of fs.readdirSync(dir)) {
      if (
        !file.endsWith(".tsx") ||
        file.endsWith(".test.tsx") ||
        file.endsWith(".spec.tsx") ||
        file === "index.tsx"
      ) {
        continue;
      }
      const content = fs.readFileSync(path.join(dir, file), "utf8");
      const pragma = parseRegistryPragma(content);
      if (pragma?.name) {
        map.set(file.replace(/\.tsx$/, ""), pragma.name);
      }
    }
  }
  return map;
}

const STEM_TO_SLUG = buildStemToSlugMap();

function inferRegistryDeps(content, declared, selfName) {
  const slugs = new Set(
    declared
      .map((d) =>
        d
          .trim()
          .replace(/^https?:\/\/[^/]+(?:\/[^/]+)*\/r\//, "")
          .replace(/^@nibble-ui\//, "")
          .replace(/\.json$/, ""),
      )
      .filter(Boolean),
  );

  const importRe = /(?:from|import)\s+["'](\.[^"']+)["']/g;
  let match;
  while ((match = importRe.exec(content)) !== null) {
    const spec = match[1];
    if (spec.startsWith("../lib/") || spec.startsWith("../provider/")) {
      slugs.add("nibble-provider");
    } else if (spec.startsWith("../icons")) {
      slugs.add("pixel-icons");
    } else if (spec.startsWith("../components/")) {
      const stem = spec.slice("../components/".length).split("/")[0].replace(/\.(ts|tsx)$/, "");
      if (stem && stem !== "index") {
        slugs.add(STEM_TO_SLUG.get(stem) ?? stem);
      }
    } else if (spec.startsWith("../blocks/")) {
      const stem = spec.slice("../blocks/".length).split("/")[0].replace(/\.(ts|tsx)$/, "");
      if (stem && stem !== "index") {
        slugs.add(STEM_TO_SLUG.get(stem) ?? stem);
      }
    } else if (spec.startsWith("./") && !spec.endsWith("/index")) {
      const stem = spec.slice(2).split("/")[0].replace(/\.(ts|tsx)$/, "");
      if (stem && stem !== "index") {
        slugs.add(STEM_TO_SLUG.get(stem) ?? stem);
      }
    }
  }

  slugs.delete(selfName);
  return Array.from(slugs)
    .sort()
    .map((slug) => toRegistryDepUrl(slug));
}

function collectBaseItems() {
  const themeNames = ["8bit", "gameboy", "rpg", "win98", "neo"];
  const styleFiles = [
    "styles/tokens.css",
    ...themeNames.map((t) => `styles/themes/${t}.css`),
    "styles/index.css",
  ].map((relPath) => {
    let content = readUiFile(relPath);
    if (relPath === "styles/index.css") {
      // Installed at src/styles/nibble/index.css -> scan src/
      content = content.replace('@source "../";', '@source "../../";');
    }
    return {
      path: `nibble-ui/${relPath}`,
      type: "registry:file",
      target: `src/styles/nibble/${relPath.slice("styles/".length)}`,
      content,
    };
  });

  const providerFiles = [
    { relPath: "lib/types.ts", type: "registry:lib", target: "src/lib/nibble/types.ts" },
    { relPath: "lib/cn.ts", type: "registry:lib", target: "src/lib/nibble/cn.ts" },
    { relPath: "lib/sound.ts", type: "registry:lib", target: "src/lib/nibble/sound.ts" },
    {
      relPath: "lib/pixel-engine.ts",
      type: "registry:lib",
      target: "src/lib/nibble/pixel-engine.ts",
    },
    {
      relPath: "lib/pixel-stamps.ts",
      type: "registry:lib",
      target: "src/lib/nibble/pixel-stamps.ts",
    },
    {
      relPath: "lib/pixel-stamps-nature.ts",
      type: "registry:lib",
      target: "src/lib/nibble/pixel-stamps-nature.ts",
    },
    {
      relPath: "lib/pixel-stamps-aquatic.ts",
      type: "registry:lib",
      target: "src/lib/nibble/pixel-stamps-aquatic.ts",
    },
    {
      relPath: "lib/use-viewport-animation.ts",
      type: "registry:lib",
      target: "src/lib/nibble/use-viewport-animation.ts",
    },
    {
      relPath: "provider/NibbleProvider.tsx",
      type: "registry:ui",
      target: "src/components/ui/nibble/nibble-provider.tsx",
    },
  ].map(({ relPath, type, target }) => ({
    path: `nibble-ui/${relPath}`,
    type,
    target,
    content: rewriteImportsForRegistry(readUiFile(relPath), relPath),
  }));

  const iconFiles = ["icons/PixelIcon.tsx", "icons/index.ts"].map((relPath) => ({
    path: `nibble-ui/${relPath}`,
    type: "registry:ui",
    target: `src/components/ui/nibble/${relPath}`,
    content: rewriteImportsForRegistry(readUiFile(relPath), relPath),
  }));

  return [
    {
      $schema: ITEM_SCHEMA,
      name: "nibble-styles",
      type: "registry:style",
      title: "Nibble Styles & Themes",
      description:
        "Core --nb-* CSS tokens, 4 micro-pixel densities, PixelCursor, pixel primitives (.nb-surface, .nb-frame, .nb-inset, .nb-interactive, .nb-titlebar), CRT overlay, and all 5 pixel themes (8bit, gameboy, rpg, win98, neo) in Light & Dark modes.",
      dependencies: [],
      registryDependencies: [],
      files: styleFiles,
      docs: 'Import "@/styles/nibble/index.css" once in your root entry (e.g. src/main.tsx or src/index.css).',
    },
    {
      $schema: ITEM_SCHEMA,
      name: "nibble-provider",
      type: "registry:ui",
      title: "NibbleProvider & Audio Synth",
      description:
        "Context provider for switching 5 pixel themes, light/dark modes, 4 densities, pixel cursor, OS prefers-reduced-motion sync, root or scoped preview stages (target='self'), CRT scanlines, and optional SSR-safe 8-bit Web Audio synth.",
      dependencies: ["clsx", "tailwind-merge"],
      registryDependencies: [toRegistryDepUrl("nibble-styles")],
      files: providerFiles,
      docs: 'Wrap your app in <NibbleProvider defaultTheme="8bit" defaultMode="light"> from "@/components/ui/nibble/nibble-provider".',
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
      docs: 'Import any icon from "@/components/ui/nibble/icons" (e.g. HeartIcon, SwordIcon, TerminalIcon).',
    },
  ];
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
    const rawContent = fs.readFileSync(fullPath, "utf8");
    const pragma = parseRegistryPragma(rawContent);
    if (!pragma) {
      console.warn(`[build-registry] Skipping ${subdir}/${file}: missing @registry pragma`);
      continue;
    }

    const type = toRegistryType(pragma.type || defaultType);
    const registryDependencies = inferRegistryDeps(
      rawContent,
      splitCsv(pragma.registryDependencies),
      pragma.name,
    );
    const dependencies = inferNpmDeps(rawContent, splitCsv(pragma.dependencies));
    const rewrittenContent = rewriteImportsForRegistry(rawContent, `${subdir}/${file}`);
    const stem = file.replace(/\.tsx$/, "");

    items.push({
      $schema: ITEM_SCHEMA,
      name: pragma.name,
      type,
      title: pragma.title || pragma.name,
      description: pragma.description || "",
      dependencies,
      registryDependencies,
      files: [
        {
          path: `nibble-ui/${subdir}/${file}`,
          type,
          target: `src/components/ui/nibble/${file}`,
          content: rewrittenContent,
        },
      ],
      docs: `Import from "@/components/ui/nibble/${stem}" — live docs: ${DEFAULT_BASE_URL}/docs/components/${pragma.name}`,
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

  return `# Nibble UI (v${VERSION})

> Multi-era pixel component library for React 19 & Tailwind CSS v4. One unified API that transforms across 5 iconic pixel eras (\`8bit\`, \`gameboy\`, \`rpg\`, \`win98\`, \`neo\`) in both Light and Dark modes, with 4 micro-pixel densities, optional PixelCursor, CRT curvature/scanlines, 8-bit Web Audio FX, and ${PIXEL_ICON_COUNT} crisp 16×16 pixel SVG icons.

## Installation

### Option 1: shadcn CLI Registry JSON (Recommended — works immediately today)
Every item is published as shadcn-compatible JSON with full HTTPS \`registryDependencies\` and clean \`@/\` aliases at \`${DEFAULT_BASE_URL}/r/{name}.json\`:

\`\`\`bash
npx shadcn@latest add ${DEFAULT_BASE_URL}/r/nibble-provider.json
npx shadcn@latest add ${DEFAULT_BASE_URL}/r/button.json ${DEFAULT_BASE_URL}/r/rpg-dialog.json
\`\`\`

Import \`"@/styles/nibble/index.css"\` once in your entry file and wrap your app in \`<NibbleProvider>\`:

\`\`\`tsx
import "@/styles/nibble/index.css";
import { NibbleProvider } from "@/components/ui/nibble/nibble-provider";
import { Button } from "@/components/ui/nibble/button";
import { HeartIcon } from "@/components/ui/nibble/icons";

export function App() {
  return (
    <NibbleProvider defaultTheme="8bit" defaultMode="light">
      <Button>
        <HeartIcon size={16} /> Ready Player One
      </Button>
    </NibbleProvider>
  );
}
\`\`\`

### Option 2: Nibble UI CLI (from local workspace or GitHub)
\`\`\`bash
node packages/cli/dist/index.js list
node packages/cli/dist/index.js add nibble-provider pixel-icons button rpg-dialog
node packages/cli/dist/index.js skill list
node packages/cli/dist/index.js mcp
\`\`\`

### Option 3: Standalone npm package (when published to npmjs.org)
\`\`\`bash
npm install nibble-ui
\`\`\`

## Themes & Attributes

Switch themes, modes, density, cursor, CRT, and reduced-motion state via \`<NibbleProvider>\` (\`target="root"\` or scoped \`target="self"\`):

- \`data-nibble-theme\`: \`"8bit"\` | \`"gameboy"\` | \`"rpg"\` | \`"win98"\` | \`"neo"\`
- \`data-nibble-mode\`: \`"light"\` | \`"dark"\`
- \`data-nibble-density\`: \`"micro"\` | \`"crisp"\` | \`"classic"\` | \`"chunky"\`
- \`data-nibble-cursor\`: \`"native"\` | \`"pixel"\`
- \`data-nibble-crt\`: \`"true"\` | \`"false"\`
- \`data-nibble-reduced-motion\`: \`"true"\` | \`"false"\` (synced automatically with OS \`prefers-reduced-motion\`)

### Themes
- **8bit** (NES / Arcade): stepped pixel corners, ink borders, 45° hard shadows, arcade accents
- **gameboy** (DMG-01): classic 4-shade olive LCD palette, subtle dot-matrix screen texture
- **rpg** (16-bit SNES / JRPG): double ornamental royal/gold frames, luminous FFVII-inspired menus, hard 2px text shadows
- **win98** (Retro OS 95/98): 3D outset/inset bevels, navy-to-blue gradient titlebars, OS window chimes
- **neo** (Modern Neo-Pixel): crisp 0px corners, clean 2px borders, high legibility for apps

### Core CSS Tokens
\`--nb-unit\`, \`--nb-px\`, \`--nb-bg\`, \`--nb-surface\`, \`--nb-surface-alt\`, \`--nb-fg\`, \`--nb-muted\`, \`--nb-border\`, \`--nb-accent\`, \`--nb-accent-fg\`, \`--nb-bevel-light\`, \`--nb-bevel-dark\`, \`--nb-shadow-color\`, \`--nb-danger\`, \`--nb-success\`, \`--nb-warning\`, \`--nb-info\`, \`--nb-font-display\`, \`--nb-font-body\`, \`--nb-font-mono\`.

### Shared Pixel Primitive Classes
- \`.nb-surface\`: themed panel background, border, and subtle surface treatment
- \`.nb-frame\` / \`.nb-box\`: signature era frame (stepped corners, double gold, 3D bevel, or hard shadow)
- \`.nb-inset\`: recessed surface for inputs, tracks, and terminal screens
- \`.nb-interactive\` / \`.nb-btn\`: hover/active mechanical pixel press behavior
- \`.nb-titlebar\`: themed window header bar
- \`[data-nibble-crt="true"]\`: non-interactive CRT scanline overlay

## Foundation Registry Items (${baseItems.length})
${formatList(baseItems)}

## Base Components (${uiItems.length})
${formatList(uiItems)}

## Signature Pixel Blocks (${blockItems.length})
${formatList(blockItems)}

## Full Registry Index
- Registry JSON: \`${DEFAULT_BASE_URL}/r/registry.json\`
- LLMs guide: \`${DEFAULT_BASE_URL}/llms.txt\`
- Releases: \`${DEFAULT_BASE_URL}/releases\`
`;
}

function generateCliBundleSnapshot(allItems) {
  const catalogPath = path.join(SKILLS_SRC, "catalog.json");
  const skillCatalog = fs.existsSync(catalogPath)
    ? JSON.parse(fs.readFileSync(catalogPath, "utf8"))
    : {
        version: "1.0.0",
        updated: "2026-12-29",
        repo: "trungtien-org/nibble-ui",
        total: 0,
        counts: { executable: 0, playbook: 0 },
        categories: [],
        skills: [],
      };

  const skillMarkdowns = {};
  const skillScripts = {};
  for (const skill of skillCatalog.skills ?? []) {
    const absSkill = path.resolve(ROOT, skill.path);
    if (fs.existsSync(absSkill)) {
      skillMarkdowns[skill.name] = fs.readFileSync(absSkill, "utf8");
    }
    if (skill.script) {
      const absScript = path.resolve(ROOT, skill.script);
      if (fs.existsSync(absScript)) {
        skillScripts[skill.name] = fs.readFileSync(absScript, "utf8");
      }
    }
  }

  const registrySummary = allItems.map(({ name, type, title, description }) => ({
    name,
    type,
    title,
    description,
  }));

  const tsContent = `/* eslint-disable */
// AUTO-GENERATED by scripts/build-registry.mjs — do not edit by hand.
// Embeds registry index & modular AI skill catalog so @nibble-ui/cli and MCP work
// 100% standalone from any working directory (including /tmp or global npx installs).

export const BUNDLED_VERSION = ${JSON.stringify(VERSION)} as const;

export const BUNDLED_REGISTRY_ITEMS = ${JSON.stringify(registrySummary, null, 2)} as const;

export const BUNDLED_SKILL_CATALOG = ${JSON.stringify(skillCatalog, null, 2)} as const;

export const BUNDLED_SKILL_MARKDOWNS: Record<string, string> = ${JSON.stringify(skillMarkdowns, null, 2)};

export const BUNDLED_SKILL_SCRIPTS: Record<string, string> = ${JSON.stringify(skillScripts, null, 2)};
`;

  fs.mkdirSync(path.dirname(CLI_SNAPSHOT_PATH), { recursive: true });
  fs.writeFileSync(CLI_SNAPSHOT_PATH, tsContent, "utf8");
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

  generateCliBundleSnapshot(allItems);

  console.log(
    `[build-registry] Generated ${allItems.length} registry items (${baseItems.length} base, ${componentItems.length} ui, ${blockItems.length} blocks), registry.json, llms.txt, and CLI bundle snapshot (v${VERSION})`,
  );
}

main();
