import fs from "node:fs";
import path from "node:path";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  PixelScenicCanvas,
  PixelScenicFooter,
  type PixelScenicVariant,
} from "../blocks/pixel-scenic-footer";
import { NibbleProvider } from "../provider/NibbleProvider";

const BLOCK_PATH = path.resolve(__dirname, "../blocks/pixel-scenic-footer.tsx");

const ALL_VARIANTS: readonly PixelScenicVariant[] = [
  "meadow-sky",
  "sakura-pagoda",
  "night-cottage",
  "sakura-canal",
  "koi-terrarium",
  "autumn-bridge",
  "alpine-aurora",
  "lantern-harbor",
];

const NEW_VARIANTS: readonly {
  variant: PixelScenicVariant;
  labelEn: string;
  labelVi: string;
}[] = [
  { variant: "sakura-canal", labelEn: "Sakura Canal", labelVi: "Kênh Hoa Đào" },
  { variant: "koi-terrarium", labelEn: "Koi Terrarium", labelVi: "Ao Cá Terrarium" },
  { variant: "autumn-bridge", labelEn: "Autumn Bridge", labelVi: "Cầu Lá Đỏ" },
  { variant: "alpine-aurora", labelEn: "Alpine Aurora", labelVi: "Cực Quang Bắc Âu" },
  { variant: "lantern-harbor", labelEn: "Lantern Harbor", labelVi: "Bến Đèn Lồng" },
];

const BIT_DEPTHS = [
  ["8bit", 160, 90],
  ["16bit", 288, 162],
  ["32bit", 480, 270],
  ["64bit", 640, 360],
] as const;

function createMockCanvasContext() {
  const gradientStub = {
    addColorStop: vi.fn(),
  };
  return {
    imageSmoothingEnabled: true,
    globalAlpha: 1,
    fillStyle: "",
    strokeStyle: "",
    lineWidth: 1,
    clearRect: vi.fn(),
    drawImage: vi.fn(),
    createImageData: vi.fn((w: number, h: number) => ({
      data: new Uint8ClampedArray(w * h * 4),
    })),
    putImageData: vi.fn(),
    fillRect: vi.fn(),
    beginPath: vi.fn(),
    closePath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    arc: vi.fn(),
    ellipse: vi.fn(),
    rect: vi.fn(),
    clip: vi.fn(),
    fill: vi.fn(),
    stroke: vi.fn(),
    save: vi.fn(),
    restore: vi.fn(),
    translate: vi.fn(),
    rotate: vi.fn(),
    createLinearGradient: vi.fn(() => gradientStub),
  };
}

describe("Phase 16 — PixelScenicFooter (8 presets)", () => {
  it("documents all 8 presets inside @registry JSDoc with clean imports and no any types", () => {
    const source = fs.readFileSync(BLOCK_PATH, "utf8");
    const match = source.match(/\/\*\*[\s\S]*?@registry([\s\S]*?)\*\//);
    expect(match).not.toBeNull();
    const pragmaText = match?.[1] ?? "";
    expect(pragmaText).toContain("eight curated presets");
    for (const v of ALL_VARIANTS) {
      expect(pragmaText).toContain(v);
    }
    expect(source).not.toMatch(/from\s+["']\.\.\/components/);
    expect(source).not.toContain("lucide-react");
    expect(source).not.toMatch(/:\s*any\b/);
  });

  it.each(NEW_VARIANTS)(
    "renders PixelScenicCanvas safely in jsdom (no 2D context) for $variant across all 4 bit depths",
    ({ variant }) => {
      for (const [depth, w, h] of BIT_DEPTHS) {
        const { container, unmount } = render(
          <PixelScenicCanvas variant={variant} bitDepth={depth} animated={false} />,
        );
        const wrapper = container.querySelector(`[data-variant="${variant}"]`);
        expect(wrapper).toHaveAttribute("data-bit-depth", depth);
        const canvas = container.querySelector("canvas");
        expect(canvas).not.toBeNull();
        expect(canvas).toHaveAttribute("width", String(w));
        expect(canvas).toHaveAttribute("height", String(h));
        expect(canvas).toHaveStyle({ imageRendering: "pixelated" });
        unmount();
      }
    },
  );

  it.each(ALL_VARIANTS)(
    "draws procedural buffer and animated frame cleanly for %s with mocked 2D context at 64bit",
    (variant) => {
      const mockCtx = createMockCanvasContext();
      const origGetContext = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = vi.fn(
        () => mockCtx,
      ) as unknown as typeof HTMLCanvasElement.prototype.getContext;

      try {
        const { unmount } = render(
          <PixelScenicCanvas variant={variant} bitDepth="64bit" animated={false} />,
        );
        expect(mockCtx.putImageData).toHaveBeenCalled();
        expect(mockCtx.clearRect).toHaveBeenCalledWith(0, 0, 640, 360);
        unmount();
      } finally {
        HTMLCanvasElement.prototype.getContext = origGetContext;
      }
    },
  );

  it("renders all 8 variant buttons in English interactiveSwitcher and switches across the 5 new presets", () => {
    const { container } = render(
      <NibbleProvider>
        <PixelScenicFooter variant="sakura-canal" bitDepth="64bit" interactiveSwitcher />
      </NibbleProvider>,
    );

    const footer = container.querySelector('[data-slot="pixel-scenic-footer"]');
    expect(footer).toHaveAttribute("data-variant", "sakura-canal");
    expect(footer).toHaveAttribute("data-bit-depth", "64bit");
    expect(container.querySelector("canvas")).toHaveAttribute("width", "640");
    expect(container.querySelector("canvas")).toHaveAttribute("height", "360");

    // All 8 switcher buttons should be present
    const expectedLabels = [
      "Meadow Sky",
      "Sakura Pagoda",
      "Night Temple",
      "Sakura Canal",
      "Koi Terrarium",
      "Autumn Bridge",
      "Alpine Aurora",
      "Lantern Harbor",
    ];
    for (const label of expectedLabels) {
      expect(screen.getByRole("button", { name: label })).toBeInTheDocument();
    }

    // Cycle through every new preset
    for (const { variant, labelEn } of NEW_VARIANTS) {
      const btn = screen.getByRole("button", { name: labelEn });
      fireEvent.click(btn);
      expect(footer).toHaveAttribute("data-variant", variant);
      expect(btn).toHaveAttribute("aria-pressed", "true");
    }

    // Switch back to 16-bit and verify canvas resolution updates
    fireEvent.click(screen.getByRole("button", { name: "16-bit" }));
    expect(footer).toHaveAttribute("data-bit-depth", "16bit");
    expect(container.querySelector("canvas")).toHaveAttribute("width", "288");
  });

  it("renders Vietnamese labels for all 5 new presets and supports newsletter submission", () => {
    const onSubscribe = vi.fn();
    render(
      <NibbleProvider>
        <PixelScenicFooter
          variant="sakura-canal"
          locale="vi"
          interactiveSwitcher
          onSubscribe={onSubscribe}
        />
      </NibbleProvider>,
    );

    for (const { labelVi } of NEW_VARIANTS) {
      expect(screen.getByRole("button", { name: labelVi })).toBeInTheDocument();
    }

    // Newsletter is enabled by default on new presets
    const input = screen.getByPlaceholderText("Nhập email của bạn");
    fireEvent.change(input, { target: { value: "art@nibble-ui.dev" } });
    fireEvent.click(screen.getByRole("button", { name: /Đăng ký/i }));

    expect(onSubscribe).toHaveBeenCalledWith("art@nibble-ui.dev");
    expect(screen.getByRole("button", { name: /Đã đăng ký!/i })).toBeDisabled();
    expect(screen.getByRole("status")).toHaveTextContent(/Cảm ơn bạn/i);
  });

  it.each(NEW_VARIANTS)(
    "respects showNewsletter={false} override on $variant",
    ({ variant }) => {
      render(
        <NibbleProvider>
          <PixelScenicFooter variant={variant} showNewsletter={false} />
        </NibbleProvider>,
      );

      expect(screen.queryByPlaceholderText("Enter your email")).not.toBeInTheDocument();
      expect(screen.getByText("Stay In Touch")).toBeInTheDocument();
    },
  );
});
