import * as React from "react";
import {
  Checkbox,
  PixelIsometricWeather,
  PixelLivingCard,
  PixelPainting,
  PixelPondTerrarium,
  PixelScenicFooter,
  PixelSeaTown,
  PixelVfxStudio,
  type IsometricCondition,
  type PixelBitDepth,
  type PixelLivingSeason,
  type PixelLivingWeather,
  type PixelLivingWorld,
  type PixelPaintingScene,
  type PixelPondTerrariumTime,
  type PixelPondTerrariumTool,
  type PixelScenicVariant,
  type PixelSeaTownStyle,
  type PixelSeaTownTime,
  type PixelVfxEffect,
} from "nibble-ui";

const SCENIC_VARIANT_OPTIONS: readonly PixelScenicVariant[] = [
  "sakura-canal",
  "koi-terrarium",
  "autumn-bridge",
  "alpine-aurora",
  "lantern-harbor",
  "meadow-sky",
  "sakura-pagoda",
  "night-cottage",
];

const VFX_EFFECT_OPTIONS: readonly PixelVfxEffect[] = [
  "fusion-core",
  "fire",
  "smoke",
  "water-splash",
  "frost-nova",
  "lightning-strike",
  "sparks",
  "explosion",
  "slash-arc",
  "magic",
  "black-hole",
  "arcane-portal",
  "healing-ring",
  "coin-burst",
  "confetti-pop",
  "glitch-wipe",
];

const PAINTING_SCENE_OPTIONS: readonly PixelPaintingScene[] = [
  "solar-cosmos",
  "lunar-orbit",
  "saturn-rings",
  "world-tree-star",
  "sky-island",
  "eclipse-citadel",
  "sunlit-ruins",
  "hex-wave-orb",
  "twin-horizon-sea",
  "monochrome-rain-bridge",
  "sunlit-elf-glade",
  "courtyard-sky-well",
  "golden-blade-sanctum",
  "moebius-isometric-isle",
  "wisteria-courtyard",
  "crimson-eaves-sunset",
  "ancient-sky-ruins",
  "crescent-cloud-sea",
  "moebius-canyon-orrery",
  "rainy-neon-ramen",
  "hilltop-oak-cottage",
  "lunar-bench-astronaut",
  "saturn-over-cumulus",
  "emerald-pond-cat",
  "tarot-sun-moon",
  "cathedral-stained-glass",
];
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

export function usePhase6Demo(name: string): DemoRenderResult {
  const { locale } = useI18n();
  const isVi = locale === "vi";

  // pixel-living-card
  const [livingWorld, setLivingWorld] = React.useState<PixelLivingWorld>("alpine-weather");
  const [livingWeather, setLivingWeather] = React.useState<PixelLivingWeather>("sunny");
  const [livingSeason, setLivingSeason] = React.useState<PixelLivingSeason>("spring");
  const [livingBitDepth, setLivingBitDepth] = React.useState<PixelBitDepth>("32bit");
  const [livingAutoPlay, setLivingAutoPlay] = React.useState(false);

  // pixel-scenic-footer
  const [footerVariant, setFooterVariant] = React.useState<PixelScenicVariant>("sakura-canal");
  const [footerBitDepth, setFooterBitDepth] = React.useState<PixelBitDepth>("64bit");
  const [footerNewsletter, setFooterNewsletter] = React.useState(true);

  // pixel-terrarium (pond)
  const [pondBitDepth, setPondBitDepth] = React.useState<PixelBitDepth>("64bit");
  const [pondTime, setPondTime] = React.useState<PixelPondTerrariumTime>("sunlit");
  const [pondTool, setPondTool] = React.useState<PixelPondTerrariumTool>("ripple");
  const [pondShowControls, setPondShowControls] = React.useState(true);

  // pixel-sea-town
  const [townStyle, setTownStyle] = React.useState<PixelSeaTownStyle>("riviera");
  const [townTime, setTownTime] = React.useState<PixelSeaTownTime>("midday");
  const [townBitDepth, setTownBitDepth] = React.useState<PixelBitDepth>("64bit");
  const [townShowControls, setTownShowControls] = React.useState(true);

  // pixel-vfx-studio
  const [vfxEffect, setVfxEffect] = React.useState<PixelVfxEffect>("fusion-core");
  const [vfxShowPipeline, setVfxShowPipeline] = React.useState(true);

  // pixel-isometric-weather
  const [isoCondition, setIsoCondition] = React.useState<IsometricCondition>("sunny");
  const [isoBitDepth, setIsoBitDepth] = React.useState<PixelBitDepth>("64bit");

  // pixel-painting
  const [paintingScene, setPaintingScene] = React.useState<PixelPaintingScene>("twin-horizon-sea");
  const [paintingBitDepth, setPaintingBitDepth] = React.useState<PixelBitDepth>("64bit");
  const [paintingFramed, setPaintingFramed] = React.useState(true);

  switch (name) {
    case "pixel-living-card":
      return {
        stage: (
          <div className="w-full max-w-sm">
            <PixelLivingCard
              world={livingWorld}
              onWorldChange={setLivingWorld}
              weather={livingWeather}
              season={livingSeason}
              bitDepth={livingBitDepth}
              autoPlay={livingAutoPlay}
              onAutoPlayChange={setLivingAutoPlay}
              locale={isVi ? "vi" : "en"}
              location={isVi ? "Đà Lạt" : "Alpine Ridge"}
              showWorldSwitcher
              showScrubber
            />
          </div>
        ),
        controls: (
          <>
            <DemoSelect
              label="world"
              value={livingWorld}
              options={["alpine-weather", "sacred-tree", "celestial-sky", "bloom-garden"]}
              onChange={(v) => setLivingWorld(v as PixelLivingWorld)}
            />
            <DemoSelect
              label="weather"
              value={livingWeather}
              options={["sunny", "cloudy", "rain", "snow", "storm"]}
              onChange={(v) => setLivingWeather(v as PixelLivingWeather)}
            />
            <DemoSelect
              label="season"
              value={livingSeason}
              options={["spring", "summer", "autumn", "winter"]}
              onChange={(v) => setLivingSeason(v as PixelLivingSeason)}
            />
            <DemoSelect
              label="bitDepth"
              value={livingBitDepth}
              options={["8bit", "16bit", "32bit"]}
              onChange={(v) => setLivingBitDepth(v as PixelBitDepth)}
            />
            <Checkbox
              label="autoPlay"
              checked={livingAutoPlay}
              onCheckedChange={setLivingAutoPlay}
            />
          </>
        ),
        code: `import { PixelLivingCard } from "nibble-ui";\n\nexport function Demo() {\n  return (\n    <PixelLivingCard\n      world="${livingWorld}"\n      weather="${livingWeather}"\n      season="${livingSeason}"\n      bitDepth="${livingBitDepth}"${livingAutoPlay ? "\n      autoPlay" : ""}\n      locale="${isVi ? "vi" : "en"}"\n      showWorldSwitcher\n      showScrubber\n    />\n  );\n}`,
      };

    case "pixel-scenic-footer":
      return {
        stage: (
          <div className="w-full overflow-hidden border-2 border-[var(--nb-border)]">
            <PixelScenicFooter
              variant={footerVariant}
              bitDepth={footerBitDepth}
              showNewsletter={footerNewsletter}
              interactiveSwitcher
              locale={isVi ? "vi" : "en"}
            />
          </div>
        ),
        controls: (
          <>
            <DemoSelect
              label="variant (8)"
              value={footerVariant}
              options={SCENIC_VARIANT_OPTIONS}
              onChange={(v) => setFooterVariant(v as PixelScenicVariant)}
            />
            <DemoSelect
              label="bitDepth"
              value={footerBitDepth}
              options={["8bit", "16bit", "32bit", "64bit"]}
              onChange={(v) => setFooterBitDepth(v as PixelBitDepth)}
            />
            <Checkbox
              label="showNewsletter"
              checked={footerNewsletter}
              onCheckedChange={setFooterNewsletter}
            />
          </>
        ),
        code: `import { PixelScenicFooter } from "nibble-ui";\n\nexport function Demo() {\n  return (\n    <PixelScenicFooter\n      variant="${footerVariant}"\n      bitDepth="${footerBitDepth}"\n      showNewsletter={${footerNewsletter}}\n      interactiveSwitcher\n      locale="${isVi ? "vi" : "en"}"\n    />\n  );\n}`,
      };

    case "pixel-terrarium":
      return {
        stage: (
          <div className="w-full max-w-3xl">
            <PixelPondTerrarium
              bitDepth={pondBitDepth}
              onBitDepthChange={setPondBitDepth}
              timeOfDay={pondTime}
              onTimeOfDayChange={setPondTime}
              tool={pondTool}
              onToolChange={setPondTool}
              showControls={pondShowControls}
              interactive
              locale={isVi ? "vi" : "en"}
            />
          </div>
        ),
        controls: (
          <>
            <DemoSelect
              label="bitDepth"
              value={pondBitDepth}
              options={["8bit", "16bit", "32bit", "64bit"]}
              onChange={(v) => setPondBitDepth(v as PixelBitDepth)}
            />
            <DemoSelect
              label="timeOfDay"
              value={pondTime}
              options={["sunlit", "golden", "dusk", "firefly-night"]}
              onChange={(v) => setPondTime(v as PixelPondTerrariumTime)}
            />
            <DemoSelect
              label="tool"
              value={pondTool}
              options={["ripple", "feed", "leap"]}
              onChange={(v) => setPondTool(v as PixelPondTerrariumTool)}
            />
            <Checkbox
              label="showControls"
              checked={pondShowControls}
              onCheckedChange={setPondShowControls}
            />
          </>
        ),
        code: `import { PixelPondTerrarium } from "nibble-ui";\n\nexport function Demo() {\n  return (\n    <PixelPondTerrarium\n      bitDepth="${pondBitDepth}"\n      timeOfDay="${pondTime}"\n      tool="${pondTool}"\n      showControls={${pondShowControls}}\n      interactive\n      locale="${isVi ? "vi" : "en"}"\n    />\n  );\n}`,
      };

    case "pixel-sea-town":
      return {
        stage: (
          <div className="w-full max-w-3xl">
            <PixelSeaTown
              styleTheme={townStyle}
              onStyleThemeChange={setTownStyle}
              timeOfDay={townTime}
              onTimeOfDayChange={setTownTime}
              bitDepth={townBitDepth}
              onBitDepthChange={setTownBitDepth}
              showControls={townShowControls}
              interactive
              locale={isVi ? "vi" : "en"}
            />
          </div>
        ),
        controls: (
          <>
            <DemoSelect
              label="styleTheme"
              value={townStyle}
              options={["riviera", "cyclades", "sakura"]}
              onChange={(v) => setTownStyle(v as PixelSeaTownStyle)}
            />
            <DemoSelect
              label="timeOfDay"
              value={townTime}
              options={["morning", "midday", "golden", "lantern-night"]}
              onChange={(v) => setTownTime(v as PixelSeaTownTime)}
            />
            <DemoSelect
              label="bitDepth"
              value={townBitDepth}
              options={["8bit", "16bit", "32bit", "64bit"]}
              onChange={(v) => setTownBitDepth(v as PixelBitDepth)}
            />
            <Checkbox
              label="showControls"
              checked={townShowControls}
              onCheckedChange={setTownShowControls}
            />
          </>
        ),
        code: `import { PixelSeaTown } from "nibble-ui";\n\nexport function Demo() {\n  return (\n    <PixelSeaTown\n      styleTheme="${townStyle}"\n      timeOfDay="${townTime}"\n      bitDepth="${townBitDepth}"\n      showControls={${townShowControls}}\n      interactive\n      locale="${isVi ? "vi" : "en"}"\n    />\n  );\n}`,
      };

    case "pixel-vfx-studio":
      return {
        stage: (
          <div className="w-full">
            <PixelVfxStudio
              key={`${vfxEffect}-${isVi ? "vi" : "en"}`}
              defaultEffect={vfxEffect}
              defaultPalette="plasma"
              showPipeline={vfxShowPipeline}
              locale={isVi ? "vi" : "en"}
            />
          </div>
        ),
        controls: (
          <>
            <DemoSelect
              label="effect (16)"
              value={vfxEffect}
              options={VFX_EFFECT_OPTIONS}
              onChange={(v) => setVfxEffect(v as PixelVfxEffect)}
            />
            <Checkbox
              label="showPipeline"
              checked={vfxShowPipeline}
              onCheckedChange={setVfxShowPipeline}
            />
            <span className="font-mono text-[10px] text-[var(--nb-muted)]">
              {isVi ? "Hỗ trợ xuất PNG Strip/Grid & Aseprite JSON" : "Exports PNG Strip/Grid & Aseprite JSON"}
            </span>
          </>
        ),
        code: `import { PixelVfxStudio } from "nibble-ui";\n\nexport function Demo() {\n  return (\n    <PixelVfxStudio\n      defaultEffect="${vfxEffect}"\n      defaultPalette="plasma"\n      showPipeline={${vfxShowPipeline}}\n      locale="${isVi ? "vi" : "en"}"\n    />\n  );\n}`,
      };

    case "pixel-isometric-weather":
      return {
        stage: (
          <div className="w-full max-w-xl">
            <PixelIsometricWeather
              condition={isoCondition}
              onConditionChange={setIsoCondition}
              bitDepth={isoBitDepth}
              location={isVi ? "Đảo Nổi · Sa Pa" : "Sky Island · Kyoto"}
              locale={isVi ? "vi" : "en"}
              interactive
            />
          </div>
        ),
        controls: (
          <>
            <DemoSelect
              label="condition"
              value={isoCondition}
              options={["sunny", "cloudy", "rain", "snow", "night"]}
              onChange={(v) => setIsoCondition(v as IsometricCondition)}
            />
            <DemoSelect
              label="bitDepth"
              value={isoBitDepth}
              options={["8bit", "16bit", "32bit", "64bit"]}
              onChange={(v) => setIsoBitDepth(v as PixelBitDepth)}
            />
          </>
        ),
        code: `import { PixelIsometricWeather } from "nibble-ui";\n\nexport function Demo() {\n  return (\n    <PixelIsometricWeather\n      condition="${isoCondition}"\n      bitDepth="${isoBitDepth}"\n      locale="${isVi ? "vi" : "en"}"\n      interactive\n    />\n  );\n}`,
      };

    case "pixel-painting":
    default:
      return {
        stage: (
          <div className="w-full max-w-xl">
            <PixelPainting
              scene={paintingScene}
              onSceneChange={setPaintingScene}
              bitDepth={paintingBitDepth}
              framed={paintingFramed}
              interactiveSwitcher
              locale={isVi ? "vi" : "en"}
            />
          </div>
        ),
        controls: (
          <>
            <DemoSelect
              label="scene (26)"
              value={paintingScene}
              options={PAINTING_SCENE_OPTIONS}
              onChange={(v) => setPaintingScene(v as PixelPaintingScene)}
            />
            <DemoSelect
              label="bitDepth"
              value={paintingBitDepth}
              options={["8bit", "16bit", "32bit", "64bit"]}
              onChange={(v) => setPaintingBitDepth(v as PixelBitDepth)}
            />
            <Checkbox
              label="framed"
              checked={paintingFramed}
              onCheckedChange={setPaintingFramed}
            />
          </>
        ),
        code: `import { PixelPainting } from "nibble-ui";\n\nexport function Demo() {\n  return (\n    <PixelPainting\n      scene="${paintingScene}"\n      bitDepth="${paintingBitDepth}"\n      framed={${paintingFramed}}\n      interactiveSwitcher\n      locale="${isVi ? "vi" : "en"}"\n    />\n  );\n}`,
      };
  }
}
