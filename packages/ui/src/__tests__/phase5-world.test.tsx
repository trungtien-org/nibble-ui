import fs from "node:fs";
import path from "node:path";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  PixelCharacter,
  PixelScene,
  PixelWeather,
  PixelWorld,
  type PixelCharacterAction,
  type PixelCharacterKind,
  type PixelSceneKind,
  type PixelTimeOfDay,
  type PixelWeatherKind,
} from "../blocks";

const BLOCKS_DIR = path.resolve(__dirname, "../blocks");

const ALL_WEATHERS: PixelWeatherKind[] = [
  "sunny",
  "rain",
  "storm",
  "snow",
  "night",
  "sakura",
];
const ALL_SCENES: PixelSceneKind[] = ["meadow", "cottage", "castle", "cybercity"];
const ALL_TIMES: PixelTimeOfDay[] = ["dawn", "day", "sunset", "night"];
const ALL_CHARACTERS: PixelCharacterKind[] = [
  "knight",
  "mage",
  "robot",
  "cat",
  "slime",
  "astronaut",
];
const ALL_ACTIONS: PixelCharacterAction[] = [
  "idle",
  "walk",
  "jump",
  "attack",
  "celebrate",
];

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("Phase 5 @registry pragmas (Living Pixel World)", () => {
  const specs = [
    { file: "pixel-weather.tsx", name: "pixel-weather", deps: [] },
    { file: "pixel-scene.tsx", name: "pixel-scene", deps: [] },
    { file: "pixel-character.tsx", name: "pixel-character", deps: [] },
    {
      file: "pixel-world.tsx",
      name: "pixel-world",
      deps: ["pixel-scene", "pixel-weather", "pixel-character"],
    },
  ];

  it.each(specs)(
    "$file defines valid @registry block metadata without importing ../components",
    ({ file, name, deps }) => {
      const content = fs.readFileSync(path.join(BLOCKS_DIR, file), "utf8");
      const match = content.match(/\/\*\*[\s\S]*?@registry([\s\S]*?)\*\//);
      expect(match).not.toBeNull();
      const body = match?.[1] ?? "";
      expect(body).toContain(`name="${name}"`);
      expect(body).toContain('type="block"');
      expect(body).toContain("nibble-provider");
      expect(body).toContain("pixel-icons");
      for (const dep of deps) {
        expect(body).toContain(dep);
      }
      expect(content).not.toMatch(/from\s+["']\.\.\/components/);
    },
  );
});

describe("PixelWeather", () => {
  it("renders all 6 weather modes, toggles °C/°F, and switches interactively", () => {
    const onWeatherChange = vi.fn();
    const { container } = render(
      <PixelWeather
        defaultWeather="sunny"
        location="Hanoi"
        onWeatherChange={onWeatherChange}
      />,
    );

    const root = container.firstElementChild as HTMLElement;
    expect(root).toHaveAttribute("data-weather", "sunny");
    expect(root).toHaveAttribute("data-unit", "C");
    expect(screen.getAllByText("29°C").length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText("Clear & Sunny")).toBeInTheDocument();
    expect(screen.getByLabelText("5-day forecast")).toBeInTheDocument();

    // Toggle °C -> °F
    fireEvent.click(screen.getByRole("button", { name: /Switch temperature unit/i }));
    expect(root).toHaveAttribute("data-unit", "F");
    expect(screen.getAllByText("84°F").length).toBeGreaterThanOrEqual(2);

    // Switch through all weather modes
    const buttonMap: Record<PixelWeatherKind, string> = {
      sunny: "Sun",
      rain: "Rain",
      storm: "Storm",
      snow: "Snow",
      night: "Night",
      sakura: "Sakura",
    };

    for (const mode of ALL_WEATHERS) {
      fireEvent.click(screen.getByRole("button", { name: buttonMap[mode] }));
      expect(root).toHaveAttribute("data-weather", mode);
    }

    expect(onWeatherChange).toHaveBeenCalledTimes(ALL_WEATHERS.length);
  });

  it("renders clean Vietnamese labels when locale='vi'", () => {
    render(<PixelWeather defaultWeather="sakura" locale="vi" location="Đà Lạt" />);
    expect(screen.getByText(/THỜI TIẾT PIXEL/i)).toBeInTheDocument();
    expect(screen.getByText("Hoa anh đào")).toBeInTheDocument();
    expect(screen.getByLabelText("Dự báo 5 ngày")).toBeInTheDocument();
  });
});

describe("PixelScene", () => {
  it("renders safely across all 4 scenes × 6 weather × 4 timeOfDay when getContext returns null", () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);

    for (const scene of ALL_SCENES) {
      for (const weather of ALL_WEATHERS) {
        const timeOfDay = ALL_TIMES[(ALL_SCENES.indexOf(scene) + ALL_WEATHERS.indexOf(weather)) % ALL_TIMES.length];
        const { container, unmount } = render(
          <PixelScene scene={scene} weather={weather} timeOfDay={timeOfDay}>
            <span>overlay</span>
          </PixelScene>,
        );
        const node = container.firstElementChild as HTMLElement;
        expect(node).toHaveAttribute("data-scene", scene);
        expect(node).toHaveAttribute("data-weather", weather);
        expect(node).toHaveAttribute("data-time", timeOfDay);
        expect(node).toHaveAttribute("role", "img");
        expect(screen.getByText("overlay")).toBeInTheDocument();
        unmount();
      }
    }
  });

  it("draws crisp pixel frames when Canvas 2D context exists and respects animated={false}", () => {
    const fillRect = vi.fn();
    const clearRect = vi.fn();
    const fakeCtx = {
      imageSmoothingEnabled: true,
      fillStyle: "",
      fillRect,
      clearRect,
    } as unknown as CanvasRenderingContext2D;

    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(fakeCtx);

    const { container } = render(
      <PixelScene scene="cottage" weather="storm" timeOfDay="night" animated={false} />,
    );

    expect(container.firstElementChild).toHaveAttribute("data-animated", "false");
    expect(fakeCtx.imageSmoothingEnabled).toBe(false);
    expect(clearRect).toHaveBeenCalled();
    expect(fillRect.mock.calls.length).toBeGreaterThan(50);
  });
});

describe("PixelCharacter", () => {
  it("renders all 6 characters with crisp 32x32 default SVG sprites and 16x16 8bit mode", () => {
    for (const character of ALL_CHARACTERS) {
      const { container, unmount } = render(
        <PixelCharacter character={character} accentColor="#ff00aa" size={64} />,
      );
      const root = container.firstElementChild as HTMLElement;
      expect(root).toHaveAttribute("data-character", character);
      expect(root).toHaveAttribute("data-bit-depth", "32bit");
      const svg = root.querySelector('svg[viewBox="0 0 32 32"]');
      expect(svg).not.toBeNull();
      expect(svg?.getAttribute("shape-rendering")).toBe("crispEdges");
      expect(svg?.querySelectorAll("path").length).toBeGreaterThanOrEqual(6);
      expect(svg?.querySelector('path[fill="#ff00aa"]')).not.toBeNull();
      unmount();

      const legacy = render(
        <PixelCharacter character={character} bitDepth="8bit" accentColor="#ff00aa" size={64} />,
      );
      const legacyRoot = legacy.container.firstElementChild as HTMLElement;
      expect(legacyRoot).toHaveAttribute("data-bit-depth", "8bit");
      const legacySvg = legacyRoot.querySelector('svg[viewBox="0 0 16 16"]');
      expect(legacySvg).not.toBeNull();
      expect(legacySvg?.getAttribute("shape-rendering")).toBe("crispEdges");
      expect(legacySvg?.querySelector('path[fill="#ff00aa"]')).not.toBeNull();
      legacy.unmount();
    }
  });

  it("supports all 5 actions, facing, speech bubble, name, and HP bar", () => {
    for (const action of ALL_ACTIONS) {
      const { container, unmount } = render(
        <PixelCharacter
          character="knight"
          action={action}
          facing="left"
          name="Arthur"
          hp={20}
          maxHp={100}
          speech="For glory!"
          animated={false}
        />,
      );
      const root = container.firstElementChild as HTMLElement;
      expect(root).toHaveAttribute("data-action", action);
      expect(root).toHaveAttribute("data-facing", "left");
      expect(screen.getByText("Arthur")).toBeInTheDocument();
      expect(screen.getByText("For glory!")).toBeInTheDocument();
      const bar = screen.getByRole("progressbar", { name: "Arthur HP" });
      expect(bar).toHaveAttribute("aria-valuenow", "20");
      expect(bar).toHaveAttribute("aria-valuemax", "100");
      unmount();
    }
  });
});

describe("PixelWorld", () => {
  it("switches scene, weather, time of day, character, moves character and triggers actions", () => {
    vi.useFakeTimers();
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);

    const { container } = render(
      <PixelWorld
        defaultScene="meadow"
        defaultWeather="sunny"
        defaultTimeOfDay="day"
        defaultCharacter="cat"
        locale="vi"
      />,
    );

    const root = container.firstElementChild as HTMLElement;
    expect(root).toHaveAttribute("data-scene", "meadow");
    expect(root).toHaveAttribute("data-weather", "sunny");
    expect(root).toHaveAttribute("data-time", "day");
    expect(root).toHaveAttribute("data-character", "cat");

    fireEvent.click(screen.getByRole("button", { name: "Lâu đài" }));
    expect(root).toHaveAttribute("data-scene", "castle");

    fireEvent.click(screen.getByRole("button", { name: "Bão" }));
    expect(root).toHaveAttribute("data-weather", "storm");

    fireEvent.click(screen.getByRole("button", { name: "Ban đêm" }));
    expect(root).toHaveAttribute("data-time", "night");

    fireEvent.click(screen.getByRole("button", { name: "Phi hành gia" }));
    expect(root).toHaveAttribute("data-character", "astronaut");

    // Move right & left
    expect(screen.getByText("X:48%")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Đi phải" }));
    expect(screen.getByText("X:56%")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Đi trái" }));
    expect(screen.getByText("X:48%")).toBeInTheDocument();

    // Talk shows reaction speech bubble
    fireEvent.click(screen.getByRole("button", { name: "Nói" }));
    expect(screen.getByRole("status")).toBeInTheDocument();

    // Keyboard jump & celebrate
    const stage = screen.getByRole("application");
    fireEvent.keyDown(stage, { key: " " });
    const charEl = stage.querySelector("[data-character]") as HTMLElement;
    expect(charEl).toHaveAttribute("data-action", "jump");

    act(() => {
      vi.advanceTimersByTime(600);
    });
    expect(charEl).toHaveAttribute("data-action", "idle");

    fireEvent.keyDown(stage, { key: "c" });
    expect(charEl).toHaveAttribute("data-action", "celebrate");

    // Toggle Forecast drawer
    fireEvent.click(screen.getByRole("button", { name: "Dự báo" }));
    expect(screen.getByText(/THỜI TIẾT PIXEL/i)).toBeInTheDocument();
  });

  it("clamps character position between 10% and 90%", () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    render(<PixelWorld locale="en" />);

    const leftBtn = screen.getByRole("button", { name: "Move left" });
    for (let i = 0; i < 12; i++) {
      fireEvent.click(leftBtn);
    }
    expect(screen.getByText("X:10%")).toBeInTheDocument();

    const rightBtn = screen.getByRole("button", { name: "Move right" });
    for (let i = 0; i < 20; i++) {
      fireEvent.click(rightBtn);
    }
    expect(screen.getByText("X:90%")).toBeInTheDocument();
  });
});
