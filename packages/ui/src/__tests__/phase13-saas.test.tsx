import fs from "node:fs";
import path from "node:path";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { PixelAuthCard } from "../blocks/pixel-auth-card";
import {
  DEFAULT_FEATURE_BENTO,
  DEFAULT_TESTIMONIALS,
  PixelFeatureBento,
  PixelTestimonialWall,
} from "../blocks/pixel-marketing-showcase";
import {
  DEFAULT_PRICING_TIERS,
  PixelPricingTable,
} from "../blocks/pixel-pricing-table";
import { SpeechBubble } from "../blocks/pixel-speech-bubble";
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

function renderWithProvider(ui: React.ReactElement) {
  return render(
    <NibbleProvider defaultTheme="8bit" defaultMode="light">
      {ui}
    </NibbleProvider>,
  );
}

describe("Phase 13C @registry pragmas and isolation invariants", () => {
  it.each([
    { file: "pixel-pricing-table.tsx", name: "pixel-pricing-table" },
    { file: "pixel-auth-card.tsx", name: "pixel-auth-card" },
    { file: "pixel-marketing-showcase.tsx", name: "pixel-marketing-showcase" },
  ])(
    "$file has valid @registry pragma and zero external icon/component dependencies",
    ({ file, name }) => {
      const content = fs.readFileSync(path.join(BLOCKS_DIR, file), "utf8");
      const pragma = parseRegistryPragma(content);

      expect(pragma).not.toBeNull();
      expect(pragma?.name).toBe(name);
      expect(pragma?.type).toBe("block");
      expect(pragma?.title).toBeTruthy();
      expect(pragma?.description).toBeTruthy();
      expect(pragma?.dependencies).toBe("clsx,tailwind-merge");
      expect(pragma?.registryDependencies).toBe("nibble-styles,nibble-provider");
      expect(content).not.toMatch(/from\s+["']\.\.\/components/);
      expect(content).not.toContain("lucide-react");
    },
  );
});

describe("PixelPricingTable", () => {
  it("renders default Indie/Studio/Guild tiers, toggles yearly billing, and selects a tier", () => {
    const onCycleChange = vi.fn();
    const onSelectTier = vi.fn();

    expect(DEFAULT_PRICING_TIERS.map((t) => t.name)).toEqual([
      "Indie",
      "Studio",
      "Guild",
    ]);

    const { container } = renderWithProvider(
      <PixelPricingTable
        title="Plans"
        onBillingCycleChange={onCycleChange}
        onSelectTier={onSelectTier}
      />,
    );

    const studioCard = container.querySelector('[data-tier-id="studio"]')!;
    expect(studioCard).toHaveAttribute("data-popular", "true");
    expect(within(studioCard as HTMLElement).getByText("POPULAR")).toBeInTheDocument();
    expect(
      within(studioCard as HTMLElement).getByText("$20"),
    ).toBeInTheDocument();

    const savingsBadge = container.querySelector(
      '[data-slot="pricing-savings-badge"]',
    )!;
    expect(savingsBadge).toHaveAttribute("data-active", "false");
    expect(savingsBadge.textContent).toContain("-20%");

    // Switch to yearly billing
    fireEvent.click(container.querySelector('[data-slot="pricing-cycle-yearly"]')!);
    expect(onCycleChange).toHaveBeenCalledWith("yearly");
    expect(savingsBadge).toHaveAttribute("data-active", "true");
    expect(
      within(studioCard as HTMLElement).getByText("$16"),
    ).toBeInTheDocument();

    // Select Studio tier
    const studioCta = studioCard.querySelector('[data-slot="pricing-tier-cta"]')!;
    fireEvent.click(studioCta);
    expect(onSelectTier).toHaveBeenCalledWith(
      expect.objectContaining({ id: "studio", name: "Studio" }),
      "yearly",
    );
    expect(studioCard).toHaveAttribute("data-selected", "true");
    expect(studioCta).toHaveAttribute("aria-pressed", "true");
    expect(
      container.querySelector('[data-slot="pricing-selected-banner"]')?.textContent,
    ).toContain("Selected Studio (Yearly)");
  });

  it("supports Vietnamese localization", () => {
    renderWithProvider(<PixelPricingTable locale="vi" defaultBillingCycle="yearly" />);

    expect(screen.getByText("Theo tháng")).toBeInTheDocument();
    expect(screen.getByText("Theo năm")).toBeInTheDocument();
    expect(screen.getByText("PHỔ BIẾN")).toBeInTheDocument();
    expect(screen.getByText("Bắt đầu miễn phí")).toBeInTheDocument();
  });
});

describe("PixelAuthCard", () => {
  it("validates email format and password length on Sign In", () => {
    const onSubmitAuth = vi.fn();
    renderWithProvider(<PixelAuthCard onSubmitAuth={onSubmitAuth} />);

    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "not-an-email" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "short" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Sign In" }));
    expect(onSubmitAuth).not.toHaveBeenCalled();
    expect(
      screen.getByText("Please enter a valid email address."),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Password must be at least 8 characters."),
    ).toBeInTheDocument();
  });

  it("toggles password visibility, remembers me, fires OAuth, and submits valid Sign In", () => {
    const onSubmitAuth = vi.fn();
    const onOAuthClick = vi.fn();

    renderWithProvider(
      <PixelAuthCard
        onSubmitAuth={onSubmitAuth}
        onOAuthClick={onOAuthClick}
      />,
    );

    const passwordInput = screen.getByLabelText("Password") as HTMLInputElement;
    expect(passwordInput.type).toBe("password");
    fireEvent.click(screen.getByLabelText("Show password"));
    expect(passwordInput.type).toBe("text");
    fireEvent.click(screen.getByLabelText("Hide password"));
    expect(passwordInput.type).toBe("password");

    // OAuth buttons
    fireEvent.click(screen.getByRole("button", { name: "GitHub" }));
    fireEvent.click(screen.getByRole("button", { name: "Passkey" }));
    expect(onOAuthClick).toHaveBeenNthCalledWith(1, "github");
    expect(onOAuthClick).toHaveBeenNthCalledWith(2, "passkey");

    // Valid Sign In
    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "hello@pixelcraft.dev" },
    });
    fireEvent.change(passwordInput, { target: { value: "secret1234" } });
    fireEvent.click(screen.getByLabelText("Remember me"));
    fireEvent.click(screen.getByRole("button", { name: "Sign In" }));

    expect(onSubmitAuth).toHaveBeenCalledWith({
      mode: "signin",
      email: "hello@pixelcraft.dev",
      password: "secret1234",
      rememberMe: true,
    });
    expect(screen.getByText("Signed in!")).toBeInTheDocument();
  });

  it("validates confirm password mismatch on Sign Up and handles Password Reset in VI", () => {
    const onSubmitAuth = vi.fn();
    renderWithProvider(
      <PixelAuthCard locale="vi" onSubmitAuth={onSubmitAuth} />,
    );

    // Switch to Sign Up tab
    fireEvent.click(screen.getByRole("tab", { name: "Đăng ký" }));
    fireEvent.change(screen.getByLabelText("Email", { exact: false }), {
      target: { value: "dev@pixelcraft.dev" },
    });
    fireEvent.change(screen.getByLabelText("Mật khẩu"), {
      target: { value: "pixelpass99" },
    });
    fireEvent.change(screen.getByLabelText("Xác nhận mật khẩu"), {
      target: { value: "mismatch99" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Tạo tài khoản" }));
    expect(onSubmitAuth).not.toHaveBeenCalled();
    expect(
      screen.getByText("Mật khẩu xác nhận không khớp."),
    ).toBeInTheDocument();

    // Fix confirm password and submit
    fireEvent.change(screen.getByLabelText("Xác nhận mật khẩu"), {
      target: { value: "pixelpass99" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Tạo tài khoản" }));
    expect(onSubmitAuth).toHaveBeenCalledWith(
      expect.objectContaining({
        mode: "signup",
        email: "dev@pixelcraft.dev",
        password: "pixelpass99",
      }),
    );
    expect(screen.getByText("Tạo tài khoản thành công!")).toBeInTheDocument();

    // Switch to Password Reset
    fireEvent.click(screen.getByRole("tab", { name: "Khôi phục" }));
    fireEvent.change(screen.getByLabelText("Email", { exact: false }), {
      target: { value: "reset@pixelcraft.dev" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Gửi liên kết đặt lại" }));
    expect(onSubmitAuth).toHaveBeenCalledWith({
      mode: "reset",
      email: "reset@pixelcraft.dev",
    });
    expect(screen.getByText("Đã gửi liên kết!")).toBeInTheDocument();
  });
});

describe("PixelFeatureBento", () => {
  it("renders asymmetric bento spans, metrics, and supports clickable cards", () => {
    const onSelectItem = vi.fn();
    const { container } = renderWithProvider(
      <PixelFeatureBento
        title="Features"
        onSelectItem={onSelectItem}
        selectedId="runtime-speed"
      />,
    );

    const cards = container.querySelectorAll('[data-slot="bento-card"]');
    expect(cards.length).toBe(DEFAULT_FEATURE_BENTO.length);
    expect(screen.getByText("100+")).toBeInTheDocument();
    expect(screen.getByText("64-BIT")).toBeInTheDocument();
    expect(screen.getByText("0ms")).toBeInTheDocument();

    const speedCard = container.querySelector('[data-item-id="runtime-speed"]')!;
    expect(speedCard).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(speedCard);
    expect(onSelectItem).toHaveBeenCalledWith(
      expect.objectContaining({ id: "runtime-speed", metric: "0ms" }),
    );
  });

  it("renders Vietnamese copy when locale is vi", () => {
    renderWithProvider(<PixelFeatureBento locale="vi" />);
    expect(screen.getByText("Bộ Component Đa Thời Kỳ Đồng Nhất")).toBeInTheDocument();
    expect(screen.getByText("Hiệu năng")).toBeInTheDocument();
  });
});

describe("PixelTestimonialWall", () => {
  it("renders verified badges, 5-star labels, and filters by tag and minimum rating", () => {
    const { container } = renderWithProvider(
      <PixelTestimonialWall title="Reviews" />,
    );

    expect(
      container.querySelectorAll('[data-slot="testimonial-card"]').length,
    ).toBe(DEFAULT_TESTIMONIALS.length);
    expect(screen.getAllByText("VERIFIED").length).toBeGreaterThan(0);

    // Filter to 5-star only
    fireEvent.click(container.querySelector('[data-slot="testimonial-rating-5"]')!);
    const fiveStarCards = container.querySelectorAll(
      '[data-slot="testimonial-card"]',
    );
    expect(fiveStarCards.length).toBe(4);
    fiveStarCards.forEach((card) => {
      expect(card).toHaveAttribute("data-rating", "5");
    });

    // Filter to SaaS tag (only 4-star review exists) -> clean empty state
    fireEvent.click(container.querySelector('[data-slot="testimonial-tag-saas"]')!);
    expect(container.querySelector('[data-slot="testimonial-empty"]')).toBeInTheDocument();

    // Reset filters restores all cards
    fireEvent.click(screen.getByRole("button", { name: "Reset filters" }));
    expect(
      container.querySelectorAll('[data-slot="testimonial-card"]').length,
    ).toBe(DEFAULT_TESTIMONIALS.length);
  });

  it("supports Vietnamese labels", () => {
    renderWithProvider(<PixelTestimonialWall locale="vi" />);
    expect(screen.getByText("Tất cả")).toBeInTheDocument();
    expect(screen.getByText("Chỉ 5★")).toBeInTheDocument();
    expect(screen.getAllByText("XÁC THỰC").length).toBeGreaterThan(0);
  });
});

describe("SpeechBubble outgoing tail breathing room polish", () => {
  it("adds right breathing room on outgoing bubbles without affecting incoming", () => {
    const { container } = renderWithProvider(
      <div>
        <SpeechBubble variant="incoming">Hi there</SpeechBubble>
        <SpeechBubble variant="outgoing">Hello back</SpeechBubble>
      </div>,
    );

    const incoming = container.querySelector('[data-variant="incoming"]')!;
    const outgoing = container.querySelector('[data-variant="outgoing"]')!;

    expect(outgoing.className).toContain("pr-2");
    expect(incoming.className).not.toContain("pr-2");
  });
});
