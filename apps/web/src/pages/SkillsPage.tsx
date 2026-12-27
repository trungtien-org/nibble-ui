import * as React from "react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CheckIcon,
  CopyIcon,
  SparklesIcon,
  TerminalIcon,
  useNibble,
} from "nibble-ui";
import { CodeBlock } from "../components/CodeBlock";
import { DocsLayout } from "../components/DocsLayout";
import { useI18n } from "../i18n";
import { copyToClipboard } from "../lib/copy";
import { assetUrl } from "../lib/router";

const INSTALL_COMMANDS = [
  {
    id: "skills-cli",
    labelEn: "Vercel Skills CLI (Universal)",
    labelVi: "Vercel Skills CLI (Đa nền tảng)",
    cmd: "npx skills add trungtien-org/nibble-ui",
  },
  {
    id: "nibble-agents",
    labelEn: "Install to .agents/skills/nibble-ui",
    labelVi: "Cài vào .agents/skills/nibble-ui",
    cmd: "npx @nibble-ui/cli skill --install",
  },
  {
    id: "nibble-claude",
    labelEn: "Install to .claude/skills/nibble-ui",
    labelVi: "Cài vào .claude/skills/nibble-ui",
    cmd: "npx @nibble-ui/cli skill --install --claude",
  },
] as const;

const MCP_CONFIG_SNIPPET = `{
  "mcpServers": {
    "nibble-ui": {
      "command": "npx",
      "args": ["-y", "@nibble-ui/cli", "mcp"]
    }
  }
}`;

const MCP_EDITORS = [
  {
    id: "claude",
    name: "Claude Code",
    file: ".mcp.json",
    noteEn: "Project-level MCP config recognized automatically by Claude Code.",
    noteVi: "Tệp cấu hình MCP cấp dự án được Claude Code tự nhận diện.",
  },
  {
    id: "cursor",
    name: "Cursor",
    file: "~/.cursor/mcp.json",
    noteEn: "Global or workspace .cursor/mcp.json for live component lookup.",
    noteVi: "Cấu hình toàn cục hoặc .cursor/mcp.json để tra cứu component tức thì.",
  },
  {
    id: "antigravity",
    name: "Antigravity",
    file: "mcp_config.json",
    noteEn: "Zero-dependency stdio server speaking standard JSON-RPC 2.0.",
    noteVi: "Máy chủ stdio không phụ thuộc ngoài, giao tiếp chuẩn JSON-RPC 2.0.",
  },
  {
    id: "windsurf",
    name: "Windsurf",
    file: "~/.codeium/windsurf/mcp_config.json",
    noteEn: "Supports both NDJSON and Content-Length framing out of the box.",
    noteVi: "Hỗ trợ sẵn cả định dạng NDJSON lẫn Content-Length framing.",
  },
] as const;

const MCP_TOOLS = [
  {
    name: "list_components",
    params: 'type?: "all" | "base" | "ui" | "block"',
    descEn: "Lists all 84 registry items grouped by foundation, UI primitives, and signature blocks (incl. 4 full-app templates).",
    descVi: "Liệt kê toàn bộ 84 mục registry theo nhóm base, UI primitives và signature blocks (gồm 4 full-app templates).",
  },
  {
    name: "search_components",
    params: "query: string",
    descEn: "Case-insensitive search across component names, titles, and descriptions.",
    descVi: "Tìm kiếm không phân biệt hoa thường theo tên, tiêu đề và mô tả component.",
  },
  {
    name: "get_component",
    params: "name: string, includeCode?: boolean",
    descEn: "Returns full registry metadata, dependencies, file paths, and optional source code.",
    descVi: "Trả về metadata đầy đủ, dependencies, đường dẫn file và mã nguồn tùy chọn.",
  },
  {
    name: "list_themes_and_tokens",
    params: "—",
    descEn: "Returns 5 pixel eras, 4 densities, 3 bit-depths, PixelCursor modes, Dawn & Morning Haze palettes, and --nb-* tokens.",
    descVi: "Trả về 5 thời đại theme, 4 mật độ, 3 bit-depth, chế độ PixelCursor, bảng màu Dawn & Morning Haze và token --nb-*.",
  },
  {
    name: "get_pixel_art_guide",
    params: 'topic?: "overview" | "bit-depth" | "animation-vfx" | "micro-pixel-engine" | "theming" | "mcp"',
    descEn: "Reads curated markdown guides directly from the open-source skills/nibble-ui/ pack.",
    descVi: "Đọc trực tiếp các hướng dẫn markdown từ bộ skill mã nguồn mở skills/nibble-ui/.",
  },
  {
    name: "generate_pixel_vfx_spec",
    params: "effect, seed?, frames?, frameSize?, palette?",
    descEn: "Emits deterministic seeded VFX frame specs (smoke, fire, sparks, magic, water-splash, fusion-core) and JSX.",
    descVi: "Sinh thông số frame VFX theo seed xác định (smoke, fire, sparks, magic, water-splash, fusion-core) kèm mã JSX.",
  },
] as const;

const SKILL_FILES = [
  {
    path: "skills/nibble-ui/SKILL.md",
    topic: "overview",
    descEn: "Core entry skill: 30-second setup, 5 themes, 4 densities, PixelCursor, and golden pixel-art rules.",
    descVi: "Tệp skill chính: cài nhanh 30 giây, 5 theme, 4 mật độ, PixelCursor và bộ nguyên tắc vàng pixel art.",
  },
  {
    path: "skills/nibble-ui/references/pixel-art-8-16-32bit.md",
    topic: "bit-depth",
    descEn: "Sprite proportions (16/24/32px), scene resolutions (160×90 to 480×270), hue shifting, and sel-out.",
    descVi: "Tỉ lệ sprite (16/24/32px), độ phân giải cảnh (160×90 đến 480×270), chuyển sắc hue và viền chọn lọc.",
  },
  {
    path: "skills/nibble-ui/references/pixel-animation-vfx.md",
    topic: "animation-vfx",
    descEn: "60fps Canvas loops, 24-hour lighting ramps, ambient motion, and 6-stage procedural VFX pipelines.",
    descVi: "Vòng lặp Canvas 60fps, dải ánh sáng 24 giờ, chuyển động nền và pipeline VFX 6 bước.",
  },
  {
    path: "skills/nibble-ui/references/micro-pixel-engine.md",
    topic: "micro-pixel-engine",
    descEn: "Guide to pixel-engine.ts, Bayer 2×2/4×4 dithering, PixelSprite/PixelDither/PixelFrame, and @registry.",
    descVi: "Hướng dẫn pixel-engine.ts, Bayer 2×2/4×4, PixelSprite/PixelDither/PixelFrame và viết @registry.",
  },
  {
    path: "skills/nibble-ui/references/theming-and-components.md",
    topic: "theming",
    descEn: "Complete token matrix, primitive classes, PixelCursor, CRT overlay, and 8-bit Web Audio synth.",
    descVi: "Ma trận token CSS, lớp primitive, PixelCursor, phủ CRT và bộ tổng hợp âm thanh 8-bit.",
  },
  {
    path: "skills/nibble-ui/references/mcp-and-cli.md",
    topic: "mcp",
    descEn: "Zero-dependency stdio MCP configuration, all 6 tools, 3 resources, and CLI subcommands.",
    descVi: "Cấu hình MCP stdio không phụ thuộc ngoài, 6 tools, 3 resources và các lệnh con CLI.",
  },
] as const;

export function SkillsPage() {
  const { locale } = useI18n();
  const isVi = locale === "vi";
  const { playSound } = useNibble();
  const [copiedId, setCopiedId] = React.useState<string | null>(null);

  const handleCopy = async (id: string, text: string) => {
    await copyToClipboard(text);
    setCopiedId(id);
    playSound("confirm");
    window.setTimeout(() => setCopiedId((cur) => (cur === id ? null : cur)), 1800);
  };

  return (
    <DocsLayout>
      <div className="space-y-10">
        {/* Header */}
        <header className="space-y-3 border-b-2 border-[var(--nb-border)]/40 pb-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="accent">
              <SparklesIcon size={12} />
              <span>{isVi ? "MÃ NGUỒN MỞ · AI-READY" : "OPEN SOURCE · AI-READY"}</span>
            </Badge>
            <Badge variant="outline">MIT LICENSE</Badge>
          </div>
          <h1 className="nb-font-display text-3xl font-bold tracking-tight sm:text-4xl">
            {isVi ? "AI Skills Pack & Built-in MCP Server" : "AI Skills Pack & Built-in MCP Server"}
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-[var(--nb-muted)]">
            {isVi
              ? "Trang bị trọn bộ tri thức pixel art 8/16/32/64-bit, hệ token 5 thời đại và máy chủ MCP stdio không phụ thuộc ngoài ngay trong @nibble-ui/cli cho trợ lý AI yêu thích của bạn."
              : "Equip your coding agent with open-source 8/16/32/64-bit pixel art guidelines, 5-era theme tokens, and a zero-dependency stdio MCP server built directly into @nibble-ui/cli."}
          </p>
        </header>

        {/* 1-Click Skill Install */}
        <section className="space-y-4">
          <div className="space-y-1">
            <h2 className="nb-font-display text-xl font-bold">
              {isVi ? "1. Cài Đặt Bộ Kỹ Năng Mở (1-Click)" : "1. Install the Open-Source Skill Pack"}
            </h2>
            <p className="text-xs text-[var(--nb-muted)]">
              {isVi
                ? "Sao chép trực tiếp SKILL.md và 5 tệp tham chiếu từ repo công khai trungtien-org/nibble-ui."
                : "Install SKILL.md and all 5 reference guides straight from the public trungtien-org/nibble-ui repository."}
            </p>
          </div>

          <div className="grid gap-3">
            {INSTALL_COMMANDS.map((item) => {
              const copied = copiedId === item.id;
              return (
                <div
                  key={item.id}
                  className="nb-surface flex flex-col justify-between gap-3 p-3.5 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="text-[11px] font-bold uppercase text-[var(--nb-muted)]">
                      {isVi ? item.labelVi : item.labelEn}
                    </div>
                    <code className="block overflow-x-auto font-mono text-xs font-bold text-[var(--nb-fg)]">
                      {item.cmd}
                    </code>
                  </div>
                  <Button
                    size="sm"
                    variant={copied ? "primary" : "outline"}
                    className="shrink-0"
                    onClick={() => void handleCopy(item.id, item.cmd)}
                  >
                    {copied ? <CheckIcon size={13} /> : <CopyIcon size={13} />}
                    {copied ? (isVi ? "Đã chép" : "Copied!") : isVi ? "Chép lệnh" : "Copy"}
                  </Button>
                </div>
              );
            })}
          </div>
        </section>

        {/* Built-in MCP Server Config */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <h2 className="nb-font-display text-xl font-bold">
                {isVi ? "2. Cấu Hình Built-in MCP Server" : "2. Configure the Built-in MCP Server"}
              </h2>
              <p className="text-xs text-[var(--nb-muted)]">
                {isVi ? (
                  <>
                    Chạy lệnh{" "}
                    <code className="nb-inset px-1.5 py-0.5 font-mono text-[11px] font-bold text-[var(--nb-fg)]">
                      npx -y @nibble-ui/cli mcp
                    </code>{" "}
                    — không cần Docker, không cần API key.
                  </>
                ) : (
                  <>
                    Run{" "}
                    <code className="nb-inset px-1.5 py-0.5 font-mono text-[11px] font-bold text-[var(--nb-fg)]">
                      npx -y @nibble-ui/cli mcp
                    </code>{" "}
                    over stdio — zero external dependencies, zero API keys.
                  </>
                )}
              </p>
            </div>
            <Button
              size="sm"
              onClick={() => void handleCopy("mcp-json", MCP_CONFIG_SNIPPET)}
            >
              {copiedId === "mcp-json" ? <CheckIcon size={13} /> : <CopyIcon size={13} />}
              {copiedId === "mcp-json"
                ? isVi ? "Đã chép JSON" : "Copied JSON!"
                : isVi ? "Chép cấu hình MCP" : "Copy MCP JSON"}
            </Button>
          </div>

          <CodeBlock code={MCP_CONFIG_SNIPPET} label="mcp.json" />

          <div className="grid gap-3 sm:grid-cols-2">
            {MCP_EDITORS.map((ed) => (
              <Card key={ed.id} variant="default">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between gap-2">
                    <CardTitle className="text-sm">{ed.name}</CardTitle>
                    <Badge variant="outline" className="font-mono text-[9px]">
                      {ed.file}
                    </Badge>
                  </div>
                  <CardDescription className="text-xs">
                    {isVi ? ed.noteVi : ed.noteEn}
                  </CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </section>

        {/* 6 MCP Tools Table */}
        <section className="space-y-3">
          <h2 className="nb-font-display text-xl font-bold">
            {isVi ? "3. Sáu MCP Tools Có Sẵn (6)" : "3. Exposed MCP Tools (6)"}
          </h2>
          <div className="nb-surface overflow-x-auto">
            <table className="w-full min-w-[620px] border-collapse text-left text-xs">
              <thead className="border-b-2 border-[var(--nb-border)] bg-[var(--nb-surface-alt)]">
                <tr>
                  <th className="nb-font-display px-3 py-2 font-bold uppercase">Tool</th>
                  <th className="nb-font-display px-3 py-2 font-bold uppercase">
                    {isVi ? "Tham số" : "Parameters"}
                  </th>
                  <th className="nb-font-display px-3 py-2 font-bold uppercase">
                    {isVi ? "Mô tả" : "Description"}
                  </th>
                </tr>
              </thead>
              <tbody>
                {MCP_TOOLS.map((tool) => (
                  <tr key={tool.name} className="border-t border-[var(--nb-border)]/25">
                    <td className="px-3 py-2.5 font-mono font-bold text-[var(--nb-accent)] whitespace-nowrap">
                      {tool.name}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-[11px] text-[var(--nb-fg)]">
                      {tool.params}
                    </td>
                    <td className="px-3 py-2.5 text-[var(--nb-muted)]">
                      {isVi ? tool.descVi : tool.descEn}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 6 Open-Source Knowledge Files */}
        <section className="space-y-3">
          <h2 className="nb-font-display text-xl font-bold">
            {isVi ? "4. Sáu Tệp Tri Thức Trong skills/nibble-ui/" : "4. Knowledge Pack Files (skills/nibble-ui/)"}
          </h2>
          <div className="grid gap-3 md:grid-cols-2">
            {SKILL_FILES.map((file) => (
              <Card key={file.path} variant="elevated">
                <CardContent className="space-y-2 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <code className="break-all font-mono text-[11px] font-bold text-[var(--nb-accent)]">
                      {file.path}
                    </code>
                    <Badge variant="outline" className="text-[9px] uppercase">
                      {file.topic}
                    </Badge>
                  </div>
                  <p className="text-xs leading-relaxed text-[var(--nb-muted)]">
                    {isVi ? file.descVi : file.descEn}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Open Resources */}
        <section className="nb-frame flex flex-wrap items-center justify-between gap-4 bg-[var(--nb-surface-alt)] p-5">
          <div className="space-y-1">
            <div className="nb-font-display text-sm font-bold uppercase">
              {isVi ? "Tài Nguyên AI Tĩnh (MCP Resources)" : "Static AI Index & MCP Resources"}
            </div>
            <p className="text-xs text-[var(--nb-muted)]">
              {isVi
                ? "100% mã nguồn mở công khai — truy cập thẳng qua HTTP hoặc URI nibble://"
                : "100% open-source public artifacts served over HTTP and nibble:// MCP URIs."}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a
              href={assetUrl("/llms.txt")}
              target="_blank"
              rel="noreferrer"
              className="nb-surface nb-interactive inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-[var(--nb-fg)] no-underline"
            >
              <SparklesIcon size={13} />
              /llms.txt
            </a>
            <a
              href={assetUrl("/r/registry.json")}
              target="_blank"
              rel="noreferrer"
              className="nb-surface nb-interactive inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-[var(--nb-fg)] no-underline"
            >
              <TerminalIcon size={13} />
              /r/registry.json
            </a>
          </div>
        </section>
      </div>
    </DocsLayout>
  );
}
