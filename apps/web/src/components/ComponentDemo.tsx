import * as React from "react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Checkbox,
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogPopup,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
  HeartIcon,
  Input,
  Kbd,
  NIBBLE_DENSITIES,
  NibbleProvider,
  PixelWindow,
  Progress,
  RetroTerminal,
  RpgDialog,
  RpgMenu,
  SearchIcon,
  Skeleton,
  SparklesIcon,
  StatBar,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
  type NibbleDensity,
  type NibbleMode,
  type NibbleTheme,
  useNibble,
} from "nibble-ui";
import { THEME_ERAS } from "../data/themes";
import { useI18n } from "../i18n";
import { HeroPortraitSvg } from "./BrandMark";
import { CodeBlock } from "./CodeBlock";
import { usePhase2Demo } from "./Phase2Demos";

const PHASE4_NAMES = new Set([
  "calendar",
  "date-picker",
  "form-field",
  "tag-input",
  "popover",
  "dropdown-menu",
  "pagination",
  "breadcrumb",
  "sheet",
  "alert",
  "alert-dialog",
  "file-dropzone",
  "data-table",
  "data-flow",
  "timeline",
  "pixel-chart",
  "notification-center",
  "kanban-board",
]);

const PHASE5_NAMES = new Set([
  "pixel-art",
  "otp-input",
  "radio-group",
  "combobox",
  "action-button",
  "secret-field",
  "skeleton",
  "animated-number",
  "code-block",
  "announcement-bar",
  "context-menu",
  "app-shell",
  "uptime-heatmap",
  "ai-agent",
  "decode-text",
  "pixel-weather",
  "pixel-scene",
  "pixel-character",
  "pixel-world",
  "dot-matrix",
  "pixel-liquid",
  "pixel-folder-deck",
  "control-center",
  "pixel-flora",
]);

const PHASE6_NAMES = new Set([
  "pixel-living-card",
  "pixel-scenic-footer",
  "pixel-terrarium",
  "pixel-sea-town",
  "pixel-vfx-studio",
  "pixel-isometric-weather",
  "pixel-painting",
]);

const PHASE7_NAMES = new Set([
  "pixel-scene-composer",
  "pixel-stamp",
  "pixel-stamp-sprite",
]);

const PHASE8_NAMES = new Set([
  "template-os-desktop",
  "template-rpg-portfolio",
  "template-ai-workspace",
  "template-ops-dashboard",
]);

const PHASE11_NAMES = new Set([
  "pixel-sprite-editor",
  "pixel-sound-studio",
  "pixel-focus-timer",
]);

const PHASE12_NAMES = new Set([
  "resizable",
  "carousel",
  "drawer",
  "hover-card",
  "scroll-area",
  "collapsible",
  "input-group",
  "layout-primitives",
  "pixel-palette-picker",
  "pixel-export-panel",
  "pixel-project-checklist",
  "pixel-prompt-library",
  "pixel-speech-bubble",
  "pixel-questionnaire",
  "pixel-execution-trace",
  "pixel-full-chat",
]);

const PHASE13_NAMES = new Set([
  "pixel-tilemap-editor",
  "pixel-sprite-turntable",
  "pixel-skill-tree",
  "pixel-quest-log",
  "pixel-leaderboard",
  "pixel-save-slots",
  "pixel-arcade-404",
  "pixel-pricing-table",
  "pixel-auth-card",
  "pixel-marketing-showcase",
]);

const PHASE15_NAMES = new Set([
  "segmented-control",
  "number-stepper",
  "status-dot",
  "callout",
  "copy-field",
  "inline-edit",
  "avatar-group",
  "rating",
  "sparkline",
  "meter",
  "slide-to-confirm",
  "empty-state",
]);

const DENSITY_PX: Record<NibbleDensity, string> = {
  micro: "1px",
  crisp: "2px",
  classic: "3px",
  chunky: "4px",
};

const LazyPhase4Stage = React.lazy(() =>
  import("./Phase4Demos").then((m) => ({
    default: function Phase4StageInner({ name }: { name: string }) {
      const demo = m.usePhase4Demo(name);
      return <ManagedStageView demo={demo} name={name} />;
    },
  })),
);

const LazyPhase5Stage = React.lazy(() =>
  import("./Phase5Demos").then((m) => ({
    default: function Phase5StageInner({ name }: { name: string }) {
      const demo = m.usePhase5Demo(name);
      return <ManagedStageView demo={demo} name={name} />;
    },
  })),
);

const LazyPhase6Stage = React.lazy(() =>
  import("./Phase6Demos").then((m) => ({
    default: function Phase6StageInner({ name }: { name: string }) {
      const demo = m.usePhase6Demo(name);
      return <ManagedStageView demo={demo} name={name} />;
    },
  })),
);

const LazyPhase7Stage = React.lazy(() =>
  import("./Phase7Demos").then((m) => ({
    default: function Phase7StageInner({ name }: { name: string }) {
      const demo = m.usePhase7Demo(name);
      return <ManagedStageView demo={demo} name={name} />;
    },
  })),
);

const LazyPhase8Stage = React.lazy(() =>
  import("./Phase8Demos").then((m) => ({
    default: function Phase8StageInner({ name }: { name: string }) {
      const demo = m.usePhase8Demo(name);
      return <ManagedStageView demo={demo} name={name} />;
    },
  })),
);

const LazyPhase11Stage = React.lazy(() =>
  import("./Phase11Demos").then((m) => ({
    default: function Phase11StageInner({ name }: { name: string }) {
      const demo = m.usePhase11Demo(name);
      return <ManagedStageView demo={demo} name={name} />;
    },
  })),
);

const LazyPhase12Stage = React.lazy(() =>
  import("./Phase12Demos").then((m) => ({
    default: function Phase12StageInner({ name }: { name: string }) {
      const demo = m.usePhase12Demo(name);
      return <ManagedStageView demo={demo} name={name} />;
    },
  })),
);

const LazyPhase13Stage = React.lazy(() =>
  import("./Phase13Demos").then((m) => ({
    default: function Phase13StageInner({ name }: { name: string }) {
      const demo = m.usePhase13Demo(name);
      return <ManagedStageView demo={demo} name={name} />;
    },
  })),
);

const LazyPhase15Stage = React.lazy(() =>
  import("./Phase15Demos").then((m) => ({
    default: function Phase15StageInner({ name }: { name: string }) {
      const demo = m.usePhase15Demo(name);
      return (
        <ManagedStageView
          demo={
            demo
              ? { stage: demo.stage, controls: demo.controls ?? null, code: demo.code }
              : { stage: null, controls: null, code: "" }
          }
          name={name}
        />
      );
    },
  })),
);

function ManagedStageView({ demo, name }: { demo: DemoRenderResult; name: string }) {
  const {
    theme: pageTheme,
    mode: pageMode,
    density: pageDensity,
    crtEnabled: pageCrt,
    playSound,
  } = useNibble();
  const { t } = useI18n();
  const [stageTheme, setStageTheme] = React.useState<NibbleTheme>(pageTheme);
  const [stageMode, setStageMode] = React.useState<NibbleMode>(pageMode);
  const [stageDensity, setStageDensity] = React.useState<NibbleDensity>(pageDensity);
  const [stageCrt, setStageCrt] = React.useState<boolean>(pageCrt);
  const [synced, setSynced] = React.useState(true);

  React.useEffect(() => {
    if (synced) {
      setStageTheme(pageTheme);
      setStageMode(pageMode);
      setStageDensity(pageDensity);
      setStageCrt(pageCrt);
    }
  }, [synced, pageTheme, pageMode, pageDensity, pageCrt]);

  return (
    <PreviewStageShell
      name={name}
      demo={demo}
      stageTheme={stageTheme}
      stageMode={stageMode}
      stageDensity={stageDensity}
      stageCrt={stageCrt}
      synced={synced}
      onTheme={(id) => {
        setSynced(false);
        setStageTheme(id);
        playSound("click");
      }}
      onDensity={(d) => {
        setSynced(false);
        setStageDensity(d);
        playSound("click");
      }}
      onToggleMode={() => {
        setSynced(false);
        setStageMode((m) => (m === "light" ? "dark" : "light"));
        playSound("toggle");
      }}
      onToggleCrt={() => {
        setSynced(false);
        setStageCrt((c) => !c);
        playSound("blip");
      }}
      onSync={() => {
        setSynced(true);
        setStageTheme(pageTheme);
        setStageMode(pageMode);
        setStageDensity(pageDensity);
        setStageCrt(pageCrt);
        playSound("confirm");
      }}
      t={t}
    />
  );
}

export interface DemoRenderResult {
  stage: React.ReactNode;
  controls: React.ReactNode;
  code: string;
}

function StageSkeletonFallback({ height = "min-h-[280px]" }: { height?: string }) {
  return (
    <div
      aria-busy="true"
      aria-label="Loading preview stage"
      className="nb-frame overflow-hidden bg-[var(--nb-surface)]"
    >
      <div className="flex items-center justify-between border-b-2 border-[var(--nb-border)]/30 bg-[var(--nb-surface-alt)] px-3 py-2">
        <Skeleton width={180} height={24} />
        <Skeleton width={120} height={24} />
      </div>
      <div className={`flex ${height} flex-col items-center justify-center gap-3 p-8`}>
        <Skeleton width={220} height={18} />
        <Skeleton variant="text" lines={2} className="max-w-sm" />
      </div>
    </div>
  );
}

export function PreviewStage({ name }: { name: string }) {
  if (PHASE15_NAMES.has(name)) {
    return (
      <React.Suspense fallback={<StageSkeletonFallback height="min-h-[280px]" />}>
        <LazyPhase15Stage name={name} />
      </React.Suspense>
    );
  }
  if (PHASE13_NAMES.has(name)) {
    return (
      <React.Suspense fallback={<StageSkeletonFallback height="min-h-[280px]" />}>
        <LazyPhase13Stage name={name} />
      </React.Suspense>
    );
  }
  if (PHASE12_NAMES.has(name)) {
    return (
      <React.Suspense fallback={<StageSkeletonFallback height="min-h-[280px]" />}>
        <LazyPhase12Stage name={name} />
      </React.Suspense>
    );
  }
  if (PHASE11_NAMES.has(name)) {
    return (
      <React.Suspense fallback={<StageSkeletonFallback height="min-h-[280px]" />}>
        <LazyPhase11Stage name={name} />
      </React.Suspense>
    );
  }
  if (PHASE8_NAMES.has(name)) {
    return (
      <React.Suspense fallback={<StageSkeletonFallback height="min-h-[360px]" />}>
        <LazyPhase8Stage name={name} />
      </React.Suspense>
    );
  }
  if (PHASE7_NAMES.has(name)) {
    return (
      <React.Suspense fallback={<StageSkeletonFallback height="min-h-[260px]" />}>
        <LazyPhase7Stage name={name} />
      </React.Suspense>
    );
  }
  if (PHASE6_NAMES.has(name)) {
    return (
      <React.Suspense fallback={<StageSkeletonFallback height="min-h-[260px]" />}>
        <LazyPhase6Stage name={name} />
      </React.Suspense>
    );
  }
  if (PHASE5_NAMES.has(name)) {
    return (
      <React.Suspense fallback={<StageSkeletonFallback height="min-h-[260px]" />}>
        <LazyPhase5Stage name={name} />
      </React.Suspense>
    );
  }
  if (PHASE4_NAMES.has(name)) {
    return (
      <React.Suspense fallback={<StageSkeletonFallback height="min-h-[260px]" />}>
        <LazyPhase4Stage name={name} />
      </React.Suspense>
    );
  }
  return <CorePreviewStage name={name} />;
}

function PreviewStageShell({
  name,
  demo,
  stageTheme,
  stageMode,
  stageDensity,
  stageCrt,
  synced,
  onTheme,
  onDensity,
  onToggleMode,
  onToggleCrt,
  onSync,
  t,
}: {
  name: string;
  demo: DemoRenderResult;
  stageTheme: NibbleTheme;
  stageMode: NibbleMode;
  stageDensity: NibbleDensity;
  stageCrt: boolean;
  synced: boolean;
  onTheme: (id: NibbleTheme) => void;
  onDensity: (d: NibbleDensity) => void;
  onToggleMode: () => void;
  onToggleCrt: () => void;
  onSync: () => void;
  t: ReturnType<typeof useI18n>["t"];
}) {
  const [optionsOpen, setOptionsOpen] = React.useState(false);
  const { locale } = useI18n();

  return (
    <div className="nb-frame overflow-hidden">
      {/* Unified Preview / Code + Era toolbar */}
      <Tabs defaultValue="preview" className="w-full">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-[length:var(--nb-border-width)] border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-3 py-2">
          <TabsList>
            <TabsTrigger value="preview">{t.common.preview}</TabsTrigger>
            <TabsTrigger value="code">{t.common.code}</TabsTrigger>
          </TabsList>

          <div className="flex flex-wrap items-center gap-1.5">
            <div className="flex flex-wrap items-center gap-1">
              {THEME_ERAS.map((era) => {
                const active = stageTheme === era.id;
                return (
                  <button
                    key={era.id}
                    type="button"
                    onClick={() => onTheme(era.id)}
                    aria-pressed={active}
                    className={`nb-font-display cursor-pointer border-2 px-1.5 py-0.5 text-[10px] font-bold uppercase sm:px-2 sm:text-[11px] ${
                      active
                        ? "border-[var(--nb-border)] bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                        : "border-transparent bg-[var(--nb-surface)] text-[var(--nb-fg)] hover:border-[var(--nb-border)]"
                    }`}
                  >
                    {era.shortLabel}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onToggleMode}
              className="nb-surface nb-interactive px-2 py-0.5 text-[11px] font-bold uppercase"
            >
              {stageMode === "light" ? t.common.light : t.common.dark}
            </button>

            <button
              type="button"
              onClick={() => setOptionsOpen((prev) => !prev)}
              aria-expanded={optionsOpen}
              className="nb-surface nb-interactive px-2 py-0.5 text-[11px] font-bold uppercase sm:hidden"
            >
              {locale === 'vi' ? (optionsOpen ? 'Đóng' : 'Tùy chọn') : (optionsOpen ? 'Close' : 'Options')}
            </button>

            <div className="hidden items-center gap-1.5 sm:flex">
              <div className="inline-flex items-center gap-0.5 border border-[var(--nb-border)]/50 bg-[var(--nb-surface)] p-0.5">
                {NIBBLE_DENSITIES.map((d) => {
                  const active = stageDensity === d;
                  return (
                    <button
                      key={d}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onDensity(d)}
                      title={`${d} (${DENSITY_PX[d]})`}
                      className={`nb-font-mono cursor-pointer px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                        active
                          ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                          : "text-[var(--nb-fg)] hover:bg-[var(--nb-surface-alt)]"
                      }`}
                    >
                      {DENSITY_PX[d]}
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={onToggleCrt}
                className={`nb-surface nb-interactive px-2 py-0.5 text-[11px] font-bold uppercase ${
                  stageCrt ? "bg-[var(--nb-accent)]! text-[var(--nb-accent-fg)]!" : ""
                }`}
              >
                CRT: {stageCrt ? t.common.on : t.common.off}
              </button>
              <button
                type="button"
                onClick={onSync}
                className="nb-surface nb-interactive px-2 py-0.5 text-[11px] font-bold"
              >
                {synced ? `✓ ${t.common.synced}` : t.common.syncPage}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile expandable Options drawer */}
        {optionsOpen && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[var(--nb-border)]/40 bg-[var(--nb-surface)] px-3 py-2 sm:hidden">
            <div className="inline-flex items-center gap-0.5 border border-[var(--nb-border)]/50 bg-[var(--nb-surface-alt)] p-0.5">
              {NIBBLE_DENSITIES.map((d) => {
                const active = stageDensity === d;
                return (
                  <button
                    key={d}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onDensity(d)}
                    title={`${d} (${DENSITY_PX[d]})`}
                    className={`nb-font-mono cursor-pointer px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                      active
                        ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                        : "text-[var(--nb-fg)] hover:bg-[var(--nb-surface)]"
                    }`}
                  >
                    {DENSITY_PX[d]}
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onToggleCrt}
                className={`nb-surface nb-interactive px-2 py-0.5 text-[11px] font-bold uppercase ${
                  stageCrt ? "bg-[var(--nb-accent)]! text-[var(--nb-accent-fg)]!" : ""
                }`}
              >
                CRT: {stageCrt ? t.common.on : t.common.off}
              </button>
              <button
                type="button"
                onClick={onSync}
                className="nb-surface nb-interactive px-2 py-0.5 text-[11px] font-bold"
              >
                {synced ? `✓ ${t.common.synced}` : t.common.syncPage}
              </button>
            </div>
          </div>
        )}

        <TabsContent value="preview" className="mt-0">
          <NibbleProvider
            target="self"
            theme={stageTheme}
            mode={stageMode}
            density={stageDensity}
            defaultCrtEnabled={false}
          >
            <div
              data-nibble-crt={stageCrt ? "true" : "false"}
              className="flex min-h-[260px] flex-col items-center justify-center p-4 sm:p-8"
              style={{
                backgroundColor: "var(--nb-bg)",
                color: "var(--nb-fg)",
              }}
            >
              <div className="flex w-full max-w-4xl flex-col items-center justify-center">
                {demo.stage}
              </div>
            </div>
          </NibbleProvider>

          {demo.controls && (
            <div className="border-t-[length:var(--nb-border-width)] border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-4 py-3">
              <div className="nb-font-display mb-2 text-[11px] font-bold uppercase tracking-wider text-[var(--nb-muted)]">
                {t.common.controls}
              </div>
              <div className="flex flex-wrap items-center gap-4 text-xs">
                {demo.controls}
              </div>
            </div>
          )}
        </TabsContent>

        <TabsContent value="code" className="mt-0 p-4">
          <CodeBlock code={demo.code} label={`${name}.tsx`} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function CorePreviewStage({ name }: { name: string }) {
  const demo = useComponentDemo(name);
  return <ManagedStageView demo={demo} name={name} />;
}

function ControlSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (next: string) => void;
}) {
  return (
    <label className="inline-flex items-center gap-2 font-medium text-[var(--nb-fg)]">
      <span className="text-[var(--nb-muted)]">{label}:</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="nb-inset h-8 cursor-pointer px-2 text-xs font-bold"
      >
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    </label>
  );
}

function useComponentDemo(name: string): DemoRenderResult {
  const { locale } = useI18n();
  const isVi = locale === "vi";
  const phase2Demo = usePhase2Demo(name);

  // Shared interactive states
  const [btnVariant, setBtnVariant] = React.useState<
    "primary" | "secondary" | "outline" | "ghost" | "danger"
  >("primary");
  const [btnSize, setBtnSize] = React.useState<"sm" | "md" | "lg" | "icon">("md");
  const [btnLoading, setBtnLoading] = React.useState(false);
  const [btnDisabled, setBtnDisabled] = React.useState(false);
  const [playing, setPlaying] = React.useState(false);
  const playLabel = playing ? (isVi ? 'Tạm dừng' : 'Pause') : (isVi ? 'Bắt đầu chơi' : 'Start Game');

  const [badgeVariant, setBadgeVariant] = React.useState<
    "default" | "accent" | "success" | "warning" | "danger" | "outline"
  >("accent");

  const [cardVariant, setCardVariant] = React.useState<
    "default" | "elevated" | "flat"
  >("elevated");

  const [inputSize, setInputSize] = React.useState<"sm" | "md" | "lg">("md");
  const [inputError, setInputError] = React.useState(false);
  const [inputDisabled, setInputDisabled] = React.useState(false);

  const [taError, setTaError] = React.useState(false);
  const [taResize, setTaResize] = React.useState<"none" | "vertical">("vertical");

  const [chkChecked, setChkChecked] = React.useState(true);
  const [chkIndeterminate, setChkIndeterminate] = React.useState(false);
  const [chkDisabled, setChkDisabled] = React.useState(false);

  const [swChecked, setSwChecked] = React.useState(true);
  const [swSize, setSwSize] = React.useState<"sm" | "md">("md");
  const [swDisabled, setSwDisabled] = React.useState(false);

  const [progValue, setProgValue] = React.useState(68);
  const [progSegmented, setProgSegmented] = React.useState(true);
  const [progVariant, setProgVariant] = React.useState<
    "accent" | "success" | "warning" | "danger"
  >("accent");

  const [kbdSize, setKbdSize] = React.useState<"sm" | "md">("md");

  const [winMin, setWinMin] = React.useState(true);
  const [winMax, setWinMax] = React.useState(true);
  const [winClose, setWinClose] = React.useState(true);

  const [rpgKey, setRpgKey] = React.useState(0);
  const [rpgSpeed, setRpgSpeed] = React.useState(22);

  const [statKind, setStatKind] = React.useState<"hp" | "mp" | "xp" | "custom">("hp");
  const [statValue, setStatValue] = React.useState(75);

  const [termCrt, setTermCrt] = React.useState(true);
  const [termCopyable, setTermCopyable] = React.useState(true);
  const [termInteractive, setTermInteractive] = React.useState(true);

  if (phase2Demo) {
    return phase2Demo;
  }

  switch (name) {
    case "button":
      return {
        stage: (
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Button
              variant={btnVariant}
              size={btnSize}
              loading={btnLoading}
              disabled={btnDisabled}
              aria-label={playLabel}
              onClick={() => setPlaying(value => !value)}
            >
              {btnSize === 'icon' ? <HeartIcon size={16} /> : playLabel}
            </Button>
          </div>
        ),
        controls: (
          <>
            <ControlSelect
              label="variant"
              value={btnVariant}
              options={["primary", "secondary", "outline", "ghost", "danger"]}
              onChange={(v) => setBtnVariant(v as typeof btnVariant)}
            />
            <ControlSelect
              label="size"
              value={btnSize}
              options={["sm", "md", "lg", "icon"]}
              onChange={(v) => setBtnSize(v as typeof btnSize)}
            />
            <Checkbox
              label="loading"
              checked={btnLoading}
              onCheckedChange={setBtnLoading}
            />
            <Checkbox
              label="disabled"
              checked={btnDisabled}
              onCheckedChange={setBtnDisabled}
            />
          </>
        ),
        code: `import { useState } from "react";
import { Button${btnSize === 'icon' ? ', HeartIcon' : ''} } from "nibble-ui";

export function Demo() {
  const [playing, setPlaying] = useState(false);
  const label = playing ? "${isVi ? 'Tạm dừng' : 'Pause'}" : "${isVi ? 'Bắt đầu chơi' : 'Start Game'}";
  return (
    <Button variant="${btnVariant}" size="${btnSize}"${btnLoading ? ' loading' : ''}${btnDisabled ? ' disabled' : ''}
      aria-label={label} onClick={() => setPlaying(value => !value)}>
      ${btnSize === 'icon' ? '<HeartIcon size={16} />' : '{label}'}
    </Button>
  );
}`,
      };

    case "badge":
      return {
        stage: (
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Badge variant={badgeVariant}>
              {badgeVariant.toUpperCase()}
            </Badge>
            <Badge variant="success">{isVi ? "TRỰC TUYẾN" : "ONLINE"}</Badge>
            <Badge variant="warning">{isVi ? "THẤP HP" : "LOW HP"}</Badge>
          </div>
        ),
        controls: (
          <ControlSelect
            label="variant"
            value={badgeVariant}
            options={["default", "accent", "success", "warning", "danger", "outline"]}
            onChange={(v) => setBadgeVariant(v as typeof badgeVariant)}
          />
        ),
        code: `import { Badge } from "nibble-ui";\n\nexport function Demo() {\n  return <Badge variant="${badgeVariant}">${badgeVariant.toUpperCase()}</Badge>;\n}`,
      };

    case "card":
      return {
        stage: (
          <Card variant={cardVariant} className="w-full max-w-sm">
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <CardTitle>{isVi ? "Nhiệm vụ: Đền Pixel" : "Quest: Pixel Shrine"}</CardTitle>
                <Badge variant="accent">LV.12</Badge>
              </div>
              <CardDescription>
                {isVi
                  ? "Khôi phục pha lê 8-bit và mở khóa 5 thời đại giao diện."
                  : "Restore the 8-bit crystal to unlock all 5 interface eras."}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Progress
                value={72}
                showValue
                label={isVi ? "Tiến độ" : "Progress"}
                variant="success"
              />
            </CardContent>
            <CardFooter className="justify-end">
              <Button variant="outline" size="sm">
                {isVi ? "Chi tiết" : "Details"}
              </Button>
              <Button size="sm">{isVi ? "Nhận" : "Accept"}</Button>
            </CardFooter>
          </Card>
        ),
        controls: (
          <ControlSelect
            label="variant"
            value={cardVariant}
            options={["default", "elevated", "flat"]}
            onChange={(v) => setCardVariant(v as typeof cardVariant)}
          />
        ),
        code: `import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter, Button } from "nibble-ui";\n\nexport function Demo() {\n  return (\n    <Card variant="${cardVariant}">\n      <CardHeader>\n        <CardTitle>Quest: Pixel Shrine</CardTitle>\n        <CardDescription>Restore the 8-bit crystal.</CardDescription>\n      </CardHeader>\n      <CardContent>...</CardContent>\n      <CardFooter>\n        <Button size="sm">Accept</Button>\n      </CardFooter>\n    </Card>\n  );\n}`,
      };

    case "input":
      return {
        stage: (
          <div className="w-full max-w-sm space-y-2">
            <Input
              size={inputSize}
              error={inputError}
              disabled={inputDisabled}
              clearable
              defaultValue={isVi ? "Nibble UI" : "Nibble UI"}
              placeholder={isVi ? "Tìm vật phẩm hoặc lệnh..." : "Search items or commands..."}
              leading={<SearchIcon size={14} />}
              trailing={<Kbd size="sm">⌘K</Kbd>}
            />
          </div>
        ),
        controls: (
          <>
            <ControlSelect
              label="size"
              value={inputSize}
              options={["sm", "md", "lg"]}
              onChange={(v) => setInputSize(v as typeof inputSize)}
            />
            <Checkbox
              label="error"
              checked={inputError}
              onCheckedChange={setInputError}
            />
            <Checkbox
              label="disabled"
              checked={inputDisabled}
              onCheckedChange={setInputDisabled}
            />
          </>
        ),
        code: `import { Input, SearchIcon, Kbd } from "nibble-ui";\n\nexport function Demo() {\n  return (\n    <Input\n      size="${inputSize}"\n      clearable${inputError ? "\n      error" : ""}${inputDisabled ? "\n      disabled" : ""}\n      placeholder="Search items..."\n      leading={<SearchIcon size={14} />}\n      trailing={<Kbd size="sm">⌘K</Kbd>}\n    />\n  );\n}`,
      };

    case "textarea":
      return {
        stage: (
          <div className="w-full max-w-md">
            <Textarea
              error={taError}
              resize={taResize}
              showCount
              autoResize
              maxLength={140}
              defaultValue={isVi ? "Chào mừng đến Nibble UI!" : "Welcome to Nibble UI!"}
              placeholder={
                isVi
                  ? "Nhập nhật ký phiêu lưu bằng tiếng Việt có dấu: Ă, Â, Đ, Ê, Ô, Ơ, Ư..."
                  : "Write your adventure log entry..."
              }
            />
          </div>
        ),
        controls: (
          <>
            <ControlSelect
              label="resize"
              value={taResize}
              options={["vertical", "none"]}
              onChange={(v) => setTaResize(v as typeof taResize)}
            />
            <Checkbox label="error" checked={taError} onCheckedChange={setTaError} />
          </>
        ),
        code: `import { Textarea } from "nibble-ui";\n\nexport function Demo() {\n  return (\n    <Textarea\n      resize="${taResize}"\n      showCount\n      autoResize\n      maxLength={140}${taError ? "\n      error" : ""}\n      placeholder="Write your adventure log..."\n    />\n  );\n}`,
      };

    case "checkbox":
      return {
        stage: (
          <div className="flex flex-col gap-3">
            <Checkbox
              label={isVi ? "Bật lưu tự động sau mỗi trận" : "Enable auto-save after battles"}
              checked={chkChecked}
              indeterminate={chkIndeterminate}
              disabled={chkDisabled}
              onCheckedChange={(checked) => {
                setChkIndeterminate(false);
                setChkChecked(checked);
              }}
            />
          </div>
        ),
        controls: (
          <>
            <Checkbox
              label="indeterminate"
              checked={chkIndeterminate}
              onCheckedChange={setChkIndeterminate}
            />
            <Checkbox
              label="disabled"
              checked={chkDisabled}
              onCheckedChange={setChkDisabled}
            />
          </>
        ),
        code: `import { Checkbox } from "nibble-ui";\n\nexport function Demo() {\n  return (\n    <Checkbox\n      label="Enable auto-save"${chkIndeterminate ? "\n      indeterminate" : ""}${chkDisabled ? "\n      disabled" : ""}\n      defaultChecked={${chkChecked}}\n    />\n  );\n}`,
      };

    case "switch":
      return {
        stage: (
          <Switch
            size={swSize}
            checked={swChecked}
            disabled={swDisabled}
            onCheckedChange={setSwChecked}
            label={isVi ? "Chế độ Hardcore" : "Hardcore mode"}
          />
        ),
        controls: (
          <>
            <ControlSelect
              label="size"
              value={swSize}
              options={["sm", "md"]}
              onChange={(v) => setSwSize(v as typeof swSize)}
            />
            <Checkbox
              label="disabled"
              checked={swDisabled}
              onCheckedChange={setSwDisabled}
            />
          </>
        ),
        code: `import { Switch } from "nibble-ui";\n\nexport function Demo() {\n  return (\n    <Switch\n      size="${swSize}"${swDisabled ? "\n      disabled" : ""}\n      defaultChecked={${swChecked}}\n      label="Hardcore mode"\n    />\n  );\n}`,
      };

    case "tabs":
      return {
        stage: (
          <div className="w-full max-w-md">
            <Tabs defaultValue="stats">
              <TabsList>
                <TabsTrigger value="stats">{isVi ? "Chỉ số" : "Stats"}</TabsTrigger>
                <TabsTrigger value="gear">{isVi ? "Trang bị" : "Gear"}</TabsTrigger>
                <TabsTrigger value="quests">{isVi ? "Nhiệm vụ" : "Quests"}</TabsTrigger>
              </TabsList>
              <TabsContent value="stats" className="nb-surface p-4 text-xs">
                STR 42 · DEX 28 · INT 35 · LCK 19
              </TabsContent>
              <TabsContent value="gear" className="nb-surface p-4 text-xs">
                {isVi
                  ? "Kiếm Pixel +3 · Khiên CRT · Giày 8-Bit"
                  : "Pixel Blade +3 · CRT Shield · 8-Bit Boots"}
              </TabsContent>
              <TabsContent value="quests" className="nb-surface p-4 text-xs">
                {isVi
                  ? "Khám phá đủ 5 thời đại theme trong Nibble UI."
                  : "Explore all 5 theme eras in Nibble UI."}
              </TabsContent>
            </Tabs>
          </div>
        ),
        controls: null,
        code: `import { Tabs, TabsList, TabsTrigger, TabsContent } from "nibble-ui";\n\nexport function Demo() {\n  return (\n    <Tabs defaultValue="stats">\n      <TabsList>\n        <TabsTrigger value="stats">Stats</TabsTrigger>\n        <TabsTrigger value="gear">Gear</TabsTrigger>\n      </TabsList>\n      <TabsContent value="stats">STR 42 · INT 35</TabsContent>\n      <TabsContent value="gear">Pixel Blade +3</TabsContent>\n    </Tabs>\n  );\n}`,
      };

    case "dialog":
      return {
        stage: (
          <Dialog>
            <DialogTrigger render={<Button />}>
              <SparklesIcon size={14} />
              {isVi ? "Mở hộp thoại" : "Open Dialog"}
            </DialogTrigger>
            <DialogPortal>
              <DialogBackdrop />
              <DialogPopup>
                <DialogHeader closeLabel={isVi ? "Đóng" : "Close"}>
                  <DialogTitle>{isVi ? "Lưu tiến độ?" : "Save Progress?"}</DialogTitle>
                  <DialogDescription>
                    {isVi
                      ? "Ghi đè dữ liệu tại khe băng #1."
                      : "Overwrite saved data in cartridge slot #1."}
                  </DialogDescription>
                </DialogHeader>
                <div className="p-4 text-sm leading-relaxed">
                  {isVi
                    ? "Bạn đang ở cấp 12 — Lâu đài Pixel. Mọi thiết lập theme sẽ được giữ nguyên."
                    : "You are at Level 12 — Pixel Citadel. Your active theme preferences will be preserved."}
                </div>
                <DialogFooter>
                  <DialogClose render={<Button variant="outline" size="sm" />}>
                    {isVi ? "Hủy" : "Cancel"}
                  </DialogClose>
                  <DialogClose render={<Button size="sm" />}>
                    {isVi ? "Lưu ngay" : "Save Slot"}
                  </DialogClose>
                </DialogFooter>
              </DialogPopup>
            </DialogPortal>
          </Dialog>
        ),
        controls: null,
        code: `import { Dialog, DialogTrigger, DialogPortal, DialogBackdrop, DialogPopup, DialogHeader, DialogTitle, DialogFooter, DialogClose, Button } from "nibble-ui";\n\nexport function Demo() {\n  return (\n    <Dialog>\n      <DialogTrigger render={<Button />}>Open Dialog</DialogTrigger>\n      <DialogPortal>\n        <DialogBackdrop />\n        <DialogPopup>\n          <DialogHeader>\n            <DialogTitle>Save Progress?</DialogTitle>\n          </DialogHeader>\n          <div className="p-4">Overwrite slot #1?</div>\n          <DialogFooter>\n            <DialogClose render={<Button variant="outline" size="sm" />}>Cancel</DialogClose>\n            <DialogClose render={<Button size="sm" />}>Save</DialogClose>\n          </DialogFooter>\n        </DialogPopup>\n      </DialogPortal>\n    </Dialog>\n  );\n}`,
      };

    case "progress":
      return {
        stage: (
          <div className="w-full max-w-md space-y-4">
            <Progress
              value={progValue}
              segmented={progSegmented}
              variant={progVariant}
              showValue
              label={isVi ? "Đang tải dữ liệu" : "Loading Assets"}
            />
          </div>
        ),
        controls: (
          <>
            <label className="inline-flex items-center gap-2 font-medium">
              <span className="text-[var(--nb-muted)]">value: {progValue}</span>
              <input
                type="range"
                min={0}
                max={100}
                value={progValue}
                onChange={(e) => setProgValue(Number(e.target.value))}
                className="w-28 accent-[var(--nb-accent)]"
              />
            </label>
            <ControlSelect
              label="variant"
              value={progVariant}
              options={["accent", "success", "warning", "danger"]}
              onChange={(v) => setProgVariant(v as typeof progVariant)}
            />
            <Checkbox
              label="segmented"
              checked={progSegmented}
              onCheckedChange={setProgSegmented}
            />
          </>
        ),
        code: `import { Progress } from "nibble-ui";\n\nexport function Demo() {\n  return (\n    <Progress\n      value={${progValue}}\n      variant="${progVariant}"\n      segmented={${progSegmented}}\n      showValue\n      label="Loading Assets"\n    />\n  );\n}`,
      };

    case "kbd":
      return {
        stage: (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <Kbd size={kbdSize}>⌘</Kbd>
            <span>+</span>
            <Kbd size={kbdSize}>K</Kbd>
            <span className="mx-2 text-[var(--nb-muted)]">/</span>
            <Kbd size={kbdSize}>↑</Kbd>
            <Kbd size={kbdSize}>↓</Kbd>
            <Kbd size={kbdSize}>Enter</Kbd>
            <Kbd size={kbdSize}>Esc</Kbd>
          </div>
        ),
        controls: (
          <ControlSelect
            label="size"
            value={kbdSize}
            options={["sm", "md"]}
            onChange={(v) => setKbdSize(v as typeof kbdSize)}
          />
        ),
        code: `import { Kbd } from "nibble-ui";\n\nexport function Demo() {\n  return (\n    <div className="flex items-center gap-2">\n      <Kbd size="${kbdSize}">⌘</Kbd>\n      <Kbd size="${kbdSize}">K</Kbd>\n    </div>\n  );\n}`,
      };

    case "pixel-window":
      return {
        stage: (
          <div className="w-full max-w-md">
            <PixelWindow
              title="README.TXT"
              minimizable={winMin}
              maximizable={winMax}
              closable={winClose}
              menuBar={
                <div className="flex gap-3 text-[11px] font-bold">
                  <span>{isVi ? "Tệp" : "File"}</span>
                  <span>{isVi ? "Sửa" : "Edit"}</span>
                  <span>{isVi ? "Xem" : "View"}</span>
                </div>
              }
              statusBar={<span>{isVi ? "UTF-8 · Sẵn sàng" : "UTF-8 · Ready"}</span>}
            >
              <p className="text-xs leading-relaxed">
                {isVi
                  ? "Thử bấm thu gọn (_), phóng to (□) hoặc đóng (×) cửa sổ này."
                  : "Try minimizing (_), maximizing (□), or closing (×) this retro window."}
              </p>
            </PixelWindow>
          </div>
        ),
        controls: (
          <>
            <Checkbox label="minimizable" checked={winMin} onCheckedChange={setWinMin} />
            <Checkbox label="maximizable" checked={winMax} onCheckedChange={setWinMax} />
            <Checkbox label="closable" checked={winClose} onCheckedChange={setWinClose} />
          </>
        ),
        code: `import { PixelWindow } from "nibble-ui";\n\nexport function Demo() {\n  return (\n    <PixelWindow\n      title="README.TXT"\n      minimizable={${winMin}}\n      maximizable={${winMax}}\n      closable={${winClose}}\n      menuBar={<span>File  Edit  View</span>}\n      statusBar={<span>Ready</span>}\n    >\n      <p>Retro OS window content.</p>\n    </PixelWindow>\n  );\n}`,
      };

    case "rpg-dialog":
      return {
        stage: (
          <div className="w-full max-w-2xl space-y-5">
            <RpgMenu
              title={isVi ? "LỆNH CHIẾN ĐẤU" : "BATTLE COMMAND"}
              subtitle="SECTOR 7 · JRPG"
              currencyValue="4,820"
              location={isVi ? "Pháo Đài Pixel" : "Pixel Citadel"}
              items={[
                {
                  id: "attack",
                  label: isVi ? "Tấn công" : "Attack",
                  description: isVi
                    ? "Chém chí mạng bằng thanh kiếm 16-bit (tích điểm Limit)."
                    : "Strike with the 16-bit Buster Pixel Blade.",
                },
                {
                  id: "magic",
                  label: isVi ? "Phép thuật" : "Magic",
                  cost: "12 MP",
                  description: isVi
                    ? "Triệu hồi Bolt2 đánh lan toàn đội hình đối thủ."
                    : "Cast Bolt2 across all targets with elemental spark.",
                },
                {
                  id: "materia",
                  label: isVi ? "Ngọc Kỹ Năng" : "Materia",
                  badge: "LV.3",
                  description: isVi
                    ? "Ghép nối kỹ năng và kích hoạt hiệu ứng chuỗi."
                    : "Inspect equipped skill crystals and chain bonuses.",
                },
                {
                  id: "item",
                  label: isVi ? "Vật phẩm" : "Item",
                  badge: "x4",
                  description: isVi
                    ? "Dùng Hi-Potion hồi 500 HP hoặc Ether hồi MP."
                    : "Use Hi-Potion (+500 HP) or Ether (+80 MP).",
                },
              ]}
              party={[
                {
                  id: "kael",
                  name: "Kael",
                  role: "SOLDIER",
                  level: 28,
                  hp: 840,
                  maxHp: 980,
                  mp: 112,
                  maxMp: 160,
                  atb: 100,
                },
                {
                  id: "lina",
                  name: "Lina",
                  role: isVi ? "Pháp Sư" : "Sage",
                  level: 26,
                  hp: 165,
                  maxHp: 720,
                  mp: 240,
                  maxMp: 260,
                  atb: 72,
                  status: "HASTE",
                },
              ]}
            />

            <RpgDialog
              key={rpgKey}
              speaker={isVi ? "HIỆP SĨ PIXEL" : "PIXEL KNIGHT"}
              portrait={<HeroPortraitSvg size={48} />}
              speed={rpgSpeed}
              text={
                isVi
                  ? "Chào lữ khách! Hãy chọn một thời đại để rèn lại giao diện của bạn."
                  : "Greetings, traveler! Choose an era to reforge your interface."
              }
              choices={[
                { id: "sword", label: isVi ? "Rèn thanh kiếm 8-Bit" : "Forge the 8-Bit blade" },
                { id: "shield", label: isVi ? "Nâng cấp khiên RPG" : "Upgrade the RPG shield" },
              ]}
            />
            <div className="flex justify-end">
              <Button size="sm" variant="outline" onClick={() => setRpgKey((k) => k + 1)}>
                {isVi ? "Phát lại" : "Replay"}
              </Button>
            </div>
          </div>
        ),
        controls: (
          <label className="inline-flex items-center gap-2 font-medium">
            <span className="text-[var(--nb-muted)]">speed: {rpgSpeed}ms</span>
            <input
              type="range"
              min={0}
              max={60}
              step={2}
              value={rpgSpeed}
              onChange={(e) => {
                setRpgSpeed(Number(e.target.value));
                setRpgKey((k) => k + 1);
              }}
              className="w-28 accent-[var(--nb-accent)]"
            />
          </label>
        ),
        code: `import { RpgDialog, RpgMenu } from "nibble-ui";\n\nexport function Demo() {\n  return (\n    <div className="space-y-4">\n      <RpgMenu\n        title="BATTLE COMMAND"\n        currencyValue="4,820"\n        items={[\n          { id: "attack", label: "Attack", description: "Strike with Buster Pixel Blade." },\n          { id: "magic", label: "Magic", cost: "12 MP", description: "Cast Bolt2." },\n        ]}\n        party={[\n          { id: "kael", name: "Kael", level: 28, hp: 840, maxHp: 980, mp: 112, maxMp: 160, atb: 100 },\n        ]}\n      />\n      <RpgDialog\n        speaker="PIXEL KNIGHT"\n        portraitEmoji="🛡️"\n        speed={${rpgSpeed}}\n        text="Greetings, traveler! Choose an era."\n        choices={[\n          { id: "sword", label: "Forge the 8-Bit blade" },\n          { id: "shield", label: "Upgrade the RPG shield" },\n        ]}\n      />\n    </div>\n  );\n}`,
      };

    case "stat-bar":
      return {
        stage: (
          <div className="w-full max-w-md space-y-3">
            <StatBar
              label={statKind.toUpperCase()}
              value={statValue}
              max={100}
              kind={statKind}
            />
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="danger" onClick={() => setStatValue((v) => Math.max(0, v - 25))}>
                -25
              </Button>
              <Button size="sm" variant="secondary" onClick={() => setStatValue((v) => Math.min(100, v + 25))}>
                +25
              </Button>
              <Button size="sm" variant="outline" onClick={() => setStatValue(20)}>
                Set 20 (Low)
              </Button>
            </div>
          </div>
        ),
        controls: (
          <>
            <ControlSelect
              label="kind"
              value={statKind}
              options={["hp", "mp", "xp", "custom"]}
              onChange={(v) => setStatKind(v as typeof statKind)}
            />
            <label className="inline-flex items-center gap-2 font-medium">
              <span className="text-[var(--nb-muted)]">value: {statValue}</span>
              <input
                type="range"
                min={0}
                max={100}
                value={statValue}
                onChange={(e) => setStatValue(Number(e.target.value))}
                className="w-28 accent-[var(--nb-accent)]"
              />
            </label>
          </>
        ),
        code: `import { StatBar } from "nibble-ui";\n\nexport function Demo() {\n  return (\n    <StatBar\n      label="${statKind.toUpperCase()}"\n      value={${statValue}}\n      max={100}\n      kind="${statKind}"\n    />\n  );\n}`,
      };

    case "retro-terminal":
      return {
        stage: (
          <div className="w-full max-w-lg">
            <RetroTerminal
              crt={termCrt}
              copyable={termCopyable}
              interactive={termInteractive}
            />
          </div>
        ),
        controls: (
          <>
            <Checkbox label="crt" checked={termCrt} onCheckedChange={setTermCrt} />
            <Checkbox label="copyable" checked={termCopyable} onCheckedChange={setTermCopyable} />
            <Checkbox
              label="interactive"
              checked={termInteractive}
              onCheckedChange={setTermInteractive}
            />
          </>
        ),
        code: `import { RetroTerminal } from "nibble-ui";\n\nexport function Demo() {\n  return (\n    <RetroTerminal\n      crt={${termCrt}}\n      copyable={${termCopyable}}\n      interactive={${termInteractive}}\n    />\n  );\n}`,
      };

    default:
      return {
        stage: <div className="text-sm text-[var(--nb-muted)]">No demo</div>,
        controls: null,
        code: "",
      };
  }
}
