# @nibble-ui/cli

Zero-dependency CLI for **Nibble UI `v0.13.0`** — scaffold configs, install any of **113 registry items** directly into React 19 + Tailwind CSS v4 projects, manage **12 modular `nbl-*` AI Skills**, and run the built-in stdio **MCP Server** (8 tools, 3 resources).

[![version](https://img.shields.io/badge/version-v0.13.0-red?style=flat-square)](https://trungtien-org.github.io/nibble-ui/releases)
[![Node >= 22](https://img.shields.io/badge/Node-%3E%3D22-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org)
[![License: MIT](https://img.shields.io/badge/License-MIT-green?style=flat-square)](./LICENSE)

## Commands

### Scaffold & Install Components

```bash
# Create or update components.json with @nibble-ui registry
npx @nibble-ui/cli init

# List all 113 registry items grouped by base, ui, and block
npx @nibble-ui/cli list

# Install components/blocks with recursive registryDependencies resolution
npx @nibble-ui/cli add button date-picker data-flow pixel-tilemap-editor

# Preview files and required npm packages without writing to disk
npx @nibble-ui/cli add pixel-scene-composer --dry-run
```

### Manage AI Skills (12 Modular `nbl-*` Skills)

```bash
# List all 12 modular skills (6 executable scripts + 6 playbooks)
npx @nibble-ui/cli skill list

# Install all 12 skills into .agents/skills/
npx @nibble-ui/cli skill add all

# Install specific skills (append --claude for .claude/skills/)
npx @nibble-ui/cli skill add pixel-dither vfx-composer --claude

# Legacy overview pack or raw llms.txt export
npx @nibble-ui/cli skill --install
npx @nibble-ui/cli skill --format llms --out llms.txt
```

### Run the Built-In stdio MCP Server

```bash
npx -y @nibble-ui/cli mcp
```

Zero-dependency JSON-RPC 2.0 stdio server (`nibble-ui-mcp v0.13.0`) exposing:
- **8 Tools:** `list_components`, `search_components`, `get_component`, `list_themes_and_tokens`, `get_pixel_art_guide`, `generate_pixel_vfx_spec`, `list_skills`, `get_skill`
- **3 Resources:** `nibble://llms.txt`, `nibble://registry.json`, `nibble://skills/SKILL.md`

Example client config (Claude Desktop, Cursor, Windsurf, Codex, Antigravity):

```json
{
  "mcpServers": {
    "nibble-ui": {
      "command": "npx",
      "args": ["-y", "@nibble-ui/cli", "mcp"]
    }
  }
}
```

## Flags

| Flag | Description |
|---|---|
| `-r, --registry <url\|path>` | Override registry URL or local directory (default: `https://trungtien-org.github.io/nibble-ui/r`; also reads `NIBBLE_REGISTRY_URL` or `NIBBLE_REGISTRY_BASE_URL`) |
| `--cwd <dir>` | Target project directory (default: current directory) |
| `-y, --yes` | Accept defaults non-interactively |
| `-o, --overwrite` | Overwrite existing files |
| `--dry-run` | Preview files and required npm dependencies without writing to disk |
| `--install` | Install the overview skill pack (default: `.agents/skills/nibble-ui`) |
| `--target <dir>` | Custom destination directory for `skill add` or `skill --install` |
| `--claude` | Install skills into `.claude/skills/` instead of `.agents/skills/` |
| `--print` | Print `SKILL.md` to stdout |
| `--list` | List available skill and reference files |
| `--out <file>` | Write `skill` output to a specific file path |
| `--format <skill\|llms>` | Output format for `skill` command (default: `skill`) |
| `-v, --version` | Print CLI version (`0.13.0`) |
| `-h, --help` | Print help text |

## Links

- **Live Docs:** https://trungtien-org.github.io/nibble-ui/
- **AI Skills Hub:** https://trungtien-org.github.io/nibble-ui/skills
- **Releases & Changelog (`v0.13.0`):** https://trungtien-org.github.io/nibble-ui/releases
- **Registry Index (`llms.txt`):** https://trungtien-org.github.io/nibble-ui/llms.txt
- **Repository:** https://github.com/trungtien-org/nibble-ui
- **License:** MIT
