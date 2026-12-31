import * as React from "react";
import {
  COMPOSER_PRESETS,
  Checkbox,
  PixelComposedScene,
  PixelSceneComposer,
  PixelStamp,
  PixelStampGallery,
  PixelStampSprite,
  type ComposerPresetId,
  type PixelStampId,
} from "nibble-ui";
import { useI18n } from "../i18n";
import type { DemoRenderResult } from "./ComponentDemo";

function DemoSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: readonly string[];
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

export function usePhase7Demo(name: string): DemoRenderResult {
  const { locale } = useI18n();
  const isVi = locale === "vi";

  // pixel-scene-composer
  const [composerPreset, setComposerPreset] = React.useState<ComposerPresetId>("alpine-cabin");
  const [composerMode, setComposerMode] = React.useState<"studio" | "display">("studio");
  const [composerRes, setComposerRes] = React.useState<"32" | "64">("64");

  // pixel-stamp
  const [stampRes, setStampRes] = React.useState<"32" | "64">("64");
  const [spriteId, setSpriteId] = React.useState<PixelStampId>("koi-kohaku");
  const [spriteHour, setSpriteHour] = React.useState(11);
  const [stampHour, setStampHour] = React.useState<number>(17.5);
  const [stampAnimated, setStampAnimated] = React.useState<boolean>(true);

  switch (name) {
    case "pixel-scene-composer": {
      const presetObj = COMPOSER_PRESETS.find((p) => p.id === composerPreset) ?? COMPOSER_PRESETS[0]!;
      const resNum = composerRes === "32" ? 32 : 64;
      return {
        stage: (
          <div className="w-full space-y-4">
            {composerMode === "studio" ? (
              <PixelSceneComposer
                key={`${composerPreset}-${composerRes}`}
                defaultPreset={composerPreset}
                defaultResolution={resNum}
                locale={isVi ? "vi" : "en"}
                animated
              />
            ) : (
              <div className="mx-auto w-full max-w-3xl space-y-2">
                <div className="nb-frame overflow-hidden">
                  <PixelComposedScene
                    items={presetObj.items}
                    backdrop={presetObj.backdrop}
                    hour={presetObj.hour}
                    weather={presetObj.weather}
                    resolution={resNum}
                    animated
                  />
                </div>
                <p className="text-center font-mono text-[11px] text-[var(--nb-muted)]">
                  {isVi
                    ? `Chế độ hiển thị nhẹ <PixelComposedScene /> — ${presetObj.label.vi} (${resNum === 64 ? "640×360" : "320×180"})`
                    : `Lightweight <PixelComposedScene /> display mode — ${presetObj.label.en} (${resNum === 64 ? "640×360" : "320×180"})`}
                </p>
              </div>
            )}
          </div>
        ),
        controls: (
          <>
            <DemoSelect
              label="mode"
              value={composerMode}
              options={["studio", "display"]}
              onChange={(v) => setComposerMode(v as "studio" | "display")}
            />
            <DemoSelect
              label="preset"
              value={composerPreset}
              options={COMPOSER_PRESETS.map((p) => p.id)}
              onChange={(v) => setComposerPreset(v as ComposerPresetId)}
            />
            <DemoSelect
              label="resolution"
              value={composerRes}
              options={["64", "32"]}
              onChange={(v) => setComposerRes(v as "32" | "64")}
            />
          </>
        ),
        code:
          composerMode === "studio"
            ? `import { PixelSceneComposer } from "nibble-ui";\n\nexport function Demo() {\n  return (\n    <PixelSceneComposer\n      defaultPreset="${composerPreset}"\n      defaultResolution={${resNum}}\n      locale="${isVi ? "vi" : "en"}"\n      animated\n    />\n  );\n}`
            : `import { PixelComposedScene, COMPOSER_PRESETS } from "nibble-ui";\n\nexport function Demo() {\n  const preset = COMPOSER_PRESETS.find((p) => p.id === "${composerPreset}")!;\n  return (\n    <PixelComposedScene\n      items={preset.items}\n      backdrop={preset.backdrop}\n      hour={preset.hour}\n      weather={preset.weather}\n      resolution={${resNum}}\n      animated\n    />\n  );\n}`,
      };
    }

    case "pixel-stamp-sprite":
      return {
        stage: (
          <div className="flex flex-wrap items-end justify-center gap-4 p-4">
            {(["koi-kohaku", "karst-spire", "fuji-volcano", "emerald-black-cat"] as const).map((id) => (
              <div key={id} className="flex flex-col items-center gap-1.5">
                <PixelStampSprite id={id} size={96} hour={spriteHour} animated checkerboard />
                <span className="font-mono text-[10px] text-[var(--nb-muted)]">{id}</span>
              </div>
            ))}
          </div>
        ),
        controls: (
          <>
            <DemoSelect
              label="id"
              value={spriteId}
              options={["koi-kohaku", "karst-spire", "sakura-petal-path", "ramen-stall"]}
              onChange={(value) => setSpriteId(value as PixelStampId)}
            />
            <label className="inline-flex items-center gap-2 font-medium text-[var(--nb-fg)]">
              <span className="text-[var(--nb-muted)]">hour: {spriteHour}h</span>
              <input
                type="range"
                min={0}
                max={24}
                step={1}
                value={spriteHour}
                onChange={(event) => setSpriteHour(Number(event.target.value))}
                className="w-28 cursor-pointer accent-[var(--nb-accent)]"
              />
            </label>
            <PixelStampSprite id={spriteId} size={72} hour={spriteHour} animated checkerboard />
          </>
        ),
        code: `import { PixelStampSprite } from "nibble-ui";\n\nexport function Demo() {\n  return (\n    <PixelStampSprite id="${spriteId}" size={96} hour={${spriteHour}} animated />\n  );\n}`,
      };

    case "pixel-stamp":
    default: {
      const resNum = stampRes === "32" ? 32 : 64;
      return {
        stage: (
          <div className="w-full space-y-5">
            <div className="nb-surface flex flex-wrap items-center justify-center gap-5 p-4">
              {(["sakura-tree", "alpine-cabin", "sakura-pagoda", "coastal-lighthouse", "firefly-cluster"] as const).map(
                (id) => (
                  <div key={id} className="flex flex-col items-center gap-1.5">
                    <div
                      className="flex h-20 w-20 items-end justify-center border-2 border-[var(--nb-border)] p-1"
                      style={{
                        background:
                          stampHour >= 19 || stampHour < 5.5
                            ? "linear-gradient(180deg, #0a102b 0%, #1d2c60 100%)"
                            : stampHour >= 16
                              ? "linear-gradient(180deg, #4b316b 0%, #c85866 60%, #ffc074 100%)"
                              : "linear-gradient(180deg, #5aa6ee 0%, #b7e3fb 100%)",
                      }}
                    >
                      <PixelStamp
                        stamp={id}
                        resolution={resNum}
                        size={64}
                        hour={stampHour}
                        animated={stampAnimated}
                        locale={isVi ? "vi" : "en"}
                        interactive
                      />
                    </div>
                    <span className="font-mono text-[10px] text-[var(--nb-muted)]">{id}</span>
                  </div>
                ),
              )}
            </div>

            <PixelStampGallery
              key={`${stampRes}-${stampAnimated}`}
              locale={isVi ? "vi" : "en"}
              defaultResolution={resNum}
              defaultHour={stampHour}
              animated={stampAnimated}
            />
          </div>
        ),
        controls: (
          <>
            <DemoSelect
              label="resolution"
              value={stampRes}
              options={["64", "32"]}
              onChange={(v) => setStampRes(v as "32" | "64")}
            />
            <label className="inline-flex items-center gap-2 font-medium text-[var(--nb-fg)]">
              <span className="text-[var(--nb-muted)]">hour: {stampHour.toFixed(1)}h</span>
              <input
                type="range"
                min={0}
                max={24}
                step={0.5}
                value={stampHour}
                onChange={(e) => setStampHour(Number(e.target.value))}
                className="w-28 cursor-pointer accent-[var(--nb-accent)]"
              />
            </label>
            <Checkbox
              label="animated"
              checked={stampAnimated}
              onCheckedChange={setStampAnimated}
            />
          </>
        ),
        code: `import { PixelStamp, PixelStampGallery } from "nibble-ui";\n\nexport function Demo() {\n  return (\n    <>\n      <PixelStamp\n        stamp="sakura-tree"\n        resolution={${resNum}}\n        size={64}\n        hour={${stampHour}}\n        animated={${stampAnimated}}\n        locale="${isVi ? "vi" : "en"}"\n      />\n      <PixelStampGallery\n        locale="${isVi ? "vi" : "en"}"\n        defaultResolution={${resNum}}\n        defaultHour={${stampHour}}\n        animated={${stampAnimated}}\n      />\n    </>\n  );\n}`,
      };
    }
  }
}
