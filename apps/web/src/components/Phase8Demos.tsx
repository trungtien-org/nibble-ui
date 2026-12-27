import * as React from "react";
import {
  RPG_PORTFOLIO_EDITIONS,
  TemplateAiWorkspace,
  TemplateOpsDashboard,
  TemplateOsDesktop,
  TemplateRpgPortfolio,
  type PixelSceneKind,
  type PixelWeatherKind,
  type RpgPortfolioEdition,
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

export function usePhase8Demo(name: string): DemoRenderResult {
  const { locale } = useI18n();
  const lang = locale === "vi" ? "vi" : "en";

  const [osScene, setOsScene] = React.useState<PixelSceneKind>("cottage");
  const [osWeather, setOsWeather] = React.useState<PixelWeatherKind>("sunny");
  const [osHour, setOsHour] = React.useState<number>(17.8);
  const [rpgSpeed, setRpgSpeed] = React.useState<number>(18);
  const [rpgEdition, setRpgEdition] = React.useState<RpgPortfolioEdition>("sakura-forge");

  switch (name) {
    case "template-os-desktop":
      return {
        stage: (
          <div className="w-full overflow-hidden">
            <TemplateOsDesktop
              key={`${osScene}-${osWeather}-${lang}`}
              locale={lang}
              initialScene={osScene}
              initialWeather={osWeather}
              initialHour={osHour}
            />
          </div>
        ),
        controls: (
          <>
            <DemoSelect
              label="scene"
              value={osScene}
              options={["cottage", "castle", "cybercity", "meadow"]}
              onChange={(v) => setOsScene(v as PixelSceneKind)}
            />
            <DemoSelect
              label="weather"
              value={osWeather}
              options={["sunny", "rain", "snow", "sakura", "storm"]}
              onChange={(v) => setOsWeather(v as PixelWeatherKind)}
            />
            <label className="inline-flex items-center gap-2 font-medium text-[var(--nb-fg)]">
              <span className="text-[var(--nb-muted)]">hour: {osHour.toFixed(1)}h</span>
              <input
                type="range"
                min={0}
                max={24}
                step={0.2}
                value={osHour}
                onChange={(e) => setOsHour(Number(e.target.value))}
                className="w-24 cursor-pointer accent-[var(--nb-accent)]"
              />
            </label>
          </>
        ),
        code: `import { TemplateOsDesktop } from "nibble-ui";\n\nexport function App() {\n  return (\n    <TemplateOsDesktop\n      locale="${lang}"\n      initialScene="${osScene}"\n      initialWeather="${osWeather}"\n      initialHour={${osHour.toFixed(1)}}\n    />\n  );\n}`,
      };

    case "template-rpg-portfolio":
      return {
        stage: (
          <div className="w-full overflow-hidden">
            <TemplateRpgPortfolio
              key={`${lang}-${rpgSpeed}`}
              edition={rpgEdition}
              onEditionChange={setRpgEdition}
              showEditionSwitcher
              locale={lang}
              dialogSpeed={rpgSpeed}
            />
          </div>
        ),
        controls: (
          <>
            <DemoSelect
              label="edition (5 Realms)"
              value={rpgEdition}
              options={RPG_PORTFOLIO_EDITIONS}
              onChange={(v) => setRpgEdition(v as RpgPortfolioEdition)}
            />
            <label className="inline-flex items-center gap-2 font-medium text-[var(--nb-fg)]">
              <span className="text-[var(--nb-muted)]">dialogSpeed: {rpgSpeed}ms</span>
              <input
                type="range"
                min={0}
                max={50}
                step={2}
                value={rpgSpeed}
                onChange={(e) => setRpgSpeed(Number(e.target.value))}
                className="w-24 cursor-pointer accent-[var(--nb-accent)]"
              />
            </label>
          </>
        ),
        code: `import { TemplateRpgPortfolio } from "nibble-ui";\n\nexport function App() {\n  return (\n    <TemplateRpgPortfolio\n      edition="${rpgEdition}"\n      showEditionSwitcher\n      locale="${lang}"\n      dialogSpeed={${rpgSpeed}}\n    />\n  );\n}`,
      };

    case "template-ai-workspace":
      return {
        stage: (
          <div className="w-full overflow-hidden">
            <TemplateAiWorkspace key={lang} locale={lang} />
          </div>
        ),
        controls: (
          <span className="font-mono text-[11px] text-[var(--nb-muted)]">
            locale: &quot;{lang}&quot; · {lang === "vi" ? "Tương tác trực tiếp bên trên" : "Interactive live workspace"}
          </span>
        ),
        code: `import { TemplateAiWorkspace } from "nibble-ui";\n\nexport function App() {\n  return <TemplateAiWorkspace locale="${lang}" />;\n}`,
      };

    case "template-ops-dashboard":
    default:
      return {
        stage: (
          <div className="w-full overflow-hidden">
            <TemplateOpsDashboard key={lang} locale={lang} />
          </div>
        ),
        controls: (
          <span className="font-mono text-[11px] text-[var(--nb-muted)]">
            locale: &quot;{lang}&quot; · {lang === "vi" ? "Chuyển tab Overview / Releases / Incidents" : "Switch Overview / Releases / Incidents tabs"}
          </span>
        ),
        code: `import { TemplateOpsDashboard } from "nibble-ui";\n\nexport function App() {\n  return <TemplateOpsDashboard locale="${lang}" />;\n}`,
      };
  }
}
