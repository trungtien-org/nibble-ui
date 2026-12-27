/**
 * @registry
 * name="pixel-weather"
 * type="block"
 * title="Pixel Weather"
 * description="Interactive 6-mode pixel weather widget (sunny, rain, storm, snow, night, sakura) with bit-depth adaptive crisp pixel icons (16x16 8-bit, 24x24 16-bit, 32x32 32-bit), Bayer sky dithering, °C/°F toggle, and 5-day forecast."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider,pixel-icons"
 */

import * as React from "react";
import { cn } from "../lib/cn";
import { generateDitherSvgDataUri } from "../lib/pixel-engine";
import type { PixelBitDepth } from "../lib/types";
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
  bitDepth?: PixelBitDepth;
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

const BIT_DEPTH_VIEWBOX: Record<PixelBitDepth, number> = {
  "8bit": 16,
  "16bit": 24,
  "32bit": 32,
};

interface WeatherPreset {
  tempC: number;
  humidity: number;
  windKmh: number;
  skyBg: string;
  ditherColor: string;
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
    skyBg: "linear-gradient(to bottom, #1f71cc 0%, #52b1f2 60%, #9cd8fa 100%)",
    ditherColor: "#bae6fd",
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
    skyBg: "linear-gradient(to bottom, #2c3a4f 0%, #4d5e75 60%, #7d91a8 100%)",
    ditherColor: "#94a3b8",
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
    skyBg: "linear-gradient(to bottom, #0b101d 0%, #1e293b 62%, #334155 100%)",
    ditherColor: "#475569",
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
    skyBg: "linear-gradient(to bottom, #598ab8 0%, #99c0de 58%, #e2eef7 100%)",
    ditherColor: "#ffffff",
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
    skyBg: "linear-gradient(to bottom, #060918 0%, #131d47 58%, #2b3c7a 100%)",
    ditherColor: "#6366f1",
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
    skyBg: "linear-gradient(to bottom, #52a4e6 0%, #9fd0f7 56%, #fbcfe8 100%)",
    ditherColor: "#fce7f3",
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
 * 16x16 chunky NES-era weather pixel icon.
 */
function WeatherIcon8Bit({ kind, odd }: { kind: PixelWeatherKind; odd: boolean }) {
  if (kind === "sunny") {
    return (
      <>
        <rect x={7} y={odd ? 0 : 1} width={2} height={2} fill="#f59e0b" />
        <rect x={7} y={odd ? 14 : 13} width={2} height={2} fill="#f59e0b" />
        <rect x={odd ? 0 : 1} y={7} width={2} height={2} fill="#f59e0b" />
        <rect x={odd ? 14 : 13} y={7} width={2} height={2} fill="#f59e0b" />
        <rect x={5} y={4} width={6} height={8} fill="#facc15" />
        <rect x={4} y={5} width={8} height={6} fill="#facc15" />
        <rect x={5} y={5} width={2} height={2} fill="#fef9c3" />
      </>
    );
  }
  if (kind === "rain") {
    return (
      <>
        <rect x={4} y={3} width={7} height={3} fill="#e2e8f0" />
        <rect x={2} y={5} width={12} height={4} fill="#94a3b8" />
        <rect x={4} y={odd ? 11 : 10} width={1} height={3} fill="#38bdf8" />
        <rect x={8} y={odd ? 12 : 10} width={1} height={3} fill="#7dd3fc" />
        <rect x={11} y={odd ? 10 : 12} width={1} height={3} fill="#38bdf8" />
      </>
    );
  }
  if (kind === "storm") {
    return (
      <>
        <rect x={4} y={2} width={7} height={3} fill="#64748b" />
        <rect x={2} y={4} width={12} height={4} fill="#334155" />
        <rect x={7} y={8} width={3} height={2} fill={odd ? "#ffffff" : "#facc15"} />
        <rect x={6} y={10} width={3} height={2} fill="#fde047" />
        <rect x={7} y={12} width={2} height={3} fill="#f59e0b" />
      </>
    );
  }
  if (kind === "snow") {
    return (
      <>
        <rect x={4} y={3} width={7} height={3} fill="#f8fafc" />
        <rect x={2} y={5} width={12} height={4} fill="#cbd5e1" />
        <rect x={4} y={odd ? 11 : 10} width={2} height={2} fill="#ffffff" />
        <rect x={9} y={odd ? 12 : 10} width={2} height={2} fill="#e0f2fe" />
        <rect x={7} y={odd ? 13 : 11} width={1} height={2} fill="#ffffff" />
      </>
    );
  }
  if (kind === "night") {
    return (
      <>
        <rect x={5} y={3} width={6} height={10} fill="#fef08a" />
        <rect x={4} y={4} width={8} height={8} fill="#fef08a" />
        <rect x={8} y={3} width={5} height={7} fill="#131d47" />
        <rect x={odd ? 13 : 12} y={3} width={1} height={1} fill="#ffffff" />
        <rect x={2} y={6} width={1} height={1} fill="#93c5fd" />
        <rect x={12} y={11} width={1} height={1} fill="#fef08a" />
      </>
    );
  }
  return (
    <>
      <rect x={6} y={3} width={4} height={4} fill="#f472b6" />
      <rect x={3} y={6} width={4} height={4} fill="#f9a8d4" />
      <rect x={9} y={6} width={4} height={4} fill="#f9a8d4" />
      <rect x={5} y={10} width={6} height={3} fill="#f472b6" />
      <rect x={6} y={6} width={4} height={4} fill="#fef08a" />
      <rect x={odd ? 2 : 3} y={odd ? 3 : 4} width={2} height={1} fill="#fbcfe8" />
    </>
  );
}

/**
 * 24x24 SNES 16-bit weather pixel icon with crisp outlines & 3-tone shading.
 */
function WeatherIcon16Bit({ kind, odd }: { kind: PixelWeatherKind; odd: boolean }) {
  if (kind === "sunny") {
    return (
      <>
        <rect x={11} y={odd ? 1 : 2} width={2} height={3} fill="#d97706" />
        <rect x={11} y={odd ? 20 : 19} width={2} height={3} fill="#d97706" />
        <rect x={odd ? 1 : 2} y={11} width={3} height={2} fill="#d97706" />
        <rect x={odd ? 20 : 19} y={11} width={3} height={2} fill="#d97706" />
        <rect x={odd ? 4 : 5} y={odd ? 4 : 5} width={2} height={2} fill="#fbbf24" />
        <rect x={odd ? 18 : 17} y={odd ? 4 : 5} width={2} height={2} fill="#fbbf24" />
        <rect x={odd ? 4 : 5} y={odd ? 18 : 17} width={2} height={2} fill="#fbbf24" />
        <rect x={odd ? 18 : 17} y={odd ? 18 : 17} width={2} height={2} fill="#fbbf24" />
        <rect x={7} y={6} width={10} height={12} fill="#f59e0b" />
        <rect x={6} y={7} width={12} height={10} fill="#f59e0b" />
        <rect x={7} y={7} width={10} height={10} fill="#fde047" />
        <rect x={8} y={8} width={3} height={3} fill="#fef9c3" />
        <rect x={8} y={15} width={8} height={2} fill="#f59e0b" />
      </>
    );
  }
  if (kind === "rain") {
    return (
      <>
        <rect x={7} y={4} width={9} height={3} fill="#f8fafc" />
        <rect x={4} y={6} width={16} height={5} fill="#cbd5e1" />
        <rect x={3} y={9} width={18} height={4} fill="#64748b" />
        <rect x={5} y={6} width={12} height={4} fill="#f1f5f9" />
        <rect x={5} y={odd ? 15 : 14} width={2} height={4} fill="#38bdf8" />
        <rect x={10} y={odd ? 18 : 15} width={2} height={4} fill="#7dd3fc" />
        <rect x={15} y={odd ? 15 : 17} width={2} height={4} fill="#38bdf8" />
        <rect x={18} y={odd ? 17 : 14} width={1} height={3} fill="#0ea5e9" />
      </>
    );
  }
  if (kind === "storm") {
    return (
      <>
        <rect x={7} y={3} width={9} height={3} fill="#94a3b8" />
        <rect x={4} y={5} width={16} height={5} fill="#475569" />
        <rect x={3} y={8} width={18} height={4} fill="#1e293b" />
        <rect x={11} y={12} width={4} height={2} fill={odd ? "#ffffff" : "#facc15"} />
        <rect x={9} y={14} width={4} height={2} fill="#fde047" />
        <rect x={8} y={16} width={6} height={2} fill={odd ? "#ffffff" : "#facc15"} />
        <rect x={10} y={18} width={3} height={3} fill="#f59e0b" />
        <rect x={5} y={odd ? 15 : 17} width={1} height={3} fill="#7dd3fc" />
        <rect x={18} y={odd ? 17 : 15} width={1} height={3} fill="#7dd3fc" />
      </>
    );
  }
  if (kind === "snow") {
    return (
      <>
        <rect x={7} y={4} width={9} height={3} fill="#ffffff" />
        <rect x={4} y={6} width={16} height={4} fill="#e2e8f0" />
        <rect x={3} y={9} width={18} height={3} fill="#94a3b8" />
        <rect x={5} y={odd ? 15 : 14} width={3} height={1} fill="#ffffff" />
        <rect x={6} y={odd ? 14 : 13} width={1} height={3} fill="#bae6fd" />
        <rect x={11} y={odd ? 18 : 16} width={3} height={1} fill="#ffffff" />
        <rect x={12} y={odd ? 17 : 15} width={1} height={3} fill="#bae6fd" />
        <rect x={17} y={odd ? 14 : 16} width={3} height={1} fill="#ffffff" />
        <rect x={18} y={odd ? 13 : 15} width={1} height={3} fill="#bae6fd" />
      </>
    );
  }
  if (kind === "night") {
    return (
      <>
        <rect x={8} y={5} width={8} height={14} fill="#fde047" />
        <rect x={6} y={7} width={12} height={10} fill="#fef08a" />
        <rect x={11} y={5} width={7} height={11} fill="#131d47" />
        <rect x={13} y={7} width={6} height={8} fill="#131d47" />
        <rect x={8} y={14} width={2} height={1} fill="#d4be7a" />
        <rect x={odd ? 19 : 18} y={4} width={2} height={2} fill="#ffffff" />
        <rect x={3} y={7} width={2} height={2} fill="#93c5fd" />
        <rect x={19} y={15} width={2} height={2} fill="#fef08a" />
      </>
    );
  }
  return (
    <>
      <rect x={9} y={4} width={6} height={5} fill="#db2777" />
      <rect x={10} y={5} width={4} height={4} fill="#f472b6" />
      <rect x={4} y={9} width={6} height={5} fill="#f9a8d4" />
      <rect x={14} y={9} width={6} height={5} fill="#f9a8d4" />
      <rect x={6} y={14} width={5} height={5} fill="#f472b6" />
      <rect x={13} y={14} width={5} height={5} fill="#f472b6" />
      <rect x={8} y={9} width={8} height={7} fill="#fbcfe8" />
      <rect x={10} y={11} width={4} height={3} fill="#fef08a" />
      <rect x={odd ? 3 : 4} y={odd ? 4 : 6} width={2} height={2} fill="#fbcfe8" />
      <rect x={odd ? 19 : 18} y={odd ? 19 : 17} width={2} height={2} fill="#f472b6" />
    </>
  );
}

/**
 * 32x32 HD-2D 32-bit weather pixel icon with rich multi-tone shading & rim highlights.
 */
function WeatherIcon32Bit({ kind, odd }: { kind: PixelWeatherKind; odd: boolean }) {
  if (kind === "sunny") {
    return (
      <>
        {/* Soft diagonal corona glow ticks */}
        <rect x={15} y={odd ? 0 : 1} width={2} height={5} fill="#d97706" />
        <rect x={15} y={odd ? 27 : 26} width={2} height={5} fill="#d97706" />
        <rect x={odd ? 0 : 1} y={15} width={5} height={2} fill="#d97706" />
        <rect x={odd ? 27 : 26} y={15} width={5} height={2} fill="#d97706" />
        <rect x={odd ? 4 : 5} y={odd ? 4 : 5} width={3} height={3} fill="#fbbf24" />
        <rect x={odd ? 5 : 6} y={odd ? 5 : 6} width={2} height={2} fill="#fef08a" />
        <rect x={odd ? 25 : 24} y={odd ? 4 : 5} width={3} height={3} fill="#fbbf24" />
        <rect x={odd ? 4 : 5} y={odd ? 25 : 24} width={3} height={3} fill="#fbbf24" />
        <rect x={odd ? 25 : 24} y={odd ? 25 : 24} width={3} height={3} fill="#fbbf24" />
        {/* Outer rim */}
        <rect x={10} y={7} width={12} height={18} fill="#d97706" />
        <rect x={7} y={10} width={18} height={12} fill="#d97706" />
        {/* Main body */}
        <rect x={10} y={8} width={12} height={16} fill="#f59e0b" />
        <rect x={8} y={10} width={16} height={12} fill="#f59e0b" />
        <rect x={9} y={9} width={14} height={14} fill="#facc15" />
        <rect x={10} y={10} width={11} height={11} fill="#fde047" />
        {/* Specular highlight arc */}
        <rect x={10} y={10} width={5} height={3} fill="#fef9c3" />
        <rect x={10} y={13} width={2} height={3} fill="#fef9c3" />
        <rect x={11} y={11} width={2} height={1} fill="#ffffff" />
        {/* Warm bottom shade */}
        <rect x={10} y={20} width={12} height={2} fill="#ea580c" />
        <rect x={12} y={19} width={8} height={1} fill="#f59e0b" />
      </>
    );
  }
  if (kind === "rain") {
    return (
      <>
        {/* Cloud rim outline */}
        <rect x={10} y={4} width={12} height={2} fill="#475569" />
        <rect x={5} y={7} width={22} height={2} fill="#475569" />
        {/* Volumetric cloud layers */}
        <rect x={10} y={5} width={12} height={5} fill="#f8fafc" />
        <rect x={6} y={8} width={20} height={6} fill="#e2e8f0" />
        <rect x={4} y={11} width={24} height={6} fill="#cbd5e1" />
        <rect x={4} y={15} width={24} height={3} fill="#64748b" />
        <rect x={5} y={16} width={22} height={2} fill="#475569" />
        {/* Bright sunlit top crest */}
        <rect x={11} y={6} width={8} height={2} fill="#ffffff" />
        <rect x={7} y={9} width={6} height={2} fill="#ffffff" />
        {/* Layered angled raindrops with shine */}
        <rect x={6} y={odd ? 21 : 19} width={2} height={5} fill="#0284c7" />
        <rect x={6} y={odd ? 21 : 19} width={1} height={3} fill="#bae6fd" />
        <rect x={12} y={odd ? 24 : 20} width={2} height={5} fill="#0ea5e9" />
        <rect x={12} y={odd ? 24 : 20} width={1} height={3} fill="#e0f2fe" />
        <rect x={18} y={odd ? 20 : 23} width={2} height={5} fill="#0284c7" />
        <rect x={18} y={odd ? 20 : 23} width={1} height={3} fill="#bae6fd" />
        <rect x={23} y={odd ? 23 : 20} width={2} height={4} fill="#38bdf8" />
        <rect x={9} y={odd ? 27 : 25} width={2} height={3} fill="#0369a1" />
        <rect x={20} y={odd ? 26 : 28} width={2} height={3} fill="#0369a1" />
      </>
    );
  }
  if (kind === "storm") {
    return (
      <>
        {/* Storm cloud dark rim & inner highlight */}
        <rect x={9} y={4} width={13} height={5} fill="#64748b" />
        <rect x={10} y={4} width={9} height={2} fill="#94a3b8" />
        <rect x={5} y={7} width={22} height={6} fill="#334155" />
        <rect x={3} y={11} width={26} height={6} fill="#1e293b" />
        <rect x={4} y={15} width={24} height={2} fill="#0f172a" />
        {/* Branching glowing lightning bolt */}
        <rect x={14} y={16} width={6} height={3} fill={odd ? "#ffffff" : "#facc15"} />
        <rect x={15} y={17} width={3} height={2} fill="#ffffff" />
        <rect x={12} y={19} width={6} height={3} fill={odd ? "#fef08a" : "#f59e0b"} />
        <rect x={13} y={19} width={3} height={3} fill="#ffffff" />
        <rect x={11} y={22} width={8} height={2} fill="#fde047" />
        <rect x={13} y={24} width={5} height={3} fill="#f59e0b" />
        <rect x={14} y={24} width={2} height={2} fill="#fef9c3" />
        <rect x={11} y={27} width={3} height={3} fill="#ea580c" />
        {/* Secondary branch */}
        <rect x={19} y={22} width={2} height={3} fill="#fde047" />
        {/* Slanted rain streaks */}
        <rect x={6} y={odd ? 20 : 23} width={1} height={5} fill="#7dd3fc" />
        <rect x={25} y={odd ? 23 : 20} width={1} height={5} fill="#7dd3fc" />
      </>
    );
  }
  if (kind === "snow") {
    return (
      <>
        <rect x={9} y={4} width={13} height={5} fill="#ffffff" />
        <rect x={5} y={7} width={22} height={5} fill="#e2e8f0" />
        <rect x={3} y={10} width={26} height={6} fill="#cbd5e1" />
        <rect x={4} y={14} width={24} height={2} fill="#94a3b8" />
        <rect x={10} y={5} width={8} height={2} fill="#ffffff" />
        {/* Detailed crystalline pixel snowflakes */}
        <rect x={6} y={odd ? 20 : 18} width={5} height={1} fill="#e0f2fe" />
        <rect x={8} y={odd ? 18 : 16} width={1} height={5} fill="#e0f2fe" />
        <rect x={7} y={odd ? 19 : 17} width={3} height={3} fill="#ffffff" />
        <rect x={14} y={odd ? 24 : 21} width={5} height={1} fill="#bae6fd" />
        <rect x={16} y={odd ? 22 : 19} width={1} height={5} fill="#bae6fd" />
        <rect x={15} y={odd ? 23 : 20} width={3} height={3} fill="#ffffff" />
        <rect x={22} y={odd ? 20 : 22} width={4} height={1} fill="#e0f2fe" />
        <rect x={23} y={odd ? 19 : 21} width={2} height={3} fill="#ffffff" />
        <rect x={10} y={odd ? 27 : 25} width={2} height={2} fill="#ffffff" />
        <rect x={21} y={odd ? 26 : 28} width={2} height={2} fill="#e0f2fe" />
      </>
    );
  }
  if (kind === "night") {
    return (
      <>
        {/* Soft moon aura pixels */}
        <rect x={8} y={6} width={16} height={20} fill="rgba(254, 249, 195, 0.14)" />
        {/* Crescent moon with craters & bright rim */}
        <rect x={11} y={7} width={10} height={18} fill="#fde047" />
        <rect x={9} y={9} width={14} height={14} fill="#fef08a" />
        <rect x={10} y={8} width={12} height={16} fill="#fef9c3" />
        {/* Crater marks */}
        <rect x={10} y={13} width={3} height={3} fill="#d6cb9c" />
        <rect x={12} y={19} width={3} height={2} fill="#d6cb9c" />
        <rect x={11} y={9} width={2} height={2} fill="#ffffff" />
        {/* Shadow crescent cutout */}
        <rect x={15} y={6} width={10} height={15} fill="#131d47" />
        <rect x={17} y={8} width={9} height={12} fill="#131d47" />
        {/* Cross-flare twinkling stars */}
        <rect x={odd ? 25 : 24} y={5} width={1} height={5} fill="#93c5fd" />
        <rect x={odd ? 23 : 22} y={7} width={5} height={1} fill="#93c5fd" />
        <rect x={odd ? 25 : 24} y={7} width={1} height={1} fill="#ffffff" />
        <rect x={4} y={10} width={2} height={2} fill={odd ? "#93c5fd" : "#fef08a"} />
        <rect x={25} y={19} width={2} height={2} fill={odd ? "#fef08a" : "#93c5fd"} />
        <rect x={6} y={24} width={2} height={2} fill="#ffffff" />
        <rect x={19} y={25} width={2} height={2} fill="#cbd5e1" />
      </>
    );
  }
  return (
    <>
      {/* 5-petal layered sakura blossom with veins & golden stamens */}
      <rect x={13} y={4} width={6} height={7} fill="#db2777" />
      <rect x={14} y={5} width={4} height={6} fill="#f472b6" />
      <rect x={15} y={5} width={2} height={3} fill="#fce7f3" />
      <rect x={5} y={11} width={7} height={6} fill="#f472b6" />
      <rect x={6} y={12} width={5} height={4} fill="#fbcfe8" />
      <rect x={20} y={11} width={7} height={6} fill="#f472b6" />
      <rect x={21} y={12} width={5} height={4} fill="#fbcfe8" />
      <rect x={8} y={19} width={6} height={7} fill="#db2777" />
      <rect x={9} y={20} width={4} height={5} fill="#f472b6" />
      <rect x={18} y={19} width={6} height={7} fill="#db2777" />
      <rect x={19} y={20} width={4} height={5} fill="#f472b6" />
      <rect x={11} y={11} width={10} height={10} fill="#fce7f3" />
      {/* Golden center & stamens */}
      <rect x={13} y={13} width={6} height={6} fill="#fde047" />
      <rect x={14} y={14} width={4} height={4} fill="#f59e0b" />
      <rect x={15} y={15} width={2} height={2} fill="#b45309" />
      {/* Floating drifting petals */}
      <rect x={odd ? 3 : 5} y={odd ? 5 : 7} width={3} height={2} fill="#fbcfe8" />
      <rect x={odd ? 25 : 23} y={odd ? 25 : 23} width={3} height={2} fill="#f472b6" />
      <rect x={odd ? 25 : 27} y={odd ? 5 : 7} width={2} height={2} fill="#fff1f2" />
    </>
  );
}

/**
 * Crisp animated multi-era pixel SVG weather icon adapting to bitDepth (16/24/32 grid).
 */
function PixelWeatherArt({
  kind,
  bitDepth = "32bit",
  size = 64,
  frame = 0,
}: {
  kind: PixelWeatherKind;
  bitDepth?: PixelBitDepth;
  size?: number;
  frame?: number;
}) {
  const odd = frame % 2 === 1;
  const vb = BIT_DEPTH_VIEWBOX[bitDepth];

  return (
    <svg
      viewBox={`0 0 ${vb} ${vb}`}
      width={size}
      height={size}
      shapeRendering="crispEdges"
      data-icon-grid={`${vb}x${vb}`}
      aria-hidden="true"
      className="nb-pixelated block shrink-0"
    >
      {bitDepth === "8bit" ? (
        <WeatherIcon8Bit kind={kind} odd={odd} />
      ) : bitDepth === "16bit" ? (
        <WeatherIcon16Bit kind={kind} odd={odd} />
      ) : (
        <WeatherIcon32Bit kind={kind} odd={odd} />
      )}
    </svg>
  );
}

/**
 * Interactive multi-era pixel weather widget with bit-depth icons, Bayer sky dither, °C/°F switch, and 5-day forecast.
 */
export function PixelWeather({
  weather: controlledWeather,
  defaultWeather = "sunny",
  onWeatherChange,
  bitDepth = "32bit",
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

  const ditherOverlay = React.useMemo(
    () =>
      bitDepth === "8bit"
        ? undefined
        : `url("${generateDitherSvgDataUri(
            "bayer4x4",
            preset.ditherColor,
            bitDepth === "16bit" ? 2 : 1,
            bitDepth === "32bit" ? 0.2 : 0.14,
          )}")`,
    [bitDepth, preset.ditherColor],
  );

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
      data-bit-depth={bitDepth}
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

      {/* Main animated mini-sky hero with micro-pixel Bayer dither band */}
      <div
        className={cn(
          "relative flex items-center justify-between gap-3 overflow-hidden border-b-2 border-[var(--nb-border)]",
          compact ? "p-2.5" : "p-4",
        )}
        style={{ background: preset.skyBg, color: preset.textColor }}
      >
        {ditherOverlay ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 opacity-90"
            style={{
              backgroundImage: ditherOverlay,
              backgroundRepeat: "repeat",
              imageRendering: "pixelated",
            }}
          />
        ) : null}

        <div className="relative z-10 flex items-center gap-3 min-w-0">
          <PixelWeatherArt
            kind={weather}
            bitDepth={bitDepth}
            size={compact ? 48 : 64}
            frame={frame}
          />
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

        <div className="relative z-10 shrink-0 text-right text-[11px] font-semibold leading-relaxed">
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
              <PixelWeatherArt
                kind={item.weather}
                bitDepth={bitDepth}
                size={24}
                frame={frame}
              />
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
                <PixelWeatherArt
                  kind={item}
                  bitDepth={bitDepth}
                  size={16}
                  frame={active ? frame : 0}
                />
                <span>{locale === "vi" ? info.shortVi : info.shortEn}</span>
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
