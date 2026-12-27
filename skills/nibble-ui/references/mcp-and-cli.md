# MCP Server & CLI Reference

`@nibble-ui/cli` includes a **zero-dependency stdio MCP server** (Node 22 JSON-RPC 2.0) and a complete registry/skill installer CLI.

## 1. CLI Commands

```bash
# Scaffold shadcn-compatible components.json with @nibble-ui registry
npx @nibble-ui/cli init [--cwd <dir>] [--registry <url|path>] [-y] [-o]

# List all available items grouped by base, ui, and block
npx @nibble-ui/cli list [--cwd <dir>] [--registry <url|path>]

# Install one or more items (recursively resolves registryDependencies)
npx @nibble-ui/cli add <name...> [--cwd <dir>] [--registry <url|path>] [--dry-run] [-y] [-o]

# Manage the open-source AI skill pack
npx @nibble-ui/cli skill --list
npx @nibble-ui/cli skill --print
npx @nibble-ui/cli skill --install                      # installs to .agents/skills/nibble-ui
npx @nibble-ui/cli skill --install --claude             # installs to .claude/skills/nibble-ui
npx @nibble-ui/cli skill --install --target <dir> [-o]  # installs SKILL.md + references/*.md
npx @nibble-ui/cli skill --format llms --out llms.txt

# Start the built-in stdio MCP server
npx @nibble-ui/cli mcp [--registry <url|path>]
```

Environment variables:
- `NIBBLE_REGISTRY_URL` — Full URL or local directory pointing to the `/r` directory.
- `NIBBLE_REGISTRY_BASE_URL` — Base site URL (the CLI appends `/r`).

## 2. MCP Editor Configuration

The MCP server speaks standard **JSON-RPC 2.0 over stdio** and supports both newline-delimited JSON (NDJSON) and `Content-Length` framing.

### Claude Code / Antigravity / Cursor / Windsurf
Add to your MCP config file (`.mcp.json`, `~/.cursor/mcp.json`, or editor MCP settings):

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

### Local Monorepo Development
```json
{
  "mcpServers": {
    "nibble-ui": {
      "command": "node",
      "args": ["/path/to/nibble-ui/packages/cli/dist/index.js", "mcp"]
    }
  }
}
```

## 3. Exposed MCP Tools (6)

| Tool | Parameters | Description |
|---|---|---|
| `list_components` | `type?: "all" \| "base" \| "ui" \| "block"` | Lists registry components and signature blocks with titles and descriptions. |
| `search_components` | `query: string` | Case-insensitive search across component names, titles, and descriptions. |
| `get_component` | `name: string`, `includeCode?: boolean` | Fetches full registry metadata, dependencies, file paths, and optional source code. |
| `list_themes_and_tokens` | _(none)_ | Returns the 5 era themes, 4 densities, 3 bit-depths, 2 cursor modes, curated `Dawn` & `Morning Haze` sky palettes, CSS tokens, and primitive classes. |
| `get_pixel_art_guide` | `topic?: "overview" \| "bit-depth" \| "animation-vfx" \| "micro-pixel-engine" \| "theming" \| "mcp"` | Returns the matching markdown guide directly from `skills/nibble-ui/`. |
| `generate_pixel_vfx_spec` | `effect`, `seed?`, `frames?`, `frameSize?`, `palette?` | Generates deterministic seeded VFX frame specifications (`smoke`, `fire`, `sparks`, `magic`, `water-splash`, `fusion-core`) and a ready-to-use JSX snippet. |

## 4. Exposed MCP Resources (3)

| URI | MIME Type | Contents |
|---|---|---|
| `nibble://llms.txt` | `text/markdown` | Generated project overview and full registry index. |
| `nibble://registry.json` | `application/json` | Full shadcn-compatible registry index. |
| `nibble://skills/SKILL.md` | `text/markdown` | Core Nibble UI AI design & engineering skill guide. |
