import fs from "node:fs";
import path from "node:path";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  PixelScenicCanvas,
  PixelScenicFooter,
} from "../blocks/pixel-scenic-footer";
import { NibbleProvider } from "../provider/NibbleProvider";

const BLOCK_PATH = path.resolve(__dirname, "../blocks/pixel-scenic-footer.tsx");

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

describe("PixelScenicFooter & PixelScenicCanvas", () => {
  it("declares a valid @registry block pragma with no cross-component imports or any types", () => {
    const source = fs.readFileSync(BLOCK_PATH, "utf8");
    const pragma = parseRegistryPragma(source);

    expect(pragma).not.toBeNull();
    expect(pragma?.name).toBe("pixel-scenic-footer");
    expect(pragma?.type).toBe("block");
    expect(pragma?.registryDependencies).toContain("nibble-provider");
    expect(pragma?.registryDependencies).toContain("pixel-icons");
    expect(source).not.toMatch(/from\s+["']\.\.\/components/);
    expect(source).not.toContain("lucide-react");
    expect(source).not.toMatch(/:\s*any\b/);
  });

  it.each([
    ["meadow-sky", "32bit", 480, 270],
    ["sakura-pagoda", "16bit", 288, 162],
    ["night-cottage", "8bit", 160, 90],
  ] as const)(
    "renders PixelScenicCanvas for %s at %s (%dx%d) safely in jsdom without 2D context",
    (variant, bitDepth, width, height) => {
      const { container } = render(
        <PixelScenicCanvas variant={variant} bitDepth={bitDepth} animated />,
      );

      const wrapper = container.querySelector(`[data-variant="${variant}"]`);
      expect(wrapper).toHaveAttribute("data-bit-depth", bitDepth);
      expect(wrapper).toHaveAttribute("data-animated", "true");

      const canvas = container.querySelector("canvas");
      expect(canvas).not.toBeNull();
      expect(canvas).toHaveAttribute("width", String(width));
      expect(canvas).toHaveAttribute("height", String(height));
      expect(canvas).toHaveStyle({ imageRendering: "pixelated" });
    },
  );

  it("renders sakura-pagoda defaults with editorial nav, newsletter, and social links", () => {
    render(
      <NibbleProvider>
        <PixelScenicFooter />
      </NibbleProvider>,
    );

    const footer = document.querySelector('[data-slot="pixel-scenic-footer"]');
    expect(footer).toHaveAttribute("data-variant", "sakura-pagoda");
    expect(footer).toHaveAttribute("data-bit-depth", "32bit");
    expect(screen.getByPlaceholderText("Enter your email")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Subscribe/i })).toBeInTheDocument();
    expect(screen.getByText("Stay In Touch")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Overview" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "GitHub" })).toBeInTheDocument();
  });

  it("renders meadow-sky with 3 footer link columns and hides newsletter by default", () => {
    render(<PixelScenicFooter variant="meadow-sky" />);

    expect(screen.getByText("Product")).toBeInTheDocument();
    expect(screen.getByText("Resources")).toBeInTheDocument();
    expect(screen.getByText("Company")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Terms of Service" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Privacy Policy" })).toBeInTheDocument();
    expect(screen.queryByPlaceholderText("Enter your email")).not.toBeInTheDocument();
  });

  it("renders night-cottage with localized Vietnamese copy", () => {
    render(<PixelScenicFooter variant="night-cottage" locale="vi" showNewsletter />);

    expect(screen.getByPlaceholderText("Nhập email của bạn")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Đăng ký/i })).toBeInTheDocument();
    expect(screen.getByText("Kết nối với chúng tôi")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Điều khoản dịch vụ" })).toBeInTheDocument();
  });

  it("validates email input and handles successful newsletter subscription", () => {
    const onSubscribe = vi.fn();
    render(
      <NibbleProvider>
        <PixelScenicFooter variant="sakura-pagoda" onSubscribe={onSubscribe} />
      </NibbleProvider>,
    );

    const input = screen.getByPlaceholderText("Enter your email");
    const submitBtn = screen.getByRole("button", { name: /Subscribe/i });

    fireEvent.change(input, { target: { value: "not-an-email" } });
    fireEvent.click(submitBtn);
    expect(screen.getByRole("alert")).toHaveTextContent(/valid email/i);
    expect(onSubscribe).not.toHaveBeenCalled();

    fireEvent.change(input, { target: { value: "  hello@nibble-ui.dev  " } });
    fireEvent.click(submitBtn);
    expect(onSubscribe).toHaveBeenCalledWith("hello@nibble-ui.dev");
    expect(screen.getByRole("button", { name: /Subscribed!/i })).toBeDisabled();
    expect(screen.getByRole("status")).toHaveTextContent(/Thanks for subscribing/i);
  });

  it("switches variants and bitDepth interactively when interactiveSwitcher is enabled", () => {
    const { container } = render(
      <NibbleProvider>
        <PixelScenicFooter variant="sakura-pagoda" bitDepth="32bit" interactiveSwitcher />
      </NibbleProvider>,
    );

    const footer = container.querySelector('[data-slot="pixel-scenic-footer"]');
    expect(footer).toHaveAttribute("data-variant", "sakura-pagoda");
    expect(footer).toHaveAttribute("data-bit-depth", "32bit");

    fireEvent.click(screen.getByRole("button", { name: "Meadow Sky" }));
    expect(footer).toHaveAttribute("data-variant", "meadow-sky");
    expect(screen.getByText("Product")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Night Cottage" }));
    expect(footer).toHaveAttribute("data-variant", "night-cottage");

    fireEvent.click(screen.getByRole("button", { name: "8-bit" }));
    expect(footer).toHaveAttribute("data-bit-depth", "8bit");
    expect(container.querySelector("canvas")).toHaveAttribute("width", "160");

    fireEvent.click(screen.getByRole("button", { name: "16-bit" }));
    expect(footer).toHaveAttribute("data-bit-depth", "16bit");
    expect(container.querySelector("canvas")).toHaveAttribute("width", "288");
  });

  it("respects animated={false} and cleans up animation frames on unmount", () => {
    const cancelSpy = vi.spyOn(window, "cancelAnimationFrame");
    const mockCtx = {
      imageSmoothingEnabled: true,
      clearRect: vi.fn(),
      drawImage: vi.fn(),
      createImageData: vi.fn((w: number, h: number) => ({
        data: new Uint8ClampedArray(w * h * 4),
      })),
      putImageData: vi.fn(),
      fillRect: vi.fn(),
      fillStyle: "",
    };
    const origGetContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = vi.fn(
      () => mockCtx,
    ) as unknown as typeof HTMLCanvasElement.prototype.getContext;

    try {
      const { rerender, unmount } = render(
        <PixelScenicCanvas variant="meadow-sky" bitDepth="8bit" animated={false} />,
      );
      expect(mockCtx.imageSmoothingEnabled).toBe(false);

      rerender(<PixelScenicCanvas variant="meadow-sky" bitDepth="8bit" animated />);
      unmount();
      expect(cancelSpy).toHaveBeenCalled();
    } finally {
      HTMLCanvasElement.prototype.getContext = origGetContext;
      cancelSpy.mockRestore();
    }
  });
});
