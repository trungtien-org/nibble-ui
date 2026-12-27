import * as React from "react";
import {
  PixelFocusTimer,
  PixelSoundStudio,
  PixelSpriteEditor,
  type FocusTimerMode,
  type FocusTimerVisual,
  type SpriteEditorGridSize,
  type SpriteEditorPaletteId,
  type SpriteStarterId,
  type SynthPresetId,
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

export function usePhase11Demo(name: string): DemoRenderResult {
  const { locale } = useI18n();
  const lang = locale === "vi" ? "vi" : "en";

  // pixel-sprite-editor
  const [spriteSize, setSpriteSize] = React.useState<SpriteEditorGridSize>(16);
  const [spriteStarter, setSpriteStarter] = React.useState<SpriteStarterId>("heart");
  const [spritePalette, setSpritePalette] = React.useState<SpriteEditorPaletteId>("pico8");

  // pixel-sound-studio
  const [soundPreset, setSoundPreset] = React.useState<SynthPresetId>("coin");

  // pixel-focus-timer
  const [timerMode, setTimerMode] = React.useState<FocusTimerMode>("focus");
  const [timerVisual, setTimerVisual] = React.useState<FocusTimerVisual>("hourglass");

  switch (name) {
    case "pixel-sprite-editor":
      return {
        stage: (
          <div className="w-full">
            <PixelSpriteEditor
              key={`${spriteSize}-${spriteStarter}-${spritePalette}-${lang}`}
              defaultSize={spriteSize}
              defaultStarter={spriteStarter}
              defaultPalette={spritePalette}
              locale={lang}
            />
          </div>
        ),
        controls: (
          <>
            <DemoSelect
              label="size"
              value={String(spriteSize)}
              options={["8", "16", "32"]}
              onChange={(v) => setSpriteSize(Number(v) as SpriteEditorGridSize)}
            />
            <DemoSelect
              label="starter"
              value={spriteStarter}
              options={["heart", "potion", "sword"]}
              onChange={(v) => setSpriteStarter(v as SpriteStarterId)}
            />
            <DemoSelect
              label="palette"
              value={spritePalette}
              options={["pico8", "gameboy", "pastel", "cyber"]}
              onChange={(v) => setSpritePalette(v as SpriteEditorPaletteId)}
            />
          </>
        ),
        code: `import { PixelSpriteEditor } from "nibble-ui";\n\nexport function Demo() {\n  return (\n    <PixelSpriteEditor\n      defaultSize={${spriteSize}}\n      defaultStarter="${spriteStarter}"\n      defaultPalette="${spritePalette}"\n      locale="${lang}"\n    />\n  );\n}`,
      };

    case "pixel-sound-studio":
      return {
        stage: (
          <div className="w-full max-w-3xl">
            <PixelSoundStudio
              key={`${soundPreset}-${lang}`}
              defaultPreset={soundPreset}
              locale={lang}
            />
          </div>
        ),
        controls: (
          <DemoSelect
            label="defaultPreset"
            value={soundPreset}
            options={["jump", "coin", "laser", "explosion", "powerup", "hit", "confirm", "blip"]}
            onChange={(v) => setSoundPreset(v as SynthPresetId)}
          />
        ),
        code: `import { PixelSoundStudio } from "nibble-ui";\n\nexport function Demo() {\n  return (\n    <PixelSoundStudio\n      defaultPreset="${soundPreset}"\n      locale="${lang}"\n    />\n  );\n}`,
      };

    case "pixel-focus-timer":
    default:
      return {
        stage: (
          <div className="w-full max-w-xl">
            <PixelFocusTimer
              key={`${timerMode}-${timerVisual}-${lang}`}
              defaultMode={timerMode}
              defaultVisual={timerVisual}
              locale={lang}
            />
          </div>
        ),
        controls: (
          <>
            <DemoSelect
              label="defaultMode"
              value={timerMode}
              options={["focus", "short", "long"]}
              onChange={(v) => setTimerMode(v as FocusTimerMode)}
            />
            <DemoSelect
              label="defaultVisual"
              value={timerVisual}
              options={["hourglass", "candle"]}
              onChange={(v) => setTimerVisual(v as FocusTimerVisual)}
            />
          </>
        ),
        code: `import { PixelFocusTimer } from "nibble-ui";\n\nexport function Demo() {\n  return (\n    <PixelFocusTimer\n      defaultMode="${timerMode}"\n      defaultVisual="${timerVisual}"\n      locale="${lang}"\n    />\n  );\n}`,
      };
  }
}
