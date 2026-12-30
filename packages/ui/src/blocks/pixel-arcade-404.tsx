/**
 * @registry
 * name="pixel-arcade-404"
 * type="block"
 * title="Pixel Arcade 404"
 * description="Playable 8-bit Brick Breaker mini-game inside a retro 404 screen with mobile controls and viewport auto-freeze."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider"
 */

import * as React from "react";
import { cn } from "../lib/cn";
import { useViewportAnimation } from "../lib/use-viewport-animation";
import { usePixelSound } from "../provider/NibbleProvider";

/* -------------------------------------------------------------------------- */
/* Public Types                                                               */
/* -------------------------------------------------------------------------- */

export type Arcade404State = "idle" | "playing" | "paused" | "won" | "gameover";
export type Arcade404Locale = "en" | "vi";

export interface PixelArcade404Props {
  /** Destination href for the Back to Home button. */
  homeHref?: string;
  /** Optional click handler for Back to Home. */
  onGoHome?: () => void;
  /** Optional callback fired whenever the score updates. */
  onScoreChange?: (score: number, bestScore: number) => void;
  /** Optional callback fired when game state transitions. */
  onGameStateChange?: (state: Arcade404State) => void;
  /** UI language (`en | vi`, default `en`). */
  locale?: Arcade404Locale;
  /** Optional className for the root container. */
  className?: string;
}

/* -------------------------------------------------------------------------- */
/* Game Constants (Logical 320×200 Arcade Canvas)                             */
/* -------------------------------------------------------------------------- */

const CANVAS_W = 320;
const CANVAS_H = 200;
const BRICK_ROWS = 4;
const BRICK_COLS = 8;
const BRICK_GAP = 4;
const BRICK_OFFSET_X = 16;
const BRICK_OFFSET_Y = 22;
const BRICK_W = (CANVAS_W - BRICK_OFFSET_X * 2 - BRICK_GAP * (BRICK_COLS - 1)) / BRICK_COLS;
const BRICK_H = 10;

const PADDLE_W = 54;
const PADDLE_H = 7;
const PADDLE_Y = CANVAS_H - 18;
const PADDLE_SPEED = 190;

const BALL_SIZE = 5;
const BALL_SPEED_X = 105;
const BALL_SPEED_Y = -125;

const ROW_COLORS = ["#ef4444", "#f97316", "#facc15", "#22c55e"] as const;
const BEST_SCORE_STORAGE_KEY = "nibble-arcade-404-best";

interface Brick {
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
  alive: boolean;
}

interface GameSim {
  paddleX: number;
  ballX: number;
  ballY: number;
  vx: number;
  vy: number;
  bricks: Brick[];
  score: number;
  lives: number;
  state: Arcade404State;
}

function createBricks(): Brick[] {
  const list: Brick[] = [];
  for (let r = 0; r < BRICK_ROWS; r++) {
    for (let c = 0; c < BRICK_COLS; c++) {
      list.push({
        x: BRICK_OFFSET_X + c * (BRICK_W + BRICK_GAP),
        y: BRICK_OFFSET_Y + r * (BRICK_H + BRICK_GAP),
        w: BRICK_W,
        h: BRICK_H,
        color: ROW_COLORS[r % ROW_COLORS.length],
        alive: true,
      });
    }
  }
  return list;
}

function createInitialSim(): GameSim {
  const paddleX = (CANVAS_W - PADDLE_W) / 2;
  return {
    paddleX,
    ballX: CANVAS_W / 2 - BALL_SIZE / 2,
    ballY: PADDLE_Y - BALL_SIZE - 2,
    vx: BALL_SPEED_X,
    vy: BALL_SPEED_Y,
    bricks: createBricks(),
    score: 0,
    lives: 3,
    state: "idle",
  };
}

function readBestScore(): number {
  if (typeof window === "undefined") return 0;
  try {
    const raw = window.localStorage.getItem(BEST_SCORE_STORAGE_KEY);
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : 0;
  } catch {
    return 0;
  }
}

function writeBestScore(value: number): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(BEST_SCORE_STORAGE_KEY, String(value));
  } catch {
    // Ignore storage restrictions
  }
}

/* -------------------------------------------------------------------------- */
/* Bilingual Copy                                                             */
/* -------------------------------------------------------------------------- */

const COPY = {
  en: {
    code: "404",
    stageLost: "STAGE NOT FOUND",
    subtitle: "The route you requested fell off the map. Break some bricks while you're here!",
    score: "SCORE",
    best: "BEST",
    lives: "LIVES",
    play: "Play",
    pause: "Pause",
    resume: "Resume",
    launch: "Launch",
    restart: "Restart",
    backHome: "Back to Home",
    leftAria: "Move paddle left",
    rightAria: "Move paddle right",
    canvasAria: "Playable 8-bit Brick Breaker mini-game",
    overlayIdle: "PRESS PLAY OR LAUNCH",
    overlayPaused: "PAUSED",
    overlayWon: "STAGE CLEAR!",
    overlayGameOver: "GAME OVER",
    controlsHint: "Mouse/Touch drag or ←/→ (A/D) · Space to Play/Pause",
  },
  vi: {
    code: "404",
    stageLost: "KHÔNG TÌM THẤY MÀN CHƠI",
    subtitle: "Đường dẫn bạn tìm đã rơi khỏi bản đồ. Phá vài viên gạch thư giãn nhé!",
    score: "ĐIỂM",
    best: "KỶ LỤC",
    lives: "MẠNG",
    play: "Chơi",
    pause: "Tạm dừng",
    resume: "Tiếp tục",
    launch: "Bắn bóng",
    restart: "Chơi lại",
    backHome: "Về trang chủ",
    leftAria: "Di chuyển thanh trượt sang trái",
    rightAria: "Di chuyển thanh trượt sang phải",
    canvasAria: "Trò chơi phá gạch 8-bit có thể chơi trực tiếp",
    overlayIdle: "NHẤN CHƠI HOẶC BẮN BÓNG",
    overlayPaused: "TẠM DỪNG",
    overlayWon: "PHÁ ĐẢO MÀN CHƠI!",
    overlayGameOver: "KẾT THÚC",
    controlsHint: "Rê chuột/chạm hoặc ←/→ (A/D) · Phím Space để Chơi/Tạm dừng",
  },
} as const;

/* -------------------------------------------------------------------------- */
/* Pixel Heart Icon                                                           */
/* -------------------------------------------------------------------------- */

function PixelHeart({ filled }: { filled: boolean }) {
  return (
    <svg
      viewBox="0 0 8 7"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className="h-3.5 w-4 shrink-0 nb-pixelated"
    >
      <path
        d="M1 0h2v1h2V0h2v1h1v3H7v1H6v1H5v1H3V6H2V5H1V4H0V1h1V0z"
        fill={filled ? "#ef4444" : "var(--nb-muted)"}
        opacity={filled ? 1 : 0.35}
      />
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* Main Component                                                             */
/* -------------------------------------------------------------------------- */

export function PixelArcade404({
  homeHref = "/",
  onGoHome,
  onScoreChange,
  onGameStateChange,
  locale = "en",
  className,
}: PixelArcade404Props) {
  const t = COPY[locale];
  const { playSound } = usePixelSound();

  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const simRef = React.useRef<GameSim>(createInitialSim());
  const keysRef = React.useRef<{ left: boolean; right: boolean }>({
    left: false,
    right: false,
  });

  const [gameState, setGameState] = React.useState<Arcade404State>("idle");
  const [score, setScore] = React.useState(0);
  const [bestScore, setBestScore] = React.useState<number>(() => readBestScore());
  const [lives, setLives] = React.useState(3);
  const bestScoreRef = React.useRef(bestScore);
  bestScoreRef.current = bestScore;

  // Smart viewport & tab freeze — auto pauses rAF off-screen or hidden tab
  const { isActive } = useViewportAnimation(canvasRef, {
    enabled: gameState === "playing",
    targetFps: 60,
    markAttribute: true,
  });

  const setSimState = React.useCallback(
    (next: Arcade404State) => {
      simRef.current.state = next;
      setGameState(next);
      onGameStateChange?.(next);
    },
    [onGameStateChange],
  );

  const drawFrame = React.useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const sim = simRef.current;
    ctx.imageSmoothingEnabled = false;

    // Arcade CRT background
    ctx.fillStyle = "#11101d";
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // Subtle pixel grid scanlines
    ctx.fillStyle = "rgba(255,255,255,0.03)";
    for (let y = 0; y < CANVAS_H; y += 4) {
      ctx.fillRect(0, y, CANVAS_W, 1);
    }

    // Playfield inner border
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 2;
    ctx.strokeRect(2, 2, CANVAS_W - 4, CANVAS_H - 4);

    // Bricks
    for (const b of sim.bricks) {
      if (!b.alive) continue;
      ctx.fillStyle = b.color;
      ctx.fillRect(Math.round(b.x), Math.round(b.y), Math.round(b.w), Math.round(b.h));
      // Top bevel highlight
      ctx.fillStyle = "rgba(255,255,255,0.35)";
      ctx.fillRect(Math.round(b.x), Math.round(b.y), Math.round(b.w), 2);
      // Bottom shade
      ctx.fillStyle = "rgba(0,0,0,0.28)";
      ctx.fillRect(Math.round(b.x), Math.round(b.y + b.h - 2), Math.round(b.w), 2);
    }

    // Paddle
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(Math.round(sim.paddleX), PADDLE_Y, PADDLE_W, PADDLE_H);
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(Math.round(sim.paddleX) + 4, PADDLE_Y + 2, PADDLE_W - 8, 3);

    // Ball
    ctx.fillStyle = "#facc15";
    ctx.fillRect(Math.round(sim.ballX), Math.round(sim.ballY), BALL_SIZE, BALL_SIZE);
  }, []);

  // Paint initial frame synchronously on mount
  React.useEffect(() => {
    drawFrame();
  }, [drawFrame]);

  const handleRestart = React.useCallback(() => {
    simRef.current = createInitialSim();
    setScore(0);
    setLives(3);
    setSimState("idle");
    drawFrame();
    playSound("blip");
  }, [drawFrame, playSound, setSimState]);

  const handleLaunchOrToggle = React.useCallback(() => {
    const s = simRef.current.state;
    if (s === "won" || s === "gameover") {
      simRef.current = createInitialSim();
      setScore(0);
      setLives(3);
      setSimState("playing");
      playSound("confirm");
      return;
    }
    if (s === "idle" || s === "paused") {
      setSimState("playing");
      playSound("confirm");
    } else {
      setSimState("paused");
      playSound("blip");
    }
  }, [playSound, setSimState]);

  // Animation loop — runs ONLY when playing AND viewport+tab active
  React.useEffect(() => {
    if (!isActive || gameState !== "playing") return;

    let rafId: number | null = null;
    let lastTs: number | null = null;

    const step = (ts: number) => {
      const dt = lastTs === null ? 0 : Math.min(0.05, Math.max(0, (ts - lastTs) / 1000));
      lastTs = ts;

      const sim = simRef.current;

      // Keyboard / touch paddle movement
      const dir = (keysRef.current.right ? 1 : 0) - (keysRef.current.left ? 1 : 0);
      if (dir !== 0) {
        sim.paddleX = Math.max(
          4,
          Math.min(CANVAS_W - PADDLE_W - 4, sim.paddleX + dir * PADDLE_SPEED * dt),
        );
      }

      // Advance ball
      sim.ballX += sim.vx * dt;
      sim.ballY += sim.vy * dt;

      // Wall bounce
      if (sim.ballX <= 4) {
        sim.ballX = 4;
        sim.vx = Math.abs(sim.vx);
        playSound("click");
      } else if (sim.ballX + BALL_SIZE >= CANVAS_W - 4) {
        sim.ballX = CANVAS_W - 4 - BALL_SIZE;
        sim.vx = -Math.abs(sim.vx);
        playSound("click");
      }
      if (sim.ballY <= 4) {
        sim.ballY = 4;
        sim.vy = Math.abs(sim.vy);
        playSound("click");
      }

      // Paddle bounce
      if (
        sim.vy > 0 &&
        sim.ballY + BALL_SIZE >= PADDLE_Y &&
        sim.ballY <= PADDLE_Y + PADDLE_H &&
        sim.ballX + BALL_SIZE >= sim.paddleX &&
        sim.ballX <= sim.paddleX + PADDLE_W
      ) {
        const hitPos = (sim.ballX + BALL_SIZE / 2 - sim.paddleX) / PADDLE_W - 0.5;
        sim.vx = hitPos * 230;
        sim.vy = -Math.abs(sim.vy);
        sim.ballY = PADDLE_Y - BALL_SIZE;
        playSound("click");
      }

      // Brick collisions
      for (const b of sim.bricks) {
        if (!b.alive) continue;
        if (
          sim.ballX + BALL_SIZE >= b.x &&
          sim.ballX <= b.x + b.w &&
          sim.ballY + BALL_SIZE >= b.y &&
          sim.ballY <= b.y + b.h
        ) {
          b.alive = false;
          sim.vy = -sim.vy;
          sim.score += 100;
          setScore(sim.score);
          const nextBest = Math.max(bestScoreRef.current, sim.score);
          if (nextBest > bestScoreRef.current) {
            bestScoreRef.current = nextBest;
            setBestScore(nextBest);
            writeBestScore(nextBest);
          }
          onScoreChange?.(sim.score, nextBest);
          playSound("blip");
          break;
        }
      }

      if (sim.bricks.every((b) => !b.alive)) {
        drawFrame();
        setSimState("won");
        playSound("levelup");
        return;
      }

      // Missed ball (bottom boundary)
      if (sim.ballY > CANVAS_H) {
        sim.lives -= 1;
        setLives(sim.lives);
        if (sim.lives <= 0) {
          drawFrame();
          setSimState("gameover");
          playSound("error");
          return;
        }
        sim.ballX = sim.paddleX + PADDLE_W / 2 - BALL_SIZE / 2;
        sim.ballY = PADDLE_Y - BALL_SIZE - 2;
        sim.vx = BALL_SPEED_X;
        sim.vy = BALL_SPEED_Y;
        playSound("error");
      }

      drawFrame();
      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [isActive, gameState, drawFrame, onScoreChange, playSound, setSimState]);

  // Keyboard listener
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        keysRef.current.left = true;
        if (simRef.current.state === "idle") {
          simRef.current.paddleX = Math.max(4, simRef.current.paddleX - 16);
          simRef.current.ballX = simRef.current.paddleX + PADDLE_W / 2 - BALL_SIZE / 2;
          drawFrame();
        }
      } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        keysRef.current.right = true;
        if (simRef.current.state === "idle") {
          simRef.current.paddleX = Math.min(CANVAS_W - PADDLE_W - 4, simRef.current.paddleX + 16);
          simRef.current.ballX = simRef.current.paddleX + PADDLE_W / 2 - BALL_SIZE / 2;
          drawFrame();
        }
      } else if (e.key === " ") {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "BUTTON") return;
        e.preventDefault();
        handleLaunchOrToggle();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        keysRef.current.left = false;
      } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        keysRef.current.right = false;
      }
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [drawFrame, handleLaunchOrToggle]);

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0) return;
    const relX = ((e.clientX - rect.left) / rect.width) * CANVAS_W;
    simRef.current.paddleX = Math.max(
      4,
      Math.min(CANVAS_W - PADDLE_W - 4, relX - PADDLE_W / 2),
    );
    if (simRef.current.state === "idle") {
      simRef.current.ballX = simRef.current.paddleX + PADDLE_W / 2 - BALL_SIZE / 2;
    }
    drawFrame();
  };

  const nudgePaddle = (dir: -1 | 1) => {
    simRef.current.paddleX = Math.max(
      4,
      Math.min(CANVAS_W - PADDLE_W - 4, simRef.current.paddleX + dir * 20),
    );
    if (simRef.current.state === "idle") {
      simRef.current.ballX = simRef.current.paddleX + PADDLE_W / 2 - BALL_SIZE / 2;
    }
    drawFrame();
  };

  const overlayLabel =
    gameState === "idle"
      ? t.overlayIdle
      : gameState === "paused"
        ? t.overlayPaused
        : gameState === "won"
          ? t.overlayWon
          : gameState === "gameover"
            ? t.overlayGameOver
            : null;

  return (
    <section
      data-slot="pixel-arcade-404"
      data-game-state={gameState}
      className={cn(
        "nb-frame w-full min-w-0 max-w-2xl overflow-hidden bg-[var(--nb-surface)] p-3 text-[var(--nb-fg)] sm:p-5",
        className,
      )}
    >
      {/* 404 Cabinet Header */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] pb-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-baseline gap-2">
            <span className="nb-font-display text-2xl font-bold leading-none text-[var(--nb-accent)] sm:text-3xl">
              {t.code}
            </span>
            <span className="nb-font-display text-sm font-bold tracking-wide sm:text-base">
              · {t.stageLost}
            </span>
          </div>
          <p className="nb-font-mono mt-1 text-[11px] leading-snug text-[var(--nb-muted)]">
            {t.subtitle}
          </p>
        </div>

        <a
          href={homeHref}
          onClick={(e) => {
            if (onGoHome) {
              e.preventDefault();
              onGoHome();
            }
          }}
          className="nb-interactive nb-font-mono shrink-0 border-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-3 py-1.5 text-[11px] font-bold uppercase text-[var(--nb-fg)]"
        >
          {t.backHome}
        </a>
      </div>

      {/* HUD Bar */}
      <div className="nb-inset mb-2.5 flex flex-wrap items-center justify-between gap-2 bg-[var(--nb-bg)] px-2.5 py-2 nb-font-mono text-[11px] font-bold tabular-nums">
        <div className="flex flex-wrap items-center gap-3">
          <span data-slot="arcade-score">
            {t.score}: <span className="text-[var(--nb-accent)]">{score}</span>
          </span>
          <span data-slot="arcade-best">
            {t.best}: {bestScore}
          </span>
          <span className="inline-flex items-center gap-1" aria-label={`${t.lives}: ${lives}`}>
            {t.lives}:
            {[0, 1, 2].map((idx) => (
              <PixelHeart key={idx} filled={idx < lives} />
            ))}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleLaunchOrToggle}
            className="nb-interactive border-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] bg-[var(--nb-accent)] px-2.5 py-1 text-[10px] font-bold uppercase text-[var(--nb-accent-fg)]"
          >
            {gameState === "playing"
              ? t.pause
              : gameState === "paused"
                ? t.resume
                : t.play}
          </button>
          <button
            type="button"
            onClick={handleRestart}
            className="nb-interactive border-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-2.5 py-1 text-[10px] font-bold uppercase text-[var(--nb-fg)]"
          >
            {t.restart}
          </button>
        </div>
      </div>

      {/* Canvas Playfield */}
      <div className="relative mx-auto w-full overflow-hidden border-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] bg-[var(--nb-screen-bg)]">
        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          aria-label={t.canvasAria}
          onPointerMove={handlePointerMove}
          onPointerDown={handlePointerMove}
          className="block aspect-[320/200] w-full cursor-crosshair touch-none nb-pixelated"
          style={{ imageRendering: "pixelated" }}
        />

        {overlayLabel && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-[var(--nb-screen-bg)]/55 px-3 text-center">
            <span className="nb-font-display border-2 border-[var(--nb-screen-amber)] bg-[var(--nb-screen-bg)]/90 px-3 py-1 text-sm font-bold tracking-widest text-[var(--nb-screen-amber)] sm:text-base">
              {overlayLabel}
            </span>
          </div>
        )}
      </div>

      {/* Mobile Touch Controls */}
      <div className="mt-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            aria-label={t.leftAria}
            onPointerDown={() => {
              keysRef.current.left = true;
              nudgePaddle(-1);
            }}
            onPointerUp={() => {
              keysRef.current.left = false;
            }}
            onPointerLeave={() => {
              keysRef.current.left = false;
            }}
            onPointerCancel={() => {
              keysRef.current.left = false;
            }}
            className="nb-interactive nb-font-mono flex h-10 w-12 items-center justify-center border-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] bg-[var(--nb-surface-alt)] text-sm font-bold select-none"
          >
            ◀
          </button>
          <button
            type="button"
            aria-label={t.rightAria}
            onPointerDown={() => {
              keysRef.current.right = true;
              nudgePaddle(1);
            }}
            onPointerUp={() => {
              keysRef.current.right = false;
            }}
            onPointerLeave={() => {
              keysRef.current.right = false;
            }}
            onPointerCancel={() => {
              keysRef.current.right = false;
            }}
            className="nb-interactive nb-font-mono flex h-10 w-12 items-center justify-center border-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] bg-[var(--nb-surface-alt)] text-sm font-bold select-none"
          >
            ▶
          </button>
        </div>

        <button
          type="button"
          onClick={handleLaunchOrToggle}
          className="nb-interactive nb-font-mono h-10 border-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] bg-[var(--nb-accent)] px-4 text-xs font-bold uppercase text-[var(--nb-accent-fg)]"
        >
          {gameState === "playing" ? t.pause : t.launch}
        </button>
      </div>

      <p className="nb-font-mono mt-2 text-center text-[10px] text-[var(--nb-muted)]">
        {t.controlsHint}
      </p>
    </section>
  );
}
