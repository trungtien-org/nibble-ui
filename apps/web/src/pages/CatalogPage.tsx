import * as React from "react";
import {
  Avatar,
  AvatarFallback,
  Badge,
  Button,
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
        <div className="nb-frame relative w-48 overflow-hidden bg-[var(--nb-surface)] px-3 py-4 text-center text-[11px] font-bold">
          <span className="relative z-10">CRT PHOSPHOR</span>
          <CrtOverlay enabled intensity="heavy" phosphor="green" scope="container" />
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
