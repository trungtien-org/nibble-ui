import * as React from "react";
import {
  ArrowRightIcon,
  Badge,
  Button,
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
  CheckIcon,
  CloseIcon,
  CodeIcon,
  CopyIcon,
  Dialog,
  DialogBackdrop,
  DialogDescription,
  DialogHeader,
  DialogPopup,
  DialogPortal,
  DialogTitle,
  FileTextIcon,
  GridIcon,
  Input,
  PixelStamp,
  SearchIcon,
  SparklesIcon,
  TableIcon,
  TerminalIcon,
  drawDitherBand,
  useNibble,
} from "nibble-ui";
import { CodeBlock } from "../components/CodeBlock";
import {
  DIURNAL_RAMP_PRESETS,
  FEATURED_SKILL,
  INSTALL_TARGETS,
  MCP_CONFIG_SNIPPET,
  MCP_EDITORS,
  MCP_RESOURCES,
  MCP_TOOLS,
  SKILLS_CATALOG,
  SKILLS_LIST,
  SKILL_CATEGORIES,
  SKILL_COUNTS,
  buildInstallCommand,
  buildScriptCommand,
  type DiurnalRampPreset,
  type InstallTargetId,
  type ResolvedSkill,
  type SkillCategoryId,
} from "../data/skills-data";
import { useI18n } from "../i18n";
import { copyToClipboard } from "../lib/copy";
import { assetUrl } from "../lib/router";

type FilterKey = "all" | "executable" | SkillCategoryId;
type ViewMode = "cards" | "table";
type HeroInstallTab = "cli" | "skills";
type InspectTab = "skill" | "script";
type MarkdownView = "rendered" | "raw";

const CATEGORY_LABEL_MAP = new Map(
  SKILL_CATEGORIES.map((cat) => [cat.id, cat]),
);

function getCategoryLabel(id: SkillCategoryId, isVi: boolean): string {
  const meta = CATEGORY_LABEL_MAP.get(id);
  if (!meta) return id;
  return isVi ? meta.labelVi : meta.label;
}

function stripFrontmatter(raw: string): {
  meta: Record<string, string>;
  body: string;
} {
  const normalized = raw.replace(/\r\n/g, "\n");
  if (!normalized.startsWith("---\n")) {
    return { meta: {}, body: normalized };
  }
  const endIdx = normalized.indexOf("\n---\n", 4);
  if (endIdx === -1) {
    return { meta: {}, body: normalized };
  }
  const headerBlock = normalized.slice(4, endIdx);
  const meta: Record<string, string> = {};
  for (const line of headerBlock.split("\n")) {
    const colon = line.indexOf(":");
    if (colon > 0) {
      const k = line.slice(0, colon).trim();
      const v = line.slice(colon + 1).trim();
      if (k && v) meta[k] = v;
    }
  }
  return { meta, body: normalized.slice(endIdx + 5).trim() };
}

/* -------------------------------------------------------------------------- */
/* Lightweight XSS-safe Markdown Renderer for Inspect Modal                   */
/* -------------------------------------------------------------------------- */

function renderInlineMarkdown(text: string, keyPrefix: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const pattern = /(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let tokenIdx = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    const key = `${keyPrefix}-${tokenIdx++}`;
    if (token.startsWith("`") && token.endsWith("`")) {
      nodes.push(
        <code
          key={key}
          className="nb-inset break-words px-1.5 py-0.5 font-mono text-[11px] font-bold text-[var(--nb-fg)]"
        >
          {token.slice(1, -1)}
        </code>,
      );
    } else if (token.startsWith("**") && token.endsWith("**")) {
      nodes.push(
        <strong key={key} className="font-bold text-[var(--nb-fg)]">
          {token.slice(2, -2)}
        </strong>,
      );
    } else if (token.startsWith("[")) {
      const sep = token.indexOf("](");
      const label = token.slice(1, sep);
      const href = token.slice(sep + 2, -1);
      const safeHref = /^(https?:|\/|#)/.test(href) ? href : "#";
      nodes.push(
        <a
          key={key}
          href={safeHref}
          target={safeHref.startsWith("http") ? "_blank" : undefined}
          rel={safeHref.startsWith("http") ? "noreferrer" : undefined}
          className="font-semibold text-[var(--nb-accent)] underline underline-offset-2"
        >
          {label}
        </a>,
      );
    }
    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }
  return nodes;
}

function SkillMarkdownView({ content }: { content: string }) {
  const { body } = React.useMemo(() => stripFrontmatter(content), [content]);
  const lines = React.useMemo(() => body.split("\n"), [body]);

  const blocks: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i] ?? "";
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Fenced code block
    if (trimmed.startsWith("```")) {
      const lang = trimmed.slice(3).trim() || "text";
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !(lines[i] ?? "").trim().startsWith("```")) {
        codeLines.push(lines[i] ?? "");
        i++;
      }
      i++;
      blocks.push(
        <CodeBlock
          key={`code-${i}`}
          code={codeLines.join("\n")}
          label={lang}
          compact
        />,
      );
      continue;
    }

    // Headings
    if (trimmed.startsWith("### ")) {
      blocks.push(
        <h4
          key={`h3-${i}`}
          className="nb-font-display pt-2 text-sm font-bold leading-snug text-[var(--nb-fg)]"
        >
          {renderInlineMarkdown(trimmed.slice(4), `h3-${i}`)}
        </h4>,
      );
      i++;
      continue;
    }
    if (trimmed.startsWith("## ")) {
      blocks.push(
        <h3
          key={`h2-${i}`}
          className="nb-font-display border-b-2 border-[var(--nb-border)]/25 pb-1 pt-3 text-base font-bold leading-snug text-[var(--nb-fg)]"
        >
          {renderInlineMarkdown(trimmed.slice(3), `h2-${i}`)}
        </h3>,
      );
      i++;
      continue;
    }
    if (trimmed.startsWith("# ")) {
      blocks.push(
        <h2
          key={`h1-${i}`}
          className="nb-font-display text-lg font-bold leading-snug text-[var(--nb-fg)]"
        >
          {renderInlineMarkdown(trimmed.slice(2), `h1-${i}`)}
        </h2>,
      );
      i++;
      continue;
    }

    // Markdown table
    if (
      trimmed.startsWith("|") &&
      i + 1 < lines.length &&
      (lines[i + 1] ?? "").trim().startsWith("|") &&
      /-{2,}/.test(lines[i + 1] ?? "")
    ) {
      const parseRow = (row: string) =>
        row
          .trim()
          .replace(/^\|/, "")
          .replace(/\|$/, "")
          .split("|")
          .map((cell) => cell.trim());

      const headers = parseRow(trimmed);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && (lines[i] ?? "").trim().startsWith("|")) {
        rows.push(parseRow(lines[i] ?? ""));
        i++;
      }
      blocks.push(
        <div key={`tbl-${i}`} className="nb-surface overflow-x-auto">
          <table className="w-full min-w-[26rem] border-collapse text-left text-xs">
            <thead className="border-b-2 border-[var(--nb-border)] bg-[var(--nb-surface-alt)]">
              <tr>
                {headers.map((h, hi) => (
                  <th
                    key={`th-${hi}`}
                    className="nb-font-display px-2.5 py-2 font-bold uppercase"
                  >
                    {renderInlineMarkdown(h, `th-${i}-${hi}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, ri) => (
                <tr key={`tr-${ri}`} className="border-t border-[var(--nb-border)]/25">
                  {r.map((cell, ci) => (
                    <td key={`td-${ci}`} className="px-2.5 py-2 text-[var(--nb-muted)]">
                      {renderInlineMarkdown(cell, `td-${i}-${ri}-${ci}`)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
      continue;
    }

    // Blockquote
    if (trimmed.startsWith("> ")) {
      const quoteLines: string[] = [];
      while (i < lines.length && (lines[i] ?? "").trim().startsWith("> ")) {
        quoteLines.push((lines[i] ?? "").trim().slice(2));
        i++;
      }
      blocks.push(
        <blockquote
          key={`bq-${i}`}
          className="border-l-4 border-[var(--nb-accent)] bg-[var(--nb-surface-alt)] px-3 py-2 text-xs leading-relaxed text-[var(--nb-muted)]"
        >
          {renderInlineMarkdown(quoteLines.join(" "), `bq-${i}`)}
        </blockquote>,
      );
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test((lines[i] ?? "").trim())) {
        items.push((lines[i] ?? "").trim().replace(/^\d+\.\s+/, ""));
        i++;
      }
      blocks.push(
        <ol key={`ol-${i}`} className="list-decimal space-y-1.5 pl-5 text-xs leading-relaxed text-[var(--nb-muted)] sm:text-sm">
          {items.map((item, idx) => (
            <li key={`oli-${idx}`}>
              {renderInlineMarkdown(item, `oli-${i}-${idx}`)}
            </li>
          ))}
        </ol>,
      );
      continue;
    }

    // Unordered list
    if (/^[-*]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test((lines[i] ?? "").trim())) {
        items.push((lines[i] ?? "").trim().replace(/^[-*]\s+/, ""));
        i++;
      }
      blocks.push(
        <ul key={`ul-${i}`} className="list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-[var(--nb-muted)] sm:text-sm">
          {items.map((item, idx) => (
            <li key={`uli-${idx}`}>
              {renderInlineMarkdown(item, `uli-${i}-${idx}`)}
            </li>
          ))}
        </ul>,
      );
      continue;
    }

    // Paragraph
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      (lines[i] ?? "").trim() !== "" &&
      !(lines[i] ?? "").trim().startsWith("#") &&
      !(lines[i] ?? "").trim().startsWith("```") &&
      !(lines[i] ?? "").trim().startsWith("|") &&
      !(lines[i] ?? "").trim().startsWith("> ") &&
      !/^[-*]\s+/.test((lines[i] ?? "").trim()) &&
      !/^\d+\.\s+/.test((lines[i] ?? "").trim())
    ) {
      paraLines.push((lines[i] ?? "").trim());
      i++;
    }
    blocks.push(
      <p key={`p-${i}`} className="text-xs leading-relaxed text-[var(--nb-muted)] sm:text-sm">
        {renderInlineMarkdown(paraLines.join(" "), `p-${i}`)}
      </p>,
    );
  }

  return <div className="space-y-3">{blocks}</div>;
}

/* -------------------------------------------------------------------------- */
/* Featured Interactive Demo: Live Bayer 4×4 Diurnal Ramp Studio              */
/* -------------------------------------------------------------------------- */

function BayerRampMiniCanvas({ preset }: { preset: DiurnalRampPreset }) {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.imageSmoothingEnabled = false;

    const stops = preset.stops;
    const bandCount = stops.length - 1;
    const bandHeight = Math.ceil(h / bandCount);

    for (let i = 0; i < bandCount; i++) {
      const y = i * bandHeight;
      drawDitherBand(
        ctx,
        0,
        y,
        w,
        bandHeight,
        stops[i] ?? "#000000",
        stops[i + 1] ?? "#000000",
        0.5,
      );
    }

    // Crisp horizon glow strip
    ctx.fillStyle = preset.horizonGlow;
    ctx.globalAlpha = 0.25;
    ctx.fillRect(0, h - 14, w, 14);
    ctx.globalAlpha = 1;

    // Subtle ground silhouette ridge so stamps sit naturally
    ctx.fillStyle =
      preset.id === "night"
        ? "#0a0e20"
        : preset.id === "morning-haze"
          ? "#3b6e56"
          : preset.id === "dawn"
            ? "#2d2846"
            : "#2a1f36";
    ctx.fillRect(0, h - 10, w, 10);
    ctx.fillRect(0, h - 12, 54, 2);
    ctx.fillRect(108, h - 12, 52, 2);

    // Stars at night
    if (preset.id === "night") {
      const stars = [
        [14, 10],
        [34, 19],
        [62, 8],
        [88, 15],
        [124, 9],
        [146, 21],
        [52, 28],
        [108, 25],
      ];
      ctx.fillStyle = "#fef6d8";
      for (const [sx, sy] of stars) {
        ctx.fillRect(sx, sy, 1, 1);
      }
    }
  }, [preset]);

  return (
    <canvas
      ref={canvasRef}
      width={160}
      height={88}
      className="nb-pixelated block h-full w-full"
      aria-label={`Bayer 4x4 dithered ${preset.labelEn} sky ramp`}
    />
  );
}

/* -------------------------------------------------------------------------- */
/* Main Page Component                                                        */
/* -------------------------------------------------------------------------- */

export function SkillsPage() {
  const { locale } = useI18n();
  const isVi = locale === "vi";
  const { playSound } = useNibble();

  const [heroTab, setHeroTab] = React.useState<HeroInstallTab>("cli");
  const [target, setTarget] = React.useState<InstallTargetId>("agents");
  const [filter, setFilter] = React.useState<FilterKey>("all");
  const [query, setQuery] = React.useState("");
  const [viewMode, setViewMode] = React.useState<ViewMode>("cards");
  const [rampId, setRampId] = React.useState<DiurnalRampPreset["id"]>("dawn");

  const [inspectSkill, setInspectSkill] = React.useState<ResolvedSkill | null>(
    null,
  );
  const [inspectTab, setInspectTab] = React.useState<InspectTab>("skill");
  const [mdView, setMdView] = React.useState<MarkdownView>("rendered");

  const [copiedId, setCopiedId] = React.useState<string | null>(null);
  const copyTimerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopy = async (id: string, text: string) => {
    await copyToClipboard(text);
    setCopiedId(id);
    playSound("confirm");
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedId((cur) => (cur === id ? null : cur));
    }, 1700);
  };

  const openInspect = (
    skill: ResolvedSkill,
    initialTab: InspectTab = "skill",
  ) => {
    setInspectSkill(skill);
    setInspectTab(
      initialTab === "script" && skill.scriptSource ? "script" : "skill",
    );
    setMdView("rendered");
    playSound("open");
  };

  const activePreset =
    DIURNAL_RAMP_PRESETS.find((p) => p.id === rampId) ??
    DIURNAL_RAMP_PRESETS[0];

  const activeTargetMeta =
    INSTALL_TARGETS.find((t) => t.id === target) ?? INSTALL_TARGETS[0];

  const heroCommand =
    heroTab === "cli"
      ? buildInstallCommand("all", target)
      : "npx skills add trungtien-org/nibble-ui";

  const filteredSkills = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return SKILLS_LIST.filter((skill) => {
      if (filter === "executable" && skill.kind !== "executable") return false;
      if (
        filter !== "all" &&
        filter !== "executable" &&
        skill.category !== filter
      ) {
        return false;
      }
      if (!q) return true;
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
      return hay.includes(q);
    });
  }, [filter, query]);

  const showFeatured = filter === "all" && query.trim() === "";

  const filterOptions: Array<{
    key: FilterKey;
    label: string;
    count: number;
    icon?: React.ReactNode;
  }> = [
    {
      key: "all",
      label: isVi ? "Tất cả kỹ năng" : "All skills",
      count: SKILL_COUNTS.total,
    },
    {
      key: "executable",
      label: isVi ? "Gói thực thi (script)" : "Executable packages",
      count: SKILL_COUNTS.executable,
      icon: <TerminalIcon size={12} />,
    },
    ...SKILL_CATEGORIES.map((cat) => ({
      key: cat.id as FilterKey,
      label: isVi ? cat.labelVi : cat.label,
      count: SKILL_COUNTS.byCategory[cat.id] ?? 0,
    })),
  ];

  const hasActiveFilters = filter !== "all" || query.trim() !== "";

  return (
    <div className="mx-auto w-full max-w-[90rem] space-y-12 px-4 py-6 sm:px-6 lg:py-10">
      {/* ------------------------------------------------------------------ */}
      {/* 1. HERO SECTION (2 Columns Desktop, 1 Column Mobile)               */}
      {/* ------------------------------------------------------------------ */}
      <section className="nb-frame relative overflow-hidden bg-[var(--nb-surface)] p-5 sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "linear-gradient(to right, var(--nb-fg) 1px, transparent 1px), linear-gradient(to bottom, var(--nb-fg) 1px, transparent 1px)",
            backgroundSize: "16px 16px",
          }}
        />

        <div className="relative grid gap-6 lg:grid-cols-12 lg:items-center lg:gap-8">
          {/* Hero Left */}
          <div className="min-w-0 space-y-4 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="accent">
                <SparklesIcon size={12} />
                <span>AGENT SKILLS · NBL-*</span>
              </Badge>
              <Badge variant="outline">
                {isVi ? "MÃ NGUỒN MỞ · MIT" : "OPEN SOURCE · MIT"}
              </Badge>
            </div>

            <h1 className="nb-font-display text-3xl font-bold leading-tight tracking-tight text-[var(--nb-fg)] sm:text-4xl lg:text-[42px]">
              {isVi
                ? "Bộ Kỹ Năng cho AI Agent Pixel"
                : "Skills for Pixel UI Agents"}
            </h1>

            <p className="max-w-2xl text-sm leading-relaxed text-[var(--nb-muted)] sm:text-base">
              {isVi
                ? "Quy tắc thiết kế pixel 8/16/32/64-bit, script kiểm toán Node 22 không phụ thuộc ngoài và máy chủ MCP tích hợp sẵn — cài thẳng vào Claude Code, Cursor, Codex và Antigravity."
                : "Battle-tested pixel design rules, zero-dependency Node 22 audit scripts, and a built-in MCP server — ready to install straight into Claude Code, Cursor, Codex, and Antigravity."}
            </p>

            <div className="flex flex-wrap gap-2 pt-1 text-[11px] font-bold">
              <span className="nb-surface inline-flex items-center gap-1.5 px-2.5 py-1">
                <SparklesIcon size={12} className="text-[var(--nb-accent)]" />
                {SKILL_COUNTS.total} {isVi ? "Kỹ năng" : "Skills"}
              </span>
              <span className="nb-surface inline-flex items-center gap-1.5 px-2.5 py-1">
                <TerminalIcon size={12} className="text-[var(--nb-accent)]" />
                {SKILL_COUNTS.executable} {isVi ? "Thực thi" : "Executable"}
              </span>
              <span className="nb-surface inline-flex items-center gap-1.5 px-2.5 py-1">
                <FileTextIcon size={12} className="text-[var(--nb-accent)]" />
                {SKILL_COUNTS.playbook} {isVi ? "Playbooks" : "Playbooks"}
              </span>
              <span className="nb-surface inline-flex items-center gap-1.5 px-2.5 py-1">
                <CodeIcon size={12} className="text-[var(--nb-accent)]" />
                {MCP_TOOLS.length} MCP Tools
              </span>
            </div>
          </div>

          {/* Hero Right: Install full catalog */}
          <div className="min-w-0 lg:col-span-5">
            <div className="nb-well overflow-hidden border border-[var(--nb-border)]/40">
              <div className="nb-titlebar flex items-center justify-between gap-2 px-3 py-2">
                <span className="nb-font-display text-xs font-bold uppercase tracking-wide">
                  {isVi ? "Cài trọn bộ catalog" : "Install full catalog"}
                </span>
                <span className="font-mono text-[10px] opacity-85">
                  v{SKILLS_CATALOG.version}
                </span>
              </div>

              <div className="space-y-3 p-4">
                <div
                  role="tablist"
                  aria-label={isVi ? "Chọn công cụ cài đặt" : "Install CLI"}
                  className="grid grid-cols-2 gap-1 border-2 border-[var(--nb-border)] bg-[var(--nb-surface-alt)] p-0.5"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={heroTab === "cli"}
                    onClick={() => {
                      setHeroTab("cli");
                      playSound("click");
                    }}
                    className={`nb-font-display cursor-pointer px-2 py-1.5 text-[11px] font-bold transition-colors ${
                      heroTab === "cli"
                        ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                        : "text-[var(--nb-fg)] hover:bg-[var(--nb-surface)]"
                    }`}
                  >
                    @nibble-ui/cli
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={heroTab === "skills"}
                    onClick={() => {
                      setHeroTab("skills");
                      playSound("click");
                    }}
                    className={`nb-font-display cursor-pointer px-2 py-1.5 text-[11px] font-bold transition-colors ${
                      heroTab === "skills"
                        ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                        : "text-[var(--nb-fg)] hover:bg-[var(--nb-surface)]"
                    }`}
                  >
                    npx skills
                  </button>
                </div>

                <div className="nb-code-panel flex items-stretch justify-between overflow-hidden">
                  <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap px-3 py-2.5 font-mono text-xs font-bold text-[var(--nb-screen-fg)]">
                    <span className="mr-1.5 select-none text-[var(--nb-screen-green-strong)]">$</span>
                    {heroCommand}
                  </code>
                  <div className="flex shrink-0 items-center border-l border-[var(--nb-screen-border)] bg-[var(--nb-screen-surface)] px-2">
                    <button
                      type="button"
                      onClick={() => void handleCopy("hero-cmd", heroCommand)}
                      className="nb-interactive inline-flex shrink-0 items-center gap-1 border border-[var(--nb-screen-border)] bg-[var(--nb-screen-elevated)] px-2.5 py-1 text-[11px] font-bold text-[var(--nb-screen-fg)] hover:brightness-110"
                      aria-label={isVi ? "Chép lệnh cài" : "Copy install command"}
                    >
                      {copiedId === "hero-cmd" ? (
                        <CheckIcon size={12} />
                      ) : (
                        <CopyIcon size={12} />
                      )}
                      <span>
                        {copiedId === "hero-cmd"
                          ? isVi
                            ? "Đã chép"
                            : "Copied"
                          : isVi
                            ? "Chép"
                            : "Copy"}
                      </span>
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--nb-border)]/20 pt-2.5 text-[11px] text-[var(--nb-muted)]">
                  <span>
                    {isVi
                      ? `${SKILL_COUNTS.total} skills · ${SKILL_COUNTS.executable} thực thi · ${SKILL_COUNTS.playbook} playbook · Miễn phí & MIT`
                      : `${SKILL_COUNTS.total} skills · ${SKILL_COUNTS.executable} executable · ${SKILL_COUNTS.playbook} playbooks · Free & MIT`}
                  </span>
                  <code className="font-mono text-[10px] font-bold text-[var(--nb-fg)]">
                    {activeTargetMeta.path}
                  </code>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* 2. MAIN HUB: SIDEBAR LEFT + CATALOG CONTENT                        */}
      {/* ------------------------------------------------------------------ */}
      <section className="grid gap-6 lg:grid-cols-[268px_minmax(0,1fr)] lg:items-start">
        {/* Left Sidebar */}
        <aside className="min-w-0 space-y-4 lg:sticky lg:top-24">
          {/* Search Box */}
          <div className="nb-surface space-y-2 p-3.5">
            <label
              htmlFor="nb-skills-search"
              className="nb-font-display block text-[11px] font-bold uppercase tracking-wider text-[var(--nb-muted)]"
            >
              {isVi ? "Tìm kiếm kỹ năng" : "Search skills"}
            </label>
            <div className="relative flex items-center">
              <SearchIcon
                size={14}
                className="pointer-events-none absolute left-2.5 text-[var(--nb-muted)]"
              />
              <Input
                id="nb-skills-search"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  isVi ? "Tìm theo tên, tag, mô tả..." : "Search skills..."
                }
                className="pl-8 pr-8 text-base sm:text-xs"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label={isVi ? "Xóa tìm kiếm" : "Clear search"}
                  className="nb-touch-target absolute right-2 inline-flex h-6 w-6 cursor-pointer items-center justify-center text-[var(--nb-muted)] hover:text-[var(--nb-fg)]"
                >
                  <CloseIcon size={12} />
                </button>
              ) : null}
            </div>
          </div>

          {/* Categories Filter */}
          <div className="nb-surface space-y-1.5 p-3.5">
            <div className="nb-font-display mb-2 text-[11px] font-bold uppercase tracking-wider text-[var(--nb-muted)]">
              {isVi ? "Danh mục" : "Categories"}
            </div>
            {filterOptions.map((opt) => {
              const active = filter === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => {
                    setFilter(opt.key);
                    playSound("click");
                  }}
                  aria-pressed={active}
                  className={`flex w-full cursor-pointer items-center justify-between gap-2 border-2 px-2.5 py-2 text-left text-xs font-bold transition-colors ${
                    active
                      ? "border-[var(--nb-border)] bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                      : "border-transparent text-[var(--nb-fg)] hover:border-[var(--nb-border)] hover:bg-[var(--nb-surface-alt)]"
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-1.5">
                    {opt.icon ? (
                      <span className="shrink-0">{opt.icon}</span>
                    ) : null}
                    <span className="truncate">{opt.label}</span>
                  </span>
                  <span
                    className={`shrink-0 font-mono text-[10px] font-bold ${
                      active
                        ? "opacity-95"
                        : "text-[var(--nb-muted)]"
                    }`}
                  >
                    ({opt.count})
                  </span>
                </button>
              );
            })}
          </div>

          {/* Install Targets Selector */}
          <div className="nb-surface space-y-2 p-3.5">
            <div className="nb-font-display text-[11px] font-bold uppercase tracking-wider text-[var(--nb-muted)]">
              INSTALL TARGETS
            </div>
            <div className="space-y-1.5">
              {INSTALL_TARGETS.map((item) => {
                const active = target === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setTarget(item.id);
                      playSound("toggle");
                    }}
                    aria-pressed={active}
                    className={`w-full cursor-pointer border-2 px-2.5 py-2 text-left transition-colors ${
                      active
                        ? "border-[var(--nb-border)] bg-[var(--nb-surface-alt)] ring-2 ring-[var(--nb-accent)]"
                        : "border-[var(--nb-border)]/35 bg-[var(--nb-surface)] hover:border-[var(--nb-border)] hover:bg-[var(--nb-surface-alt)]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="nb-font-display text-xs font-bold text-[var(--nb-fg)]">
                        {isVi ? item.labelVi : item.label}
                      </span>
                      {item.flag ? (
                        <Badge
                          variant={active ? "accent" : "outline"}
                          className="font-mono text-[9px]"
                        >
                          {item.flag}
                        </Badge>
                      ) : active ? (
                        <Badge variant="accent" className="text-[9px]">
                          ON
                        </Badge>
                      ) : null}
                    </div>
                    <code className="mt-0.5 block truncate font-mono text-[10px] text-[var(--nb-muted)]">
                      {item.path}
                    </code>
                  </button>
                );
              })}
            </div>
            <p className="pt-1 text-[11px] leading-snug text-[var(--nb-muted)]">
              {isVi ? activeTargetMeta.noteVi : activeTargetMeta.noteEn}
            </p>
          </div>
        </aside>

        {/* Main Content Column */}
        <div className="min-w-0 space-y-5">
          {/* Toolbar: Result count + View Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="nb-font-display text-sm font-bold text-[var(--nb-fg)]">
                {isVi
                  ? `Hiển thị ${filteredSkills.length} / ${SKILL_COUNTS.total} kỹ năng`
                  : `Showing ${filteredSkills.length} of ${SKILL_COUNTS.total} skills`}
              </span>
              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={() => {
                    setFilter("all");
                    setQuery("");
                    playSound("click");
                  }}
                  className="nb-surface nb-interactive inline-flex cursor-pointer items-center gap-1 px-2 py-0.5 text-[11px] font-bold text-[var(--nb-accent)]"
                >
                  <CloseIcon size={10} />
                  {isVi ? "Đặt lại lọc" : "Reset"}
                </button>
              ) : null}
            </div>

            <div
              role="group"
              aria-label={isVi ? "Chế độ hiển thị" : "View mode"}
              className="inline-flex border-2 border-[var(--nb-border)] bg-[var(--nb-surface-alt)] p-0.5"
            >
              <button
                type="button"
                onClick={() => {
                  setViewMode("cards");
                  playSound("click");
                }}
                aria-pressed={viewMode === "cards"}
                className={`nb-font-display inline-flex cursor-pointer items-center gap-1.5 px-3 py-1 text-[11px] font-bold uppercase transition-colors ${
                  viewMode === "cards"
                    ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                    : "text-[var(--nb-fg)] hover:bg-[var(--nb-surface)]"
                }`}
              >
                <GridIcon size={12} />
                Cards
              </button>
              <button
                type="button"
                onClick={() => {
                  setViewMode("table");
                  playSound("click");
                }}
                aria-pressed={viewMode === "table"}
                className={`nb-font-display inline-flex cursor-pointer items-center gap-1.5 px-3 py-1 text-[11px] font-bold uppercase transition-colors ${
                  viewMode === "table"
                    ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                    : "text-[var(--nb-fg)] hover:bg-[var(--nb-surface)]"
                }`}
              >
                <TableIcon size={12} />
                Table
              </button>
            </div>
          </div>

          {/* Featured Interactive Card (shown on All + no search) */}
          {showFeatured && FEATURED_SKILL ? (
            <article className="nb-frame overflow-hidden bg-[var(--nb-surface)]">
              <div className="grid gap-0 lg:grid-cols-12">
                {/* Featured Left */}
                <div className="flex min-w-0 flex-col justify-between gap-4 p-5 sm:p-6 lg:col-span-6">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="accent">
                        <TerminalIcon size={11} />
                        <span>FEATURED · EXECUTABLE</span>
                      </Badge>
                      <Badge variant="outline">
                        {getCategoryLabel(FEATURED_SKILL.category, isVi)}
                      </Badge>
                    </div>

                    <code className="block font-mono text-xs font-bold text-[var(--nb-accent)]">
                      {FEATURED_SKILL.name}
                    </code>

                    <h2 className="nb-font-display text-xl font-bold leading-snug text-[var(--nb-fg)] sm:text-2xl">
                      {isVi ? FEATURED_SKILL.titleVi : FEATURED_SKILL.title}
                    </h2>

                    <p className="text-xs leading-relaxed text-[var(--nb-muted)] sm:text-sm">
                      {isVi ? FEATURED_SKILL.summaryVi : FEATURED_SKILL.summary}
                    </p>
                  </div>

                  <div className="space-y-3">
                    <div className="nb-code-panel flex items-center justify-between gap-2 px-3 py-2">
                      <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-[11px] font-bold text-slate-100">
                        {buildInstallCommand(FEATURED_SKILL.slug, target)}
                      </code>
                      <button
                        type="button"
                        onClick={() =>
                          void handleCopy(
                            `featured-${FEATURED_SKILL.slug}`,
                            buildInstallCommand(FEATURED_SKILL.slug, target),
                          )
                        }
                        className="nb-interactive inline-flex shrink-0 items-center gap-1 border border-[var(--nb-screen-border)] bg-[var(--nb-screen-elevated)] px-2 py-1 text-[10px] font-bold text-[var(--nb-screen-fg)] hover:brightness-110"
                      >
                        {copiedId === `featured-${FEATURED_SKILL.slug}` ? (
                          <CheckIcon size={11} />
                        ) : (
                          <CopyIcon size={11} />
                        )}
                        {copiedId === `featured-${FEATURED_SKILL.slug}`
                          ? isVi
                            ? "Đã chép"
                            : "Copied"
                          : isVi
                            ? "Chép"
                            : "Copy"}
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <Button
                        size="sm"
                        onClick={() => openInspect(FEATURED_SKILL, "skill")}
                      >
                        <span>
                          {isVi
                            ? "Xem SKILL.md & Script"
                            : "Inspect SKILL.md & Script"}
                        </span>
                        <ArrowRightIcon size={13} />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openInspect(FEATURED_SKILL, "script")}
                      >
                        <TerminalIcon size={13} />
                        <span>generate-ramp.mjs</span>
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Featured Right: Live Bayer 4×4 Interactive Demo */}
                <div className="flex min-w-0 flex-col justify-between gap-3 border-t-2 border-[var(--nb-border)] bg-[var(--nb-surface-alt)] p-4 sm:p-5 lg:col-span-6 lg:border-l-2 lg:border-t-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="nb-font-display text-[11px] font-bold uppercase tracking-wider text-[var(--nb-fg)]">
                      {isVi
                        ? "Demo Trực Tiếp · Bayer 4×4 Sky Ramp"
                        : "Live Preview · Bayer 4×4 Sky Ramp"}
                    </span>
                    <span className="nb-inset px-1.5 py-0.5 font-mono text-[10px] font-bold text-[var(--nb-fg)]">
                      {activePreset.hourLabel}
                    </span>
                  </div>

                  {/* 4 Diurnal Preset Buttons */}
                  <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                    {DIURNAL_RAMP_PRESETS.map((preset) => {
                      const active = preset.id === activePreset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => {
                            setRampId(preset.id);
                            playSound("blip");
                          }}
                          aria-pressed={active}
                          className={`nb-font-display cursor-pointer border-2 px-2 py-1 text-[10px] font-bold transition-colors ${
                            active
                              ? "border-[var(--nb-border)] bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                              : "border-[var(--nb-border)]/50 bg-[var(--nb-surface)] text-[var(--nb-fg)] hover:border-[var(--nb-border)]"
                          }`}
                        >
                          {isVi ? preset.labelVi : preset.labelEn}
                        </button>
                      );
                    })}
                  </div>

                  {/* Bayer 4×4 Dithered Canvas + Animated PixelStamps */}
                  <div className="relative h-44 overflow-hidden border-2 border-[var(--nb-border)]">
                    <BayerRampMiniCanvas preset={activePreset} />

                    {/* Celestial stamp */}
                    <div className="pointer-events-none absolute right-5 top-3">
                      <PixelStamp
                        stamp={activePreset.celestialStamp}
                        size={42}
                        resolution={32}
                        hour={activePreset.hour}
                        animated
                      />
                    </div>

                    {/* Grounded village scene */}
                    <div className="pointer-events-none absolute bottom-2 left-3 right-3 flex items-end justify-between">
                      <div className="flex items-end gap-1">
                        <PixelStamp
                          stamp="sakura-tree"
                          size={58}
                          resolution={64}
                          hour={activePreset.hour}
                          animated
                        />
                        <PixelStamp
                          stamp="stone-lantern"
                          size={34}
                          resolution={32}
                          hour={activePreset.hour}
                          animated
                        />
                      </div>
                      <PixelStamp
                        stamp="alpine-cabin"
                        size={68}
                        resolution={64}
                        hour={activePreset.hour}
                        animated
                      />
                    </div>

                    {/* Status label */}
                    <div
                      className={`pointer-events-none absolute left-2.5 top-2 border border-current/40 px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase ${
                        activePreset.textTone === "dark"
                          ? "bg-white/60 text-slate-900"
                          : "bg-black/45 text-amber-100"
                      }`}
                    >
                      {activePreset.id} · BAYER 4×4
                    </div>
                  </div>

                  {/* 6 Click-to-Copy Sky Ramp Swatches */}
                  <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6">
                    {activePreset.stops.map((hex, idx) => {
                      const swatchId = `swatch-${activePreset.id}-${idx}`;
                      const copied = copiedId === swatchId;
                      return (
                        <button
                          key={swatchId}
                          type="button"
                          onClick={() => void handleCopy(swatchId, hex)}
                          title={`Copy ${hex} (--nb-sky-${idx})`}
                          className="group cursor-pointer border-2 border-[var(--nb-border)] bg-[var(--nb-surface)] p-0.5 text-center transition-transform hover:-translate-y-0.5"
                        >
                          <div
                            className="h-5 w-full"
                            style={{ backgroundColor: hex }}
                          />
                          <div className="truncate py-0.5 font-mono text-[9px] font-bold text-[var(--nb-fg)]">
                            {copied ? "OK!" : hex.toUpperCase()}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </article>
          ) : null}

          {/* Empty State */}
          {filteredSkills.length === 0 ? (
            <div className="nb-surface flex flex-col items-center justify-center gap-3 p-10 text-center">
              <SearchIcon size={24} className="text-[var(--nb-muted)]" />
              <div className="nb-font-display text-base font-bold">
                {isVi
                  ? "Không tìm thấy kỹ năng phù hợp"
                  : "No matching skills found"}
              </div>
              <p className="max-w-md text-xs text-[var(--nb-muted)]">
                {isVi
                  ? "Thử xóa từ khóa hoặc chuyển về danh mục Tất cả kỹ năng."
                  : "Try clearing your search query or switching back to All skills."}
              </p>
              <Button
                size="sm"
                onClick={() => {
                  setFilter("all");
                  setQuery("");
                }}
              >
                {isVi ? "Xem tất cả 12 kỹ năng" : "Show all 12 skills"}
              </Button>
            </div>
          ) : viewMode === "cards" ? (
            /* CARDS VIEW */
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {filteredSkills.map((skill) => {
                const installCmd = buildInstallCommand(skill.slug, target);
                const isCopied = copiedId === `card-${skill.slug}`;
                const isExecutable = skill.kind === "executable";
                return (
                  <article
                    key={skill.name}
                    className="nb-surface flex h-full flex-col gap-3 p-4 transition-colors hover:bg-[var(--nb-surface-alt)]/50"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Badge variant={isExecutable ? "accent" : "outline"}>
                        {isExecutable ? (
                          <TerminalIcon size={11} />
                        ) : (
                          <FileTextIcon size={11} />
                        )}
                        <span>{isExecutable ? "Executable" : "Playbook"}</span>
                      </Badge>
                      <span className="truncate text-[10px] font-bold uppercase text-[var(--nb-muted)]">
                        {getCategoryLabel(skill.category, isVi)}
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      <code className="block font-mono text-xs font-bold text-[var(--nb-accent)]">
                        {skill.name}
                      </code>
                      <h3 className="nb-font-display text-sm font-bold leading-snug text-[var(--nb-fg)]">
                        {isVi ? skill.titleVi : skill.title}
                      </h3>
                      <p className="line-clamp-3 text-xs leading-relaxed text-[var(--nb-muted)]">
                        {isVi ? skill.summaryVi : skill.summary}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-1">
                      {skill.tags.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="nb-inset px-1.5 py-0.5 font-mono text-[10px] text-[var(--nb-muted)]"
                        >
                          #{tag}
                        </span>
                      ))}
                      {skill.tags.length > 3 ? (
                        <span className="px-1 py-0.5 font-mono text-[10px] text-[var(--nb-muted)]">
                          +{skill.tags.length - 3}
                        </span>
                      ) : null}
                    </div>

                    <div className="mt-auto flex items-center gap-2 border-t border-[var(--nb-border)]/20 pt-3">
                      <Button
                        size="sm"
                        variant={isCopied ? "primary" : "outline"}
                        className="flex-1 justify-center"
                        onClick={() =>
                          void handleCopy(`card-${skill.slug}`, installCmd)
                        }
                      >
                        {isCopied ? (
                          <CheckIcon size={12} />
                        ) : (
                          <CopyIcon size={12} />
                        )}
                        <span>
                          {isCopied
                            ? isVi
                              ? "Đã chép"
                              : "Copied"
                            : "Copy CLI"}
                        </span>
                      </Button>
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={() => openInspect(skill, "skill")}
                      >
                        {isVi ? "Xem" : "Inspect"}
                      </Button>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            /* TABLE VIEW */
            <div className="nb-surface overflow-x-auto">
              <table className="w-full min-w-[46rem] border-collapse text-left text-xs">
                <thead className="border-b-2 border-[var(--nb-border)] bg-[var(--nb-surface-alt)]">
                  <tr>
                    <th className="nb-font-display px-3.5 py-2.5 font-bold uppercase">
                      Skill
                    </th>
                    <th className="nb-font-display px-3 py-2.5 font-bold uppercase">
                      Type
                    </th>
                    <th className="nb-font-display px-3 py-2.5 font-bold uppercase">
                      Category
                    </th>
                    <th className="nb-font-display px-3 py-2.5 font-bold uppercase">
                      Install CLI
                    </th>
                    <th className="nb-font-display px-3.5 py-2.5 text-right font-bold uppercase">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredSkills.map((skill) => {
                    const installCmd = buildInstallCommand(skill.slug, target);
                    const isCopied = copiedId === `tbl-${skill.slug}`;
                    const isExecutable = skill.kind === "executable";
                    return (
                      <tr
                        key={skill.name}
                        className="border-t border-[var(--nb-border)]/25 transition-colors hover:bg-[var(--nb-surface-alt)]/50"
                      >
                        <td className="px-3.5 py-3">
                          <code className="block font-mono text-xs font-bold text-[var(--nb-accent)]">
                            {skill.name}
                          </code>
                          <div className="mt-0.5 text-[11px] font-medium text-[var(--nb-fg)]">
                            {isVi ? skill.titleVi : skill.title}
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-3 py-3">
                          <Badge variant={isExecutable ? "accent" : "outline"}>
                            {isExecutable ? (
                              <TerminalIcon size={10} />
                            ) : (
                              <FileTextIcon size={10} />
                            )}
                            <span>{isExecutable ? "Executable" : "Playbook"}</span>
                          </Badge>
                        </td>
                        <td className="whitespace-nowrap px-3 py-3 text-[var(--nb-muted)]">
                          {getCategoryLabel(skill.category, isVi)}
                        </td>
                        <td className="px-3 py-3">
                          <div className="flex items-center gap-1.5">
                            <code className="nb-inset whitespace-nowrap px-2 py-1 font-mono text-[10px] font-bold text-[var(--nb-fg)]">
                              {installCmd}
                            </code>
                            <button
                              type="button"
                              onClick={() =>
                                void handleCopy(`tbl-${skill.slug}`, installCmd)
                              }
                              aria-label={`Copy ${installCmd}`}
                              className="nb-surface nb-interactive inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center p-0"
                            >
                              {isCopied ? (
                                <CheckIcon size={11} />
                              ) : (
                                <CopyIcon size={11} />
                              )}
                            </button>
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-3.5 py-3 text-right">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => openInspect(skill, "skill")}
                          >
                            {isVi ? "Xem" : "Inspect"}
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* 3. BUILT-IN MCP SERVER (8 TOOLS · 3 RESOURCES)                     */}
      {/* ------------------------------------------------------------------ */}
      <section className="space-y-6 border-t-2 border-[var(--nb-border)]/35 pt-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1.5">
            <Badge variant="outline">
              <CodeIcon size={12} />
              <span>STDIO JSON-RPC 2.0 · 0 DEPS</span>
            </Badge>
            <h2 className="nb-font-display text-2xl font-bold leading-snug text-[var(--nb-fg)] sm:text-3xl">
              {isVi
                ? `Máy chủ MCP Tích hợp (${MCP_TOOLS.length} Tools)`
                : `Built-in MCP Server (${MCP_TOOLS.length} Tools)`}
            </h2>
            <p className="max-w-2xl text-xs leading-relaxed text-[var(--nb-muted)] sm:text-sm">
              {isVi ? (
                <>
                  Chạy trực tiếp{" "}
                  <code className="nb-inset whitespace-nowrap px-1.5 py-0.5 font-mono text-[11px] font-bold text-[var(--nb-fg)]">
                    npx -y @nibble-ui/cli mcp
                  </code>{" "}
                  để tra cứu 125 component, 12 skill{" "}
                  <code className="nb-inset whitespace-nowrap px-1 py-0.5 font-mono text-[11px] font-bold text-[var(--nb-fg)]">
                    nbl-*
                  </code>
                  , bảng màu Bayer 4×4 và thông số VFX — không cần Docker, không
                  cần API key.
                </>
              ) : (
                <>
                  Run{" "}
                  <code className="nb-inset whitespace-nowrap px-1.5 py-0.5 font-mono text-[11px] font-bold text-[var(--nb-fg)]">
                    npx -y @nibble-ui/cli mcp
                  </code>{" "}
                  over stdio to expose all 125 registry items, all 12{" "}
                  <code className="nb-inset whitespace-nowrap px-1 py-0.5 font-mono text-[11px] font-bold text-[var(--nb-fg)]">
                    nbl-*
                  </code>{" "}
                  skills, sky palettes, and seeded VFX specs — zero Docker, zero
                  API keys.
                </>
              )}
            </p>
          </div>
          <Button
            size="sm"
            onClick={() => void handleCopy("mcp-json", MCP_CONFIG_SNIPPET)}
          >
            {copiedId === "mcp-json" ? (
              <CheckIcon size={13} />
            ) : (
              <CopyIcon size={13} />
            )}
            {copiedId === "mcp-json"
              ? isVi
                ? "Đã chép JSON"
                : "Copied JSON!"
              : isVi
                ? "Chép cấu hình MCP"
                : "Copy MCP JSON"}
          </Button>
        </div>

        <div className="grid gap-5 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-5">
            <CodeBlock code={MCP_CONFIG_SNIPPET} label="mcp.json" />
          </div>
          <div className="grid min-w-0 gap-3 sm:grid-cols-2 lg:col-span-7">
            {MCP_EDITORS.map((ed) => (
              <Card key={ed.id} variant="default">
                <CardHeader className="p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <CardTitle className="text-sm">{ed.name}</CardTitle>
                    <Badge variant="outline" className="font-mono text-[9px]">
                      {ed.file}
                    </Badge>
                  </div>
                  <CardDescription className="text-xs leading-relaxed">
                    {isVi ? ed.noteVi : ed.noteEn}
                  </CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>

        {/* 8 MCP Tools Table */}
        <div className="space-y-2.5">
          <h3 className="nb-font-display text-lg font-bold">
            {isVi
              ? `Danh sách ${MCP_TOOLS.length} MCP Tools`
              : `Exposed MCP Tools (${MCP_TOOLS.length})`}
          </h3>
          <div className="nb-surface overflow-x-auto">
            <table className="w-full min-w-[42rem] border-collapse text-left text-xs">
              <thead className="border-b-2 border-[var(--nb-border)] bg-[var(--nb-surface-alt)]">
                <tr>
                  <th className="nb-font-display px-3.5 py-2.5 font-bold uppercase">
                    Tool
                  </th>
                  <th className="nb-font-display px-3 py-2.5 font-bold uppercase">
                    {isVi ? "Tham số" : "Parameters"}
                  </th>
                  <th className="nb-font-display px-3.5 py-2.5 font-bold uppercase">
                    {isVi ? "Mô tả" : "Description"}
                  </th>
                </tr>
              </thead>
              <tbody>
                {MCP_TOOLS.map((tool) => (
                  <tr
                    key={tool.name}
                    className="border-t border-[var(--nb-border)]/25"
                  >
                    <td className="whitespace-nowrap px-3.5 py-2.5 font-mono font-bold text-[var(--nb-accent)]">
                      <span className="inline-flex items-center gap-1.5">
                        {tool.name}
                        {tool.isNew ? (
                          <Badge variant="accent" className="px-1 py-0 text-[9px]">
                            NEW
                          </Badge>
                        ) : null}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 font-mono text-[11px] text-[var(--nb-fg)]">
                      {tool.params}
                    </td>
                    <td className="px-3.5 py-2.5 text-[var(--nb-muted)]">
                      {isVi ? tool.descVi : tool.descEn}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* 3 Static / MCP Resources */}
        <div className="nb-frame flex flex-col justify-between gap-4 bg-[var(--nb-surface-alt)] p-5 md:flex-row md:items-center">
          <div className="min-w-0 space-y-2">
            <div className="nb-font-display text-sm font-bold uppercase">
              {isVi
                ? "Tài Nguyên AI Tĩnh & 3 MCP Resources"
                : "Static AI Index & 3 MCP Resources"}
            </div>
            <div className="flex flex-wrap gap-2">
              {MCP_RESOURCES.map((res) => (
                <code
                  key={res.uri}
                  title={isVi ? res.descVi : res.descEn}
                  className="nb-inset px-2 py-0.5 font-mono text-[10px] font-bold text-[var(--nb-fg)]"
                >
                  {res.uri}
                </code>
              ))}
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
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
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* 4. INSPECT MODAL (SKILL.md + Executable Script .mjs)               */}
      {/* ------------------------------------------------------------------ */}
      <Dialog
        open={Boolean(inspectSkill)}
        onOpenChange={(open) => {
          if (!open) setInspectSkill(null);
        }}
      >
        <DialogPortal>
          <DialogBackdrop />
          <DialogPopup className="max-h-[90vh] w-full max-w-4xl overflow-hidden p-0">
            {inspectSkill ? (
              <>
                <DialogHeader showClose closeLabel={isVi ? "Đóng" : "Close"}>
                  <div className="flex flex-wrap items-center gap-2 pr-2">
                    <DialogTitle className="font-mono text-sm sm:text-base">
                      {inspectSkill.name}
                    </DialogTitle>
                    <Badge
                      variant={
                        inspectSkill.kind === "executable"
                          ? "accent"
                          : "outline"
                      }
                      className="text-[9px]"
                    >
                      {inspectSkill.kind === "executable"
                        ? "Executable"
                        : "Playbook"}
                    </Badge>
                  </div>
                  <DialogDescription className="text-xs">
                    {isVi ? inspectSkill.titleVi : inspectSkill.title}
                  </DialogDescription>
                </DialogHeader>

                {/* Modal Sub-header: Install command + Tabs */}
                <div className="space-y-3 border-b-2 border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-4 py-3 sm:px-5">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <code className="nb-inset min-w-0 flex-1 overflow-x-auto whitespace-nowrap px-2.5 py-1.5 font-mono text-[11px] font-bold text-[var(--nb-fg)]">
                      {buildInstallCommand(inspectSkill.slug, target)}
                    </code>
                    <Button
                      size="sm"
                      className="shrink-0"
                      onClick={() =>
                        void handleCopy(
                          `modal-install-${inspectSkill.slug}`,
                          buildInstallCommand(inspectSkill.slug, target),
                        )
                      }
                    >
                      {copiedId === `modal-install-${inspectSkill.slug}` ? (
                        <CheckIcon size={12} />
                      ) : (
                        <CopyIcon size={12} />
                      )}
                      {copiedId === `modal-install-${inspectSkill.slug}`
                        ? isVi
                          ? "Đã chép"
                          : "Copied"
                        : isVi
                          ? "Chép lệnh cài"
                          : "Copy Install"}
                    </Button>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div
                      role="tablist"
                      className="inline-flex border-2 border-[var(--nb-border)] bg-[var(--nb-surface)] p-0.5"
                    >
                      <button
                        type="button"
                        role="tab"
                        aria-selected={inspectTab === "skill"}
                        onClick={() => {
                          setInspectTab("skill");
                          playSound("click");
                        }}
                        className={`nb-font-display inline-flex cursor-pointer items-center gap-1.5 px-3 py-1 text-[11px] font-bold ${
                          inspectTab === "skill"
                            ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                            : "text-[var(--nb-fg)] hover:bg-[var(--nb-surface-alt)]"
                        }`}
                      >
                        <FileTextIcon size={12} />
                        SKILL.md
                      </button>
                      {inspectSkill.scriptSource ? (
                        <button
                          type="button"
                          role="tab"
                          aria-selected={inspectTab === "script"}
                          onClick={() => {
                            setInspectTab("script");
                            playSound("click");
                          }}
                          className={`nb-font-display inline-flex cursor-pointer items-center gap-1.5 px-3 py-1 text-[11px] font-bold ${
                            inspectTab === "script"
                              ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                              : "text-[var(--nb-fg)] hover:bg-[var(--nb-surface-alt)]"
                          }`}
                        >
                          <TerminalIcon size={12} />
                          <span>
                            {isVi
                              ? "Script thực thi (.mjs)"
                              : "Executable Script (.mjs)"}
                          </span>
                        </button>
                      ) : null}
                    </div>

                    {inspectTab === "skill" ? (
                      <div className="flex items-center gap-1.5">
                        <div className="inline-flex border-2 border-[var(--nb-border)] bg-[var(--nb-surface)] p-0.5 text-[10px]">
                          <button
                            type="button"
                            onClick={() => setMdView("rendered")}
                            className={`cursor-pointer px-2 py-0.5 font-bold uppercase ${
                              mdView === "rendered"
                                ? "bg-[var(--nb-fg)] text-[var(--nb-bg)]"
                                : "text-[var(--nb-muted)]"
                            }`}
                          >
                            {isVi ? "Đọc" : "Rendered"}
                          </button>
                          <button
                            type="button"
                            onClick={() => setMdView("raw")}
                            className={`cursor-pointer px-2 py-0.5 font-bold uppercase ${
                              mdView === "raw"
                                ? "bg-[var(--nb-fg)] text-[var(--nb-bg)]"
                                : "text-[var(--nb-muted)]"
                            }`}
                          >
                            Raw
                          </button>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            void handleCopy(
                              `modal-md-${inspectSkill.slug}`,
                              inspectSkill.markdown,
                            )
                          }
                        >
                          {copiedId === `modal-md-${inspectSkill.slug}` ? (
                            <CheckIcon size={12} />
                          ) : (
                            <CopyIcon size={12} />
                          )}
                          <span>
                            {copiedId === `modal-md-${inspectSkill.slug}`
                              ? isVi
                                ? "Đã chép"
                                : "Copied"
                              : "Copy MD"}
                          </span>
                        </Button>
                      </div>
                    ) : null}
                  </div>
                </div>

                {/* Modal Scrollable Body */}
                <div className="flex-1 overflow-y-auto bg-[var(--nb-surface)] p-4 sm:p-5">
                  {inspectTab === "skill" ? (
                    mdView === "rendered" ? (
                      <SkillMarkdownView content={inspectSkill.markdown} />
                    ) : (
                      <CodeBlock
                        code={inspectSkill.markdown}
                        label={inspectSkill.path}
                        compact
                      />
                    )
                  ) : inspectSkill.scriptSource ? (
                    <div className="space-y-3">
                      {inspectSkill.scriptCommand ? (
                        <div className="nb-surface space-y-1.5 bg-[var(--nb-surface-alt)] p-3">
                          <div className="nb-font-display text-[10px] font-bold uppercase tracking-wider text-[var(--nb-muted)]">
                            {isVi ? "Chạy thử bằng Node 22" : "Run with Node 22"}
                          </div>
                          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                            <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-[11px] font-bold text-[var(--nb-fg)]">
                              {buildScriptCommand(
                                inspectSkill.scriptCommand,
                                target,
                              )}
                            </code>
                            <Button
                              size="sm"
                              variant="outline"
                              className="shrink-0"
                              onClick={() =>
                                void handleCopy(
                                  `modal-run-${inspectSkill.slug}`,
                                  buildScriptCommand(
                                    inspectSkill.scriptCommand ?? "",
                                    target,
                                  ),
                                )
                              }
                            >
                              {copiedId === `modal-run-${inspectSkill.slug}` ? (
                                <CheckIcon size={12} />
                              ) : (
                                <CopyIcon size={12} />
                              )}
                              {copiedId === `modal-run-${inspectSkill.slug}`
                                ? isVi
                                  ? "Đã chép"
                                  : "Copied"
                                : isVi
                                  ? "Chép lệnh"
                                  : "Copy"}
                            </Button>
                          </div>
                        </div>
                      ) : null}

                      <CodeBlock
                        code={inspectSkill.scriptSource}
                        label={`${inspectSkill.script ?? "script.mjs"} · ${inspectSkill.scriptSource.split("\n").length} lines`}
                        compact
                      />
                    </div>
                  ) : null}
                </div>
              </>
            ) : null}
          </DialogPopup>
        </DialogPortal>
      </Dialog>
    </div>
  );
}
