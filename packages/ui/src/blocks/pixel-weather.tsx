/**
 * @registry
 * name="pixel-weather"
 * type="block"
 * title="Pixel Weather"
 * description="Interactive 6-mode pixel weather widget (sunny, rain, storm, snow, night, sakura) with animated 32x32 crisp pixel icons, °C/°F toggle, 5-day forecast, and theme-adaptive pixel framing."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider,pixel-icons"
 */

import * as React from "react";
import { cn } from "../lib/cn";
import { usePixelSound } from "../provider/NibbleProvider";

export type PixelWeatherKind =
  | "sunny"
  | "rain"
  | "storm"
  | "snow"
  | "night"
  | "sakura";

export interface PixelForecastDay {
  day: string;
  weather: PixelWeatherKind;
  highC: number;
  lowC: number;
}

export interface PixelWeatherProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  weather?: PixelWeatherKind;
  defaultWeather?: PixelWeatherKind;
  onWeatherChange?: (weather: PixelWeatherKind) => void;
  location?: string;
  temperatureC?: number;
  unit?: "C" | "F";
  defaultUnit?: "C" | "F";
  onUnitChange?: (unit: "C" | "F") => void;
  humidity?: number;
  windKmh?: number;
  forecast?: PixelForecastDay[];
  interactive?: boolean;
  locale?: "en" | "vi";
  compact?: boolean;
  className?: string;
}

const WEATHER_ORDER: readonly PixelWeatherKind[] = [
  "sunny",
  "rain",
  "storm",
  "snow",
  "night",
  "sakura",
];

interface WeatherPreset {
  tempC: number;
  humidity: number;
  windKmh: number;
  skyBg: string;
  textColor: string;
  labelEn: string;
  labelVi: string;
  shortEn: string;
  shortVi: string;
}

const WEATHER_PRESETS: Record<PixelWeatherKind, WeatherPreset> = {
  sunny: {
    tempC: 29,
    humidity: 46,
    windKmh: 11,
    skyBg: "linear-gradient(to bottom, #2c82d6 0%, #7ec8f5 100%)",
    textColor: "#ffffff",
    labelEn: "Clear & Sunny",
    labelVi: "Nắng ráo",
    shortEn: "Sun",
    shortVi: "Nắng",
  },
  rain: {
    tempC: 21,
    humidity: 86,
    windKmh: 18,
    skyBg: "linear-gradient(to bottom, #334155 0%, #64748b 100%)",
    textColor: "#f8fafc",
    labelEn: "Pixel Shower",
    labelVi: "Mưa rào",
    shortEn: "Rain",
    shortVi: "Mưa",
  },
  storm: {
    tempC: 19,
    humidity: 94,
    windKmh: 38,
    skyBg: "linear-gradient(to bottom, #111827 0%, #334155 100%)",
    textColor: "#fef9c3",
    labelEn: "Thunderstorm",
    labelVi: "Giông bão",
    shortEn: "Storm",
    shortVi: "Bão",
  },
  snow: {
    tempC: -2,
    humidity: 72,
    windKmh: 14,
    skyBg: "linear-gradient(to bottom, #6495c4 0%, #dbeafe 100%)",
    textColor: "#0f172a",
    labelEn: "Snowfall",
    labelVi: "Tuyết rơi",
    shortEn: "Snow",
    shortVi: "Tuyết",
  },
  night: {
    tempC: 18,
    humidity: 60,
    windKmh: 8,
    skyBg: "linear-gradient(to bottom, #090d24 0%, #243066 100%)",
    textColor: "#f8fafc",
    labelEn: "Starry Night",
    labelVi: "Đêm sao",
    shortEn: "Night",
    shortVi: "Đêm",
  },
  sakura: {
    tempC: 22,
    humidity: 54,
    windKmh: 10,
    skyBg: "linear-gradient(to bottom, #66b0e8 0%, #fbcfe8 100%)",
    textColor: "#1f2937",
    labelEn: "Sakura Breeze",
    labelVi: "Hoa anh đào",
    shortEn: "Sakura",
    shortVi: "Đào",
  },
};

const DEFAULT_FORECAST_EN: PixelForecastDay[] = [
  { day: "MON", weather: "sunny", highC: 29, lowC: 21 },
  { day: "TUE", weather: "sakura", highC: 24, lowC: 17 },
  { day: "WED", weather: "rain", highC: 21, lowC: 16 },
  { day: "THU", weather: "storm", highC: 19, lowC: 15 },
  { day: "FRI", weather: "snow", highC: 0, lowC: -5 },
];

const DEFAULT_FORECAST_VI: PixelForecastDay[] = [
  { day: "T2", weather: "sunny", highC: 29, lowC: 21 },
  { day: "T3", weather: "sakura", highC: 24, lowC: 17 },
  { day: "T4", weather: "rain", highC: 21, lowC: 16 },
  { day: "T5", weather: "storm", highC: 19, lowC: 15 },
  { day: "T6", weather: "snow", highC: 0, lowC: -5 },
];

function cToF(c: number): number {
  return Math.round((c * 9) / 5 + 32);
}

function formatTemp(tempC: number, unit: "C" | "F"): string {
  return `${unit === "F" ? cToF(tempC) : Math.round(tempC)}°${unit}`;
}

/**
 * Crisp 32x32 animated multi-color pixel SVG weather icon.
 */
function PixelWeatherArt({
  kind,
  size = 64,
  frame = 0,
}: {
  kind: PixelWeatherKind;
  size?: number;
  frame?: number;
}) {
  const odd = frame % 2 === 1;

  return (
    <svg
      viewBox="0 0 32 32"
      width={size}
      height={size}
      shapeRendering="crispEdges"
      aria-hidden="true"
      className="nb-pixelated block shrink-0"
    >
      {kind === "sunny" ? (
        <>
          {/* Rays */}
          <rect x={15} y={odd ? 1 : 2} width={2} height={4} fill="#f59e0b" />
          <rect x={15} y={odd ? 27 : 26} width={2} height={4} fill="#f59e0b" />
          <rect x={odd ? 1 : 2} y={15} width={4} height={2} fill="#f59e0b" />
          <rect x={odd ? 27 : 26} y={15} width={4} height={2} fill="#f59e0b" />
          <rect x={odd ? 5 : 6} y={odd ? 5 : 6} width={3} height={3} fill="#fbbf24" />
          <rect x={odd ? 24 : 23} y={odd ? 5 : 6} width={3} height={3} fill="#fbbf24" />
          <rect x={odd ? 5 : 6} y={odd ? 24 : 23} width={3} height={3} fill="#fbbf24" />
          <rect x={odd ? 24 : 23} y={odd ? 24 : 23} width={3} height={3} fill="#fbbf24" />
          {/* Sun core */}
          <rect x={10} y={8} width={12} height={16} fill="#facc15" />
          <rect x={8} y={10} width={16} height={12} fill="#facc15" />
          <rect x={9} y={9} width={14} height={14} fill="#fde047" />
          <rect x={11} y={11} width={4} height={3} fill="#fef9c3" />
          <rect x={10} y={20} width={12} height={2} fill="#f59e0b" />
        </>
      ) : null}

      {kind === "rain" ? (
        <>
          {/* Cloud */}
          <rect x={10} y={6} width={10} height={4} fill="#e2e8f0" />
          <rect x={6} y={9} width={20} height={7} fill="#cbd5e1" />
          <rect x={4} y={12} width={24} height={6} fill="#94a3b8" />
          <rect x={8} y={8} width={14} height={5} fill="#f1f5f9" />
          {/* Rain drops */}
          <rect x={7} y={odd ? 21 : 19} width={2} height={4} fill="#38bdf8" />
          <rect x={12} y={odd ? 24 : 21} width={2} height={4} fill="#7dd3fc" />
          <rect x={17} y={odd ? 20 : 23} width={2} height={4} fill="#38bdf8" />
          <rect x={22} y={odd ? 23 : 20} width={2} height={4} fill="#7dd3fc" />
          <rect x={10} y={odd ? 27 : 25} width={2} height={3} fill="#0ea5e9" />
          <rect x={20} y={odd ? 26 : 28} width={2} height={3} fill="#0ea5e9" />
        </>
      ) : null}

      {kind === "storm" ? (
        <>
          {/* Dark cloud */}
          <rect x={10} y={5} width={11} height={4} fill="#64748b" />
          <rect x={5} y={8} width={22} height={7} fill="#475569" />
          <rect x={3} y={12} width={26} height={6} fill="#334155" />
          {/* Lightning bolt */}
          <rect x={15} y={16} width={5} height={3} fill={odd ? "#ffffff" : "#facc15"} />
          <rect x={13} y={19} width={5} height={3} fill={odd ? "#fef08a" : "#facc15"} />
          <rect x={12} y={22} width={7} height={2} fill={odd ? "#ffffff" : "#fde047"} />
          <rect x={14} y={24} width={4} height={3} fill="#f59e0b" />
          <rect x={12} y={27} width={3} height={3} fill="#fbbf24" />
          {/* Side rain */}
          <rect x={6} y={odd ? 21 : 24} width={2} height={4} fill="#7dd3fc" />
          <rect x={24} y={odd ? 24 : 21} width={2} height={4} fill="#7dd3fc" />
        </>
      ) : null}

      {kind === "snow" ? (
        <>
          {/* Soft snow cloud */}
          <rect x={9} y={5} width={12} height={4} fill="#ffffff" />
          <rect x={5} y={8} width={22} height={6} fill="#e2e8f0" />
          <rect x={4} y={11} width={24} height={5} fill="#cbd5e1" />
          {/* Pixel snowflakes */}
          <rect x={7} y={odd ? 20 : 18} width={3} height={3} fill="#ffffff" />
          <rect x={8} y={odd ? 19 : 17} width={1} height={5} fill="#bae6fd" />
          <rect x={15} y={odd ? 24 : 21} width={3} height={3} fill="#ffffff" />
          <rect x={16} y={odd ? 23 : 20} width={1} height={5} fill="#bae6fd" />
          <rect x={23} y={odd ? 19 : 22} width={3} height={3} fill="#ffffff" />
          <rect x={11} y={odd ? 27 : 25} width={2} height={2} fill="#e0f2fe" />
          <rect x={21} y={odd ? 26 : 28} width={2} height={2} fill="#e0f2fe" />
        </>
      ) : null}

      {kind === "night" ? (
        <>
          {/* Crescent moon */}
          <rect x={11} y={7} width={10} height={18} fill="#fef08a" />
          <rect x={9} y={9} width={14} height={14} fill="#fef08a" />
          <rect x={10} y={8} width={12} height={16} fill="#fef9c3" />
          <rect x={15} y={7} width={9} height={14} fill="#161f47" />
          <rect x={17} y={9} width={8} height={11} fill="#161f47" />
          {/* Twinkling stars */}
          <rect x={odd ? 24 : 23} y={6} width={2} height={2} fill="#ffffff" />
          <rect x={5} y={10} width={2} height={2} fill={odd ? "#93c5fd" : "#fef08a"} />
          <rect x={25} y={18} width={2} height={2} fill={odd ? "#fef08a" : "#93c5fd"} />
          <rect x={7} y={24} width={2} height={2} fill="#ffffff" />
          <rect x={19} y={25} width={2} height={2} fill="#cbd5e1" />
        </>
      ) : null}

      {kind === "sakura" ? (
        <>
          {/* Soft blossom cluster */}
          <rect x={13} y={7} width={6} height={6} fill="#f472b6" />
          <rect x={7} y={12} width={6} height={6} fill="#f9a8d4" />
          <rect x={19} y={12} width={6} height={6} fill="#f9a8d4" />
          <rect x={9} y={19} width={6} height={6} fill="#f472b6" />
          <rect x={17} y={19} width={6} height={6} fill="#f472b6" />
          <rect x={11} y={12} width={10} height={9} fill="#fbcfe8" />
          {/* Flower center */}
          <rect x={14} y={15} width={4} height={4} fill="#fef08a" />
          <rect x={15} y={16} width={2} height={2} fill="#f59e0b" />
          {/* Drifting petals */}
          <rect x={odd ? 4 : 6} y={odd ? 6 : 8} width={3} height={2} fill="#fbcfe8" />
          <rect x={odd ? 25 : 23} y={odd ? 26 : 24} width={3} height={2} fill="#f472b6" />
        </>
      ) : null}
    </svg>
  );
}

/**
 * Interactive multi-era pixel weather widget with live animations, °C/°F switch, and 5-day forecast.
 */
export function PixelWeather({
  weather: controlledWeather,
  defaultWeather = "sunny",
  onWeatherChange,
  location = "Pixel Valley",
  temperatureC,
  unit: controlledUnit,
  defaultUnit = "C",
  onUnitChange,
  humidity,
  windKmh,
  forecast,
  interactive = true,
  locale = "en",
  compact = false,
  className,
  ...rest
}: PixelWeatherProps) {
  const { playSound } = usePixelSound();
  const [internalWeather, setInternalWeather] =
    React.useState<PixelWeatherKind>(defaultWeather);
  const [internalUnit, setInternalUnit] = React.useState<"C" | "F">(defaultUnit);
  const [frame, setFrame] = React.useState(0);

  const weather = controlledWeather ?? internalWeather;
  const unit = controlledUnit ?? internalUnit;
  const preset = WEATHER_PRESETS[weather];

  const resolvedTempC = temperatureC ?? preset.tempC;
  const resolvedHumidity = humidity ?? preset.humidity;
  const resolvedWind = windKmh ?? preset.windKmh;
  const resolvedForecast =
    forecast ?? (locale === "vi" ? DEFAULT_FORECAST_VI : DEFAULT_FORECAST_EN);

  React.useEffect(() => {
    const id = window.setInterval(() => setFrame((prev) => (prev + 1) % 2), 620);
    return () => window.clearInterval(id);
  }, []);

  const handleSelectWeather = (next: PixelWeatherKind) => {
    if (controlledWeather === undefined) {
      setInternalWeather(next);
    }
    playSound("toggle");
    onWeatherChange?.(next);
  };

  const handleToggleUnit = () => {
    const next = unit === "C" ? "F" : "C";
    if (controlledUnit === undefined) {
      setInternalUnit(next);
    }
    playSound("click");
    onUnitChange?.(next);
  };

  return (
    <div
      data-weather={weather}
      data-unit={unit}
      className={cn(
        "nb-frame overflow-hidden bg-[var(--nb-surface)] text-[var(--nb-fg)]",
        className,
      )}
      {...rest}
    >
      {/* Titlebar */}
      <div className="nb-titlebar">
        <span className="truncate text-xs tracking-wide uppercase">
          {locale === "vi" ? "THỜI TIẾT PIXEL" : "PIXEL WEATHER"} · {location}
        </span>
        <button
          type="button"
          onClick={handleToggleUnit}
          aria-label={
            locale === "vi"
              ? `Đổi đơn vị nhiệt độ sang độ ${unit === "C" ? "F" : "C"}`
              : `Switch temperature unit to °${unit === "C" ? "F" : "C"}`
          }
          className="nb-interactive border border-[var(--nb-border)] bg-[var(--nb-surface)] px-1.5 py-0.5 text-[11px] font-bold text-[var(--nb-fg)]"
        >
          °{unit}
        </button>
      </div>

      {/* Main animated mini-sky hero */}
      <div
        className={cn(
          "relative flex items-center justify-between gap-3 border-b-2 border-[var(--nb-border)]",
          compact ? "p-2.5" : "p-4",
        )}
        style={{ background: preset.skyBg, color: preset.textColor }}
      >
        <div className="flex items-center gap-3 min-w-0">
          <PixelWeatherArt kind={weather} size={compact ? 48 : 64} frame={frame} />
          <div className="min-w-0">
            <div
              className={cn(
                "nb-font-display font-bold leading-none tracking-tight",
                compact ? "text-2xl" : "text-4xl",
              )}
              style={{ textShadow: "2px 2px 0 rgba(0,0,0,0.28)" }}
            >
              {formatTemp(resolvedTempC, unit)}
            </div>
            <div className="mt-1 truncate text-xs font-bold">
              {locale === "vi" ? preset.labelVi : preset.labelEn}
            </div>
          </div>
        </div>

        <div className="shrink-0 text-right text-[11px] font-semibold leading-relaxed">
          <div>
            {locale === "vi" ? "Ẩm" : "HUM"}: {resolvedHumidity}%
          </div>
          <div>
            {locale === "vi" ? "Gió" : "WIND"}: {resolvedWind} km/h
          </div>
        </div>
      </div>

      {/* 5-day forecast */}
      {!compact ? (
        <div
          aria-label={locale === "vi" ? "Dự báo 5 ngày" : "5-day forecast"}
          className="grid grid-cols-5 gap-1 border-b-2 border-[var(--nb-border)] bg-[var(--nb-surface-alt)] p-2"
        >
          {resolvedForecast.slice(0, 5).map((item) => (
            <div
              key={item.day}
              className="flex flex-col items-center gap-1 border border-[var(--nb-border)] bg-[var(--nb-surface)] px-1 py-1.5 text-center"
            >
              <span className="nb-font-display text-[10px] font-bold">
                {item.day}
              </span>
              <PixelWeatherArt kind={item.weather} size={24} frame={frame} />
              <div className="text-[10px] font-bold leading-none">
                {formatTemp(item.highC, unit)}
              </div>
              <div className="text-[9px] text-[var(--nb-muted)] leading-none">
                {formatTemp(item.lowC, unit)}
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {/* Interactive weather selector */}
      {interactive ? (
        <div
          role="group"
          aria-label={locale === "vi" ? "Chọn thời tiết" : "Select weather"}
          className="flex flex-wrap gap-1.5 p-2"
        >
          {WEATHER_ORDER.map((item) => {
            const active = item === weather;
            const info = WEATHER_PRESETS[item];
            return (
              <button
                key={item}
                type="button"
                aria-pressed={active}
                onClick={() => handleSelectWeather(item)}
                className={cn(
                  "nb-interactive inline-flex items-center gap-1 border-2 border-[var(--nb-border)] px-2 py-1 text-[11px] font-bold",
                  active
                    ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)] shadow-[2px_2px_0_0_var(--nb-shadow-color)]"
                    : "bg-[var(--nb-surface)] text-[var(--nb-fg)] hover:bg-[var(--nb-surface-alt)]",
                )}
              >
                <PixelWeatherArt kind={item} size={16} frame={active ? frame : 0} />
                <span>{locale === "vi" ? info.shortVi : info.shortEn}</span>
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
