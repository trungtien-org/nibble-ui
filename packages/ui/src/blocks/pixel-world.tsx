/**
 * @registry
 * name="pixel-world"
 * type="block"
 * title="Pixel World"
 * description="Interactive living pixel diorama combining PixelScene, PixelWeather, and PixelCharacter with live 8-BIT/16-BIT/32-BIT/64-BIT resolution switching, continuous 24h lighting scrubber, scene/weather/time/character controls, D-Pad & keyboard movement, and EN/VI labels."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider,pixel-icons,pixel-scene,pixel-weather,pixel-character"
 */

import * as React from "react";
import { cn } from "../lib/cn";
import type { PixelBitDepth } from "../lib/types";
import { usePixelSound } from "../provider/NibbleProvider";
import {
  PixelCharacter,
  type PixelCharacterAction,
  type PixelCharacterKind,
} from "./pixel-character";
import {
  PixelScene,
  type PixelSceneBitDepth,
  type PixelSceneKind,
  type PixelTimeOfDay,
  type PixelWeatherKind,
} from "./pixel-scene";
import { PixelWeather } from "./pixel-weather";

export type PixelWorldBitDepth = PixelBitDepth | "64bit";

export interface PixelWorldProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  defaultScene?: PixelSceneKind;
  defaultWeather?: PixelWeatherKind;
  defaultTimeOfDay?: PixelTimeOfDay;
  defaultHour?: number;
  hour?: number;
  onHourChange?: (hour: number) => void;
  defaultCharacter?: PixelCharacterKind;
  bitDepth?: PixelWorldBitDepth;
  defaultBitDepth?: PixelWorldBitDepth;
  onBitDepthChange?: (bitDepth: PixelWorldBitDepth) => void;
  locale?: "en" | "vi";
  interactive?: boolean;
  showControls?: boolean;
  location?: string;
  className?: string;
}

const WORLD_RESOLUTIONS: Record<PixelWorldBitDepth, { width: number; height: number }> = {
  "8bit": { width: 160, height: 90 },
  "16bit": { width: 320, height: 180 },
  "32bit": { width: 480, height: 270 },
  "64bit": { width: 640, height: 360 },
};

const BIT_DEPTH_OPTIONS: readonly {
  id: PixelWorldBitDepth;
  label: string;
  res: string;
}[] = [
  { id: "8bit", label: "8-BIT", res: "160×90" },
  { id: "16bit", label: "16-BIT", res: "320×180" },
  { id: "32bit", label: "32-BIT", res: "480×270" },
  { id: "64bit", label: "64-BIT", res: "640×360" },
];

const TIME_TO_HOUR: Record<PixelTimeOfDay, number> = {
  dawn: 6.2,
  day: 10.2,
  sunset: 17.6,
  night: 22.0,
};

function hourToTimeOfDay(h: number): PixelTimeOfDay {
  const norm = ((h % 24) + 24) % 24;
  if (norm >= 5 && norm < 8) return "dawn";
  if (norm >= 8 && norm < 16) return "day";
  if (norm >= 16 && norm < 19.5) return "sunset";
  return "night";
}

const SCENES: readonly { id: PixelSceneKind; en: string; vi: string }[] = [
  { id: "meadow", en: "Meadow", vi: "Bãi cỏ" },
  { id: "cottage", en: "Cottage", vi: "Ngôi nhà" },
  { id: "castle", en: "Castle", vi: "Lâu đài" },
  { id: "cybercity", en: "Cybercity", vi: "Thành phố" },
];

const WEATHERS: readonly { id: PixelWeatherKind; en: string; vi: string }[] = [
  { id: "sunny", en: "Sunny", vi: "Nắng" },
  { id: "rain", en: "Rain", vi: "Mưa" },
  { id: "storm", en: "Storm", vi: "Bão" },
  { id: "snow", en: "Snow", vi: "Tuyết" },
  { id: "night", en: "Night", vi: "Đêm" },
  { id: "sakura", en: "Sakura", vi: "Đào" },
];

const TIMES: readonly { id: PixelTimeOfDay; en: string; vi: string }[] = [
  { id: "dawn", en: "Dawn", vi: "Bình minh" },
  { id: "day", en: "Day", vi: "Ban ngày" },
  { id: "sunset", en: "Sunset", vi: "Hoàng hôn" },
  { id: "night", en: "Night", vi: "Ban đêm" },
];

const CHARACTERS: readonly { id: PixelCharacterKind; en: string; vi: string }[] = [
  { id: "knight", en: "Knight", vi: "Hiệp sĩ" },
  { id: "mage", en: "Mage", vi: "Pháp sư" },
  { id: "robot", en: "Robot", vi: "Robot" },
  { id: "cat", en: "Cat", vi: "Mèo" },
  { id: "slime", en: "Slime", vi: "Slime" },
  { id: "astronaut", en: "Astro", vi: "Phi hành gia" },
];

function getReactionSpeech(
  scene: PixelSceneKind,
  weather: PixelWeatherKind,
  locale: "en" | "vi",
  index: number,
): string {
  const weatherLines: Record<PixelWeatherKind, { en: string[]; vi: string[] }> = {
    sunny: {
      en: ["What a crisp sunny day!", "Let's explore the pixel hills!"],
      vi: ["Trời nắng pixel đẹp quá!", "Đi dạo quanh đồi cỏ nào!"],
    },
    rain: {
      en: ["Raindrops keep falling!", "Cozy shower time."],
      vi: ["Mưa pixel rơi tí tách!", "Nhớ giữ ấm nhé!"],
    },
    storm: {
      en: ["Whoa! Lightning flash!", "Better stay near the gate!"],
      vi: ["Ối! Tia chớp sáng rực!", "Nấp vào mái nhà thôi!"],
    },
    snow: {
      en: ["Chilly pixel snow!", "Snowflakes everywhere!"],
      vi: ["Tuyết rơi mát lạnh quá!", "Mái nhà phủ trắng rồi!"],
    },
    night: {
      en: ["Look at the shooting star!", "The lanterns are glowing."],
      vi: ["Ngắm sao băng kìa!", "Đèn cửa sổ đã bật sáng!"],
    },
    sakura: {
      en: ["Pink petals on the breeze!", "Spring looks amazing here."],
      vi: ["Cánh hoa anh đào bay đẹp quá!", "Mùa xuân pixel tuyệt vời!"],
    },
  };

  const sceneBonus: Record<PixelSceneKind, { en: string; vi: string }> = {
    meadow: { en: "Smells like fresh wildflowers!", vi: "Đồng hoa thơm ngát!" },
    cottage: { en: "Chimney smoke feels so cozy!", vi: "Ngôi nhà gỗ ấm áp quá!" },
    castle: { en: "To the royal keep!", vi: "Lâu đài RPG oai phong thật!" },
    cybercity: { en: "Neon lights at full power!", vi: "Phố đêm neon rực rỡ!" },
  };

  const pool = [
    ...weatherLines[weather][locale],
    sceneBonus[scene][locale],
  ];
  return pool[index % pool.length];
}

/**
 * Living interactive Pixel World combining PixelScene, PixelWeather, and PixelCharacter.
 */
export function PixelWorld({
  defaultScene = "cottage",
  defaultWeather = "sunny",
  defaultTimeOfDay = "day",
  defaultHour,
  hour: controlledHour,
  onHourChange,
  defaultCharacter = "knight",
  bitDepth: controlledBitDepth,
  defaultBitDepth = "32bit",
  onBitDepthChange,
  locale = "en",
  interactive = true,
  showControls = true,
  location,
  className,
  ...rest
}: PixelWorldProps) {
  const { playSound } = usePixelSound();

  const [scene, setScene] = React.useState<PixelSceneKind>(defaultScene);
  const [weather, setWeather] = React.useState<PixelWeatherKind>(defaultWeather);
  const [timeOfDay, setTimeOfDay] = React.useState<PixelTimeOfDay>(defaultTimeOfDay);
  const [internalHour, setInternalHour] = React.useState<number>(
    defaultHour ?? TIME_TO_HOUR[defaultTimeOfDay],
  );
  const [character, setCharacter] = React.useState<PixelCharacterKind>(defaultCharacter);
  const [internalBitDepth, setInternalBitDepth] =
    React.useState<PixelWorldBitDepth>(defaultBitDepth);

  const bitDepth = controlledBitDepth ?? internalBitDepth;
  const activeRes = WORLD_RESOLUTIONS[bitDepth];
  const hour = controlledHour ?? internalHour;
  const charBitDepth: PixelBitDepth = bitDepth === "64bit" ? "32bit" : bitDepth;

  const handleSelectBitDepth = React.useCallback(
    (next: PixelWorldBitDepth) => {
      if (controlledBitDepth === undefined) {
        setInternalBitDepth(next);
      }
      playSound("toggle");
      onBitDepthChange?.(next);
    },
    [controlledBitDepth, onBitDepthChange, playSound],
  );

  const handleHourSlider = React.useCallback(
    (nextHour: number) => {
      if (controlledHour === undefined) setInternalHour(nextHour);
      setTimeOfDay(hourToTimeOfDay(nextHour));
      onHourChange?.(nextHour);
    },
    [controlledHour, onHourChange],
  );

  const handleSelectTimePreset = React.useCallback(
    (preset: PixelTimeOfDay) => {
      const targetHour = TIME_TO_HOUR[preset];
      setTimeOfDay(preset);
      if (controlledHour === undefined) setInternalHour(targetHour);
      onHourChange?.(targetHour);
      playSound("click");
    },
    [controlledHour, onHourChange, playSound],
  );

  const [posX, setPosX] = React.useState<number>(48);
  const [facing, setFacing] = React.useState<"left" | "right">("right");
  const [action, setAction] = React.useState<PixelCharacterAction>("idle");
  const [speechIndex, setSpeechIndex] = React.useState(0);
  const [speechVisible, setSpeechVisible] = React.useState<string | undefined>(undefined);
  const [weatherOpen, setWeatherOpen] = React.useState(false);

  const actionTimerRef = React.useRef<number | null>(null);
  const speechTimerRef = React.useRef<number | null>(null);

  const clearTimers = React.useCallback(() => {
    if (actionTimerRef.current !== null) {
      window.clearTimeout(actionTimerRef.current);
      actionTimerRef.current = null;
    }
    if (speechTimerRef.current !== null) {
      window.clearTimeout(speechTimerRef.current);
      speechTimerRef.current = null;
    }
  }, []);

  React.useEffect(() => clearTimers, [clearTimers]);

  const triggerTemporaryAction = React.useCallback(
    (nextAction: PixelCharacterAction, durationMs: number) => {
      if (actionTimerRef.current !== null) {
        window.clearTimeout(actionTimerRef.current);
      }
      setAction(nextAction);
      actionTimerRef.current = window.setTimeout(() => {
        setAction("idle");
        actionTimerRef.current = null;
      }, durationMs);
    },
    [],
  );

  const moveBy = React.useCallback(
    (delta: number) => {
      setFacing(delta < 0 ? "left" : "right");
      setPosX((prev) => Math.max(10, Math.min(90, prev + delta)));
      triggerTemporaryAction("walk", 320);
      playSound("blip");
    },
    [playSound, triggerTemporaryAction],
  );

  const handleJump = React.useCallback(() => {
    triggerTemporaryAction("jump", 520);
    playSound("toggle");
  }, [playSound, triggerTemporaryAction]);

  const handleAttack = React.useCallback(() => {
    triggerTemporaryAction("attack", 520);
    playSound("confirm");
  }, [playSound, triggerTemporaryAction]);

  const handleCelebrate = React.useCallback(() => {
    triggerTemporaryAction("celebrate", 900);
    playSound("success");
  }, [playSound, triggerTemporaryAction]);

  const handleTalk = React.useCallback(() => {
    const nextIdx = speechIndex + 1;
    setSpeechIndex(nextIdx);
    const line = getReactionSpeech(scene, weather, locale, nextIdx);
    setSpeechVisible(line);
    if (speechTimerRef.current !== null) {
      window.clearTimeout(speechTimerRef.current);
    }
    speechTimerRef.current = window.setTimeout(() => {
      setSpeechVisible(undefined);
      speechTimerRef.current = null;
    }, 3400);
    playSound("blip");
  }, [locale, playSound, scene, speechIndex, weather]);

  const handleStageKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (!interactive) return;
    if (event.key === "ArrowLeft" || event.key === "a" || event.key === "A") {
      event.preventDefault();
      moveBy(-7);
    } else if (event.key === "ArrowRight" || event.key === "d" || event.key === "D") {
      event.preventDefault();
      moveBy(7);
    } else if (
      event.key === "ArrowUp" ||
      event.key === "w" ||
      event.key === "W" ||
      event.key === " "
    ) {
      event.preventDefault();
      handleJump();
    } else if (event.key === "f" || event.key === "F" || event.key === "Enter") {
      event.preventDefault();
      handleAttack();
    } else if (event.key === "c" || event.key === "C") {
      event.preventDefault();
      handleCelebrate();
    } else if (event.key === "t" || event.key === "T") {
      event.preventDefault();
      handleTalk();
    }
  };

  const sceneLabel = SCENES.find((s) => s.id === scene)?.[locale] ?? scene;
  const weatherLabel = WEATHERS.find((w) => w.id === weather)?.[locale] ?? weather;
  const timeLabel = TIMES.find((t) => t.id === timeOfDay)?.[locale] ?? timeOfDay;
  const characterLabel =
    CHARACTERS.find((c) => c.id === character)?.[locale] ?? character;

  const worldLocation =
    location ??
    (locale === "vi" ? `Thế giới ${sceneLabel}` : `${sceneLabel} Realm`);

  return (
    <div
      data-scene={scene}
      data-weather={weather}
      data-time={timeOfDay}
      data-character={character}
      data-bit-depth={bitDepth}
      className={cn(
        "nb-frame overflow-hidden bg-[var(--nb-surface)] text-[var(--nb-fg)]",
        className,
      )}
      {...rest}
    >
      {/* Top titlebar */}
      <div className="nb-titlebar flex-wrap">
        <span className="nb-font-display text-xs uppercase tracking-wider">
          {locale === "vi" ? "THẾ GIỚI PIXEL SỐNG" : "LIVING PIXEL WORLD"}
        </span>
        <div className="flex items-center gap-1.5 text-[10px] font-bold">
          <span className="border border-[var(--nb-border)] bg-[var(--nb-surface)] px-1.5 py-0.5 text-[var(--nb-fg)]">
            {sceneLabel} · {weatherLabel} · {timeLabel}
          </span>
          {interactive ? (
            <button
              type="button"
              onClick={() => {
                setWeatherOpen((prev) => !prev);
                playSound("open");
              }}
              aria-expanded={weatherOpen}
              className="nb-interactive border border-[var(--nb-border)] bg-[var(--nb-surface)] px-1.5 py-0.5 text-[var(--nb-fg)]"
            >
              {locale === "vi" ? "Dự báo" : "Forecast"}
            </button>
          ) : null}
        </div>
      </div>

      {/* Main interactive stage */}
      <div
        role="application"
        tabIndex={interactive ? 0 : -1}
        aria-label={
          locale === "vi"
            ? "Sân khấu thế giới pixel tương tác. Dùng phím mũi tên để đi, Space để nhảy."
            : "Interactive pixel world stage. Use arrow keys to move and Space to jump."
        }
        onKeyDown={handleStageKeyDown}
        className="relative min-h-[200px] w-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--nb-accent)]"
      >
        <PixelScene
          scene={scene}
          weather={weather}
          timeOfDay={timeOfDay}
          hour={hour}
          bitDepth={bitDepth as PixelSceneBitDepth}
          className="w-full min-h-[200px] border-0 border-b-2 border-[var(--nb-border)]"
        >
          {/* Compact top-left live HUD */}
          <div className="pointer-events-none absolute top-2 left-2 flex flex-wrap gap-1">
            <span className="border border-[var(--nb-border)] bg-[var(--nb-surface)]/90 px-1.5 py-0.5 text-[10px] font-bold text-[var(--nb-fg)]">
              X:{Math.round(posX)}%
            </span>
            <span className="border border-[var(--nb-border)] bg-[var(--nb-surface)]/90 px-1.5 py-0.5 text-[10px] font-bold text-[var(--nb-fg)]">
              {characterLabel}
            </span>
            <span className="border border-[var(--nb-border)] bg-[var(--nb-surface)]/90 px-1.5 py-0.5 text-[10px] font-bold text-[var(--nb-fg)]">
              {String(Math.floor(hour)).padStart(2, "0")}:{String(Math.floor((hour % 1) * 60)).padStart(2, "0")}
            </span>
            <span className="border border-[var(--nb-border)] bg-[var(--nb-surface)]/90 px-1.5 py-0.5 text-[10px] font-bold text-[var(--nb-fg)]">
              {activeRes.width}×{activeRes.height}
            </span>
          </div>

          {/* Grounded moving PixelCharacter */}
          <div
            className="absolute bottom-[6%] -translate-x-1/2 transition-[left] duration-150"
            style={{ left: `${posX}%` }}
          >
            <PixelCharacter
              character={character}
              action={action}
              facing={facing}
              bitDepth={charBitDepth}
              size={64}
              speech={speechVisible}
              hp={92}
              maxHp={100}
              name={characterLabel}
            />
          </div>
        </PixelScene>

        {/* Optional floating weather forecast drawer */}
        {weatherOpen ? (
          <div className="absolute top-2 right-2 z-20 max-h-[calc(100%-1rem)] w-[min(320px,calc(100%-1rem))] overflow-y-auto">
            <PixelWeather
              weather={weather}
              bitDepth={bitDepth}
              onWeatherChange={setWeather}
              location={worldLocation}
              locale={locale}
              interactive={interactive}
            />
          </div>
        ) : null}
      </div>

      {/* Controls deck */}
      {showControls ? (
        <div className="flex flex-col gap-3 bg-[var(--nb-surface-alt)] p-3">
          {/* Bit-depth resolution switcher */}
          <fieldset className="border-2 border-[var(--nb-border)] bg-[var(--nb-surface)] p-2">
            <legend className="nb-font-display px-1 text-[10px] font-bold uppercase text-[var(--nb-muted)]">
              {locale === "vi" ? "Độ phân giải Pixel" : "Pixel Bit Depth"}
            </legend>
            <div className="flex flex-wrap items-center gap-1.5">
              {BIT_DEPTH_OPTIONS.map((opt) => {
                const active = bitDepth === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleSelectBitDepth(opt.id)}
                    className={cn(
                      "nb-interactive inline-flex items-center gap-1.5 border-2 border-[var(--nb-border)] px-2.5 py-1 text-[11px] font-bold",
                      active
                        ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)] shadow-[2px_2px_0_0_var(--nb-shadow-color)]"
                        : "bg-[var(--nb-surface-alt)] text-[var(--nb-fg)]",
                    )}
                  >
                    <span className="nb-font-display tracking-wide">{opt.label}</span>
                    <span className="text-[10px] opacity-80">{opt.res}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
            {/* Scenes */}
            <fieldset className="border-2 border-[var(--nb-border)] bg-[var(--nb-surface)] p-2">
              <legend className="nb-font-display px-1 text-[10px] font-bold uppercase text-[var(--nb-muted)]">
                {locale === "vi" ? "Cảnh" : "Scene"}
              </legend>
              <div className="flex flex-wrap gap-1.5">
                {SCENES.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={scene === item.id}
                    onClick={() => {
                      setScene(item.id);
                      playSound("click");
                    }}
                    className={cn(
                      "nb-interactive border-2 border-[var(--nb-border)] px-2 py-1 text-[11px] font-bold",
                      scene === item.id
                        ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                        : "bg-[var(--nb-surface-alt)] text-[var(--nb-fg)]",
                    )}
                  >
                    {item[locale]}
                  </button>
                ))}
              </div>
            </fieldset>

            {/* Time of Day + Continuous 24h Scrubber */}
            <fieldset className="border-2 border-[var(--nb-border)] bg-[var(--nb-surface)] p-2">
              <legend className="nb-font-display px-1 text-[10px] font-bold uppercase text-[var(--nb-muted)]">
                {locale === "vi" ? "Giờ trong ngày (24h)" : "Time of Day (24h)"}
              </legend>
              <div className="flex flex-wrap gap-1.5">
                {TIMES.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={timeOfDay === item.id}
                    onClick={() => handleSelectTimePreset(item.id)}
                    className={cn(
                      "nb-interactive border-2 border-[var(--nb-border)] px-2 py-1 text-[11px] font-bold",
                      timeOfDay === item.id
                        ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                        : "bg-[var(--nb-surface-alt)] text-[var(--nb-fg)]",
                    )}
                  >
                    {item[locale]}
                  </button>
                ))}
              </div>
              <div className="mt-2 flex items-center gap-2">
                <input
                  type="range"
                  min={0}
                  max={23.75}
                  step={0.25}
                  value={hour}
                  aria-label={locale === "vi" ? "Thanh kéo giờ 24h" : "24-hour lighting scrubber"}
                  onChange={(e) => handleHourSlider(Number(e.target.value))}
                  className="h-2 flex-1 cursor-pointer accent-[var(--nb-accent)]"
                />
                <span className="nb-font-mono w-11 text-right text-[10px] font-bold text-[var(--nb-fg)]">
                  {String(Math.floor(hour)).padStart(2, "0")}:{String(Math.floor((hour % 1) * 60)).padStart(2, "0")}
                </span>
              </div>
            </fieldset>

            {/* Weather */}
            <fieldset className="border-2 border-[var(--nb-border)] bg-[var(--nb-surface)] p-2">
              <legend className="nb-font-display px-1 text-[10px] font-bold uppercase text-[var(--nb-muted)]">
                {locale === "vi" ? "Thời tiết" : "Weather"}
              </legend>
              <div className="flex flex-wrap gap-1.5">
                {WEATHERS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={weather === item.id}
                    onClick={() => {
                      setWeather(item.id);
                      playSound("toggle");
                    }}
                    className={cn(
                      "nb-interactive border-2 border-[var(--nb-border)] px-2 py-1 text-[11px] font-bold",
                      weather === item.id
                        ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                        : "bg-[var(--nb-surface-alt)] text-[var(--nb-fg)]",
                    )}
                  >
                    {item[locale]}
                  </button>
                ))}
              </div>
            </fieldset>

            {/* Characters */}
            <fieldset className="border-2 border-[var(--nb-border)] bg-[var(--nb-surface)] p-2">
              <legend className="nb-font-display px-1 text-[10px] font-bold uppercase text-[var(--nb-muted)]">
                {locale === "vi" ? "Nhân vật" : "Character"}
              </legend>
              <div className="flex flex-wrap gap-1.5">
                {CHARACTERS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={character === item.id}
                    onClick={() => {
                      setCharacter(item.id);
                      playSound("click");
                    }}
                    className={cn(
                      "nb-interactive border-2 border-[var(--nb-border)] px-2 py-1 text-[11px] font-bold",
                      character === item.id
                        ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                        : "bg-[var(--nb-surface-alt)] text-[var(--nb-fg)]",
                    )}
                  >
                    {item[locale]}
                  </button>
                ))}
              </div>
            </fieldset>
          </div>

          {/* D-Pad & action buttons */}
          {interactive ? (
            <div className="flex flex-wrap items-center justify-between gap-2 border-2 border-[var(--nb-border)] bg-[var(--nb-surface)] p-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => moveBy(-8)}
                  aria-label={locale === "vi" ? "Đi trái" : "Move left"}
                  className="nb-interactive border-2 border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-3 py-1 text-xs font-bold"
                >
                  ←
                </button>
                <button
                  type="button"
                  onClick={() => moveBy(8)}
                  aria-label={locale === "vi" ? "Đi phải" : "Move right"}
                  className="nb-interactive border-2 border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-3 py-1 text-xs font-bold"
                >
                  →
                </button>
                <button
                  type="button"
                  onClick={handleJump}
                  className="nb-interactive border-2 border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-2.5 py-1 text-xs font-bold"
                >
                  {locale === "vi" ? "Nhảy" : "Jump"}
                </button>
                <button
                  type="button"
                  onClick={handleAttack}
                  className="nb-interactive border-2 border-[var(--nb-border)] bg-[var(--nb-accent)] px-2.5 py-1 text-xs font-bold text-[var(--nb-accent-fg)]"
                >
                  {locale === "vi" ? "Đánh" : "Action"}
                </button>
                <button
                  type="button"
                  onClick={handleCelebrate}
                  className="nb-interactive border-2 border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-2.5 py-1 text-xs font-bold"
                >
                  {locale === "vi" ? "Mừng" : "Cheer"}
                </button>
                <button
                  type="button"
                  onClick={handleTalk}
                  className="nb-interactive border-2 border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-2.5 py-1 text-xs font-bold"
                >
                  {locale === "vi" ? "Nói" : "Talk"}
                </button>
              </div>
              <span className="text-[10px] font-semibold text-[var(--nb-muted)]">
                {locale === "vi"
                  ? "Phím: ← → · Space · F · C · T"
                  : "Keys: ← → · Space · F · C · T"}
              </span>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
