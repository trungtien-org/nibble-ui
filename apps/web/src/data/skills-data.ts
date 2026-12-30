import catalogJson from "../../../../skills/catalog.json";

export type SkillKind = "executable" | "playbook";
export type SkillCategoryId = "pixel-art" | "ui-architecture" | "tooling-audit";
export type InstallTargetId = "agents" | "claude" | "antigravity";

export interface SkillCategoryMeta {
  id: SkillCategoryId;
  label: string;
  labelVi: string;
}

export interface SkillEntry {
  name: string;
  slug: string;
  title: string;
  titleVi: string;
  summary: string;
  summaryVi: string;
  category: SkillCategoryId;
  kind: SkillKind;
  featured: boolean;
  updated: string;
  path: string;
  script: string | null;
  scriptCommand: string | null;
  installCommand: string;
  tags: string[];
}

export interface ResolvedSkill extends SkillEntry {
  markdown: string;
  scriptSource: string | null;
}

export interface SkillCatalogData {
  version: string;
  updated: string;
  repo: string;
  total: number;
  counts: {
    executable: number;
    playbook: number;
  };
  categories: SkillCategoryMeta[];
  skills: SkillEntry[];
}

export interface InstallTargetMeta {
  id: InstallTargetId;
  label: string;
  labelVi: string;
  path: string;
  flag: string;
  noteEn: string;
  noteVi: string;
}

export interface DiurnalRampPreset {
  id: "dawn" | "morning-haze" | "sunset" | "night";
  hour: number;
  hourLabel: string;
  labelEn: string;
  labelVi: string;
  stops: readonly [string, string, string, string, string, string];
  horizonGlow: string;
  celestialStamp: "radiant-sun" | "crescent-moon";
  textTone: "light" | "dark";
}

const RAW_MARKDOWN_MODULES = import.meta.glob(
  "../../../../skills/nbl-*/SKILL.md",
  {
    query: "?raw",
    import: "default",
    eager: true,
  },
) as Record<string, string>;

const RAW_SCRIPT_MODULES = import.meta.glob(
  "../../../../skills/nbl-*/scripts/*.mjs",
  {
    query: "?raw",
    import: "default",
    eager: true,
  },
) as Record<string, string>;

function lookupRawBySuffix(
  modules: Record<string, string>,
  relativePath: string | null,
): string | null {
  if (!relativePath) return null;
  const normalizedTarget = relativePath.replace(/\\/g, "/");
  for (const [key, content] of Object.entries(modules)) {
    const normalizedKey = key.replace(/\\/g, "/");
    if (normalizedKey.endsWith(normalizedTarget)) {
      return content;
    }
  }
  return null;
}

export const SKILLS_CATALOG = catalogJson as SkillCatalogData;

export const SKILL_CATEGORIES: readonly SkillCategoryMeta[] =
  SKILLS_CATALOG.categories;

export const SKILLS_LIST: readonly ResolvedSkill[] = SKILLS_CATALOG.skills.map(
  (entry) => ({
    ...entry,
    markdown:
      lookupRawBySuffix(RAW_MARKDOWN_MODULES, entry.path) ??
      `# ${entry.name}\n\n${entry.summary}`,
    scriptSource: lookupRawBySuffix(RAW_SCRIPT_MODULES, entry.script),
  }),
);

export const SKILL_COUNTS = {
  total: SKILLS_LIST.length,
  executable: SKILLS_LIST.filter((s) => s.kind === "executable").length,
  playbook: SKILLS_LIST.filter((s) => s.kind === "playbook").length,
  byCategory: SKILLS_LIST.reduce<Record<SkillCategoryId, number>>(
    (acc, s) => {
      acc[s.category] = (acc[s.category] ?? 0) + 1;
      return acc;
    },
    {
      "pixel-art": 0,
      "ui-architecture": 0,
      "tooling-audit": 0,
    },
  ),
};

export const FEATURED_SKILL: ResolvedSkill =
  SKILLS_LIST.find((s) => s.featured) ?? SKILLS_LIST[0];

export const INSTALL_TARGETS: readonly InstallTargetMeta[] = [
  {
    id: "agents",
    label: "Cursor & Codex",
    labelVi: "Cursor & Codex",
    path: ".agents/skills/",
    flag: "",
    noteEn: "Default universal folder for Cursor, Codex CLI, and OpenCode.",
    noteVi: "Thư mục chuẩn mặc định cho Cursor, Codex CLI và OpenCode.",
  },
  {
    id: "claude",
    label: "Claude Code",
    labelVi: "Claude Code",
    path: ".claude/skills/",
    flag: "--claude",
    noteEn: "Appends --claude so skills install straight into .claude/skills/.",
    noteVi: "Tự thêm cờ --claude để cài trực tiếp vào .claude/skills/.",
  },
  {
    id: "antigravity",
    label: "Antigravity",
    labelVi: "Antigravity",
    path: ".agents/skills/nbl-*",
    flag: "",
    noteEn: "Discovers all nbl-* SKILL.md folders with scripts automatically.",
    noteVi: "Tự động phát hiện toàn bộ thư mục nbl-* kèm script thực thi.",
  },
];

export function buildInstallCommand(
  slug: string | "all",
  target: InstallTargetId,
): string {
  const base =
    slug === "all"
      ? "npx @nibble-ui/cli skill add all"
      : `npx @nibble-ui/cli skill add ${slug}`;
  return target === "claude" ? `${base} --claude` : base;
}

export function buildScriptCommand(
  scriptCommand: string,
  target: InstallTargetId,
): string {
  if (target === "claude") {
    return scriptCommand.replace(/\.agents\/skills\//g, ".claude/skills/");
  }
  return scriptCommand;
}

export const DIURNAL_RAMP_PRESETS: readonly DiurnalRampPreset[] = [
  {
    id: "dawn",
    hour: 5.5,
    hourLabel: "05:30",
    labelEn: "Dawn",
    labelVi: "Bình minh",
    stops: ["#2c3063", "#584880", "#9c6282", "#d9827b", "#f0a98d", "#fcd7b6"],
    horizonGlow: "#ffebd1",
    celestialStamp: "radiant-sun",
    textTone: "light",
  },
  {
    id: "morning-haze",
    hour: 8.5,
    hourLabel: "08:30",
    labelEn: "Morning Haze",
    labelVi: "Sương sớm",
    stops: ["#479be0", "#69b4ed", "#8ecaf5", "#b6dcf9", "#e0e6f7", "#fce3f0"],
    horizonGlow: "#fff0f7",
    celestialStamp: "radiant-sun",
    textTone: "dark",
  },
  {
    id: "sunset",
    hour: 18.5,
    hourLabel: "18:30",
    labelEn: "Sunset",
    labelVi: "Hoàng hôn",
    stops: ["#2a2252", "#5c3468", "#9e4b64", "#d46e59", "#f09a64", "#ffd08c"],
    horizonGlow: "#ffe8b6",
    celestialStamp: "radiant-sun",
    textTone: "light",
  },
  {
    id: "night",
    hour: 23.0,
    hourLabel: "23:00",
    labelEn: "Night",
    labelVi: "Ban đêm",
    stops: ["#0b1026", "#121a38", "#1a254b", "#24335e", "#2d3c6e", "#36457a"],
    horizonGlow: "#48588f",
    celestialStamp: "crescent-moon",
    textTone: "light",
  },
];

export const MCP_CONFIG_SNIPPET = `{
  "mcpServers": {
    "nibble-ui": {
      "command": "npx",
      "args": ["-y", "@nibble-ui/cli", "mcp"]
    }
  }
}`;

export const MCP_EDITORS = [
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
    noteEn: "Global or workspace .cursor/mcp.json for live component & skill lookup.",
    noteVi: "Cấu hình toàn cục hoặc .cursor/mcp.json để tra cứu component & skill tức thì.",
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

export const MCP_TOOLS = [
  {
    name: "list_components",
    params: 'type?: "all" | "base" | "ui" | "block"',
    isNew: false,
    descEn:
      "Lists all 125 registry items grouped by foundation, UI primitives, and signature blocks (incl. 12 tactile micro-components & 4 full-app templates).",
    descVi:
      "Liệt kê toàn bộ 113 mục registry theo nhóm base, UI primitives và signature blocks (gồm 4 full-app templates).",
  },
  {
    name: "search_components",
    params: "query: string",
    isNew: false,
    descEn:
      "Case-insensitive search across component names, titles, and descriptions.",
    descVi:
      "Tìm kiếm không phân biệt hoa thường theo tên, tiêu đề và mô tả component.",
  },
  {
    name: "get_component",
    params: "name: string, includeCode?: boolean",
    isNew: false,
    descEn:
      "Returns full registry metadata, dependencies, file paths, and optional source code.",
    descVi:
      "Trả về metadata đầy đủ, dependencies, đường dẫn file và mã nguồn tùy chọn.",
  },
  {
    name: "list_themes_and_tokens",
    params: "—",
    isNew: false,
    descEn:
      "Returns 5 pixel eras, 4 densities, 3 bit-depths, PixelCursor modes, Dawn & Morning Haze palettes, and --nb-* tokens.",
    descVi:
      "Trả về 5 thời đại theme, 4 mật độ, 3 bit-depth, chế độ PixelCursor, bảng màu Dawn & Morning Haze và token --nb-*.",
  },
  {
    name: "get_pixel_art_guide",
    params:
      'topic?: "overview" | "bit-depth" | "animation-vfx" | "micro-pixel-engine" | "theming" | "mcp"',
    isNew: false,
    descEn:
      "Reads curated markdown guides directly from the open-source skills/nibble-ui/ pack.",
    descVi:
      "Đọc trực tiếp các hướng dẫn markdown từ bộ skill mã nguồn mở skills/nibble-ui/.",
  },
  {
    name: "generate_pixel_vfx_spec",
    params: "effect, seed?, frames?, frameSize?, palette?",
    isNew: false,
    descEn:
      "Emits deterministic seeded VFX frame specs (smoke, fire, sparks, magic, water-splash, fusion-core) and JSX.",
    descVi:
      "Sinh thông số frame VFX theo seed xác định (smoke, fire, sparks, magic, water-splash, fusion-core) kèm mã JSX.",
  },
  {
    name: "list_skills",
    params: 'kind?: "all" | "executable" | "playbook", category?, query?',
    isNew: true,
    descEn:
      "Lists Nibble UI's 12 modular nbl-* agent skills (6 executable scripts + 6 playbooks) with live filtering.",
    descVi:
      "Liệt kê 12 gói kỹ năng nbl-* mô-đun (6 script thực thi + 6 cẩm nang) có lọc theo loại, danh mục và từ khóa.",
  },
  {
    name: "get_skill",
    params: "name: string, includeScript?: boolean",
    isNew: true,
    descEn:
      "Reads the full SKILL.md content and optional scripts/*.mjs source code for any modular nbl-* skill.",
    descVi:
      "Đọc trọn vẹn nội dung SKILL.md và mã nguồn scripts/*.mjs tùy chọn cho bất kỳ gói kỹ năng nbl-* nào.",
  },
] as const;

export const MCP_RESOURCES = [
  {
    uri: "nibble://llms.txt",
    mime: "text/markdown",
    descEn: "Generated overview and complete component registry index.",
    descVi: "Tóm tắt thư viện và toàn bộ danh mục registry cho LLM.",
  },
  {
    uri: "nibble://registry.json",
    mime: "application/json",
    descEn: "shadcn-compatible registry JSON index of all 125 items.",
    descVi: "Chỉ mục JSON chuẩn shadcn gồm đầy đủ 113 mục registry.",
  },
  {
    uri: "nibble://skills/SKILL.md",
    mime: "text/markdown",
    descEn: "Open-source core Nibble UI skill guide.",
    descVi: "Tệp hướng dẫn kỹ năng cốt lõi mã nguồn mở của Nibble UI.",
  },
] as const;
