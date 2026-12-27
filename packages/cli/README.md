# @nibble-ui/cli

CLI for scaffolding and installing Nibble UI registry items into React 19 + Tailwind CSS v4 projects.

## Usage

```bash
npx @nibble-ui/cli init
npx @nibble-ui/cli list
npx @nibble-ui/cli add button select pixel-window
npx @nibble-ui/cli add pixel-player --dry-run
npx @nibble-ui/cli skill --install
```

## Flags

- `-r, --registry <url|path>` — override the registry URL or local directory (default: `https://trungtien-org.github.io/nibble-ui/r`, also configurable via `NIBBLE_REGISTRY_URL` or `NIBBLE_REGISTRY_BASE_URL`)
- `--cwd <dir>` — target project directory
- `--dry-run` — preview files and required npm dependencies without writing to disk
- `-y, --yes` — accept defaults non-interactively
- `-o, --overwrite` — overwrite existing files
- `--format <skill|llms>` — output format for `skill`
- `--install` / `--out <file>` — write `SKILL.md` or `llms.txt` to disk

## Links

- Documentation: https://trungtien-org.github.io/nibble-ui/
- Repository: https://github.com/trungtien-org/nibble-ui
- License: MIT
