import * as React from "react";
import {
  Avatar,
  AvatarFallback,
  Badge,
  BellIcon,
  Button,
  CalendarIcon,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Checkbox,
  ChevronRightIcon,
  CrtOverlay,
  Input,
  Kbd,
  PixelWindow,
  Progress,
  RpgDialog,
  SearchIcon,
  ShieldIcon,
  Slider,
  SparklesIcon,
  Spinner,
  StatBar,
  Switch,
  SwordIcon,
  Tabs,
  TabsList,
  TabsTrigger,
  TerminalIcon,
  Textarea,
  Toggle,
  ToggleGroup,
  UploadIcon,
  WorkflowIcon,
} from "nibble-ui";
import { DocsLayout } from "../components/DocsLayout";
import { BASE_COMPONENTS, SIGNATURE_BLOCKS, type CatalogItem } from "../data/catalog";
import { pickText } from "../data/themes";
import { useI18n } from "../i18n";
import { Link } from "../lib/router";

function renderThumbnail(name: string): React.ReactNode {
  switch (name) {
    case "button":
      return (
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Button size="sm">Play</Button>
          <Button size="sm" variant="outline">
            Save
          </Button>
        </div>
      );
    case "badge":
      return (
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Badge variant="accent">NEW</Badge>
          <Badge variant="success">OK</Badge>
          <Badge variant="danger">ERR</Badge>
        </div>
      );
    case "card":
      return (
        <div className="nb-frame w-44 p-2.5 text-[11px]">
          <div className="nb-font-display font-bold">Quest Card</div>
          <div className="text-[var(--nb-muted)]">3 slots ready</div>
        </div>
      );
    case "input":
      return (
        <div className="w-48">
          <Input size="sm" placeholder="search..." leading={<SearchIcon size={12} />} />
        </div>
      );
    case "textarea":
      return (
        <div className="w-48">
          <Textarea rows={2} className="min-h-0 text-[11px]" resize="none" defaultValue="Pixel notes..." />
        </div>
      );
    case "checkbox":
      return (
        <div className="flex flex-col gap-1.5 text-xs">
          <Checkbox defaultChecked label="Auto-save" />
          <Checkbox indeterminate label="Partial" />
        </div>
      );
    case "switch":
      return <Switch size="sm" defaultChecked label="CRT FX" />;
    case "tabs":
      return (
        <Tabs defaultValue="a" className="w-44">
          <TabsList>
            <TabsTrigger value="a" className="px-2 py-1 text-[11px]">
              Tab A
            </TabsTrigger>
            <TabsTrigger value="b" className="px-2 py-1 text-[11px]">
              Tab B
            </TabsTrigger>
          </TabsList>
        </Tabs>
      );
    case "dialog":
      return (
        <div className="nb-frame w-44 overflow-hidden text-[11px]">
          <div className="nb-titlebar py-1 text-[10px]">
            <span>DIALOG</span>
            <span>×</span>
          </div>
          <div className="p-2 text-[var(--nb-muted)]">Save slot #1?</div>
        </div>
      );
    case "progress":
      return (
        <div className="w-44">
          <Progress value={70} segments={8} showValue label="HP" />
        </div>
      );
    case "kbd":
      return (
        <div className="flex items-center gap-1.5">
          <Kbd size="sm">⌘</Kbd>
          <Kbd size="sm">K</Kbd>
          <Kbd size="sm">Esc</Kbd>
        </div>
      );
    case "pixel-window":
      return (
        <div className="w-full max-w-[260px]">
          <PixelWindow title="DEMO.EXE" closable={false} maximizable={false}>
            <div className="text-[11px] text-[var(--nb-muted)]">Retro OS frame</div>
          </PixelWindow>
        </div>
      );
    case "rpg-dialog":
      return (
        <div className="w-full max-w-[280px]">
          <RpgDialog speaker="HERO" text="Ready to adventure!" speed={0} />
        </div>
      );
    case "stat-bar":
      return (
        <div className="w-full max-w-[240px] space-y-2">
          <StatBar label="HP" value={25} max={100} kind="hp" />
          <StatBar label="MP" value={80} max={100} kind="mp" />
        </div>
      );
    case "retro-terminal":
      return (
        <div className="nb-frame w-full max-w-[260px] overflow-hidden">
          <div className="nb-titlebar py-1 text-[10px]">SHELL.SH</div>
          <div className="bg-[#0f1419] p-2 font-mono text-[11px] text-[#b7f7c2]">
            <div className="text-[#fbbf24]">$ help</div>
            <div>Ready.</div>
          </div>
        </div>
      );
    case "select":
      return (
        <div className="nb-inset flex w-44 items-center justify-between px-2.5 py-1.5 text-xs">
          <span>16-Bit RPG</span>
          <span className="text-[var(--nb-muted)]">▾</span>
        </div>
      );
    case "slider":
      return (
        <div className="w-44">
          <Slider defaultValue={65} segmented label="VOL" showValue />
        </div>
      );
    case "accordion":
      return (
        <div className="nb-frame w-48 overflow-hidden text-[11px]">
          <div className="flex items-center justify-between border-b-2 border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-2 py-1 font-bold">
            <span>FAQ #1</span>
            <span>▾</span>
          </div>
          <div className="px-2 py-1.5 text-[var(--nb-muted)]">5 pixel eras</div>
        </div>
      );
    case "tooltip":
      return (
        <div className="flex flex-col items-center gap-1.5">
          <div className="nb-surface bg-[var(--nb-fg)]! px-2 py-0.5 text-[10px] font-bold text-[var(--nb-bg)]!">
            Tooltip hint
          </div>
          <Button size="sm" variant="outline">
            Hover
          </Button>
        </div>
      );
    case "toast":
      return (
        <div className="nb-frame flex w-48 items-center gap-2 p-2 text-[11px]">
          <span className="inline-block h-2.5 w-2.5 shrink-0 bg-[var(--nb-success)]" />
          <div className="min-w-0 flex-1 truncate font-bold">Saved Slot #1!</div>
        </div>
      );
    case "avatar":
      return (
        <div className="flex items-center gap-3">
          <Avatar size="sm" status="offline">
            <AvatarFallback>8B</AvatarFallback>
          </Avatar>
          <Avatar size="md" status="online">
            <AvatarFallback>PK</AvatarFallback>
          </Avatar>
          <Avatar size="lg" status="busy">
            <AvatarFallback>MG</AvatarFallback>
          </Avatar>
        </div>
      );
    case "toggle-group":
      return (
        <ToggleGroup size="sm" defaultValue={["grid"]}>
          <Toggle value="grid">Grid</Toggle>
          <Toggle value="list">List</Toggle>
        </ToggleGroup>
      );
    case "spinner":
      return (
        <div className="flex items-center gap-5">
          <Spinner variant="dots" size="sm" />
          <Spinner variant="blocks" size="md" />
          <Spinner variant="orbit" size="md" />
        </div>
      );
    case "command-menu":
      return (
        <div className="nb-frame w-48 overflow-hidden text-[10px]">
          <div className="flex items-center gap-1.5 border-b border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-2 py-1 text-[var(--nb-muted)]">
            <SearchIcon size={10} />
            <span>Type command...</span>
          </div>
          <div className="bg-[var(--nb-accent)] px-2 py-1 font-bold text-[var(--nb-accent-fg)]">
            ▸ Save Game
          </div>
        </div>
      );
    case "pixel-player":
      return (
        <div className="nb-frame w-full max-w-[260px] overflow-hidden">
          <div className="nb-titlebar py-1 text-[10px]">
            <span>PIXEL PLAYER</span>
            <span>01/03</span>
          </div>
          <div className="flex h-12 items-end gap-1 bg-[var(--nb-bg)] p-2">
            {[35, 70, 55, 90, 40, 80, 60, 45, 75, 50].map((h, i) => (
              <div
                key={i}
                className="flex-1 bg-[var(--nb-accent)]"
                style={{ height: `${h}%` }}
              />
            ))}
          </div>
        </div>
      );
    case "inventory-grid":
      return (
        <div className="grid grid-cols-4 gap-1.5">
          <div className="flex h-10 w-10 items-center justify-center border-2 border-[var(--nb-muted)] bg-[var(--nb-surface)]">
            <SwordIcon size={16} />
          </div>
          <div className="flex h-10 w-10 items-center justify-center border-2 border-[var(--nb-info)] bg-[var(--nb-surface)] text-[var(--nb-info)]">
            <ShieldIcon size={16} />
          </div>
          <div className="flex h-10 w-10 items-center justify-center border-2 border-[#9333ea] bg-[var(--nb-surface)] text-[#9333ea]">
            <SparklesIcon size={16} />
          </div>
          <div className="h-10 w-10 border border-dashed border-[var(--nb-border)]/40 bg-[var(--nb-surface-alt)]/50" />
        </div>
      );
    case "arcade-dock":
      return (
        <div className="nb-frame inline-flex items-end gap-1.5 px-2.5 py-2">
          <span className="nb-surface inline-flex h-7 w-7 items-center justify-center">
            <SwordIcon size={12} />
          </span>
          <span className="nb-surface inline-flex h-9 w-9 items-center justify-center bg-[var(--nb-accent)]! text-[var(--nb-accent-fg)]!">
            <ShieldIcon size={16} />
          </span>
          <span className="nb-surface inline-flex h-7 w-7 items-center justify-center">
            <TerminalIcon size={12} />
          </span>
        </div>
      );
    case "crt-overlay":
      return (
        <div className="nb-frame relative isolate w-48 overflow-hidden bg-[var(--nb-surface)] px-3 py-4 text-center text-[11px] font-bold">
          <span className="relative z-10">CRT PHOSPHOR</span>
          <CrtOverlay enabled intensity="heavy" phosphor="green" scope="container" />
        </div>
      );
    case "calendar":
      return (
        <div className="nb-frame w-44 p-2 text-[9px]">
          <div className="mb-1.5 flex items-center justify-between font-bold">
            <span>‹</span>
            <span>DEC 2026</span>
            <span>›</span>
          </div>
          <div className="grid grid-cols-7 gap-0.5 text-center font-mono">
            {[21, 22, 23, 24, 25, 26, 27].map((d) => (
              <span
                key={d}
                className={
                  d === 27
                    ? "bg-[var(--nb-accent)] font-bold text-[var(--nb-accent-fg)]"
                    : "bg-[var(--nb-surface-alt)]"
                }
              >
                {d}
              </span>
            ))}
          </div>
        </div>
      );
    case "date-picker":
      return (
        <div className="nb-inset flex w-48 items-center justify-between px-2.5 py-1.5 text-xs font-mono">
          <span className="inline-flex items-center gap-1.5">
            <CalendarIcon size={12} />
            2026-12-27
          </span>
          <span className="text-[var(--nb-muted)]">×</span>
        </div>
      );
    case "form-field":
      return (
        <div className="w-48 space-y-1">
          <div className="nb-font-display text-[10px] font-bold uppercase">Email *</div>
          <div className="nb-inset px-2 py-1 text-[10px] text-[var(--nb-muted)]">
            hero@nibble.dev
          </div>
        </div>
      );
    case "tag-input":
      return (
        <div className="nb-inset flex w-48 flex-wrap gap-1 p-1.5">
          <span className="border border-[var(--nb-border)] bg-[var(--nb-accent)] px-1.5 py-0.5 text-[9px] font-bold text-[var(--nb-accent-fg)]">
            react ×
          </span>
          <span className="border border-[var(--nb-border)] bg-[var(--nb-accent)] px-1.5 py-0.5 text-[9px] font-bold text-[var(--nb-accent-fg)]">
            pixel ×
          </span>
        </div>
      );
    case "popover":
      return (
        <div className="flex flex-col items-center gap-1">
          <div className="nb-frame px-2.5 py-1 text-[10px] font-bold">Anchored panel</div>
          <Button size="sm" variant="outline">
            Trigger
          </Button>
        </div>
      );
    case "dropdown-menu":
      return (
        <div className="nb-frame w-44 overflow-hidden text-[10px]">
          <div className="bg-[var(--nb-accent)] px-2 py-1 font-bold text-[var(--nb-accent-fg)]">
            Edit task
          </div>
          <div className="px-2 py-1 text-[var(--nb-danger)]">Delete</div>
        </div>
      );
    case "pagination":
      return (
        <div className="flex items-center gap-1 font-mono text-[10px] font-bold">
          <span className="nb-surface px-1.5 py-0.5">‹</span>
          <span className="nb-frame bg-[var(--nb-accent)]! px-1.5 py-0.5 text-[var(--nb-accent-fg)]!">
            2
          </span>
          <span className="nb-surface px-1.5 py-0.5">3</span>
          <span className="nb-surface px-1.5 py-0.5">›</span>
        </div>
      );
    case "breadcrumb":
      return (
        <div className="flex items-center gap-1 text-[10px] font-bold">
          <span className="text-[var(--nb-muted)]">Home</span>
          <span>›</span>
          <span className="text-[var(--nb-muted)]">Docs</span>
          <span>›</span>
          <span>UI</span>
        </div>
      );
    case "sheet":
      return (
        <div className="nb-frame relative h-16 w-44 overflow-hidden bg-[var(--nb-surface-alt)]">
          <div className="absolute inset-y-0 right-0 w-24 border-l-2 border-[var(--nb-border)] bg-[var(--nb-surface)] p-1.5 text-[9px] font-bold">
            <div className="border-b border-[var(--nb-border)] pb-0.5">DRAWER ×</div>
            <div className="mt-1 text-[var(--nb-muted)]">Filters</div>
          </div>
        </div>
      );
    case "alert":
      return (
        <div className="nb-frame w-48 border-l-4 border-l-[var(--nb-success)] bg-[var(--nb-surface)] px-2.5 py-2 text-[10px] font-bold">
          ✓ Synced 113 items!
        </div>
      );
    case "alert-dialog":
      return (
        <div className="nb-frame w-44 overflow-hidden text-[10px]">
          <div className="bg-[var(--nb-danger)] px-2 py-1 font-bold text-[var(--nb-bg)]">
            DELETE ITEM?
          </div>
          <div className="flex justify-end gap-1 p-1.5">
            <span className="nb-surface px-1.5 py-0.5">No</span>
            <span className="bg-[var(--nb-danger)] px-1.5 py-0.5 font-bold text-[var(--nb-bg)]">
              Yes
            </span>
          </div>
        </div>
      );
    case "file-dropzone":
      return (
        <div className="nb-inset flex w-48 flex-col items-center gap-1 border-2 border-dashed border-[var(--nb-border)] p-3 text-[10px] font-bold">
          <UploadIcon size={16} />
          <span>Drop files here</span>
        </div>
      );
    case "data-table":
      return (
        <div className="nb-frame w-full max-w-[260px] overflow-hidden text-[10px]">
          <div className="grid grid-cols-3 border-b border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-2 py-1 font-bold">
            <span>Task</span>
            <span>Role</span>
            <span className="text-right">Status</span>
          </div>
          <div className="grid grid-cols-3 px-2 py-1">
            <span>Icons</span>
            <span>UI</span>
            <span className="text-right text-[var(--nb-success)]">DONE</span>
          </div>
          <div className="grid grid-cols-3 border-t border-[var(--nb-border)]/25 px-2 py-1">
            <span>Flow</span>
            <span>Block</span>
            <span className="text-right text-[var(--nb-accent)]">LIVE</span>
          </div>
        </div>
      );
    case "data-flow":
      return (
        <div className="flex items-center gap-1.5 text-[9px] font-bold">
          <span className="nb-surface inline-flex items-center gap-1 px-2 py-1">
            <WorkflowIcon size={10} /> In
          </span>
          <span className="h-1 w-4 bg-[var(--nb-success)]" />
          <span className="nb-surface border-[var(--nb-accent)]! px-2 py-1">Parse</span>
          <span className="h-1 w-4 bg-[var(--nb-accent)]" />
          <span className="nb-surface px-2 py-1">DB</span>
        </div>
      );
    case "timeline":
      return (
        <div className="flex items-center gap-1 text-[9px] font-bold">
          <span className="bg-[var(--nb-success)] px-1.5 py-0.5 text-white">01</span>
          <span className="h-0.5 w-6 bg-[var(--nb-success)]" />
          <span className="bg-[var(--nb-accent)] px-1.5 py-0.5 text-[var(--nb-accent-fg)]">
            02
          </span>
          <span className="h-0.5 w-6 bg-[var(--nb-border)]/40" />
          <span className="nb-surface px-1.5 py-0.5 text-[var(--nb-muted)]">03</span>
        </div>
      );
    case "pixel-chart":
      return (
        <div className="nb-frame flex h-16 w-48 items-end gap-1.5 bg-[var(--nb-surface)] p-2">
          {[40, 65, 50, 90, 72, 100].map((h, i) => (
            <span
              key={i}
              className="flex-1 bg-[var(--nb-accent)]"
              style={{ height: `${h}%` }}
            />
          ))}
        </div>
      );
    case "notification-center":
      return (
        <div className="flex items-center gap-3">
          <span className="nb-frame relative inline-flex h-10 w-10 items-center justify-center bg-[var(--nb-surface)]">
            <BellIcon size={18} />
            <span className="absolute -top-2 -right-2 border border-[var(--nb-border)] bg-[var(--nb-danger)] px-1 text-[9px] font-bold text-white">
              3
            </span>
          </span>
          <div className="nb-surface w-36 p-1.5 text-[9px]">
            <div className="font-bold">Build passed</div>
            <div className="text-[var(--nb-muted)]">2m ago</div>
          </div>
        </div>
      );
    case "kanban-board":
      return (
        <div className="grid w-full max-w-[260px] grid-cols-3 gap-1.5 text-[9px]">
          {["TODO", "DOING", "DONE"].map((col) => (
            <div key={col} className="nb-surface p-1">
              <div className="mb-1 font-bold">{col}</div>
              <div className="h-4 border border-[var(--nb-border)] bg-[var(--nb-surface-alt)]" />
            </div>
          ))}
        </div>
      );
    case "pixel-art":
      return (
        <div className="flex items-center gap-3">
          <span className="nb-frame flex h-12 w-12 items-center justify-center bg-[var(--nb-accent)] text-white font-bold text-lg">♥</span>
          <div className="space-y-1 text-[10px]">
            <div className="nb-font-display font-bold">Sprite · Dither</div>
            <div className="text-[var(--nb-muted)]">1px–4px frame</div>
          </div>
        </div>
      );
    case "otp-input":
      return (
        <div className="flex gap-1.5 font-mono text-xs font-bold">
          {["4", "8", "1", "·", "·", "·"].map((ch, i) => (
            <span key={i} className="nb-inset flex h-8 w-7 items-center justify-center">{ch}</span>
          ))}
        </div>
      );
    case "radio-group":
      return (
        <div className="flex items-center gap-2 text-[10px] font-bold">
          <span className="nb-frame bg-[var(--nb-accent)]! px-2.5 py-1 text-[var(--nb-accent-fg)]!">Pro ★</span>
          <span className="nb-surface px-2.5 py-1 text-[var(--nb-muted)]">Free</span>
        </div>
      );
    case "combobox":
      return (
        <div className="nb-inset flex w-48 items-center justify-between px-2.5 py-1.5 text-[11px]">
          <span className="font-bold">16-Bit JRPG</span>
          <span className="text-[var(--nb-muted)]">⌄</span>
        </div>
      );
    case "action-button":
      return (
        <div className="flex items-center gap-2">
          <Button size="sm">Save ✓</Button>
          <Button size="sm" variant="danger">Hold…</Button>
        </div>
      );
    case "secret-field":
      return (
        <div className="nb-inset flex w-48 items-center justify-between px-2.5 py-1.5 font-mono text-[10px]">
          <span>nb_live_••••••</span>
          <span className="font-bold text-[var(--nb-accent)]">COPY</span>
        </div>
      );
    case "skeleton":
      return (
        <div className="w-48 space-y-1.5">
          <div className="h-3 w-2/3 bg-[var(--nb-border)]/25" />
          <div className="h-3 w-full bg-[var(--nb-border)]/20" />
          <div className="h-3 w-1/2 bg-[var(--nb-border)]/15" />
        </div>
      );
    case "animated-number":
      return (
        <div className="nb-frame px-4 py-2 text-center font-mono text-lg font-bold text-[var(--nb-accent)]">
          12,840+
        </div>
      );
    case "code-block":
      return (
        <div className="nb-frame w-48 overflow-hidden text-[9px] font-mono">
          <div className="border-b border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-2 py-0.5 font-bold">App.tsx</div>
          <div className="bg-[#0f1419] p-2 text-[#b7f7c2]">1  &lt;PixelWorld /&gt;</div>
        </div>
      );
    case "announcement-bar":
      return (
        <div className="nb-frame w-48 bg-[var(--nb-accent)]! px-2.5 py-1.5 text-[10px] font-bold text-[var(--nb-accent-fg)]!">
          ★ v0.8.0 is live!
        </div>
      );
    case "context-menu":
      return (
        <div className="nb-frame w-44 overflow-hidden text-[10px]">
          <div className="flex justify-between bg-[var(--nb-accent)] px-2 py-1 font-bold text-[var(--nb-accent-fg)]">
            <span>Copy</span><span>⌘C</span>
          </div>
          <div className="px-2 py-1">Duplicate</div>
        </div>
      );
    case "app-shell":
      return (
        <div className="nb-frame flex h-16 w-48 overflow-hidden text-[9px]">
          <div className="w-12 border-r border-[var(--nb-border)] bg-[var(--nb-surface-alt)] p-1 font-bold">NAV</div>
          <div className="flex-1 p-1.5 text-[var(--nb-muted)]">AppShell</div>
        </div>
      );
    case "uptime-heatmap":
      return (
        <div className="flex w-48 flex-col gap-1.5">
          <div className="flex gap-0.5">
            {Array.from({ length: 18 }).map((_, i) => (
              <span key={i} className={`h-4 flex-1 ${i === 10 ? "bg-[var(--nb-warning)]" : "bg-[var(--nb-success)]"}`} />
            ))}
          </div>
          <div className="grid grid-cols-10 gap-0.5">
            {Array.from({ length: 20 }).map((_, i) => (
              <span key={i} className="h-2.5 bg-[var(--nb-accent)]" style={{ opacity: 0.2 + ((i * 3) % 5) * 0.2 }} />
            ))}
          </div>
        </div>
      );
    case "ai-agent":
      return (
        <div className="nb-frame w-48 space-y-1 p-2 text-[9px]">
          <div className="flex justify-between font-bold"><span>tool_call</span><span className="text-[var(--nb-success)]">OK</span></div>
          <div className="nb-inset px-2 py-1 text-[var(--nb-muted)]">Ask agent...</div>
        </div>
      );
    case "decode-text":
      return (
        <div className="nb-font-mono text-sm font-bold tracking-widest text-[var(--nb-accent)]">
          N1BB#E_U1
        </div>
      );
    case "pixel-weather":
      return (
        <div className="nb-frame flex w-48 items-center justify-between px-3 py-2 text-xs font-bold">
          <span>24°C · SAKURA</span>
          <SparklesIcon size={16} />
        </div>
      );
    case "pixel-scene":
      return (
        <div className="nb-frame flex h-16 w-48 flex-col justify-end overflow-hidden bg-gradient-to-b from-[#1a2248] to-[#3b4b7a] p-2">
          <div className="h-4 w-full bg-[#2f6f4e]" />
        </div>
      );
    case "pixel-character":
      return (
        <div className="nb-frame px-3 py-2 text-[10px] font-bold">
          KNIGHT · WALK · HP 82%
        </div>
      );
    case "pixel-world":
      return (
        <div className="nb-frame flex h-16 w-48 flex-col items-center justify-center bg-gradient-to-b from-[#17203d] to-[#2e5d4c] text-[10px] font-bold text-white">
          <span>PIXEL WORLD</span>
          <span className="text-[8px] opacity-80">4 Scenes · 6 Weather</span>
        </div>
      );
    case "dot-matrix":
      return (
        <div className="nb-frame bg-[#111] px-4 py-2 font-mono text-sm font-bold tracking-[0.2em] text-[var(--nb-accent)]">
          20:26
        </div>
      );
    case "pixel-liquid":
      return (
        <div className="nb-frame relative flex h-14 w-24 items-end overflow-hidden border-2 border-[var(--nb-border)]">
          <div className="h-8 w-full bg-cyan-500/80 text-center text-[9px] font-bold text-white">5/8</div>
        </div>
      );
    case "pixel-folder-deck":
      return (
        <div className="flex items-end gap-2">
          <div className="nb-frame h-12 w-16 bg-[var(--nb-accent)]! p-1 text-[8px] font-bold text-[var(--nb-accent-fg)]!">FOLDER</div>
          <div className="nb-frame h-12 w-16 bg-[var(--nb-surface)] p-1 text-[8px] font-bold">DECK</div>
        </div>
      );
    case "control-center":
      return (
        <div className="grid w-40 grid-cols-3 gap-1">
          <div className="col-span-2 grid grid-cols-2 gap-1">
            <span className="nb-surface h-5 bg-[var(--nb-accent)]!" />
            <span className="nb-surface h-5" />
            <span className="nb-surface h-5" />
            <span className="nb-surface h-5 bg-[var(--nb-accent)]!" />
          </div>
          <span className="nb-inset h-11 bg-[var(--nb-accent)]/60!" />
        </div>
      );
    case "pixel-flora":
      return (
        <div className="nb-frame flex items-center gap-2 bg-[#c7e8b5] px-3 py-2 text-[10px] font-bold text-[#1f3b1f]">
          <span>25 FLORA</span>
          <span className="text-[9px] opacity-80">TERRARIUM</span>
        </div>
      );
    case "pixel-living-card":
      return (
        <div className="nb-frame flex items-center gap-2 bg-gradient-to-b from-[#fdd2c7] via-[#fca3a4] to-[#4c3a6e] px-3.5 py-2.5 text-[10px] font-bold text-white">
          <span>24H</span>
          <span className="border border-white/50 bg-black/25 px-1.5 py-0.5 text-[9px]">4 WORLDS</span>
        </div>
      );
    case "pixel-scenic-footer":
      return (
        <div className="nb-frame flex items-center gap-2 bg-gradient-to-b from-[#b7e3fb] via-[#d7f0fb] to-[#4f8f45] px-3.5 py-2.5 text-[10px] font-bold text-[#132215]">
          <span>32-BIT</span>
          <span className="border border-[#132215]/30 bg-white/70 px-1.5 py-0.5 text-[9px]">SCENIC FOOTER</span>
        </div>
      );
    case "pixel-vfx-studio":
      return (
        <div className="nb-frame flex items-center gap-2 bg-[#131838] px-3.5 py-2.5 text-[10px] font-bold text-[#67e8f9]">
          <span>VFX</span>
          <span className="border border-[#67e8f9]/40 bg-[#1d4ed8]/40 px-1.5 py-0.5 text-[9px] text-[#fef08a]">16 FX · JSON</span>
        </div>
      );
    case "pixel-isometric-weather":
      return (
        <div className="nb-frame flex items-center gap-2 bg-gradient-to-b from-[#60aeee] to-[#bae4fa] px-3.5 py-2.5 text-[10px] font-bold text-[#0f2942]">
          <span>ISO</span>
          <span className="border border-[#0f2942]/30 bg-white/70 px-1.5 py-0.5 text-[9px]">64-BIT ISLAND</span>
        </div>
      );
    case "pixel-painting":
      return (
        <div className="nb-frame flex items-center gap-2 bg-[#2a183b] px-3.5 py-2.5 text-[10px] font-bold text-[#fde68a]">
          <span>GALLERY</span>
          <span className="border border-[#fde68a]/40 bg-black/30 px-1.5 py-0.5 text-[9px]">9 STUDIES</span>
        </div>
      );
    case "pixel-scene-composer":
      return (
        <div className="nb-frame flex items-center gap-2 bg-gradient-to-b from-[#4b316b] via-[#c85866] to-[#ffc074] px-3.5 py-2.5 text-[10px] font-bold text-white">
          <span>64-BIT</span>
          <span className="border border-white/50 bg-black/30 px-1.5 py-0.5 text-[9px]">STUDIO</span>
        </div>
      );
    case "pixel-stamp":
      return (
        <div className="nb-frame flex items-center gap-2 bg-gradient-to-b from-[#173668] to-[#5aa6ee] px-3.5 py-2.5 text-[10px] font-bold text-white">
          <span>36 STAMPS</span>
          <span className="border border-white/50 bg-black/30 px-1.5 py-0.5 text-[9px]">32/64PX</span>
        </div>
      );
    case "template-os-desktop":
      return (
        <div className="nb-frame flex items-center gap-2 bg-gradient-to-b from-[#173668] via-[#3b82f6] to-[#f59e0b] px-3.5 py-2.5 text-[10px] font-bold text-white">
          <span>OS APP</span>
          <span className="border border-white/50 bg-black/35 px-1.5 py-0.5 text-[9px]">64-BIT DESKTOP</span>
        </div>
      );
    case "template-rpg-portfolio":
      return (
        <div className="nb-frame flex items-center gap-2 bg-gradient-to-b from-[#4b316b] via-[#c85866] to-[#ffc074] px-3.5 py-2.5 text-[10px] font-bold text-white">
          <span>RPG APP</span>
          <span className="border border-white/50 bg-black/35 px-1.5 py-0.5 text-[9px]">5 REALMS</span>
        </div>
      );
    case "pixel-sprite-editor":
      return (
        <div className="nb-frame flex items-center gap-2 bg-[#1d2b53] px-3.5 py-2.5 text-[10px] font-bold text-[#ffec27]">
          <span>SPRITE</span>
          <span className="border border-[#ffec27]/50 bg-[#ff004d]/70 px-1.5 py-0.5 text-[9px] text-white">8/16/32PX</span>
        </div>
      );
    case "pixel-sound-studio":
      return (
        <div className="nb-frame flex items-center gap-2 bg-[#0f172a] px-3.5 py-2.5 text-[10px] font-bold text-[#2de2e6]">
          <span>SYNTH</span>
          <span className="border border-[#2de2e6]/50 bg-[#0891b2]/30 px-1.5 py-0.5 text-[9px] text-[#f9f871]">8-BIT SFX</span>
        </div>
      );
    case "pixel-focus-timer":
      return (
        <div className="nb-frame flex items-center gap-2 bg-[#221e36] px-3.5 py-2.5 text-[10px] font-bold text-[#fde68a]">
          <span>25:00</span>
          <span className="border border-[#fde68a]/40 bg-[#f59e0b]/25 px-1.5 py-0.5 text-[9px]">POMODORO</span>
        </div>
      );
    case "template-ai-workspace":
      return (
        <div className="nb-frame flex items-center gap-2 bg-gradient-to-b from-[#0f172a] via-[#1d4ed8] to-[#06b6d4] px-3.5 py-2.5 text-[10px] font-bold text-white">
          <span>AI APP</span>
          <span className="border border-white/50 bg-black/35 px-1.5 py-0.5 text-[9px]">WORKSPACE</span>
        </div>
      );
    case "template-ops-dashboard":
      return (
        <div className="nb-frame flex items-center gap-2 bg-gradient-to-b from-[#132215] via-[#15803d] to-[#4ade80] px-3.5 py-2.5 text-[10px] font-bold text-white">
          <span>OPS APP</span>
          <span className="border border-white/50 bg-black/35 px-1.5 py-0.5 text-[9px]">DASHBOARD</span>
        </div>
      );
    case "resizable":
      return (
        <div className="nb-frame flex h-12 w-48 overflow-hidden text-[9px] font-bold">
          <div className="flex w-20 items-center justify-center bg-[var(--nb-surface-alt)]">A</div>
          <div className="w-1.5 bg-[var(--nb-accent)]" />
          <div className="flex flex-1 items-center justify-center bg-[var(--nb-surface)]">B</div>
        </div>
      );
    case "carousel":
      return (
        <div className="flex flex-col items-center gap-2">
          <div className="nb-frame flex h-10 w-44 items-center justify-between bg-[var(--nb-surface)] px-2 text-[10px] font-bold">
            <span>‹</span><span>SLIDE 1/3</span><span>›</span>
          </div>
          <div className="flex gap-1">
            <span className="h-2 w-5 bg-[var(--nb-accent)]" />
            <span className="h-2 w-2 bg-[var(--nb-border)]/40" />
            <span className="h-2 w-2 bg-[var(--nb-border)]/40" />
          </div>
        </div>
      );
    case "drawer":
      return (
        <div className="nb-frame relative h-14 w-44 overflow-hidden bg-[var(--nb-surface-alt)]">
          <div className="absolute inset-x-0 bottom-0 h-9 border-t-2 border-[var(--nb-border)] bg-[var(--nb-surface)] px-2 pt-1 text-[9px] font-bold">
            <div className="mx-auto mb-1 h-1 w-8 bg-[var(--nb-border)]/50" />
            <span>DRAWER</span>
          </div>
        </div>
      );
    case "hover-card":
      return (
        <div className="flex flex-col items-center gap-1">
          <div className="nb-frame px-2.5 py-1 text-[9px] font-bold">@nibble-ui</div>
          <span className="text-[9px] underline text-[var(--nb-accent)]">Hover trigger</span>
        </div>
      );
    case "scroll-area":
      return (
        <div className="nb-frame flex h-14 w-44 gap-1 bg-[var(--nb-surface)] p-1.5 text-[9px] font-mono">
          <div className="flex-1 space-y-1">
            <div className="h-2.5 w-full bg-[var(--nb-surface-alt)]" />
            <div className="h-2.5 w-4/5 bg-[var(--nb-surface-alt)]" />
            <div className="h-2.5 w-full bg-[var(--nb-surface-alt)]" />
          </div>
          <div className="w-1.5 bg-[var(--nb-surface-alt)]"><div className="h-5 w-full bg-[var(--nb-accent)]" /></div>
        </div>
      );
    case "collapsible":
      return (
        <div className="nb-frame w-44 overflow-hidden text-[9px]">
          <div className="flex justify-between bg-[var(--nb-surface-alt)] px-2 py-1 font-bold">
            <span>Details</span><span>[-]</span>
          </div>
          <div className="px-2 py-1 text-[var(--nb-muted)]">Expanded content</div>
        </div>
      );
    case "input-group":
      return (
        <div className="nb-frame flex w-48 overflow-hidden text-[9px] font-bold">
          <span className="border-r border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-2 py-1.5">⌘</span>
          <span className="flex-1 px-2 py-1.5 text-[var(--nb-muted)]">registry.json</span>
          <span className="bg-[var(--nb-accent)] px-2 py-1.5 text-[var(--nb-accent-fg)]">GO</span>
        </div>
      );
    case "layout-primitives":
      return (
        <div className="flex w-44 flex-col items-center gap-2 text-[9px] font-bold">
          <div className="nb-surface px-2.5 py-1">16:9</div>
          <div className="h-0.5 w-full border-t-2 border-dotted border-[var(--nb-border)]" />
          <span className="bg-[var(--nb-accent)] px-1.5 py-0.5 text-[var(--nb-accent-fg)]">MARKER</span>
        </div>
      );
    case "pixel-palette-picker":
      return (
        <div className="nb-frame flex flex-col gap-1.5 bg-[var(--nb-surface)] p-2.5">
          <div className="flex gap-1">
            {["#2d1b2e", "#574b67", "#e86a73", "#f6c28b", "#38bdf8"].map((c) => (
              <span key={c} className="h-5 w-5 border border-[var(--nb-border)]" style={{ backgroundColor: c }} />
            ))}
          </div>
          <span className="font-mono text-[9px] font-bold text-[var(--nb-muted)]">.GPL · CSS · JSON</span>
        </div>
      );
    case "pixel-export-panel":
      return (
        <div className="nb-frame flex items-center gap-2 bg-[var(--nb-surface)] px-3 py-2 text-[9px] font-bold">
          <span className="bg-[var(--nb-accent)] px-1.5 py-0.5 text-[var(--nb-accent-fg)]">PNG</span>
          <span>SVG</span><span>CSS</span><span>4×</span>
        </div>
      );
    case "pixel-project-checklist":
      return (
        <div className="nb-frame w-44 space-y-1 bg-[var(--nb-surface)] p-2 text-[9px] font-bold">
          <div className="text-[var(--nb-success)]">[x] Sketch 16×16</div>
          <div className="text-[var(--nb-muted)]">[ ] Export PNG</div>
        </div>
      );
    case "pixel-prompt-library":
      return (
        <div className="nb-frame flex items-center gap-1.5 bg-[var(--nb-surface)] px-3 py-2 text-[9px] font-bold">
          <span className="border border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-1.5 py-0.5">64-bit</span>
          <span className="border border-[var(--nb-border)] bg-[var(--nb-accent)] px-1.5 py-0.5 text-[var(--nb-accent-fg)]">BAYER</span>
        </div>
      );
    case "pixel-speech-bubble":
      return (
        <div className="flex w-44 flex-col gap-1 text-[9px] font-bold">
          <div className="nb-surface w-32 px-2 py-1">Hi! Ready?</div>
          <div className="nb-surface ml-auto w-28 bg-[var(--nb-accent)]! px-2 py-1 text-[var(--nb-accent-fg)]!">Ship it!</div>
        </div>
      );
    case "pixel-questionnaire":
      return (
        <div className="nb-frame w-44 space-y-1 bg-[var(--nb-surface)] p-2 text-[9px] font-bold">
          <div><span className="nb-surface mr-1 px-1">1</span>8-Bit Arcade</div>
          <div><span className="bg-[var(--nb-accent)] mr-1 px-1 text-[var(--nb-accent-fg)]">2</span>Game Boy</div>
        </div>
      );
    case "pixel-execution-trace":
      return (
        <div className="nb-frame w-44 space-y-1 bg-[var(--nb-surface)] p-2 font-mono text-[9px] font-bold">
          <div className="text-[var(--nb-success)]">● Palette  180ms</div>
          <div className="text-[var(--nb-accent)]">● Bundle   310ms</div>
        </div>
      );
    case "pixel-full-chat":
      return (
        <div className="nb-frame flex h-14 w-48 overflow-hidden text-[9px] font-bold">
          <div className="w-16 border-r border-[var(--nb-border)] bg-[var(--nb-surface-alt)] p-1.5">#studio</div>
          <div className="flex flex-1 flex-col justify-between bg-[var(--nb-surface)] p-1.5">
            <span className="truncate">Hi from Pixel Bot</span>
            <span className="h-2.5 w-full border border-[var(--nb-border)] bg-[var(--nb-surface-alt)]" />
          </div>
        </div>
      );
    case "pixel-tilemap-editor":
      return (
        <div className="nb-frame grid h-14 w-44 grid-cols-6 grid-rows-3 gap-0.5 bg-[#267bb0] p-1">
          {[
            "#267bb0", "#e6c373", "#4ca64f", "#4ca64f", "#e6c373", "#267bb0",
            "#e6c373", "#4ca64f", "#86dc68", "#b69c7e", "#4ca64f", "#e6c373",
            "#267bb0", "#e6c373", "#4ca64f", "#4ca64f", "#64748b", "#267bb0",
          ].map((c, idx) => (
            <span key={idx} className="block border border-black/20" style={{ backgroundColor: c }} />
          ))}
        </div>
      );
    case "pixel-sprite-turntable":
      return (
        <div className="nb-frame flex h-14 w-44 items-center justify-between bg-[var(--nb-surface)] px-3 py-1.5 text-[9px] font-bold">
          <span className="font-mono text-[var(--nb-muted)]">◄</span>
          <div className="flex flex-col items-center gap-0.5">
            <span className="h-3 w-4 border border-[var(--nb-border)] bg-[#e86a73]" />
            <span className="h-4 w-5 border border-[var(--nb-border)] bg-[#f6c28b]" />
            <span className="font-mono text-[8px] text-[var(--nb-accent)]">8-DIR SE</span>
          </div>
          <span className="font-mono text-[var(--nb-muted)]">►</span>
        </div>
      );
    case "pixel-skill-tree":
      return (
        <div className="nb-frame flex h-14 w-44 flex-col items-center justify-center gap-1 bg-[var(--nb-surface)] p-1.5 text-[8px] font-bold">
          <div className="flex items-center gap-2">
            <span className="h-3.5 w-3.5 border border-[var(--nb-border)] bg-[var(--nb-accent)]" />
            <span className="h-0.5 w-4 bg-[var(--nb-border)]" />
            <span className="h-3.5 w-3.5 border border-[var(--nb-border)] bg-[var(--nb-success)]" />
            <span className="h-0.5 w-4 bg-[var(--nb-border)]" />
            <span className="h-3.5 w-3.5 border border-[var(--nb-border)] bg-[var(--nb-surface-alt)]" />
          </div>
          <span className="font-mono text-[var(--nb-muted)]">3 BRANCHES · RESPEC</span>
        </div>
      );
    case "pixel-quest-log":
      return (
        <div className="nb-frame w-44 space-y-1 bg-[var(--nb-surface)] p-2 text-[9px] font-bold">
          <div className="flex justify-between">
            <span>[x] Main Quest</span>
            <span className="text-[var(--nb-warning)]">+350 XP</span>
          </div>
          <div className="h-1.5 w-full bg-[var(--nb-surface-alt)]">
            <div className="h-full w-3/4 bg-[var(--nb-accent)]" />
          </div>
        </div>
      );
    case "pixel-leaderboard":
      return (
        <div className="nb-frame flex h-14 w-44 items-end justify-center gap-2 bg-[var(--nb-surface)] px-3 pb-1.5 pt-2 text-[8px] font-bold">
          <div className="flex h-6 w-8 items-center justify-center border border-[var(--nb-border)] bg-[#cbd5e1] text-black">#2</div>
          <div className="flex h-10 w-8 items-center justify-center border border-[var(--nb-border)] bg-[#facc15] text-black">#1</div>
          <div className="flex h-4 w-8 items-center justify-center border border-[var(--nb-border)] bg-[#f59e0b] text-black">#3</div>
        </div>
      );
    case "pixel-save-slots":
      return (
        <div className="nb-frame w-44 space-y-1 bg-[var(--nb-surface)] p-1.5 text-[8px] font-bold">
          <div className="flex items-center justify-between border border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-1.5 py-0.5">
            <span>SLOT 1 · LV.24</span>
            <span className="text-[var(--nb-success)]">14:28</span>
          </div>
          <div className="border border-dashed border-[var(--nb-border)]/60 px-1.5 py-0.5 text-[var(--nb-muted)]">
            + EMPTY SLOT
          </div>
        </div>
      );
    case "pixel-arcade-404":
      return (
        <div className="nb-frame flex h-14 w-44 flex-col justify-between bg-[#0f172a] p-1.5 text-[8px] font-bold text-white">
          <div className="grid grid-cols-6 gap-0.5">
            {["#ef4444", "#ef4444", "#f97316", "#facc15", "#22c55e", "#22c55e"].map((c, i) => (
              <span key={i} className="h-1.5" style={{ backgroundColor: c }} />
            ))}
          </div>
          <div className="text-center font-mono text-[9px] text-[#facc15]">404 ARCADE</div>
          <div className="mx-auto h-1 w-10 bg-white" />
        </div>
      );
    case "pixel-pricing-table":
      return (
        <div className="nb-frame flex h-14 w-44 items-stretch gap-1 bg-[var(--nb-surface)] p-1.5 text-[8px] font-bold">
          <div className="flex flex-1 flex-col justify-center border border-[var(--nb-border)]/60 text-center">
            <span>FREE</span>
            <span className="text-[var(--nb-muted)]">$0</span>
          </div>
          <div className="flex flex-1 flex-col justify-center border-2 border-[var(--nb-accent)] bg-[var(--nb-accent)]/15 text-center">
            <span>PRO</span>
            <span className="text-[var(--nb-accent)]">★</span>
          </div>
          <div className="flex flex-1 flex-col justify-center border border-[var(--nb-border)]/60 text-center">
            <span>TEAM</span>
            <span className="text-[var(--nb-muted)]">$29</span>
          </div>
        </div>
      );
    case "pixel-auth-card":
      return (
        <div className="nb-frame w-44 space-y-1 bg-[var(--nb-surface)] p-2 text-[8px] font-bold">
          <div className="flex gap-1">
            <span className="bg-[var(--nb-accent)] px-1 text-[var(--nb-accent-fg)]">Sign In</span>
            <span className="text-[var(--nb-muted)]">Sign Up</span>
          </div>
          <div className="h-2.5 w-full border border-[var(--nb-border)] bg-[var(--nb-surface-alt)]" />
          <div className="h-2.5 w-2/3 border border-[var(--nb-border)] bg-[var(--nb-accent)]/80" />
        </div>
      );
    case "pixel-marketing-showcase":
      return (
        <div className="nb-frame grid h-14 w-44 grid-cols-3 grid-rows-2 gap-1 bg-[var(--nb-surface)] p-1.5 text-[8px] font-bold">
          <div className="col-span-2 flex items-center justify-center border border-[var(--nb-accent)] bg-[var(--nb-accent)]/15">BENTO</div>
          <div className="flex items-center justify-center border border-[var(--nb-border)] bg-[var(--nb-surface-alt)]">★5</div>
          <div className="flex items-center justify-center border border-[var(--nb-border)] bg-[var(--nb-surface-alt)]">UI</div>
          <div className="col-span-2 flex items-center justify-center border border-[var(--nb-border)] bg-[var(--nb-surface-alt)]">QUOTES</div>
        </div>
      );
    default:
      return null;
  }
}

export function CatalogPage({ mode }: { mode: "components" | "blocks" }) {
  const { locale, t } = useI18n();
  const [filter, setFilter] = React.useState("");

  const items: readonly CatalogItem[] =
    mode === "components" ? BASE_COMPONENTS : SIGNATURE_BLOCKS;

  const filtered = React.useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.name.includes(q) ||
        item.title.toLowerCase().includes(q) ||
        pickText(item.summary, locale).toLowerCase().includes(q),
    );
  }, [items, filter, locale]);

  return (
    <DocsLayout>
      <div className="space-y-6">
        <header className="flex flex-col justify-between gap-4 border-b-2 border-[var(--nb-border)]/40 pb-6 sm:flex-row sm:items-end">
          <div className="space-y-2">
            <Badge variant={mode === "blocks" ? "accent" : "default"}>
              {mode === "blocks" ? t.catalog.blockTag : t.catalog.baseTag} · {items.length}
            </Badge>
            <h1 className="nb-font-display text-3xl font-bold tracking-tight sm:text-4xl">
              {mode === "components" ? t.catalog.componentsTitle : t.catalog.blocksTitle}
            </h1>
            <p className="max-w-2xl text-sm text-[var(--nb-muted)]">
              {mode === "components"
                ? t.catalog.componentsSubtitle
                : t.catalog.blocksSubtitle}
            </p>
          </div>
          <div className="w-full sm:w-64">
            <Input
              size="sm"
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              placeholder={t.catalog.filterPlaceholder}
              leading={<SearchIcon size={14} />}
            />
          </div>
        </header>

        {filtered.length === 0 ? (
          <div className="nb-surface py-14 text-center text-sm text-[var(--nb-muted)]">
            {t.common.noResults}
          </div>
        ) : (
          <div
            className={`grid gap-5 ${
              mode === "blocks" ? "md:grid-cols-2" : "sm:grid-cols-2 xl:grid-cols-3"
            }`}
          >
            {filtered.map((item) => (
              <Card key={item.name} variant="elevated" className="h-full overflow-hidden">
                <div
                  className="flex min-h-[126px] items-center justify-center border-b-2 border-[var(--nb-border)]/30 p-4"
                  style={{ backgroundColor: "var(--nb-bg)" }}
                >
                  {renderThumbnail(item.name)}
                </div>
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between gap-2">
                    <CardTitle className="truncate">{item.title}</CardTitle>
                    <div className="flex shrink-0 items-center gap-1">
                      {item.isNew ? (
                        <Badge variant="accent" className="px-1.5 py-0 text-[9px]">
                          NEW
                        </Badge>
                      ) : null}
                      <Badge variant="outline" className="text-[10px]">
                        {item.name}
                      </Badge>
                    </div>
                  </div>
                  <CardDescription className="line-clamp-2 text-xs">
                    {pickText(item.summary, locale)}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex items-end justify-between pt-2 pb-4">
                  <span className="font-mono text-[11px] text-[var(--nb-muted)]">
                    {item.props.length} props
                  </span>
                  <Link to={`/docs/components/${item.name}`} className="no-underline">
                    <Button size="sm" variant="outline">
                      {t.common.openDemo}
                      <ChevronRightIcon size={13} />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DocsLayout>
  );
}
