import * as React from "react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Checkbox,
  ChevronRightIcon,
  Input,
  Kbd,
  PixelWindow,
  Progress,
  RpgDialog,
  SearchIcon,
  StatBar,
  Switch,
  Tabs,
  TabsList,
  TabsTrigger,
  Textarea,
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
                    <CardTitle>{item.title}</CardTitle>
                    <Badge variant="outline" className="text-[10px]">
                      {item.name}
                    </Badge>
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
