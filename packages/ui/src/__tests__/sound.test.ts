import { afterEach, describe, expect, it, vi } from "vitest";
import { playPixelSound, resetPixelSoundContext } from "../lib/sound";

describe("playPixelSound", () => {
  afterEach(() => {
    resetPixelSoundContext();
    vi.unstubAllGlobals();
  });

  it("returns false safely when AudioContext is unavailable (SSR / jsdom)", () => {
    expect(() => playPixelSound("click")).not.toThrow();
    expect(playPixelSound("click")).toBe(false);
    expect(playPixelSound("confirm")).toBe(false);
    expect(playPixelSound("toggle")).toBe(false);
    expect(playPixelSound("error")).toBe(false);
    expect(playPixelSound("blip")).toBe(false);
  });

  it("synthesizes tones when AudioContext is available", () => {
    const start = vi.fn();
    const stop = vi.fn();
    const connect = vi.fn();
    const setValueAtTime = vi.fn();
    const linearRampToValueAtTime = vi.fn();
    const exponentialRampToValueAtTime = vi.fn();

    class MockAudioContext {
      currentTime = 0;
      state = "running";
      destination = {};
      createOscillator() {
        return {
          type: "square",
          frequency: { setValueAtTime, linearRampToValueAtTime },
          connect,
          start,
          stop,
        };
      }
      createGain() {
        return {
          gain: { setValueAtTime, exponentialRampToValueAtTime },
          connect,
        };
      }
      resume() {
        return Promise.resolve();
      }
      close() {
        return Promise.resolve();
      }
    }

    vi.stubGlobal("AudioContext", MockAudioContext);

    expect(playPixelSound("confirm")).toBe(true);
    expect(start).toHaveBeenCalledTimes(2);
    expect(stop).toHaveBeenCalledTimes(2);
  });
});
