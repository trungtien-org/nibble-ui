import * as React from "react";
import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  DEFAULT_VIEWPORT_ROOT_MARGIN,
  observeCanvasVisibility,
  shouldAnimateTab,
  startViewportRafLoop,
  useViewportAnimation,
} from "../lib/use-viewport-animation";
import { PixelStamp } from "../blocks/pixel-stamp";
import { PixelVfxStudio } from "../blocks/pixel-vfx";

type IOEntryLike = Pick<IntersectionObserverEntry, "isIntersecting" | "target">;

interface MockIOController {
  lastMargin: string | undefined;
  observed: Set<Element>;
  disconnected: boolean;
  trigger: (target: Element, isIntersecting: boolean) => void;
  restore: () => void;
}

function installMockIntersectionObserver(): MockIOController {
  const original = globalThis.IntersectionObserver;
  const observed = new Set<Element>();
  let callbackRef: IntersectionObserverCallback | null = null;
  let lastMargin: string | undefined;
  let disconnected = false;

  class MockIntersectionObserver {
    constructor(cb: IntersectionObserverCallback, options?: IntersectionObserverInit) {
      callbackRef = cb;
      lastMargin = options?.rootMargin;
    }

    observe(el: Element) {
      observed.add(el);
    }

    unobserve(el: Element) {
      observed.delete(el);
    }

    disconnect() {
      disconnected = true;
      observed.clear();
    }

    takeRecords(): IntersectionObserverEntry[] {
      return [];
    }
  }

  Object.defineProperty(globalThis, "IntersectionObserver", {
    configurable: true,
    writable: true,
    value: MockIntersectionObserver,
  });

  return {
    get lastMargin() {
      return lastMargin;
    },
    observed,
    get disconnected() {
      return disconnected;
    },
    trigger(target: Element, isIntersecting: boolean) {
      if (!callbackRef) return;
      const entry = { target, isIntersecting } as IOEntryLike as IntersectionObserverEntry;
      callbackRef([entry], {} as IntersectionObserver);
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

function setDocumentHidden(hidden: boolean) {
  Object.defineProperty(document, "hidden", {
    configurable: true,
    value: hidden,
  });
  document.dispatchEvent(new Event("visibilitychange"));
}

function installMockRaf() {
  let nextId = 1;
  const callbacks = new Map<number, FrameRequestCallback>();
  const cancelSpy = vi.fn((id: number) => {
    callbacks.delete(id);
  });
  const rafSpy = vi.fn((cb: FrameRequestCallback) => {
    const id = nextId++;
    callbacks.set(id, cb);
    return id;
  });

  const origRaf = window.requestAnimationFrame;
  const origCancel = window.cancelAnimationFrame;
  window.requestAnimationFrame = rafSpy;
  window.cancelAnimationFrame = cancelSpy;

  return {
    rafSpy,
    cancelSpy,
    pendingCount: () => callbacks.size,
    flushFrame(ts: number) {
      const batch = Array.from(callbacks.values());
      callbacks.clear();
      for (const cb of batch) cb(ts);
    },
    restore() {
      window.requestAnimationFrame = origRaf;
      window.cancelAnimationFrame = origCancel;
    },
  };
}

function HookProbe({
  enabled = true,
  targetFps = 24,
}: {
  enabled?: boolean;
  targetFps?: number;
}) {
  const ref = React.useRef<HTMLDivElement | null>(null);
  const { isVisible, isTabVisible, isActive, frameIntervalMs } = useViewportAnimation(ref, {
    enabled,
    targetFps,
  });
  return (
    <div
      ref={ref}
      data-testid="probe"
      data-visible={String(isVisible)}
      data-tab-visible={String(isTabVisible)}
      data-active={String(isActive)}
      data-interval={String(Math.round(frameIntervalMs))}
    />
  );
}

describe("Phase 11 perf freeze — viewport & tab animation control", () => {
  afterEach(() => {
    setDocumentHidden(false);
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("falls back to visible = true when IntersectionObserver is undefined (SSR/jsdom)", () => {
    const original = globalThis.IntersectionObserver;
    Object.defineProperty(globalThis, "IntersectionObserver", {
      configurable: true,
      writable: true,
      value: undefined,
    });

    try {
      const el = document.createElement("canvas");
      const seen: boolean[] = [];
      const stop = observeCanvasVisibility(el, (v) => seen.push(v));
      expect(seen).toEqual([true]);
      expect(shouldAnimateTab()).toBe(true);
      stop();

      render(<HookProbe targetFps={24} />);
      const probe = screen.getByTestId("probe");
      expect(probe.getAttribute("data-visible")).toBe("true");
      expect(probe.getAttribute("data-tab-visible")).toBe("true");
      expect(probe.getAttribute("data-active")).toBe("true");
      expect(probe.getAttribute("data-anim-active")).toBe("true");
      expect(probe.getAttribute("data-interval")).toBe("42");
    } finally {
      Object.defineProperty(globalThis, "IntersectionObserver", {
        configurable: true,
        writable: true,
        value: original,
      });
    }
  });

  it("paints initial frame synchronously and freezes rAF while off-screen", () => {
    const io = installMockIntersectionObserver();
    const raf = installMockRaf();
    const el = document.createElement("canvas");
    const onFrame = vi.fn();

    try {
      const stop = startViewportRafLoop({
        element: el,
        enabled: true,
        targetFps: 24,
        initialTime: 2.4,
        onFrame,
      });

      expect(io.lastMargin).toBe(DEFAULT_VIEWPORT_ROOT_MARGIN);
      expect(onFrame).toHaveBeenCalledTimes(1);
      expect(onFrame.mock.calls[0]?.[0]).toBe(2.4);
      expect(raf.rafSpy).toHaveBeenCalledTimes(0);
      expect(el.getAttribute("data-anim-active")).toBe("false");

      // Enter viewport -> starts rAF
      io.trigger(el, true);
      expect(el.getAttribute("data-anim-active")).toBe("true");
      expect(raf.pendingCount()).toBe(1);

      raf.flushFrame(100);
      expect(onFrame).toHaveBeenCalledTimes(2);
      expect(raf.pendingCount()).toBe(1);

      // Leave viewport -> cancels rAF immediately (0% CPU)
      io.trigger(el, false);
      expect(el.getAttribute("data-anim-active")).toBe("false");
      expect(raf.cancelSpy).toHaveBeenCalledTimes(1);
      expect(raf.pendingCount()).toBe(0);

      // Re-enter viewport -> resumes smoothly
      io.trigger(el, true);
      expect(el.getAttribute("data-anim-active")).toBe("true");
      expect(raf.pendingCount()).toBe(1);

      stop();
      expect(io.disconnected).toBe(true);
      expect(el.getAttribute("data-anim-active")).toBe("false");
      expect(raf.pendingCount()).toBe(0);
    } finally {
      io.restore();
      raf.restore();
    }
  });

  it("pauses on document.hidden = true and resumes when tab becomes visible again", () => {
    const io = installMockIntersectionObserver();
    const raf = installMockRaf();
    const el = document.createElement("canvas");
    const onFrame = vi.fn();

    try {
      const stop = startViewportRafLoop({
        element: el,
        enabled: true,
        targetFps: 24,
        onFrame,
      });

      io.trigger(el, true);
      expect(el.getAttribute("data-anim-active")).toBe("true");
      expect(raf.pendingCount()).toBe(1);

      setDocumentHidden(true);
      expect(el.getAttribute("data-anim-active")).toBe("false");
      expect(raf.pendingCount()).toBe(0);
      expect(raf.cancelSpy).toHaveBeenCalledTimes(1);

      setDocumentHidden(false);
      expect(el.getAttribute("data-anim-active")).toBe("true");
      expect(raf.pendingCount()).toBe(1);

      stop();
    } finally {
      io.restore();
      raf.restore();
    }
  });

  it("throttles frame callbacks to targetFps (15fps, 20fps, 24fps)", () => {
    // On a 60Hz rAF clock (16.67ms ticks), strict interval throttling produces:
    // - 15fps (66.67ms -> every 4th tick) => 15 draws/s
    // - 20fps (50.00ms -> every 3rd tick) => 20 draws/s
    // - 24fps (41.67ms -> every 3rd tick) => 20 draws/s (smooth uniform cadence, <= 24fps)
    const cases: Array<{ targetFps: number; expectedMinDraws: number; expectedMaxDraws: number }> = [
      { targetFps: 15, expectedMinDraws: 14, expectedMaxDraws: 16 },
      { targetFps: 20, expectedMinDraws: 19, expectedMaxDraws: 21 },
      { targetFps: 24, expectedMinDraws: 19, expectedMaxDraws: 25 },
    ];

    for (const { targetFps, expectedMinDraws, expectedMaxDraws } of cases) {
      const io = installMockIntersectionObserver();
      const raf = installMockRaf();
      const el = document.createElement("canvas");
      const onFrame = vi.fn();

      try {
        const stop = startViewportRafLoop({
          element: el,
          enabled: true,
          targetFps,
          onFrame,
        });
        io.trigger(el, true);

        // Simulate 1 second of 60Hz ticks (60 frames × 16.666ms)
        onFrame.mockClear();
        for (let i = 0; i < 60; i++) {
          raf.flushFrame(i * (1000 / 60));
        }

        expect(onFrame.mock.calls.length).toBeGreaterThanOrEqual(expectedMinDraws);
        expect(onFrame.mock.calls.length).toBeLessThanOrEqual(expectedMaxDraws);
        stop();
      } finally {
        io.restore();
        raf.restore();
      }
    }
  });

  it("does not animate when enabled=false while still painting the initial frame", () => {
    const io = installMockIntersectionObserver();
    const raf = installMockRaf();
    const el = document.createElement("canvas");
    const onFrame = vi.fn();

    try {
      const stop = startViewportRafLoop({
        element: el,
        enabled: false,
        initialTime: 1.4,
        onFrame,
      });

      expect(onFrame).toHaveBeenCalledTimes(1);
      expect(onFrame.mock.calls[0]?.[0]).toBe(1.4);
      expect(raf.rafSpy).toHaveBeenCalledTimes(0);
      expect(el.getAttribute("data-anim-active")).toBe("false");
      stop();
    } finally {
      io.restore();
      raf.restore();
    }
  });

  it("reflects IntersectionObserver & visibilitychange in useViewportAnimation hook", () => {
    const io = installMockIntersectionObserver();
    try {
      render(<HookProbe targetFps={15} />);
      const probe = screen.getByTestId("probe");
      expect(probe.getAttribute("data-active")).toBe("false");
      expect(probe.getAttribute("data-anim-active")).toBe("false");

      act(() => {
        io.trigger(probe, true);
      });
      expect(probe.getAttribute("data-visible")).toBe("true");
      expect(probe.getAttribute("data-active")).toBe("true");
      expect(probe.getAttribute("data-anim-active")).toBe("true");

      act(() => {
        setDocumentHidden(true);
      });
      expect(probe.getAttribute("data-tab-visible")).toBe("false");
      expect(probe.getAttribute("data-active")).toBe("false");
      expect(probe.getAttribute("data-anim-active")).toBe("false");

      act(() => {
        setDocumentHidden(false);
        io.trigger(probe, false);
      });
      expect(probe.getAttribute("data-active")).toBe("false");
    } finally {
      io.restore();
    }
  });

  describe("block integrations", () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    it("PixelStamp freezes off-screen and resumes on viewport entry", () => {
      const io = installMockIntersectionObserver();
      const raf = installMockRaf();
      const getContextSpy = vi
        .spyOn(HTMLCanvasElement.prototype, "getContext")
        .mockReturnValue({
          clearRect: vi.fn(),
          putImageData: vi.fn(),
          drawImage: vi.fn(),
          save: vi.fn(),
          restore: vi.fn(),
          translate: vi.fn(),
          scale: vi.fn(),
          createImageData: (w: number, h: number) => ({
            width: w,
            height: h,
            data: new Uint8ClampedArray(w * h * 4),
          }),
          fillRect: vi.fn(),
          imageSmoothingEnabled: false,
        } as unknown as CanvasRenderingContext2D);
      try {
        const { container } = render(<PixelStamp stamp="radiant-sun" animated />);
        const canvas = container.querySelector("canvas");
        expect(canvas).not.toBeNull();
        expect(canvas?.getAttribute("data-anim-active")).toBe("false");
        expect(raf.pendingCount()).toBe(0);

        act(() => {
          io.trigger(canvas!, true);
        });
        expect(canvas?.getAttribute("data-anim-active")).toBe("true");
        expect(raf.pendingCount()).toBe(1);

        act(() => {
          io.trigger(canvas!, false);
        });
        expect(canvas?.getAttribute("data-anim-active")).toBe("false");
        expect(raf.pendingCount()).toBe(0);
      } finally {
        getContextSpy.mockRestore();
        io.restore();
        raf.restore();
      }
    });

    it("PixelVfxStudio stops its playback interval when off-screen", () => {
      const io = installMockIntersectionObserver();
      try {
        const { container } = render(<PixelVfxStudio autoPlay defaultFps={12} />);
        const root = container.querySelector('[data-slot="pixel-vfx-studio"]');
        expect(root).not.toBeNull();
        expect(root?.getAttribute("data-anim-active")).toBe("false");

        const initialText = root?.textContent ?? "";
        act(() => {
          vi.advanceTimersByTime(500);
        });
        expect(root?.textContent).toBe(initialText);

        act(() => {
          io.trigger(root!, true);
        });
        expect(root?.getAttribute("data-anim-active")).toBe("true");

        act(() => {
          vi.advanceTimersByTime(260);
        });
        // Frame counter advances once active
        expect(root?.textContent).not.toBe(initialText);
      } finally {
        io.restore();
      }
    });
  });
});
