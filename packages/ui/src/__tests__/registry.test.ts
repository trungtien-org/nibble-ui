import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";

const REPO_ROOT = path.resolve(__dirname, "../../../..");
const BLOCKS_DIR = path.join(REPO_ROOT, "packages/ui/src/blocks");
const CLI_BIN = path.join(REPO_ROOT, "packages/cli/dist/index.js");

const EXPECTED_BLOCKS = [
  { file: "pixel-window.tsx", name: "pixel-window" },
  { file: "rpg-dialog.tsx", name: "rpg-dialog" },
  { file: "stat-bar.tsx", name: "stat-bar" },
  { file: "retro-terminal.tsx", name: "retro-terminal" },
];

const tempDirs: string[] = [];

function makeTempDir(prefix: string): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  tempDirs.push(dir);
  return dir;
}

function parseRegistryPragma(source: string): Record<string, string> | null {
  const match = source.match(/\/\*\*[\s\S]*?@registry([\s\S]*?)\*\//);
  if (!match) return null;
  const attrs: Record<string, string> = {};
  const attrRegex = /(\w+)\s*=\s*"([^"]*)"/g;
  let m: RegExpExecArray | null;
  while ((m = attrRegex.exec(match[1])) !== null) {
    attrs[m[1]] = m[2].trim();
  }
  return attrs;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir && fs.existsSync(dir)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
});

describe("@registry pragmas for Phase 1 signature blocks", () => {
  it.each(EXPECTED_BLOCKS)(
    "$file has valid @registry block pragma and no cross-imports from ../components",
    ({ file, name }) => {
      const content = fs.readFileSync(path.join(BLOCKS_DIR, file), "utf8");
      const pragma = parseRegistryPragma(content);

      expect(pragma).not.toBeNull();
      expect(pragma?.name).toBe(name);
      expect(pragma?.type).toBe("block");
      expect(pragma?.title).toBeTruthy();
      expect(pragma?.description).toBeTruthy();
      expect(pragma?.dependencies).toBeDefined();
      expect(pragma?.registryDependencies).toContain("nibble-provider");
      expect(pragma?.registryDependencies).toContain("pixel-icons");
      expect(content).not.toMatch(/from\s+["']\.\.\/components/);
      expect(content).not.toContain("lucide-react");
    },
  );
});

describe("nibble-ui CLI commands", () => {
  it("runs init, list, add (recursive deps + overwrite), and skill in a temp project", () => {
    if (!fs.existsSync(CLI_BIN)) {
      return;
    }

    const fixtureRegistry = makeTempDir("nibble-reg-");
    const projectDir = makeTempDir("nibble-proj-");

    const stylesItem = {
      name: "nibble-styles",
      type: "registry:style",
      title: "Nibble Styles",
      description: "Core styles",
      dependencies: [],
      registryDependencies: [],
      files: [
        {
          path: "nibble-ui/styles/tokens.css",
          type: "registry:file",
          target: "src/styles/tokens.css",
          content: ":root { --nb-unit: 3px; }\n",
        },
      ],
    };

    const providerItem = {
      name: "nibble-provider",
      type: "registry:ui",
      title: "NibbleProvider",
      description: "Context provider",
      dependencies: ["clsx"],
      registryDependencies: ["nibble-styles"],
      files: [
        {
          path: "nibble-ui/provider/NibbleProvider.tsx",
          type: "registry:ui",
          content: "export const NibbleProvider = () => null;\n",
        },
      ],
    };

    const windowItem = {
      name: "pixel-window",
      type: "registry:block",
      title: "Pixel Window",
      description: "Retro OS window frame",
      dependencies: ["tailwind-merge"],
      registryDependencies: ["nibble-provider"],
      files: [
        {
          path: "nibble-ui/blocks/pixel-window.tsx",
          type: "registry:block",
          content: "export const PixelWindow = () => null;\n",
        },
      ],
    };

    const index = {
      name: "nibble-ui",
      items: [stylesItem, providerItem, windowItem].map(({ files: _f, ...meta }) => meta),
    };

    fs.writeFileSync(path.join(fixtureRegistry, "registry.json"), JSON.stringify(index));
    fs.writeFileSync(path.join(fixtureRegistry, "nibble-styles.json"), JSON.stringify(stylesItem));
    fs.writeFileSync(path.join(fixtureRegistry, "nibble-provider.json"), JSON.stringify(providerItem));
    fs.writeFileSync(path.join(fixtureRegistry, "pixel-window.json"), JSON.stringify(windowItem));

    const runCli = (...cliArgs: string[]) =>
      execFileSync(process.execPath, [CLI_BIN, ...cliArgs], {
        encoding: "utf8",
      });

    // init
    const initOut = runCli("init", "--cwd", projectDir, "--registry", fixtureRegistry);
    expect(initOut).toContain("components.json");
    const config = JSON.parse(
      fs.readFileSync(path.join(projectDir, "components.json"), "utf8"),
    ) as { registries?: Record<string, string> };
    expect(config.registries?.["@nibble-ui"]).toBe(fixtureRegistry);

    // list (grouped by base, ui, block)
    const listOut = runCli("list", "--cwd", projectDir);
    expect(listOut).toContain("[base]");
    expect(listOut).toContain("[ui]");
    expect(listOut).toContain("[block]");
    expect(listOut).toContain("nibble-styles");
    expect(listOut).toContain("pixel-window");

    // add pixel-window (resolves nibble-provider -> nibble-styles)
    const addOut = runCli("add", "pixel-window", "--cwd", projectDir, "-y");
    expect(addOut).toContain("clsx, tailwind-merge");
    const stylesTarget = path.join(projectDir, "src/styles/tokens.css");
    const providerTarget = path.join(projectDir, "src/components/nibble-ui/provider/NibbleProvider.tsx");
    const windowTarget = path.join(projectDir, "src/components/nibble-ui/blocks/pixel-window.tsx");
    expect(fs.existsSync(stylesTarget)).toBe(true);
    expect(fs.existsSync(providerTarget)).toBe(true);
    expect(fs.existsSync(windowTarget)).toBe(true);

    // skip existing without -o, overwrite with -o
    fs.writeFileSync(windowTarget, "// custom edit\n", "utf8");
    const skipOut = runCli("add", "pixel-window", "--cwd", projectDir);
    expect(skipOut).toContain("Skipped existing");
    expect(fs.readFileSync(windowTarget, "utf8")).toBe("// custom edit\n");

    runCli("add", "pixel-window", "--cwd", projectDir, "-o");
    expect(fs.readFileSync(windowTarget, "utf8")).toBe(
      "export const PixelWindow = () => null;\n",
    );

    // skill --install
    runCli("skill", "--install", "--cwd", projectDir);
    const skillPath = path.join(projectDir, ".agents/skills/nibble-ui/SKILL.md");
    expect(fs.existsSync(skillPath)).toBe(true);
    expect(fs.readFileSync(skillPath, "utf8")).toContain("Nibble UI");

    // add --dry-run writes nothing to disk
    const dryProjectDir = makeTempDir("nibble-dry-");
    const dryOut = runCli(
      "add",
      "pixel-window",
      "--cwd",
      dryProjectDir,
      "--registry",
      fixtureRegistry,
      "--dry-run",
    );
    expect(dryOut).toContain("[dry-run] Would add");
    expect(dryOut).toContain("src/styles/tokens.css");
    expect(dryOut).toContain("src/components/nibble-ui/blocks/pixel-window.tsx");
    expect(dryOut).toContain("clsx, tailwind-merge");
    expect(fs.readdirSync(dryProjectDir)).toHaveLength(0);
  });
});

describe("generated registry import consistency", () => {
  it("uses full HTTPS registryDependencies, zero ../ imports, resolves every @/ alias, and declares every npm dependency transitively", () => {
    const regDir = path.join(REPO_ROOT, "apps/web/public/r");
    const indexPath = path.join(regDir, "registry.json");
    expect(fs.existsSync(indexPath)).toBe(true);

    interface RegFile {
      path: string;
      target?: string;
      content: string;
    }
    interface RegItem {
      name: string;
      dependencies?: string[];
      registryDependencies?: string[];
      files?: RegFile[];
    }

    const index = JSON.parse(fs.readFileSync(indexPath, "utf8")) as {
      homepage: string;
      items: Array<{ name: string }>;
    };
    expect(index.homepage).toBe("https://trungtien-org.github.io/nibble-ui");

    const allItems = new Map<string, RegItem>();
    for (const meta of index.items) {
      const payload = JSON.parse(
        fs.readFileSync(path.join(regDir, `${meta.name}.json`), "utf8"),
      ) as RegItem;
      allItems.set(meta.name, payload);
    }

    const extractSlug = (dep: string) =>
      dep
        .replace(/^https?:\/\/[^/]+(?:\/[^/]+)*\/r\//, "")
        .replace(/\.json$/, "");

    const collect = (name: string) => {
      const files = new Map<string, string>();
      const deps = new Set<string>();
      const seen = new Set<string>();

      const visit = (itemName: string) => {
        if (seen.has(itemName)) return;
        seen.add(itemName);
        const item = allItems.get(itemName);
        if (!item) throw new Error(`Missing registryDependency: ${itemName}`);
        for (const dep of item.dependencies ?? []) deps.add(dep);
        for (const rd of item.registryDependencies ?? []) visit(extractSlug(rd));
        for (const file of item.files ?? []) {
          const target = (file.target ?? path.posix.join("src/components", file.path)).replace(
            /\\/g,
            "/",
          );
          files.set(target, file.content);
        }
      };

      visit(name);
      return { files, deps };
    };

    const issues: string[] = [];
    for (const [name, item] of allItems) {
      for (const rd of item.registryDependencies ?? []) {
        if (!rd.startsWith("https://trungtien-org.github.io/nibble-ui/r/") || !rd.endsWith(".json")) {
          issues.push(`[${name}] non-URL registryDependency: "${rd}"`);
        }
      }

      const { files, deps } = collect(name);
      for (const [target, content] of files) {
        if (!/\.(ts|tsx)$/.test(target)) continue;

        const relRe = /(?:from|import)\s+["'](\.[^"']+)["']/g;
        let match: RegExpExecArray | null;
        while ((match = relRe.exec(content)) !== null) {
          issues.push(`[${name}] ${target} -> leftover relative import "${match[1]}"`);
        }

        const aliasRe = /(?:from|import)\s+["'](@\/[^"']+)["']/g;
        while ((match = aliasRe.exec(content)) !== null) {
          const spec = match[1];
          const base = `src/${spec.slice(2)}`;
          const candidates = [
            base,
            `${base}.ts`,
            `${base}.tsx`,
            `${base}/index.ts`,
            `${base}/index.tsx`,
          ];
          if (!candidates.some((c) => files.has(c))) {
            issues.push(`[${name}] ${target} -> unresolved @/ alias "${spec}"`);
          }
        }

        const pkgRe = /(?:from|import)\s+["']([^."'/][^"']*)["']/g;
        while ((match = pkgRe.exec(content)) !== null) {
          const spec = match[1];
          if (spec.startsWith("@/")) continue;
          const pkg = spec.startsWith("@")
            ? spec.split("/").slice(0, 2).join("/")
            : spec.split("/")[0];
          if (pkg === "react" || pkg === "react-dom") continue;
          if (!deps.has(pkg)) {
            issues.push(`[${name}] ${target} -> undeclared npm dep "${pkg}"`);
          }
        }
      }
    }

    expect(issues).toEqual([]);
  });
});
