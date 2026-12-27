import fs from "node:fs";
import path from "node:path";

const DEFAULT_REGISTRY_URL = "https://trungtien-org.github.io/nibble-ui/r";
const COMPONENTS_CONFIG_FILE = "components.json";
const BASE_ITEM_NAMES = new Set([
  "nibble-styles",
  "nibble-provider",
  "pixel-icons",
]);

const FALLBACK_ITEMS: RegistryIndexItem[] = [
  {
    name: "nibble-styles",
    type: "registry:style",
    title: "Nibble Styles & Themes",
    description: "Core tokens & 5 pixel themes (Light/Dark)",
  },
  {
    name: "nibble-provider",
    type: "registry:ui",
    title: "NibbleProvider & Audio Synth",
    description: "Theme/mode/CRT/sound context provider",
  },
  {
    name: "pixel-icons",
    type: "registry:ui",
    title: "Pixel Icons",
    description: "32 hand-crafted 16x16 pixel SVG icons",
  },
];

interface ParsedArgs {
  command: string;
  positionals: string[];
  registry?: string;
  cwd: string;
  yes: boolean;
  overwrite: boolean;
  dryRun: boolean;
  out?: string;
  install: boolean;
  format: "skill" | "llms";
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

interface ComponentsConfig {
  $schema?: string;
  style?: string;
  rsc?: boolean;
  tsx?: boolean;
  tailwind?: {
    config?: string;
    css?: string;
    baseColor?: string;
    cssVariables?: boolean;
  };
  aliases?: Record<string, string>;
  registries?: Record<string, string>;
  [key: string]: unknown;
}

function parseArgs(argv: string[]): ParsedArgs {
  const positionals: string[] = [];
  const envBase = process.env.NIBBLE_REGISTRY_BASE_URL?.replace(/\/+$/, "");
  let registry =
    process.env.NIBBLE_REGISTRY_URL ||
    (envBase ? `${envBase}/r` : undefined);
  let cwd = process.cwd();
  let yes = false;
  let overwrite = false;
  let dryRun = false;
  let out: string | undefined;
  let install = false;
  let format: "skill" | "llms" = "skill";

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if ((arg === "--registry" || arg === "-r") && argv[i + 1]) {
      registry = argv[++i];
    } else if (arg === "--cwd" && argv[i + 1]) {
      cwd = path.resolve(argv[++i]);
    } else if (arg === "--out" && argv[i + 1]) {
      out = argv[++i];
    } else if (arg === "--format" && argv[i + 1]) {
      const value = argv[++i].toLowerCase();
      format = value === "llms" || value === "llms.txt" ? "llms" : "skill";
    } else if (arg === "--yes" || arg === "-y") {
      yes = true;
    } else if (arg === "--overwrite" || arg === "-o") {
      overwrite = true;
    } else if (arg === "--dry-run") {
      dryRun = true;
    } else if (arg === "--install") {
      install = true;
    } else if (arg === "--help" || arg === "-h") {
      return {
        command: "help",
        positionals: [],
        registry,
        cwd,
        yes,
        overwrite,
        dryRun,
        out,
        install,
        format,
      };
    } else if (arg === "--version" || arg === "-v") {
      return {
        command: "version",
        positionals: [],
        registry,
        cwd,
        yes,
        overwrite,
        dryRun,
        out,
        install,
        format,
      };
    } else if (!arg.startsWith("-")) {
      positionals.push(arg);
    } else {
      throw new Error(`Unknown option: ${arg}`);
    }
  }

  const command = positionals.shift() || "help";
  return {
    command,
    positionals,
    registry,
    cwd,
    yes,
    overwrite,
    dryRun,
    out,
    install,
    format,
  };
}

function isRemoteRegistry(registry: string): boolean {
  return registry.startsWith("http://") || registry.startsWith("https://");
}

function normalizeRegistryEntry(registry: string): string {
  const trimmed = registry.replace(/\/+$/, "");
  if (isRemoteRegistry(trimmed)) {
    return trimmed.endsWith("/{name}.json") ? trimmed : `${trimmed}/{name}.json`;
  }
  return trimmed;
}

function stripTemplateFromRegistry(value: string): string {
  return value.replace(/\/\{name\}\.json$/, "").replace(/\/+$/, "");
}

function readComponentsConfig(cwd: string): ComponentsConfig | null {
  const configPath = path.join(cwd, COMPONENTS_CONFIG_FILE);
  if (!fs.existsSync(configPath)) return null;
  const raw = fs.readFileSync(configPath, "utf8");
  return JSON.parse(raw) as ComponentsConfig;
}

function resolveRegistry(args: ParsedArgs): string {
  if (args.registry) {
    return stripTemplateFromRegistry(args.registry);
  }
  const config = readComponentsConfig(args.cwd);
  const configured = config?.registries?.["@nibble-ui"];
  if (configured) {
    return stripTemplateFromRegistry(configured);
  }
  return DEFAULT_REGISTRY_URL;
}

function normalizeItemName(raw: string): string {
  return raw.trim().replace(/^@nibble-ui\//, "").replace(/\.json$/, "");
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

function readLocalRegistryFile<T>(registry: string, filename: string): T | null {
  if (isRemoteRegistry(registry)) {
    return null;
  }
  const baseDir = path.resolve(registry);
  const filePath = path.resolve(baseDir, filename);
  if (!fs.existsSync(filePath)) {
    throw new Error(`Local registry file not found: ${filePath}`);
  }
  return JSON.parse(fs.readFileSync(filePath, "utf8")) as T;
}

async function fetchJson<T>(registry: string, filename: string): Promise<T> {
  if (!isRemoteRegistry(registry)) {
    const local = readLocalRegistryFile<T>(registry, filename);
    if (local !== null) return local;
  }

  const url = `${registry.replace(/\/+$/, "")}/${filename}`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch ${url} (HTTP ${response.status})`);
  }
  return (await response.json()) as T;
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

function buildSkillMarkdown(registry: string): string {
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

## Provider & Styles
- Import \`"nibble-ui/styles.css"\` once at app root (standalone CSS, no extra Tailwind setup required).
- Wrap your app in \`<NibbleProvider defaultTheme="8bit" defaultMode="light">\`.
- Use \`target="self"\` on nested \`<NibbleProvider>\` instances for isolated theme preview stages.
- Control themes via \`data-nibble-theme\`, \`data-nibble-mode\`, and \`data-nibble-crt="true"\`.

## Core Tokens & Primitive Classes
- Tokens: \`--nb-unit\`, \`--nb-bg\`, \`--nb-surface\`, \`--nb-surface-alt\`, \`--nb-fg\`, \`--nb-muted\`, \`--nb-border\`, \`--nb-accent\`, \`--nb-accent-fg\`, \`--nb-bevel-light\`, \`--nb-bevel-dark\`, \`--nb-shadow-color\`, \`--nb-danger\`, \`--nb-success\`, \`--nb-warning\`, \`--nb-info\`, \`--nb-font-display\`, \`--nb-font-body\`, \`--nb-font-mono\`.
- Primitives: \`.nb-surface\`, \`.nb-frame\`, \`.nb-inset\`, \`.nb-interactive\`, \`.nb-titlebar\`.
- Icons: 32 crisp 16x16 pixel SVG icons exported from \`nibble-ui\` and \`nibble-ui/icons\` (do not use \`lucide-react\`).

## Registry
- Index: \`${registry}/registry.json\`
- Items: \`${registry}/{name}.json\`
- Signature blocks: \`pixel-window\`, \`rpg-dialog\`, \`stat-bar\`, \`retro-terminal\`
`;
}

function printHelp(): void {
  console.log(`nibble-ui CLI v0.1.0

Usage:
  nibble-ui init [--cwd <dir>] [--registry <url|path>] [-y] [-o]
  nibble-ui add <name...> [--cwd <dir>] [--registry <url|path>] [--dry-run] [-y] [-o]
  nibble-ui list [--cwd <dir>] [--registry <url|path>]
  nibble-ui skill [--install | --out <file>] [--format skill|llms] [--cwd <dir>] [--registry <url|path>] [-o]
  nibble-ui --version | --help

Commands:
  init      Create or update shadcn-compatible components.json with @nibble-ui registry
  add       Install registry items and resolve registryDependencies recursively
  list      List available registry items grouped by base, ui, and block
  skill     Print or install AI-agent instructions (SKILL.md / llms.txt)

Flags:
  -r, --registry <url|path>  Override registry URL or local directory
  --cwd <dir>                Target project directory (default: current directory)
  -y, --yes                  Accept defaults non-interactively
  -o, --overwrite            Overwrite existing files
  --dry-run                  Preview files and dependencies for add without writing to disk
  --out <file>               Output file path for skill command
  --install                  Install SKILL.md to .agents/skills/nibble-ui/SKILL.md
  --format <skill|llms>      Output format for skill command (default: skill)
`);
}

function handleInit(args: ParsedArgs): void {
  const configPath = path.join(args.cwd, COMPONENTS_CONFIG_FILE);
  const registryValue = normalizeRegistryEntry(resolveRegistry(args));
  const exists = fs.existsSync(configPath);

  fs.mkdirSync(args.cwd, { recursive: true });

  if (exists && !args.overwrite) {
    const existing = readComponentsConfig(args.cwd) ?? {};
    const updated: ComponentsConfig = {
      ...existing,
      registries: {
        ...(existing.registries ?? {}),
        "@nibble-ui": registryValue,
      },
    };
    fs.writeFileSync(configPath, `${JSON.stringify(updated, null, 2)}\n`, "utf8");
    console.log(
      `[nibble-ui] Updated ${COMPONENTS_CONFIG_FILE} with @nibble-ui registry at ${configPath}`,
    );
  } else {
    const config: ComponentsConfig = {
      $schema: "https://ui.shadcn.com/schema.json",
      style: "new-york",
      rsc: false,
      tsx: true,
      tailwind: {
        config: "",
        css: "src/styles/index.css",
        baseColor: "neutral",
        cssVariables: true,
      },
      aliases: {
        components: "@/components",
        utils: "@/lib/utils",
        ui: "@/components/ui",
        lib: "@/lib",
        hooks: "@/hooks",
      },
      registries: {
        "@nibble-ui": registryValue,
      },
    };
    fs.writeFileSync(configPath, `${JSON.stringify(config, null, 2)}\n`, "utf8");
    console.log(
      `[nibble-ui] ${exists ? "Overwrote" : "Created"} ${configPath}`,
    );
  }

  console.log("Next steps:");
  console.log("  nibble-ui add nibble-styles nibble-provider");
  console.log("  # Or install the standalone package:");
  console.log("  npm install nibble-ui");
}

function classifyGroup(item: RegistryIndexItem): "base" | "ui" | "block" {
  if (item.type === "registry:block") return "block";
  if (item.type === "registry:style" || BASE_ITEM_NAMES.has(item.name)) {
    return "base";
  }
  return "ui";
}

function printGroupedItems(items: RegistryIndexItem[], sourceLabel: string): void {
  const groups: Record<"base" | "ui" | "block", RegistryIndexItem[]> = {
    base: [],
    ui: [],
    block: [],
  };

  for (const item of items) {
    groups[classifyGroup(item)].push(item);
  }

  console.log(`Nibble UI registry (${sourceLabel}) — ${items.length} items:`);
  const sections: Array<{ key: "base" | "ui" | "block"; label: string }> = [
    { key: "base", label: "base" },
    { key: "ui", label: "ui" },
    { key: "block", label: "block" },
  ];

  for (const section of sections) {
    const list = groups[section.key];
    console.log(`\n[${section.label}] (${list.length})`);
    if (list.length === 0) {
      console.log("  (none)");
      continue;
    }
    for (const item of list) {
      console.log(`  - ${item.name.padEnd(20)} ${item.description ?? ""}`);
    }
  }
}

async function handleList(args: ParsedArgs): Promise<void> {
  const registry = resolveRegistry(args);
  try {
    const index = await fetchJson<{ items: RegistryIndexItem[] }>(
      registry,
      "registry.json",
    );
    printGroupedItems(index.items, registry);
  } catch (error) {
    if (!isRemoteRegistry(registry)) {
      throw error;
    }
    const reason = error instanceof Error ? error.message : String(error);
    console.warn(`[nibble-ui] Could not reach ${registry} (${reason}). Showing offline core list.`);
    printGroupedItems(FALLBACK_ITEMS, "offline fallback");
  }
}

async function handleAdd(args: ParsedArgs): Promise<void> {
  if (args.positionals.length === 0) {
    console.error("Usage: nibble-ui add <name...> [--registry <url|path>] [--dry-run] [-y] [-o]");
    process.exitCode = 1;
    return;
  }

  const registry = resolveRegistry(args);
  const visited = new Set<string>();
  const requiredDeps = new Set<string>();
  let writtenCount = 0;
  let skippedCount = 0;

  const installItem = async (rawName: string): Promise<void> => {
    const name = normalizeItemName(rawName);
    if (!name || visited.has(name)) return;
    visited.add(name);

    const payload = await fetchJson<RegistryItemPayload>(registry, `${name}.json`);

    if (payload.registryDependencies?.length) {
      for (const dep of payload.registryDependencies) {
        await installItem(dep);
      }
    }

    for (const file of payload.files ?? []) {
      const targetRel = file.target ?? path.join("src/components", file.path);
      const outPath = resolveSafeOutputPath(args.cwd, targetRel);
      const exists = fs.existsSync(outPath);

      if (exists && !args.overwrite) {
        console.log(
          `[nibble-ui] ${args.dryRun ? "[dry-run] Would skip existing" : "Skipped existing"} ${targetRel} (use --overwrite / -o to replace)`,
        );
        skippedCount += 1;
        continue;
      }

      if (args.dryRun) {
        console.log(
          `[nibble-ui] [dry-run] Would ${exists ? "update" : "add"} ${targetRel}`,
        );
        writtenCount += 1;
        continue;
      }

      fs.mkdirSync(path.dirname(outPath), { recursive: true });
      fs.writeFileSync(outPath, file.content, "utf8");
      console.log(`[nibble-ui] ${exists ? "Updated" : "Added"} ${targetRel}`);
      writtenCount += 1;
    }

    for (const dep of payload.dependencies ?? []) {
      requiredDeps.add(dep);
    }
  };

  for (const name of args.positionals) {
    await installItem(name);
  }

  console.log(
    args.dryRun
      ? `[nibble-ui] Dry run complete (${writtenCount} would be written, ${skippedCount} would be skipped, ${visited.size} items resolved).`
      : `[nibble-ui] Done (${writtenCount} written, ${skippedCount} skipped, ${visited.size} items resolved).`,
  );

  if (requiredDeps.size > 0) {
    console.log(
      `[nibble-ui] Required npm packages: ${Array.from(requiredDeps).sort().join(", ")}`,
    );
  }
}

async function handleSkill(args: ParsedArgs): Promise<void> {
  const registry = resolveRegistry(args);
  let content: string;

  if (args.format === "llms") {
    const fetched = await fetchTextIfAvailable(registry, "../llms.txt");
    content = fetched ?? buildSkillMarkdown(registry);
  } else {
    content = buildSkillMarkdown(registry);
  }

  const targetRel =
    args.out ??
    (args.install
      ? args.format === "llms"
        ? "llms.txt"
        : ".agents/skills/nibble-ui/SKILL.md"
      : undefined);

  if (!targetRel) {
    process.stdout.write(content.endsWith("\n") ? content : `${content}\n`);
    return;
  }

  const outPath = resolveSafeOutputPath(args.cwd, targetRel);
  const exists = fs.existsSync(outPath);
  if (exists && !args.overwrite) {
    console.log(
      `[nibble-ui] Skipped existing ${targetRel} (use --overwrite / -o to replace)`,
    );
    return;
  }

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, content, "utf8");
  console.log(
    `[nibble-ui] ${exists ? "Updated" : "Installed"} AI guide at ${targetRel}`,
  );
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));

  switch (args.command) {
    case "init":
      handleInit(args);
      break;
    case "add":
      await handleAdd(args);
      break;
    case "list":
      await handleList(args);
      break;
    case "skill":
      await handleSkill(args);
      break;
    case "version":
      console.log("0.1.0");
      break;
    case "help":
    default:
      printHelp();
      break;
  }
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`[nibble-ui] Error: ${message}`);
  process.exitCode = 1;
});
