/**
 * @registry
 * name="pixel-player"
 * type="block"
 * title="Pixel Player"
 * description="Winamp-inspired 8-bit chiptune mini player with LED/LCD readout, animated pixel bar visualizer, seek/volume controls, track list, and real Web Audio synthesis."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider,pixel-icons"
 */

import * as React from "react";
import { cn } from "../lib/cn";
import { CHIPTUNE_TRACKS, createChiptunePlayer } from "../lib/sound";
import type { ChiptunePlayerState, ChiptuneTrack } from "../lib/types";
import { usePixelSound } from "../provider/NibbleProvider";
import {
  ChevronRightIcon,
  PauseIcon,
  PlayIcon,
  SparklesIcon,
  VolumeOffIcon,
  VolumeOnIcon,
} from "../icons";

export interface PixelPlayerProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  tracks?: readonly ChiptuneTrack[];
  defaultTrackIndex?: number;
  autoPlay?: boolean;
  bars?: number;
  showTrackList?: boolean;
  defaultVolume?: number;
  title?: string;
  onTrackChange?: (track: ChiptuneTrack, index: number) => void;
  className?: string;
}

function formatTime(seconds: number): string {
  const safe = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

/**
 * Multi-era Winamp / 8-bit chiptune mini player with animated pixel bar visualizer.
 */
export function PixelPlayer({
  tracks = CHIPTUNE_TRACKS,
  defaultTrackIndex = 0,
  autoPlay = false,
  bars = 12,
  showTrackList = true,
  defaultVolume = 0.65,
  title = "PIXEL PLAYER",
  onTrackChange,
  className,
  ...rest
}: PixelPlayerProps) {
  const { playSound } = usePixelSound();
  const safeTracks = tracks.length > 0 ? tracks : CHIPTUNE_TRACKS;
  const barCount = Math.max(4, Math.min(32, Math.round(bars)));

  const onTrackChangeRef = React.useRef(onTrackChange);
  onTrackChangeRef.current = onTrackChange;

  const lastNotifiedTrackRef = React.useRef<number>(
    Math.max(0, Math.min(safeTracks.length - 1, Math.round(defaultTrackIndex))),
  );
  const prevVolumeRef = React.useRef<number>(defaultVolume > 0 ? defaultVolume : 0.65);

  const playerRef = React.useRef<ReturnType<typeof createChiptunePlayer> | null>(null);

  const [state, setState] = React.useState<ChiptunePlayerState>(() => {
    const idx = Math.max(0, Math.min(safeTracks.length - 1, Math.round(defaultTrackIndex)));
    const initialTrack = safeTracks[idx] ?? safeTracks[0];
    return {
      trackIndex: idx,
      track: initialTrack,
      playing: false,
      currentTime: 0,
      duration: initialTrack.durationSec,
      volume: Math.max(0, Math.min(1, defaultVolume)),
      levels: Array.from({ length: barCount }, (_, i) =>
        Number((0.12 + ((i * 3) % 5) * 0.03).toFixed(2)),
      ),
    };
  });

  const tracksKey = safeTracks.map((t) => t.id).join("|");
  const tracksRef = React.useRef(safeTracks);
  tracksRef.current = safeTracks;

  React.useEffect(() => {
    const player = createChiptunePlayer({
      tracks: [...tracksRef.current],
      initialTrackIndex: defaultTrackIndex,
      volume: defaultVolume,
      bars: barCount,
      loop: true,
    });
    playerRef.current = player;
    setState(player.getState());

    const unsubscribe = player.subscribe((nextState) => {
      setState(nextState);
      if (nextState.trackIndex !== lastNotifiedTrackRef.current) {
        lastNotifiedTrackRef.current = nextState.trackIndex;
        onTrackChangeRef.current?.(nextState.track, nextState.trackIndex);
      }
    });

    if (autoPlay) {
      player.play();
    }

    return () => {
      unsubscribe();
      player.destroy();
      playerRef.current = null;
    };
  }, [tracksKey, defaultTrackIndex, defaultVolume, barCount, autoPlay]);

  const handleTogglePlay = () => {
    playerRef.current?.toggle();
  };

  const handlePrev = () => {
    playSound("click");
    playerRef.current?.prev();
  };

  const handleNext = () => {
    playSound("click");
    playerRef.current?.next();
  };

  const handleSelectTrack = (index: number) => {
    playSound("click");
    playerRef.current?.setTrack(index, true);
  };

  const handleSeek = (event: React.ChangeEvent<HTMLInputElement>) => {
    const nextTime = Number(event.target.value);
    playerRef.current?.seek(nextTime);
  };

  const handleVolumeChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const nextVolume = Number(event.target.value);
    if (nextVolume > 0) {
      prevVolumeRef.current = nextVolume;
    }
    playerRef.current?.setVolume(nextVolume);
  };

  const handleToggleMute = () => {
    playSound("toggle");
    if (state.volume > 0) {
      prevVolumeRef.current = state.volume;
      playerRef.current?.setVolume(0);
    } else {
      playerRef.current?.setVolume(prevVolumeRef.current || 0.65);
    }
  };

  const progressPct =
    state.duration > 0 ? Math.min(100, (state.currentTime / state.duration) * 100) : 0;

  return (
    <div
      data-nibble-block="pixel-player"
      data-playing={state.playing ? "true" : "false"}
      data-track-id={state.track.id}
      role="region"
      aria-label={title}
      className={cn(
        "nb-frame flex w-full max-w-md flex-col overflow-hidden bg-[var(--nb-surface)] text-[var(--nb-fg)]",
        className,
      )}
      {...rest}
    >
      {/* Titlebar */}
      <div className="nb-titlebar min-h-[2.125rem] select-none">
        <div className="flex min-w-0 items-center gap-2">
          <SparklesIcon size={14} className="shrink-0" />
          <span className="truncate text-xs tracking-wider uppercase">{title}</span>
        </div>
        <div className="flex shrink-0 items-center gap-2 text-[11px] nb-font-mono">
          <span
            data-slot="status-badge"
            className={cn(
              "inline-flex items-center gap-1 border border-current px-1.5 py-0.5 leading-none font-bold",
              state.playing && "nb-blink-low",
            )}
          >
            {state.playing ? "PLAY" : "PAUSE"}
          </span>
          <span className="tabular-nums opacity-90">
            {state.trackIndex + 1}/{safeTracks.length}
          </span>
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-col gap-3 p-3">
        {/* LCD Readout + Visualizer */}
        <div className="nb-inset flex flex-col gap-2.5 bg-[var(--nb-surface-alt)] p-2.5">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <div
                data-slot="track-title"
                className="nb-font-display truncate text-sm font-bold leading-tight text-[var(--nb-fg)]"
              >
                {state.track.title}
              </div>
              <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-[var(--nb-muted)]">
                <span className="truncate">{state.track.artist}</span>
                <span
                  data-slot="track-bpm"
                  className="border border-[var(--nb-border)] bg-[var(--nb-surface)] px-1 py-0.2 nb-font-mono text-[10px] font-bold text-[var(--nb-fg)]"
                >
                  {state.track.bpm} BPM
                </span>
              </div>
            </div>
            <div
              data-slot="time-readout"
              className="nb-font-mono shrink-0 text-right text-xs font-bold tabular-nums text-[var(--nb-accent)]"
            >
              <div>{formatTime(state.currentTime)}</div>
              <div className="text-[10px] font-normal text-[var(--nb-muted)]">
                / {formatTime(state.duration)}
              </div>
            </div>
          </div>

          {/* Pixel Bar Visualizer */}
          <div
            data-slot="visualizer"
            aria-hidden="true"
            className="flex h-14 items-end gap-1 border-[length:var(--nb-border-width)] border-[var(--nb-border)] bg-[var(--nb-bg)] p-1.5"
          >
            {state.levels.slice(0, barCount).map((level, idx) => {
              const clamped = Math.max(0.1, Math.min(1, level));
              const heightPct = Math.round(clamped * 100);
              return (
                <div
                  key={idx}
                  data-slot="visualizer-bar"
                  data-level={clamped.toFixed(2)}
                  className={cn(
                    "nb-pixel-eq-bar flex-1 transition-[height] duration-75",
                    !state.playing && "opacity-45",
                  )}
                  style={{ height: `${heightPct}%` }}
                />
              );
            })}
          </div>
        </div>

        {/* Seek Bar */}
        <div className="flex flex-col gap-1">
          <div className="relative h-2.5 w-full border-[length:var(--nb-border-width)] border-[var(--nb-border)] bg-[var(--nb-surface-alt)]">
            <div
              className="h-full bg-[var(--nb-accent)] transition-[width] duration-75"
              style={{ width: `${progressPct}%` }}
              aria-hidden="true"
            />
            <input
              type="range"
              aria-label="Seek position"
              min={0}
              max={state.duration}
              step={0.1}
              value={Math.min(state.currentTime, state.duration)}
              onChange={handleSeek}
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            />
          </div>
        </div>

        {/* Controls + Volume */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              aria-label="Previous track"
              title="Previous"
              onClick={handlePrev}
              className="nb-surface nb-interactive inline-flex h-8 w-8 items-center justify-center bg-[var(--nb-surface-alt)] text-[var(--nb-fg)]"
            >
              <ChevronRightIcon size={14} className="rotate-180" />
            </button>
            <button
              type="button"
              aria-label={state.playing ? "Pause" : "Play"}
              aria-pressed={state.playing}
              title={state.playing ? "Pause" : "Play"}
              onClick={handleTogglePlay}
              className="nb-surface nb-interactive inline-flex h-9 min-w-[5.25rem] items-center justify-center gap-1.5 bg-[var(--nb-accent)] px-3 text-xs font-bold uppercase tracking-wider nb-font-display text-[var(--nb-accent-fg)]"
            >
              {state.playing ? (
                <>
                  <PauseIcon size={13} />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <PlayIcon size={13} />
                  <span>Play</span>
                </>
              )}
            </button>
            <button
              type="button"
              aria-label="Next track"
              title="Next"
              onClick={handleNext}
              className="nb-surface nb-interactive inline-flex h-8 w-8 items-center justify-center bg-[var(--nb-surface-alt)] text-[var(--nb-fg)]"
            >
              <ChevronRightIcon size={14} />
            </button>
          </div>

          {/* Volume */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              aria-label={state.volume > 0 ? "Mute" : "Unmute"}
              aria-pressed={state.volume === 0}
              onClick={handleToggleMute}
              className="nb-surface nb-interactive inline-flex h-7 w-7 items-center justify-center bg-[var(--nb-surface-alt)] text-[var(--nb-fg)]"
            >
              {state.volume > 0 ? <VolumeOnIcon size={13} /> : <VolumeOffIcon size={13} />}
            </button>
            <input
              type="range"
              aria-label="Volume"
              min={0}
              max={1}
              step={0.05}
              value={state.volume}
              onChange={handleVolumeChange}
              className="h-2 w-20 cursor-pointer accent-[var(--nb-accent)]"
            />
            <span className="nb-font-mono w-7 text-right text-[10px] tabular-nums text-[var(--nb-muted)]">
              {Math.round(state.volume * 100)}
            </span>
          </div>
        </div>

        {/* Track List */}
        {showTrackList && (
          <div
            data-slot="track-list"
            role="list"
            aria-label="Playlist"
            className="nb-inset flex flex-col divide-y divide-[var(--nb-border)]/25 bg-[var(--nb-bg)]"
          >
            {safeTracks.map((track, idx) => {
              const active = idx === state.trackIndex;
              return (
                <button
                  key={track.id}
                  type="button"
                  role="listitem"
                  data-slot="track-item"
                  data-active={active ? "true" : "false"}
                  aria-current={active ? "true" : undefined}
                  onClick={() => handleSelectTrack(idx)}
                  className={cn(
                    "flex w-full items-center justify-between gap-2 px-2.5 py-1.5 text-left text-xs transition-colors",
                    active
                      ? "bg-[var(--nb-accent)] font-bold text-[var(--nb-accent-fg)]"
                      : "text-[var(--nb-fg)] hover:bg-[var(--nb-surface-alt)]",
                  )}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="nb-font-mono w-4 shrink-0 text-[10px] tabular-nums opacity-75">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span className="truncate nb-font-display">{track.title}</span>
                  </span>
                  <span className="nb-font-mono shrink-0 text-[10px] tabular-nums opacity-85">
                    {formatTime(track.durationSec)}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
