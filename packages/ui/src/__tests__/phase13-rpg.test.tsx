import fs from "node:fs";
import path from "node:path";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  canUnlockSkillNode,
  DEFAULT_SKILL_TREE,
  PixelSkillTree,
} from "../blocks/pixel-skill-tree";
import {
  DEFAULT_PIXEL_QUESTS,
  PixelQuestLog,
} from "../blocks/pixel-quest-log";
import {
  DEFAULT_LEADERBOARD_ENTRIES,
  PixelLeaderboard,
} from "../blocks/pixel-leaderboard";
import {
  DEFAULT_SAVE_SLOTS,
  GameMenuOverlay,
  PixelSaveSlots,
} from "../blocks/pixel-save-slots";
import { PixelArcade404 } from "../blocks/pixel-arcade-404";
import * as soundLib from "../lib/sound";
import { NibbleProvider } from "../provider/NibbleProvider";

const BLOCKS_DIR = path.resolve(__dirname, "../blocks");

function parseRegistryPragma(source: string): Record<string, string> | null {
  const match = source.match(/\/\*\*[\s\S]*?@registry([\s\S]*?)\*\//);
  if (!match) return null;
  const attrs: Record<string, string> = {};
  const attrRegex = /(\w+)\s*=\s*"([^"]*)"/g;
  let m: RegExpExecArray | null;
  while ((m = attrRegex.exec(match[1])) !== null) {
    attrs[m[1]] = m[2].trim();
  }
  return attrs;
}

function installMockIntersectionObserver() {
  const original = globalThis.IntersectionObserver;
  let callbackRef: IntersectionObserverCallback | null = null;
  let disconnected = false;

  class MockIO {
    constructor(cb: IntersectionObserverCallback) {
      callbackRef = cb;
    }
    observe() {}
    unobserve() {}
    disconnect() {
      disconnected = true;
    }
    takeRecords(): IntersectionObserverEntry[] {
      return [];
    }
  }

  Object.defineProperty(globalThis, "IntersectionObserver", {
    configurable: true,
    writable: true,
    value: MockIO,
  });

  return {
    get disconnected() {
      return disconnected;
    },
    trigger(target: Element, isIntersecting: boolean) {
      callbackRef?.(
        [{ target, isIntersecting } as IntersectionObserverEntry],
        {} as IntersectionObserver,
      );
    },
    restore() {
      Object.defineProperty(globalThis, "IntersectionObserver", {
        configurable: true,
        writable: true,
        value: original,
      });
    },
  };
}

function installMockCanvasCtx() {
  const ctx = {
    imageSmoothingEnabled: false,
    fillStyle: "",
    strokeStyle: "",
    lineWidth: 1,
    fillRect: vi.fn(),
    strokeRect: vi.fn(),
    clearRect: vi.fn(),
  } as unknown as CanvasRenderingContext2D;
  const spy = vi
    .spyOn(HTMLCanvasElement.prototype, "getContext")
    .mockReturnValue(ctx);
  return { ctx, spy };
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("Phase 13B @registry pragmas (self-contained RPG & Arcade blocks)", () => {
  it.each([
    { file: "pixel-skill-tree.tsx", name: "pixel-skill-tree" },
    { file: "pixel-quest-log.tsx", name: "pixel-quest-log" },
    { file: "pixel-leaderboard.tsx", name: "pixel-leaderboard" },
    { file: "pixel-save-slots.tsx", name: "pixel-save-slots" },
    { file: "pixel-arcade-404.tsx", name: "pixel-arcade-404" },
  ])(
    "$file has valid @registry pragma and zero ../components or lucide imports",
    ({ file, name }) => {
      const content = fs.readFileSync(path.join(BLOCKS_DIR, file), "utf8");
      const pragma = parseRegistryPragma(content);

      expect(pragma).not.toBeNull();
      expect(pragma?.name).toBe(name);
      expect(pragma?.type).toBe("block");
      expect(pragma?.title).toBeTruthy();
      expect(pragma?.description).toBeTruthy();
      expect(pragma?.dependencies).toContain("clsx");
      expect(pragma?.registryDependencies).toContain("nibble-provider");
      expect(content).not.toMatch(/from\s+["']\.\.\/components/);
      expect(content).not.toContain("lucide-react");
    },
  );
});

describe("PixelSkillTree", () => {
  it("defines 3 branches × 3 tiers (9 nodes) and evaluates prerequisites", () => {
    expect(DEFAULT_SKILL_TREE).toHaveLength(9);
    expect(new Set(DEFAULT_SKILL_TREE.map((n) => n.branch))).toEqual(
      new Set(["craft", "motion", "systems"]),
    );

    const root = DEFAULT_SKILL_TREE[0];
    const child = DEFAULT_SKILL_TREE[1];
    expect(canUnlockSkillNode(root, {}, 5)).toBe(true);
    expect(canUnlockSkillNode(root, { [root.id]: 1 }, 5)).toBe(false);
    expect(canUnlockSkillNode(child, {}, 5)).toBe(false);
    expect(canUnlockSkillNode(child, { [root.id]: 1 }, 0)).toBe(false);
    expect(canUnlockSkillNode(child, { [root.id]: 1 }, 1)).toBe(true);
  });

  it("unlocks nodes, updates SP & connectors, blocks locked nodes, plays SFX, and respecs", () => {
    const soundSpy = vi.spyOn(soundLib, "playPixelSound").mockReturnValue(true);
    const onRanksChange = vi.fn();

    const { container } = render(
      <NibbleProvider defaultSoundEnabled>
        <PixelSkillTree totalPoints={6} onRanksChange={onRanksChange} />
      </NibbleProvider>,
    );

    expect(container.querySelector('[data-slot="skill-tree-sp"]')).toHaveTextContent("4 SP");

    // Select locked tier-3 node -> unlock disabled with clear reason
    fireEvent.click(container.querySelector('[data-node-id="craft-masterpiece"]')!);
    expect(screen.getByRole("button", { name: "Unlock" })).toBeDisabled();
    expect(container.querySelector('[data-slot="skill-disabled-reason"]')).toHaveTextContent(
      /prerequisites/i,
    );

    // Select available tier-2 node (craft-palette, requires craft-grid which starts at 1)
    fireEvent.click(container.querySelector('[data-node-id="craft-palette"]')!);
    fireEvent.click(screen.getByRole("button", { name: /Unlock \(-1 SP\)/i }));

    expect(container.querySelector('[data-slot="skill-tree-sp"]')).toHaveTextContent("3 SP");
    expect(soundSpy).toHaveBeenCalledWith("confirm");
    expect(onRanksChange).toHaveBeenCalledWith(
      expect.objectContaining({ "craft-palette": 1 }),
      3,
    );

    // Connector from craft-grid -> craft-palette is lit
    const litConnectors = container.querySelectorAll('polyline[data-lit="true"]');
    expect(litConnectors.length).toBeGreaterThanOrEqual(2);

    // Respec refunds all SP
    fireEvent.click(screen.getByRole("button", { name: "Respec" }));
    expect(container.querySelector('[data-slot="skill-tree-sp"]')).toHaveTextContent("6 SP");
    expect(onRanksChange).toHaveBeenLastCalledWith({}, 6);
  });

  it("renders Vietnamese labels cleanly", () => {
    render(
      <NibbleProvider>
        <PixelSkillTree locale="vi" />
      </NibbleProvider>,
    );
    expect(screen.getByText("Cây Kỹ Năng")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Đặt lại" })).toBeInTheDocument();
  });
});

describe("PixelQuestLog", () => {
  it("filters quests, toggles objectives, claims completed rewards, plays levelup SFX, and updates hero XP", () => {
    const soundSpy = vi.spyOn(soundLib, "playPixelSound").mockReturnValue(true);
    const onClaimReward = vi.fn();

    const { container } = render(
      <NibbleProvider defaultSoundEnabled>
        <PixelQuestLog baseXp={400} xpPerLevel={500} onClaimReward={onClaimReward} />
      </NibbleProvider>,
    );

    expect(DEFAULT_PIXEL_QUESTS.length).toBeGreaterThanOrEqual(3);
    // Initial XP = 400 base + 150 (already claimed side quest) = 550 (LV. 2)
    expect(container.querySelector('[data-slot="hero-total-xp"]')).toHaveTextContent("550 XP");
    expect(container.querySelector('[data-slot="hero-level-badge"]')).toHaveTextContent("LV. 2");

    // First quest is expanded and all objectives done -> Claim Reward active
    fireEvent.click(screen.getByRole("button", { name: "Claim Reward" }));
    expect(soundSpy).toHaveBeenCalledWith("levelup");
    expect(onClaimReward).toHaveBeenCalledWith(
      expect.objectContaining({ id: "quest-pixel-realm", claimed: true }),
      900,
    );
    expect(container.querySelector('[data-slot="hero-total-xp"]')).toHaveTextContent("900 XP");

    // Filter to Side tab
    fireEvent.click(screen.getByRole("tab", { name: /Side/i }));
    expect(screen.getByText("Archive Vintage Sprite Sheets")).toBeInTheDocument();
    expect(screen.queryByText("Tune the Chiptune Audio Guild")).toBeNull();

    // Switch to Main tab, expand 2nd quest, finish objective, claim -> LV. 3
    fireEvent.click(screen.getByRole("tab", { name: /Main/i }));
    fireEvent.click(screen.getByText("Tune the Chiptune Audio Guild"));
    const lastObj = screen.getByRole("checkbox", { name: /Trigger levelup fanfare/i });
    fireEvent.click(lastObj);
    expect(soundSpy).toHaveBeenCalledWith("success");
    fireEvent.click(screen.getByRole("button", { name: "Claim Reward" }));
    expect(container.querySelector('[data-slot="hero-total-xp"]')).toHaveTextContent("1150 XP");
    expect(container.querySelector('[data-slot="hero-level-badge"]')).toHaveTextContent("LV. 3");
  });

  it("supports Vietnamese locale", () => {
    render(
      <NibbleProvider>
        <PixelQuestLog locale="vi" />
      </NibbleProvider>,
    );
    expect(screen.getByText("Nhật Ký Nhiệm Vụ")).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Hoàn tất/i })).toBeInTheDocument();
  });
});

describe("PixelLeaderboard", () => {
  it("renders top-3 podium, highlights current user, switches periods, and filters via search", () => {
    const onPeriodChange = vi.fn();
    const onSelectEntry = vi.fn();

    const { container } = render(
      <NibbleProvider>
        <PixelLeaderboard
          onPeriodChange={onPeriodChange}
          onSelectEntry={onSelectEntry}
        />
      </NibbleProvider>,
    );

    expect(DEFAULT_LEADERBOARD_ENTRIES.length).toBeGreaterThanOrEqual(6);
    expect(container.querySelector('[data-slot="leaderboard-podium"]')).toBeInTheDocument();
    expect(container.querySelector('[data-current-user="true"]')).toHaveTextContent("Linh Tran");
    expect(screen.getByText("YOU")).toBeInTheDocument();
    expect(screen.getAllByText(/9,420/).length).toBeGreaterThanOrEqual(1);

    // Switch to All-Time
    fireEvent.click(screen.getByRole("tab", { name: "All-Time" }));
    expect(onPeriodChange).toHaveBeenCalledWith("all-time");
    expect(screen.getAllByText(/148,500/).length).toBeGreaterThanOrEqual(1);

    // Search filter
    const search = screen.getByRole("searchbox", { name: /Search leaderboard/i });
    fireEvent.change(search, { target: { value: "sora" } });
    const rows = container.querySelectorAll('[data-slot="leaderboard-row"]');
    expect(rows).toHaveLength(1);
    expect(rows[0]).toHaveTextContent("Sora Minh");

    fireEvent.click(rows[0]);
    expect(onSelectEntry).toHaveBeenCalledWith(
      expect.objectContaining({ id: "ply-sora" }),
    );

    // Empty search result
    fireEvent.change(search, { target: { value: "nonexistent-hero" } });
    expect(screen.getByText("No matching heroes found.")).toBeInTheDocument();
  });

  it("renders Vietnamese locale", () => {
    render(
      <NibbleProvider>
        <PixelLeaderboard locale="vi" />
      </NibbleProvider>,
    );
    expect(screen.getByText("Bảng Xếp Hạng")).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Mọi thời đại" })).toBeInTheDocument();
    expect(screen.getByText("BẠN")).toBeInTheDocument();
  });
});

describe("PixelSaveSlots & GameMenuOverlay", () => {
  it("loads, creates a new save in empty slot, overwrites, and deletes with inline confirm", () => {
    const soundSpy = vi.spyOn(soundLib, "playPixelSound").mockReturnValue(true);
    const onLoad = vi.fn();
    const onSave = vi.fn();
    const onDelete = vi.fn();

    const { container } = render(
      <NibbleProvider defaultSoundEnabled>
        <PixelSaveSlots onLoad={onLoad} onSave={onSave} onDelete={onDelete} />
      </NibbleProvider>,
    );

    expect(DEFAULT_SAVE_SLOTS).toHaveLength(4);
    expect(container.querySelectorAll('[data-slot="save-slot-card"]')).toHaveLength(4);
    expect(container.querySelectorAll('[data-empty="true"]')).toHaveLength(1);

    // Load slot 1
    fireEvent.click(screen.getAllByRole("button", { name: "Load" })[0]);
    expect(onLoad).toHaveBeenCalledWith(expect.objectContaining({ id: "slot-1" }));
    expect(soundSpy).toHaveBeenCalledWith("confirm");

    // Create new save in empty slot 4
    fireEvent.click(screen.getByRole("button", { name: "New Save" }));
    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ id: "slot-4", empty: false }));
    expect(container.querySelectorAll('[data-empty="true"]')).toHaveLength(0);
    expect(soundSpy).toHaveBeenCalledWith("equip");

    // Delete slot 1 with inline confirm (cancel first, then confirm)
    fireEvent.click(screen.getAllByRole("button", { name: "Delete" })[0]);
    expect(screen.getByRole("button", { name: "Confirm" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onDelete).not.toHaveBeenCalled();

    fireEvent.click(screen.getAllByRole("button", { name: "Delete" })[0]);
    fireEvent.click(screen.getByRole("button", { name: "Confirm" }));
    expect(onDelete).toHaveBeenCalledWith(expect.objectContaining({ id: "slot-1" }));
    expect(container.querySelectorAll('[data-empty="true"]')).toHaveLength(1);
    expect(soundSpy).toHaveBeenCalledWith("error");
  });

  it("navigates GameMenuOverlay with keyboard arrows, Enter, and switches modes", () => {
    const onAction = vi.fn();
    const { rerender } = render(
      <NibbleProvider>
        <GameMenuOverlay mode="main" onAction={onAction} />
      </NibbleProvider>,
    );

    const menu = screen.getByRole("menu");
    expect(screen.getByText("PRESS START")).toBeInTheDocument();

    fireEvent.keyDown(menu, { key: "ArrowDown" });
    fireEvent.keyDown(menu, { key: "Enter" });
    expect(onAction).toHaveBeenCalledWith("continue");

    rerender(
      <NibbleProvider>
        <GameMenuOverlay mode="pause" onAction={onAction} />
      </NibbleProvider>,
    );
    expect(screen.getByText("PAUSED")).toBeInTheDocument();
    fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape" });
    expect(onAction).toHaveBeenCalledWith("resume");

    rerender(
      <NibbleProvider>
        <GameMenuOverlay mode="gameover" locale="vi" onAction={onAction} />
      </NibbleProvider>,
    );
    expect(screen.getByText("KẾT THÚC")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("menuitem", { name: /Chơi tiếp/i }));
    expect(onAction).toHaveBeenCalledWith("restart");
  });
});

describe("PixelArcade404", () => {
  it("draws initial frame synchronously, toggles play/pause/restart, calls onGoHome, and freezes off-screen", () => {
    const { ctx, spy } = installMockCanvasCtx();
    const io = installMockIntersectionObserver();
    const onGoHome = vi.fn();
    const onGameStateChange = vi.fn();

    const rafCallbacks: FrameRequestCallback[] = [];
    const rafSpy = vi
      .spyOn(window, "requestAnimationFrame")
      .mockImplementation((cb) => {
        rafCallbacks.push(cb);
        return rafCallbacks.length;
      });
    const cancelSpy = vi
      .spyOn(window, "cancelAnimationFrame")
      .mockImplementation(() => {});

    try {
      const { container } = render(
        <NibbleProvider>
          <PixelArcade404
            onGoHome={onGoHome}
            onGameStateChange={onGameStateChange}
          />
        </NibbleProvider>,
      );

      const root = container.querySelector('[data-slot="pixel-arcade-404"]')!;
      const canvas = container.querySelector("canvas")!;

      expect(root).toHaveAttribute("data-game-state", "idle");
      expect(canvas).toHaveAttribute("data-anim-active", "false");
      // Initial frame painted synchronously
      expect(spy).toHaveBeenCalled();
      expect((ctx.fillRect as ReturnType<typeof vi.fn>).mock.calls.length).toBeGreaterThan(20);

      // Start game while off-screen -> rAF remains frozen!
      fireEvent.click(screen.getByRole("button", { name: "Play" }));
      expect(root).toHaveAttribute("data-game-state", "playing");
      expect(onGameStateChange).toHaveBeenCalledWith("playing");
      expect(canvas).toHaveAttribute("data-anim-active", "false");
      expect(rafSpy).toHaveBeenCalledTimes(0);

      // Enter viewport -> rAF loop starts!
      act(() => {
        io.trigger(canvas, true);
      });
      expect(canvas).toHaveAttribute("data-anim-active", "true");
      expect(rafSpy).toHaveBeenCalled();

      // Leave viewport -> cancels rAF cleanly!
      act(() => {
        io.trigger(canvas, false);
      });
      expect(canvas).toHaveAttribute("data-anim-active", "false");
      expect(cancelSpy).toHaveBeenCalled();

      // Pause & Restart
      fireEvent.click(screen.getAllByRole("button", { name: "Pause" })[0]);
      expect(root).toHaveAttribute("data-game-state", "paused");

      fireEvent.click(screen.getByRole("button", { name: "Restart" }));
      expect(root).toHaveAttribute("data-game-state", "idle");

      // Mobile touch controls nudge paddle without error
      fireEvent.pointerDown(screen.getByRole("button", { name: "Move paddle left" }));
      fireEvent.pointerUp(screen.getByRole("button", { name: "Move paddle left" }));
      fireEvent.pointerDown(screen.getByRole("button", { name: "Move paddle right" }));
      fireEvent.pointerUp(screen.getByRole("button", { name: "Move paddle right" }));

      // Back to Home callback
      fireEvent.click(screen.getByRole("link", { name: "Back to Home" }));
      expect(onGoHome).toHaveBeenCalledTimes(1);
    } finally {
      io.restore();
    }
  });

  it("supports Vietnamese locale", () => {
    installMockCanvasCtx();
    render(
      <NibbleProvider>
        <PixelArcade404 locale="vi" />
      </NibbleProvider>,
    );
    expect(screen.getByText(/KHÔNG TÌM THẤY MÀN CHƠI/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Về trang chủ" })).toBeInTheDocument();
  });
});
