import fs from "node:fs";
import path from "node:path";

const DEFAULT_REGISTRY_URL = "https://nibble-ui.dev/r";
const CONFIG_FILE = "nibble.json";

const FALLBACK_ITEMS = [
  { name: "nibble-styles", type: "registry:style", description: "Core tokens & 5 pixel themes (Light/Dark)" },
  { name: "nibble-provider", type: "registry:ui", description: "Theme/mode/CRT/sound context provider" },
  { name: "pixel-icons", type: "registry:ui", description: "32 hand-crafted 16x16 pixel SVG icons" },
];

interface ParsedArgs {
  command: string;
  positionals: string[];
  registry: string;
  cwd: string;
}

interface RegistryIndexItem {
  name: string;
  type: string;
  title?: string;
  description?: string;
}

interface RegistryItemPayload extends RegistryIndexItem {
  dependencies?: string[];
  registryDependencies?: string[];
  files?: Array<{ path: string; type: string; target?: string; content: string }>;
}

function parseArgs(argv: string[]): ParsedArgs {
  const positionals: string[] = [];
  let registry = process.env.NIBBLE_REGISTRY_URL || DEFAULT_REGISTRY_URL;
  let cwd = process.cwd();

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if ((arg === "--registry" || arg === "-r") && argv[i + 1]) {
      registry = argv[++i];
    } else if (arg === "--cwd" && argv[i + 1]) {
      cwd = path.resolve(argv[++i]);
    } else if (arg === "--help" || arg === "-h") {
      return { command: "help", positionals: [], registry, cwd };
    } else if (arg === "--version" || arg === "-v") {
      return { command: "version", positionals: [], registry, cwd };
    } else {
      positionals.push(arg);
    }
  }

  const command = positionals.shift() || "help";
  return { command, positionals, registry, cwd };
}

function readLocalRegistryFile<T>(registry: string, filename: string): T | null {
  if (registry.startsWith("http://") || registry.startsWith("https://")) {
    return null;
  }
  const filePath = path.resolve(registry, filename);
  if (!fs.existsSync(filePath)) return null;
  return JSON.parse(fs.readFileSync(filePath, "utf8")) as T;
}

async function fetchJson<T>(registry: string, filename: string): Promise<T> {
  const local = readLocalRegistryFile<T>(registry, filename);
  if (local) return local;

  const url = `${registry.replace(/\/+$/, "")}/${filename}`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch ${url} (HTTP ${response.status})`);
  }
  return (await response.json()) as T;
}

function printHelp(): void {
  console.log(`nibble-ui CLI v0.1.0

Usage:
  nibble-ui init [--cwd <dir>] [--registry <url|path>]
  nibble-ui add <name...> [--cwd <dir>] [--registry <url|path>]
  nibble-ui list [--registry <url|path>]
  nibble-ui skill
  nibble-ui --version | --help

Commands:
  init      Create nibble.json configuration in the current project
  add       Install one or more registry items into src/
  list      List available components, blocks, and styles
  skill     Output an AI-agent quick guide (llms.txt style)
`);
}

function handleInit(args: ParsedArgs): void {
  const configPath = path.join(args.cwd, CONFIG_FILE);
  if (fs.existsSync(configPath)) {
    console.log(`[nibble-ui] ${CONFIG_FILE} already exists at ${configPath}`);
    return;
  }

  const config = {
    $schema: "https://nibble-ui.dev/schema.json",
    registry: args.registry,
    theme: "8bit",
    mode: "light",
    outDir: "src/components/nibble-ui",
    stylesDir: "src/styles/nibble-ui",
  };

  fs.mkdirSync(args.cwd, { recursive: true });
  fs.writeFileSync(configPath, `${JSON.stringify(config, null, 2)}\n`, "utf8");
  console.log(`[nibble-ui] Created ${configPath}`);
  console.log("Next steps:");
  console.log("  npm install nibble-ui");
  console.log("  nibble-ui add nibble-styles nibble-provider pixel-icons");
}

async function handleList(args: ParsedArgs): Promise<void> {
  try {
    const index = await fetchJson<{ items: RegistryIndexItem[] }>(args.registry, "registry.json");
    console.log(`Nibble UI registry (${args.registry}):`);
    for (const item of index.items) {
      console.log(`  - ${item.name.padEnd(20)} [${item.type}] ${item.description ?? ""}`);
    }
  } catch {
    console.log("Nibble UI core items (offline fallback):");
    for (const item of FALLBACK_ITEMS) {
      console.log(`  - ${item.name.padEnd(20)} [${item.type}] ${item.description}`);
    }
  }
}

async function handleAdd(args: ParsedArgs): Promise<void> {
  if (args.positionals.length === 0) {
    console.error("Usage: nibble-ui add <name...>");
    process.exitCode = 1;
    return;
  }

  const visited = new Set<string>();

  const installItem = async (name: string): Promise<void> => {
    if (visited.has(name)) return;
    visited.add(name);

    const payload = await fetchJson<RegistryItemPayload>(args.registry, `${name}.json`);

    if (payload.registryDependencies?.length) {
      for (const dep of payload.registryDependencies) {
        await installItem(dep);
      }
    }

    for (const file of payload.files ?? []) {
      const targetRel = file.target ?? path.join("src/components", file.path);
      const outPath = path.join(args.cwd, targetRel);
      fs.mkdirSync(path.dirname(outPath), { recursive: true });
      fs.writeFileSync(outPath, file.content, "utf8");
      console.log(`[nibble-ui] Added ${targetRel}`);
    }

    if (payload.dependencies?.length) {
      console.log(
        `[nibble-ui] ${name} requires npm packages: ${payload.dependencies.join(", ")}`,
      );
    }
  };

  for (const name of args.positionals) {
    await installItem(name);
  }
}

function handleSkill(): void {
  console.log(`# Nibble UI — AI Agent Skill Snippet
Use Nibble UI (React 19 + Tailwind CSS v4) across 5 pixel themes: 8bit, gameboy, rpg, win98, neo (light & dark).
- Wrap app in <NibbleProvider defaultTheme="8bit" defaultMode="light"> and import "nibble-ui/styles.css".
- Use target="self" on nested <NibbleProvider> instances for isolated theme preview stages.
- Shared pixel CSS classes: .nb-surface, .nb-frame, .nb-inset, .nb-interactive, .nb-titlebar.
- Import crisp 16x16 icons from "nibble-ui" or "nibble-ui/icons" (32 icons, no lucide-react).
- Registry endpoint: ${DEFAULT_REGISTRY_URL}/registry.json
`);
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
      handleSkill();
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
