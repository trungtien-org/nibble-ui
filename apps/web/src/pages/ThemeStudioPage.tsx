import * as React from "react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CheckIcon,
  Checkbox,
  CopyIcon,
  Input,
  NIBBLE_DENSITIES,
  NibbleProvider,
  PixelWindow,
  Progress,
  RpgDialog,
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
import { HeroPortraitSvg } from "../components/BrandMark";
import { CodeBlock } from "../components/CodeBlock";
import {
  ACCENT_PRESETS,
  CURATED_SKY_PALETTES,
  THEME_ERAS,
  THEME_MAP,
  getContrastText,
  pickText,
  type CuratedSkyPalette,
} from "../data/themes";
import { useI18n } from "../i18n";
import { copyToClipboard } from "../lib/copy";

const DENSITY_SPEC: Record<NibbleDensity, { unit: number; px: number; border: number; label: string }> = {
  micro: { unit: 1, px: 1, border: 1, label: "micro" },
  crisp: { unit: 2, px: 1, border: 2, label: "crisp" },
  classic: { unit: 3, px: 2, border: 2, label: "classic" },
  chunky: { unit: 4, px: 2, border: 3, label: "chunky" },
};

export function ThemeStudioPage() {
  const {
    theme: pageTheme,
    mode: pageMode,
    density: pageDensity,
    cursor: pageCursor,
    setTheme: setPageTheme,
    setMode: setPageMode,
    setDensity: setPageDensity,
    setCursor: setPageCursor,
    playSound,
  } = useNibble();
  const { locale, t } = useI18n();
  const isVi = locale === "vi";

  const [baseTheme, setBaseTheme] = React.useState<NibbleTheme>(pageTheme);
  const [studioMode, setStudioMode] = React.useState<NibbleMode>(pageMode);
  const [studioDensity, setStudioDensity] = React.useState<NibbleDensity>(pageDensity);
  const [accentHex, setAccentHex] = React.useState<string>(
    THEME_MAP[pageTheme].swatches[pageMode][3],
  );
  const [selectedSky, setSelectedSky] = React.useState<CuratedSkyPalette["id"] | null>(null);
  const [copiedSky, setCopiedSky] = React.useState<CuratedSkyPalette["id"] | null>(null);
  const [crt, setCrt] = React.useState(false);

  const spec = DENSITY_SPEC[studioDensity];
  const accentFg = React.useMemo(() => getContrastText(accentHex), [accentHex]);

  const handleSelectEra = (nextEra: NibbleTheme) => {
    setBaseTheme(nextEra);
    setAccentHex(THEME_MAP[nextEra].swatches[studioMode][3]);
    playSound("click");
  };

  const handleSelectMode = (nextMode: NibbleMode) => {
    setStudioMode(nextMode);
    setAccentHex(THEME_MAP[baseTheme].swatches[nextMode][3]);
    playSound("toggle");
  };

  const handleReset = () => {
    setAccentHex(THEME_MAP[baseTheme].swatches[studioMode][3]);
    setStudioDensity(baseTheme === "win98" || baseTheme === "neo" ? "crisp" : "classic");
    setSelectedSky(null);
    setCrt(false);
    playSound("blip");
  };

  const handleApplySky = (palette: CuratedSkyPalette) => {
    setSelectedSky(palette.id);
    setAccentHex(palette.accentHex);
    playSound("confirm");
  };

  const handleCopySkyTokens = async (palette: CuratedSkyPalette) => {
    const css = [
      `/* Nibble UI Sky Palette: ${palette.name.en} */`,
      `:root {`,
      ...palette.swatches.map((hex, i) => `  --nb-sky-${palette.id}-${i + 1}: ${hex};`),
      `  --nb-accent: ${palette.accentHex};`,
      `  --nb-accent-fg: ${getContrastText(palette.accentHex)};`,
      `}`,
    ].join("\n");
    await copyToClipboard(css);
    setCopiedSky(palette.id);
    playSound("confirm");
    window.setTimeout(() => setCopiedSky((cur) => (cur === palette.id ? null : cur)), 1800);
  };

  const cssOverride = React.useMemo(() => {
    const lines = [
      `/* Nibble UI Custom Theme Override */`,
      `[data-nibble-theme="${baseTheme}"][data-nibble-mode="${studioMode}"][data-nibble-density="${studioDensity}"] {`,
      `  --nb-unit: ${spec.unit}px;`,
      `  --nb-px: ${spec.px}px;`,
      `  --nb-border-width: ${spec.border}px;`,
      `  --nb-accent: ${accentHex};`,
      `  --nb-accent-fg: ${accentFg};`,
      `}`,
    ];
    if (selectedSky) {
      const sky = CURATED_SKY_PALETTES.find((p) => p.id === selectedSky);
      if (sky) {
        lines.push(
          ``,
          `/* Curated Sky Palette: ${sky.name.en} */`,
          `:root {`,
          ...sky.swatches.map((hex, i) => `  --nb-sky-${sky.id}-${i + 1}: ${hex};`),
          `}`,
        );
      }
    }
    if (crt || pageCursor === "pixel") {
      lines.push(
        ``,
        `/* Provider options */`,
        `/* <NibbleProvider defaultTheme="${baseTheme}" defaultMode="${studioMode}" defaultDensity="${studioDensity}" defaultCursor="${pageCursor}"${crt ? " defaultCrtEnabled" : ""}> */`,
      );
    }
    return lines.join("\n");
  }, [baseTheme, studioMode, studioDensity, spec, accentHex, accentFg, crt, selectedSky, pageCursor]);

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:py-10">
      {/* Header */}
      <header className="space-y-3 border-b-2 border-[var(--nb-border)]/40 pb-6">
        <Badge variant="accent">{t.studio.badge}</Badge>
        <h1 className="nb-font-display text-3xl font-bold tracking-tight sm:text-4xl">
          {t.studio.title}
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-[var(--nb-muted)]">
          {t.studio.subtitle}
        </p>
      </header>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Controls Column */}
        <div className="min-w-0 space-y-5 lg:col-span-4">
          <Card variant="elevated">
            <CardContent className="space-y-5 p-5">
              {/* Base Theme */}
              <div className="space-y-2">
                <div className="nb-font-display text-xs font-bold uppercase tracking-wider text-[var(--nb-muted)]">
                  {t.studio.baseThemeLabel}
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-2">
                  {THEME_ERAS.map((era) => {
                    const active = baseTheme === era.id;
                    return (
                      <button
                        key={era.id}
                        type="button"
                        onClick={() => handleSelectEra(era.id)}
                        aria-pressed={active}
                        className={`nb-surface nb-interactive nb-font-display cursor-pointer px-2.5 py-2 text-xs font-bold uppercase ${
                          active ? "bg-[var(--nb-accent)]! text-[var(--nb-accent-fg)]!" : ""
                        }`}
                      >
                        {era.shortLabel}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Mode */}
              <div className="space-y-2">
                <div className="nb-font-display text-xs font-bold uppercase tracking-wider text-[var(--nb-muted)]">
                  {t.studio.modeLabel}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {(["light", "dark"] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => handleSelectMode(m)}
                      aria-pressed={studioMode === m}
                      className={`nb-surface nb-interactive nb-font-display cursor-pointer px-3 py-2 text-xs font-bold uppercase ${
                        studioMode === m
                          ? "bg-[var(--nb-accent)]! text-[var(--nb-accent-fg)]!"
                          : ""
                      }`}
                    >
                      {m === "light" ? t.common.light : t.common.dark}
                    </button>
                  ))}
                </div>
              </div>

              {/* Accent picker + 8 presets */}
              <div className="space-y-2.5">
                <div className="nb-font-display text-xs font-bold uppercase tracking-wider text-[var(--nb-muted)]">
                  {t.studio.accentLabel}
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={accentHex}
                    onChange={(event) => setAccentHex(event.target.value)}
                    aria-label={t.studio.accentLabel}
                    className="nb-inset h-10 w-14 shrink-0 cursor-pointer p-1"
                  />
                  <Input
                    size="sm"
                    value={accentHex}
                    onChange={(event) => setAccentHex(event.target.value)}
                    aria-label="Accent hex code"
                  />
                </div>
                <div className="text-[11px] font-bold text-[var(--nb-muted)]">
                  {t.studio.presetsLabel}
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {ACCENT_PRESETS.map((preset) => {
                    const active = accentHex.toLowerCase() === preset.hex.toLowerCase();
                    return (
                      <button
                        key={preset.hex}
                        type="button"
                        onClick={() => {
                          setAccentHex(preset.hex);
                          playSound("click");
                        }}
                        title={`${preset.name} (${preset.hex})`}
                        aria-label={`${preset.name} ${preset.hex}`}
                        className="nb-interactive h-8 cursor-pointer border-2 border-[var(--nb-border)]"
                        style={{
                          backgroundColor: preset.hex,
                          outline: active ? "2px solid var(--nb-fg)" : "none",
                          outlineOffset: "2px",
                        }}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Micro-Pixel Density */}
              <div className="space-y-2">
                <div className="nb-font-display text-xs font-bold uppercase tracking-wider text-[var(--nb-muted)]">
                  {t.studio.unitLabel}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {NIBBLE_DENSITIES.map((d) => {
                    const ds = DENSITY_SPEC[d];
                    const active = studioDensity === d;
                    return (
                      <button
                        key={d}
                        type="button"
                        onClick={() => {
                          setStudioDensity(d);
                          playSound("click");
                        }}
                        aria-pressed={active}
                        className={`nb-surface nb-interactive nb-font-mono cursor-pointer px-2 py-2 text-[11px] font-bold uppercase ${
                          active ? "bg-[var(--nb-accent)]! text-[var(--nb-accent-fg)]!" : ""
                        }`}
                      >
                        {ds.unit}px {ds.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Curated Sky Palettes: Dawn & Morning Haze */}
              <div className="space-y-2.5 border-t-2 border-[var(--nb-border)]/30 pt-4">
                <div className="nb-font-display text-xs font-bold uppercase tracking-wider text-[var(--nb-muted)]">
                  {isVi ? "Bảng Màu Bầu Trời (Curated Sky Palettes)" : "Curated Sky Palettes"}
                </div>
                <div className="space-y-2.5">
                  {CURATED_SKY_PALETTES.map((palette) => {
                    const active = selectedSky === palette.id;
                    const copied = copiedSky === palette.id;
                    return (
                      <div
                        key={palette.id}
                        className={`nb-surface space-y-2 p-2.5 ${
                          active ? "border-[var(--nb-accent)]!" : ""
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="nb-font-display text-xs font-bold">
                            {pickText(palette.name, locale)}
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleApplySky(palette)}
                              className={`nb-surface nb-interactive cursor-pointer px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                                active ? "bg-[var(--nb-accent)]! text-[var(--nb-accent-fg)]!" : ""
                              }`}
                            >
                              {active ? (isVi ? "Đang dùng" : "Applied") : isVi ? "Áp dụng" : "Apply"}
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleCopySkyTokens(palette)}
                              title={isVi ? "Chép CSS tokens" : "Copy CSS tokens"}
                              className="nb-surface nb-interactive inline-flex cursor-pointer items-center gap-1 px-1.5 py-0.5 text-[10px] font-bold uppercase"
                            >
                              {copied ? <CheckIcon size={10} /> : <CopyIcon size={10} />}
                              CSS
                            </button>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleApplySky(palette)}
                          className="grid w-full cursor-pointer grid-cols-4 overflow-hidden border-2 border-[var(--nb-border)]"
                          title={`${palette.name.en}: ${palette.swatches.join(", ")}`}
                        >
                          {palette.swatches.map((hex) => (
                            <span
                              key={hex}
                              className="block h-7 w-full"
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </button>
                        <div className="grid grid-cols-4 gap-1 text-center font-mono text-[9px] text-[var(--nb-muted)]">
                          {palette.swatches.map((hex) => (
                            <span key={hex}>{hex}</span>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Pixel Cursor Toggle */}
              <div className="space-y-2 border-t-2 border-[var(--nb-border)]/30 pt-4">
                <div className="nb-font-display text-xs font-bold uppercase tracking-wider text-[var(--nb-muted)]">
                  {isVi ? "Con trỏ chuột (PixelCursor)" : "Pointer Mode (PixelCursor)"}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {(["native", "pixel"] as const).map((c) => {
                    const active = pageCursor === c;
                    return (
                      <button
                        key={c}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          setPageCursor(c);
                          playSound("toggle");
                        }}
                        className={`nb-surface nb-interactive nb-font-display cursor-pointer px-2.5 py-2 text-xs font-bold uppercase ${
                          active ? "bg-[var(--nb-accent)]! text-[var(--nb-accent-fg)]!" : ""
                        }`}
                      >
                        {c === "pixel"
                          ? isVi ? "Pixel 16×16" : "Pixel 16×16"
                          : isVi ? "Mặc định" : "Native OS"}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* CRT Toggle */}
              <div className="border-t-2 border-[var(--nb-border)]/30 pt-4">
                <Switch
                  label={t.studio.crtLabel}
                  checked={crt}
                  onCheckedChange={setCrt}
                />
              </div>

              {/* Actions */}
              <div className="flex flex-col gap-2 border-t-2 border-[var(--nb-border)]/30 pt-4">
                <Button
                  size="sm"
                  className="w-full"
                  onClick={() => {
                    setPageTheme(baseTheme);
                    setPageMode(studioMode);
                    setPageDensity(studioDensity);
                    playSound("confirm");
                  }}
                >
                  {t.studio.applyToPage}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="w-full"
                  onClick={handleReset}
                >
                  {t.common.reset}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Live Preview Playground */}
        <div className="min-w-0 space-y-5 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="nb-font-display text-xl font-bold">
                {t.studio.playgroundTitle}
              </h2>
              <p className="text-xs text-[var(--nb-muted)]">
                {t.studio.playgroundHint}
              </p>
            </div>
            <Badge variant="outline">
              {pickText(THEME_MAP[baseTheme].name, locale)} · {studioMode.toUpperCase()} · {spec.unit}px {studioDensity}
            </Badge>
          </div>

          <NibbleProvider target="self" theme={baseTheme} mode={studioMode} density={studioDensity}>
            <div
              data-nibble-crt={crt ? "true" : "false"}
              className="nb-frame overflow-hidden p-5 sm:p-6"
              style={
                {
                  "--nb-unit": `${spec.unit}px`,
                  "--nb-px": `${spec.px}px`,
                  "--nb-border-width": `${spec.border}px`,
                  "--nb-accent": accentHex,
                  "--nb-accent-fg": accentFg,
                  backgroundColor: "var(--nb-bg)",
                  color: "var(--nb-fg)",
                } as React.CSSProperties
              }
            >
              <div className="space-y-5">
                {/* Buttons & Badges row */}
                <div className="flex flex-wrap items-center gap-2.5">
                  <Button size="sm">Primary</Button>
                  <Button size="sm" variant="secondary">
                    Secondary
                  </Button>
                  <Button size="sm" variant="outline">
                    Outline
                  </Button>
                  <Button size="sm" variant="danger">
                    Danger
                  </Button>
                  <Badge variant="accent">ACCENT</Badge>
                  <Badge variant="success">OK</Badge>
                  <Badge variant="warning">XP</Badge>
                </div>

                {/* Tabs + Form + Stats */}
                <Tabs defaultValue="ui">
                  <TabsList>
                    <TabsTrigger value="ui">{t.studio.sampleTabUi}</TabsTrigger>
                    <TabsTrigger value="stats">{t.studio.sampleTabStats}</TabsTrigger>
                  </TabsList>

                  <TabsContent value="ui" className="mt-4">
                    <div className="grid gap-4 md:grid-cols-2">
                      <Card>
                        <CardHeader className="pb-2">
                          <CardTitle className="text-sm">
                            {t.studio.sampleFormTitle}
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3 pb-4">
                          <div className="space-y-1">
                            <span className="text-xs font-bold">
                              {t.studio.sampleInputLabel}
                            </span>
                            <Input
                              size="sm"
                              placeholder={t.studio.sampleInputPlaceholder}
                            />
                          </div>
                          <Textarea
                            rows={2}
                            className="min-h-0 text-base sm:text-sm"
                            placeholder={t.studio.sampleTextareaPlaceholder}
                          />
                          <div className="flex flex-wrap gap-4 pt-1">
                            <Checkbox defaultChecked label={t.studio.sampleCheckbox} />
                            <Switch size="sm" defaultChecked label={t.studio.sampleSwitch} />
                          </div>
                        </CardContent>
                      </Card>

                      <PixelWindow
                        title={t.studio.sampleWindowTitle}
                        statusBar={<span>{spec.unit}px/{spec.px}px · {accentHex}</span>}
                      >
                        <div className="space-y-3 p-1">
                          <p className="text-xs leading-relaxed">
                            {t.studio.sampleWindowBody}
                          </p>
                          <Progress value={76} showValue label="SYNC" />
                        </div>
                      </PixelWindow>
                    </div>
                  </TabsContent>

                  <TabsContent value="stats" className="mt-4">
                    <div className="nb-surface space-y-3 p-4">
                      <StatBar label="HP" value={84} max={100} kind="hp" />
                      <StatBar label="MP" value={22} max={100} kind="mp" />
                      <StatBar label="XP" value={63} max={100} kind="xp" />
                    </div>
                  </TabsContent>
                </Tabs>

                {/* RPG Dialog */}
                <RpgDialog
                  speaker={t.studio.sampleDialogSpeaker}
                  portrait={<HeroPortraitSvg size={48} />}
                  text={t.studio.sampleDialogText}
                  speed={0}
                />
              </div>
            </div>
          </NibbleProvider>

          {/* Generated CSS Override (wide column so full selector is visible) */}
          <Card variant="elevated">
            <CardHeader className="pb-2">
              <CardTitle className="text-base">{t.studio.cssOutputTitle}</CardTitle>
              <p className="text-xs text-[var(--nb-muted)]">{t.studio.cssOutputDesc}</p>
            </CardHeader>
            <CardContent className="pt-0 pb-4">
              <CodeBlock code={cssOverride} label="nibble-override.css" />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
