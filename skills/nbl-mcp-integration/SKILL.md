---
name: nbl-mcp-integration
description: Setup guide for Nibble UI's zero-dependency built-in stdio MCP server (8 tools + 3 resources) across Claude Code, Cursor, Antigravity, Codex, and Windsurf.
category: tooling-audit
kind: playbook
updated: 2026-12-27
---

# Built-In `nibble-ui mcp` & Multi-Agent Setup (`nbl-mcp-integration`)

Connect any MCP-capable coding agent to Nibble UI's zero-dependency stdio JSON-RPC 2.0 server (`packages/cli/src/commands/mcp.ts`), supporting both **NDJSON** and **LSP `Content-Length`** framing.

## Editor Configuration

### Claude Code / Cursor / Windsurf / Antigravity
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

### Codex CLI (`config.toml`)
```toml
[mcp_servers.nibble-ui]
command = "npx"
args = ["-y", "@nibble-ui/cli", "mcp"]
```

### Local Repository Mode
```json
{
  "mcpServers": {
    "nibble-ui": {
      "command": "node",
      "args": ["packages/cli/dist/index.js", "mcp"]
    }
  }
}
```

## All 8 Built-In MCP Tools

| Tool | Purpose |
|---|---|
| `list_components` | List registry components & blocks (`all`, `base`, `ui`, `block`) |
| `search_components` | Search components by name, title, or description |
| `get_component` | Fetch metadata, dependencies, file paths, and optional source code |
| `list_themes_and_tokens` | Return 5 themes, 4 densities, bit-depths, cursors, sky palettes, and CSS tokens |
| `get_pixel_art_guide` | Read reference guides from `skills/nibble-ui/` by topic |
| `generate_pixel_vfx_spec` | Generate deterministic seeded VFX frame specs & `<PixelVfxStudio />` JSX |
| `list_skills` | Browse all 12 modular `nbl-*` skills filtered by `kind`, `category`, or `query` |
| `get_skill` | Fetch full `SKILL.md` and optional executable `.mjs` script source for a skill |

## 3 Built-In MCP Resources

- `nibble://llms.txt` — Generated overview and full component catalog.
- `nibble://registry.json` — shadcn-compatible JSON index.
- `nibble://skills/SKILL.md` — Master open-source skill overview.

## Installing Modular Skills via CLI

```bash
npx @nibble-ui/cli skill list
npx @nibble-ui/cli skill add all
npx @nibble-ui/cli skill add pixel-dither surface-5eras --claude
```
