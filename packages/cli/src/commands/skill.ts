import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  BUNDLED_SKILL_CATALOG,
  BUNDLED_SKILL_MARKDOWNS,
  BUNDLED_SKILL_SCRIPTS,
} from "../generated/bundle-snapshot";

export type SkillTopic =
  | "overview"
  | "bit-depth"
  | "animation-vfx"
  | "micro-pixel-engine"
  | "theming"
  | "mcp";

export interface SkillFileSpec {
  relPath: string;
  topic: SkillTopic;
  title: string;
}

export const SKILL_FILES: readonly SkillFileSpec[] = [
  {
    relPath: "SKILL.md",
    topic: "overview",
    title: "Nibble UI AI Skill Overview",
  },
  {
    relPath: "references/pixel-art-8-16-32bit.md",
    topic: "bit-depth",
    title: "Pixel Art Guide (8-bit, 16-bit & 32-bit)",
  },
  {
    relPath: "references/pixel-animation-vfx.md",
    topic: "animation-vfx",
    title: "Pixel Animation & Procedural VFX",
  },
  {
    relPath: "references/micro-pixel-engine.md",
    topic: "micro-pixel-engine",
    title: "Micro-Pixel Engine & @registry Authoring",
  },
  {
    relPath: "references/theming-and-components.md",
    topic: "theming",
    title: "Theming, Tokens & Component Catalog",
  },
  {
    relPath: "references/mcp-and-cli.md",
    topic: "mcp",
    title: "MCP Server & CLI Reference",
  },
];

export type SkillKind = "executable" | "playbook";

export interface ModularSkillEntry {
  name: string;
  slug: string;
  title: string;
  titleVi: string;
  summary: string;
  summaryVi: string;
  category: string;
  kind: SkillKind;
  featured: boolean;
  updated: string;
  path: string;
  script: string | null;
  scriptCommand: string | null;
  installCommand: string;
  tags: string[];
}

export interface SkillCatalog {
  version: string;
  updated: string;
  repo: string;
  total: number;
  counts: { executable: number; playbook: number };
  categories: Array<{ id: string; label: string; labelVi: string }>;
  skills: ModularSkillEntry[];
}

export interface SkillCommandOptions {
  registry: string;
  cwd: string;
  action?: string;
  skillArgs?: string[];
  out?: string;
  target?: string;
  install: boolean;
  claude: boolean;
  print: boolean;
  list: boolean;
  overwrite: boolean;
  format: "skill" | "llms";
}

function getModuleDir(): string {
  try {
    return path.dirname(fileURLToPath(import.meta.url));
  } catch {
    return process.cwd();
  }
}

export function findLocalSkillsDir(cwd: string = process.cwd()): string | null {
  const roots = [cwd, getModuleDir()];
  const visited = new Set<string>();

  for (const start of roots) {
    let current = path.resolve(start);
    for (let depth = 0; depth < 8; depth++) {
      if (visited.has(current)) break;
      visited.add(current);

      const candidate = path.join(current, "skills", "nibble-ui");
      if (fs.existsSync(path.join(candidate, "SKILL.md"))) {
        return candidate;
      }

      const parent = path.dirname(current);
      if (parent === current) break;
      current = parent;
    }
  }
  return null;
}

export function findSkillsRootDir(cwd: string = process.cwd()): string | null {
  const roots = [cwd, getModuleDir()];
  const visited = new Set<string>();

  for (const start of roots) {
    let current = path.resolve(start);
    for (let depth = 0; depth < 8; depth++) {
      if (visited.has(current)) break;
      visited.add(current);

      const candidate = path.join(current, "skills");
      if (fs.existsSync(path.join(candidate, "catalog.json"))) {
        return candidate;
      }

      const parent = path.dirname(current);
      if (parent === current) break;
      current = parent;
    }
  }
  return null;
}

export function normalizeSkillName(raw: string): string {
  const clean = raw.trim().toLowerCase().replace(/^\/+|\/+$/g, "");
  if (!clean) return "";
  return clean.startsWith("nbl-") ? clean : `nbl-${clean}`;
}

export function loadSkillCatalog(cwd: string = process.cwd()): {
  catalog: SkillCatalog;
  skillsRoot: string | null;
  repoRoot: string | null;
  source: "local" | "bundled";
} {
  const skillsRoot = findSkillsRootDir(cwd);
  if (skillsRoot) {
    const catalogPath = path.join(skillsRoot, "catalog.json");
    const catalog = JSON.parse(fs.readFileSync(catalogPath, "utf8")) as SkillCatalog;
    return {
      catalog,
      skillsRoot,
      repoRoot: path.dirname(skillsRoot),
      source: "local",
    };
  }
  return {
    catalog: BUNDLED_SKILL_CATALOG as unknown as SkillCatalog,
    skillsRoot: null,
    repoRoot: null,
    source: "bundled",
  };
}

export function filterModularSkills(
  catalog: SkillCatalog,
  filters: { kind?: string; category?: string; query?: string } = {},
): ModularSkillEntry[] {
  const kind = (filters.kind ?? "all").trim().toLowerCase();
  const category = (filters.category ?? "").trim().toLowerCase();
  const query = (filters.query ?? "").trim().toLowerCase();

  return catalog.skills.filter((skill) => {
    if (kind !== "all" && kind !== "" && skill.kind !== kind) return false;
    if (category && category !== "all" && skill.category.toLowerCase() !== category) {
      return false;
    }
    if (query) {
      const hay = [
        skill.name,
        skill.slug,
        skill.title,
        skill.titleVi,
        skill.summary,
        skill.summaryVi,
        skill.category,
        skill.kind,
        ...skill.tags,
      ]
        .join(" ")
        .toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });
}

export function loadModularSkill(
  rawName: string,
  options: { cwd?: string; includeScript?: boolean } = {},
): {
  entry: ModularSkillEntry;
  content: string;
  scriptPath: string | null;
  scriptSource: string | null;
  source: "local" | "bundled";
} {
  const { catalog, repoRoot, source } = loadSkillCatalog(options.cwd);
  const normalized = normalizeSkillName(rawName);
  const entry = catalog.skills.find(
    (item) => item.name === normalized || item.slug === rawName.trim().toLowerCase(),
  );
  if (!entry) {
    const valid = catalog.skills.map((s) => s.slug).join(", ");
    throw new Error(
      `Skill "${rawName}" not found.${valid ? ` Available skills: ${valid}` : ""}`,
    );
  }

  if (repoRoot) {
    const skillFilePath = path.resolve(repoRoot, entry.path);
    if (fs.existsSync(skillFilePath)) {
      const content = fs.readFileSync(skillFilePath, "utf8");
      let scriptSource: string | null = null;
      if (options.includeScript && entry.script) {
        const absScript = path.resolve(repoRoot, entry.script);
        if (fs.existsSync(absScript)) {
          scriptSource = fs.readFileSync(absScript, "utf8");
        }
      }
      return {
        entry,
        content,
        scriptPath: entry.script,
        scriptSource,
        source,
      };
    }
  }

  const bundledContent = BUNDLED_SKILL_MARKDOWNS[entry.name];
  if (!bundledContent) {
    throw new Error(`Skill content missing for "${entry.name}"`);
  }
  const bundledScript =
    options.includeScript && entry.script
      ? (BUNDLED_SKILL_SCRIPTS[entry.name] ?? null)
      : null;

  return {
    entry,
    content: bundledContent,
    scriptPath: entry.script,
    scriptSource: bundledScript,
    source: "bundled",
  };
}

export function findLocalRegistryDir(cwd: string = process.cwd()): string | null {
  const roots = [cwd, getModuleDir()];
  const visited = new Set<string>();

  for (const start of roots) {
    let current = path.resolve(start);
    for (let depth = 0; depth < 8; depth++) {
      if (visited.has(current)) break;
      visited.add(current);

      const candidate = path.join(current, "apps", "web", "public", "r");
      if (fs.existsSync(path.join(candidate, "registry.json"))) {
        return candidate;
      }

      const parent = path.dirname(current);
      if (parent === current) break;
      current = parent;
    }
  }
  return null;
}

function buildEmbeddedSkillFallback(relPath: string, registry: string): string {
  switch (relPath) {
    case "SKILL.md":
      return `---
name: nibble-ui
description: Multi-era pixel component library for React 19 and Tailwind CSS v4 (8bit, gameboy, rpg, win98, neo) in Light & Dark modes.
---

# Nibble UI — AI Agent Guide

Use **Nibble UI** to build React 19 + Tailwind CSS v4 interfaces that switch seamlessly across 5 pixel eras (\`8bit\`, \`gameboy\`, \`rpg\`, \`win98\`, \`neo\`) in both Light and Dark modes.

## Quick Setup
\`\`\`bash
npm install nibble-ui
\`\`\`
Or install registry items with the CLI:
\`\`\`bash
npx @nibble-ui/cli init
npx @nibble-ui/cli add nibble-styles nibble-provider pixel-icons
\`\`\`

## Provider, Density & Pixel Cursor
- Import \`"nibble-ui/styles.css"\` once at app root.
- Wrap your app in \`<NibbleProvider defaultTheme="8bit" defaultMode="light" defaultDensity="crisp" defaultCursor="pixel">\`.
- Attributes: \`data-nibble-theme\`, \`data-nibble-mode\`, \`data-nibble-density\`, \`data-nibble-cursor\`, \`data-nibble-crt\`.

## Core Rules
- Keep pixel art sharp: \`shape-rendering="crispEdges"\`, \`image-rendering: pixelated\`, \`ctx.imageSmoothingEnabled = false\`.
- Respect \`prefers-reduced-motion\`, hue-shift shadows/highlights, and use ordered Bayer 4x4 dithering.
- Use Nibble's 113 built-in 16x16 pixel icons instead of smooth vector icons.

## Registry
- Index: \`${registry}/registry.json\`
- Items: \`${registry}/{name}.json\`
- Built-in MCP server: \`npx @nibble-ui/cli mcp\`
`;
    case "references/pixel-art-8-16-32bit.md":
      return `# Pixel Art Guide: 8-bit, 16-bit & 32-bit

- Sprite grids: 16x16 (icons/items), 24x24 (compact props/flora), 32x32 (characters/portraits).
- Scene resolutions: 8bit (160x90), 16bit (320x180), 32bit (480x270).
- Shift shadows cooler and highlights warmer; avoid pure black outlines in 16-bit/32-bit scenes.
- Keep one consistent logical pixel scale per scene to prevent mixels.
`;
    case "references/pixel-animation-vfx.md":
      return `# Pixel Animation & Procedural VFX Guide

- Use \`requestAnimationFrame\` with cleanup and honor \`prefers-reduced-motion\`.
- Curated sky ramps: Dawn (\`#2c3063\` -> \`#fcd7b6\`), Morning Haze (\`#479be0\` -> \`#fce3f0\`), Midday, Dusk, Night.
- Procedural VFX pipeline: Source -> Distort -> Colorize -> Bloom -> Outline -> Posterize.
- Use deterministic seeded PRNG (Mulberry32) and export horizontal sprite-sheet PNGs with \`imageSmoothingEnabled = false\`.
`;
    case "references/micro-pixel-engine.md":
      return `# Micro-Pixel Engine & Authoring @registry Components

- Pure TS utilities in \`pixel-engine.ts\`: \`BAYER_2X2\`, \`BAYER_4X4\`, \`BIT_DEPTH_RESOLUTIONS\`, \`ditherMatrixAt\`, \`drawDitherBand\`, \`parsePixelGrid\`, \`mergePixelLayers\`, \`pixelsToSvgPaths\`, \`generateDitherSvgDataUri\`.
- React primitives: \`PixelSprite\`, \`PixelDither\`, \`PixelFrame\`.
- Add \`@registry\` JSDoc pragmas to components/blocks and run \`npm run build:registry\`.
`;
    case "references/theming-and-components.md":
      return `# Theming, Tokens & Component Catalog

- Themes: \`8bit\`, \`gameboy\`, \`rpg\`, \`win98\`, \`neo\` x Light/Dark.
- Densities: \`micro\` (1px), \`crisp\` (2px), \`classic\` (3px), \`chunky\` (4px).
- Cursor modes: \`native\`, \`pixel\` (arrow, pointer, text, wait, crosshair, not-allowed).
- 11 Web Audio cues: \`click\`, \`confirm\`, \`toggle\`, \`error\`, \`blip\`, \`hover\`, \`open\`, \`close\`, \`success\`, \`levelup\`, \`equip\`.
- Signature blocks: \`pixel-window\`, \`rpg-dialog\`, \`stat-bar\`, \`retro-terminal\`, \`pixel-scene\`, \`pixel-flora\`, \`pixel-world\`, \`pixel-scenic-footer\`, \`ai-agent\`.
`;
    case "references/mcp-and-cli.md":
      return `# MCP Server & CLI Reference

- CLI: \`init\`, \`list\`, \`add\`, \`skill [--install|--target|--claude|--print|--list]\`, \`mcp\`.
- MCP config: \`{ "command": "npx", "args": ["-y", "@nibble-ui/cli", "mcp"] }\`.
- Tools: \`list_components\`, \`search_components\`, \`get_component\`, \`list_themes_and_tokens\`, \`get_pixel_art_guide\`, \`generate_pixel_vfx_spec\`, \`list_skills\`, \`get_skill\`.
- Resources: \`nibble://llms.txt\`, \`nibble://registry.json\`, \`nibble://skills/SKILL.md\`.
`;
    default:
      return `# Nibble UI Skill\n\nRegistry: ${registry}/registry.json\n`;
  }
}

export function loadSkillFile(
  relPath: string,
  options: { cwd?: string; registry?: string } = {},
): { content: string; source: "local" | "embedded"; fullPath?: string } {
  const skillsDir = findLocalSkillsDir(options.cwd);
  if (skillsDir) {
    const candidate = path.resolve(skillsDir, relPath);
    const relative = path.relative(skillsDir, candidate);
    if (!relative.startsWith("..") && !path.isAbsolute(relative) && fs.existsSync(candidate)) {
      return {
        content: fs.readFileSync(candidate, "utf8"),
        source: "local",
        fullPath: candidate,
      };
    }
  }
  return {
    content: buildEmbeddedSkillFallback(
      relPath,
      options.registry ?? "https://trungtien-org.github.io/nibble-ui/r",
    ),
    source: "embedded",
  };
}

export function loadSkillByTopic(
  topic: SkillTopic = "overview",
  options: { cwd?: string; registry?: string } = {},
): { spec: SkillFileSpec; content: string; source: "local" | "embedded" } {
  const spec = SKILL_FILES.find((item) => item.topic === topic) ?? SKILL_FILES[0];
  const loaded = loadSkillFile(spec.relPath, options);
  return { spec, content: loaded.content, source: loaded.source };
}

function resolveSafeOutputPath(cwd: string, targetRel: string): string {
  const resolvedCwd = path.resolve(cwd);
  const resolvedOut = path.resolve(resolvedCwd, targetRel);
  const relative = path.relative(resolvedCwd, resolvedOut);
  if (relative.startsWith("..") || path.isAbsolute(relative)) {
    throw new Error(`Refusing to write outside project root: ${targetRel}`);
  }
  return resolvedOut;
}

function isRemoteRegistry(registry: string): boolean {
  return registry.startsWith("http://") || registry.startsWith("https://");
}

async function fetchTextIfAvailable(
  registry: string,
  filename: string,
): Promise<string | null> {
  try {
    if (!isRemoteRegistry(registry)) {
      const candidate = path.resolve(registry, filename);
      if (fs.existsSync(candidate)) {
        return fs.readFileSync(candidate, "utf8");
      }
      return null;
    }
    const url = `${registry.replace(/\/+$/, "")}/${filename}`;
    const response = await fetch(url);
    if (!response.ok) return null;
    return await response.text();
  } catch {
    return null;
  }
}

function printModularSkillsList(cwd: string): void {
  const { catalog, skillsRoot } = loadSkillCatalog(cwd);
  if (catalog.skills.length === 0) {
    console.log("\nModular nbl-* skills: (catalog.json not found locally)");
    return;
  }
  const sourceLabel = skillsRoot ?? "embedded";
  console.log(
    `\nNibble UI Modular Skills (${sourceLabel}) — ${catalog.total} skills (${catalog.counts.executable} executable, ${catalog.counts.playbook} playbook):`,
  );
  for (const skill of catalog.skills) {
    const badge = skill.kind === "executable" ? "[executable]" : "[playbook]  ";
    console.log(
      `  - ${skill.name.padEnd(25)} ${badge} ${skill.title} (${skill.category})`,
    );
  }
  console.log(
    "\nInstall: nibble-ui skill add all | nibble-ui skill add <slug...> [--claude | --target <dir>]",
  );
}

function handleSkillAdd(options: SkillCommandOptions): void {
  const requested = (options.skillArgs ?? []).map((s) => s.trim()).filter(Boolean);
  if (requested.length === 0) {
    console.error(
      "Usage: nibble-ui skill add <all|slug...> [--claude | --target <dir>] [--cwd <dir>] [-o]",
    );
    process.exitCode = 1;
    return;
  }

  const { catalog, repoRoot } = loadSkillCatalog(options.cwd);
  if (catalog.skills.length === 0) {
    throw new Error(
      "Modular skills catalog is unavailable.",
    );
  }

  let selected: ModularSkillEntry[];
  if (requested.some((r) => r.toLowerCase() === "all")) {
    selected = catalog.skills;
  } else {
    const unique = new Map<string, ModularSkillEntry>();
    for (const raw of requested) {
      const normalized = normalizeSkillName(raw);
      const match = catalog.skills.find(
        (s) => s.name === normalized || s.slug === raw.toLowerCase(),
      );
      if (!match) {
        const valid = catalog.skills.map((s) => s.slug).join(", ");
        throw new Error(`Unknown skill "${raw}". Valid slugs: ${valid}`);
      }
      unique.set(match.name, match);
    }
    selected = Array.from(unique.values());
  }

  const defaultBaseRel = options.claude ? ".claude/skills" : ".agents/skills";
  const targetBaseDir = options.target
    ? path.isAbsolute(options.target)
      ? path.resolve(options.target)
      : path.resolve(options.cwd, options.target)
    : path.resolve(options.cwd, defaultBaseRel);

  let filesWritten = 0;
  let filesSkipped = 0;
  let scriptsInstalled = 0;

  for (const skill of selected) {
    const destSkillDir = path.join(targetBaseDir, skill.name);
    const destSkillPath = path.join(destSkillDir, "SKILL.md");

    if (fs.existsSync(destSkillPath) && !options.overwrite) {
      console.log(
        `[nibble-ui] Skipped existing ${destSkillPath} (use --overwrite / -o to replace)`,
      );
      filesSkipped += 1;
    } else {
      fs.mkdirSync(destSkillDir, { recursive: true });
      const srcSkillPath = repoRoot ? path.resolve(repoRoot, skill.path) : null;
      if (srcSkillPath && fs.existsSync(srcSkillPath)) {
        fs.copyFileSync(srcSkillPath, destSkillPath);
      } else if (BUNDLED_SKILL_MARKDOWNS[skill.name]) {
        fs.writeFileSync(destSkillPath, BUNDLED_SKILL_MARKDOWNS[skill.name], "utf8");
      } else {
        throw new Error(`Skill source missing for ${skill.name}`);
      }
      filesWritten += 1;
    }

    if (skill.script) {
      const scriptFileName = path.basename(skill.script);
      const destScriptDir = path.join(destSkillDir, "scripts");
      const destScriptPath = path.join(destScriptDir, scriptFileName);
      const srcScriptPath = repoRoot ? path.resolve(repoRoot, skill.script) : null;
      const hasLocalScript = Boolean(srcScriptPath && fs.existsSync(srcScriptPath));
      const bundledScript = BUNDLED_SKILL_SCRIPTS[skill.name];

      if (hasLocalScript || bundledScript) {
        if (fs.existsSync(destScriptPath) && !options.overwrite) {
          console.log(
            `[nibble-ui] Skipped existing ${destScriptPath} (use --overwrite / -o to replace)`,
          );
          filesSkipped += 1;
        } else {
          fs.mkdirSync(destScriptDir, { recursive: true });
          if (hasLocalScript && srcScriptPath) {
            fs.copyFileSync(srcScriptPath, destScriptPath);
          } else if (bundledScript) {
            fs.writeFileSync(destScriptPath, bundledScript, "utf8");
          }
          filesWritten += 1;
          scriptsInstalled += 1;
        }
      }
    }
  }

  console.log(
    `[nibble-ui] Installed ${selected.length} modular skill(s) (${filesWritten} written, ${filesSkipped} skipped, ${scriptsInstalled} executable script(s)) at ${targetBaseDir}`,
  );
}

export async function handleSkillCommand(options: SkillCommandOptions): Promise<void> {
  const action = (options.action ?? "").trim().toLowerCase();

  if (action === "add") {
    handleSkillAdd(options);
    return;
  }

  if (action === "list") {
    printModularSkillsList(options.cwd);
    return;
  }

  if (action && action !== "install") {
    throw new Error(
      `Unknown skill subcommand "${options.action}". Expected "add", "list", or flags (--install, --list, --print).`,
    );
  }

  if (options.list) {
    const skillsDir = findLocalSkillsDir(options.cwd);
    const sourceLabel = skillsDir ?? "embedded bundle";
    console.log(`Nibble UI AI Skill Pack (${sourceLabel}) — ${SKILL_FILES.length} files:`);
    for (const file of SKILL_FILES) {
      const loaded = loadSkillFile(file.relPath, {
        cwd: options.cwd,
        registry: options.registry,
      });
      console.log(
        `  - ${file.relPath.padEnd(42)} [${file.topic}] ${file.title} (${loaded.content.length} bytes)`,
      );
    }
    printModularSkillsList(options.cwd);
    return;
  }

  if (options.format === "llms") {
    const fetched = await fetchTextIfAvailable(options.registry, "../llms.txt");
    const content =
      fetched ??
      loadSkillFile("SKILL.md", { cwd: options.cwd, registry: options.registry }).content;

    const targetRel = options.out ?? (options.install ? "llms.txt" : undefined);
    if (!targetRel || options.print) {
      process.stdout.write(content.endsWith("\n") ? content : `${content}\n`);
      return;
    }

    const outPath = resolveSafeOutputPath(options.cwd, targetRel);
    const exists = fs.existsSync(outPath);
    if (exists && !options.overwrite) {
      console.log(
        `[nibble-ui] Skipped existing ${targetRel} (use --overwrite / -o to replace)`,
      );
      return;
    }
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, content, "utf8");
    console.log(`[nibble-ui] ${exists ? "Updated" : "Installed"} AI guide at ${targetRel}`);
    return;
  }

  if (options.out && !options.install) {
    const skill = loadSkillFile("SKILL.md", {
      cwd: options.cwd,
      registry: options.registry,
    });
    const outPath = resolveSafeOutputPath(options.cwd, options.out);
    const exists = fs.existsSync(outPath);
    if (exists && !options.overwrite) {
      console.log(
        `[nibble-ui] Skipped existing ${options.out} (use --overwrite / -o to replace)`,
      );
      return;
    }
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, skill.content, "utf8");
    console.log(
      `[nibble-ui] ${exists ? "Updated" : "Installed"} AI guide at ${options.out}`,
    );
    return;
  }

  if (!options.install || options.print) {
    const skill = loadSkillFile("SKILL.md", {
      cwd: options.cwd,
      registry: options.registry,
    });
    process.stdout.write(skill.content.endsWith("\n") ? skill.content : `${skill.content}\n`);
    return;
  }

  // Install full skill pack: SKILL.md + references/*.md
  const defaultRel = options.claude
    ? ".claude/skills/nibble-ui"
    : ".agents/skills/nibble-ui";
  const targetDir = options.target
    ? path.isAbsolute(options.target)
      ? path.resolve(options.target)
      : path.resolve(options.cwd, options.target)
    : path.resolve(options.cwd, defaultRel);

  let written = 0;
  let skipped = 0;

  for (const spec of SKILL_FILES) {
    const loaded = loadSkillFile(spec.relPath, {
      cwd: options.cwd,
      registry: options.registry,
    });
    const destPath = path.join(targetDir, spec.relPath);
    const exists = fs.existsSync(destPath);

    if (exists && !options.overwrite) {
      console.log(
        `[nibble-ui] Skipped existing ${destPath} (use --overwrite / -o to replace)`,
      );
      skipped += 1;
      continue;
    }

    fs.mkdirSync(path.dirname(destPath), { recursive: true });
    fs.writeFileSync(destPath, loaded.content, "utf8");
    written += 1;
  }

  console.log(
    `[nibble-ui] Installed skill pack (${written} written, ${skipped} skipped) at ${targetDir}`,
  );
}
