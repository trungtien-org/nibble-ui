import * as React from "react";
import {
  AspectRatio,
  Badge,
  Button,
  buttonVariants,
  Carousel,
  CarouselContent,
  CarouselDots,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Divider,
  Drawer,
  DrawerBackdrop,
  DrawerBody,
  DrawerClose,
  DrawerDescription,
  DrawerFooter,
  DrawerHandle,
  DrawerHeader,
  DrawerPopup,
  DrawerPortal,
  DrawerTitle,
  DrawerTrigger,
  ExecutionTrace,
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  MessageAttachment,
  MessageScroller,
  PixelExportPanel,
  PixelFullChat,
  PixelMarker,
  PixelPalettePicker,
  PixelProjectChecklist,
  PixelPromptLibrary,
  PixelQuestionnaire,
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
  ScrollArea,
  SearchIcon,
  SparklesIcon,
  SpeechBubble,
  type ExecutionTraceStep,
  type MessageAttachmentItem,
  type PixelExportFormat,
  type PixelExportScale,
  type PixelPalettePresetId,
  type PixelPaletteSpriteId,
  type PixelPromptCategory,
  type QuestionnaireMode,
  type SpeechBubbleReaction,
} from "nibble-ui";
import { useI18n } from "../i18n";
import type { DemoRenderResult } from "./ComponentDemo";

function DemoSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: readonly string[];
  onChange: (next: string) => void;
}) {
  return (
    <label className="inline-flex items-center gap-2 font-medium text-[var(--nb-fg)]">
      <span className="text-[var(--nb-muted)]">{label}:</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="nb-inset h-8 cursor-pointer px-2 text-xs font-bold"
      >
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    </label>
  );
}

export function usePhase12Demo(name: string): DemoRenderResult {
  const { locale } = useI18n();
  const isVi = locale === "vi";
  const lang = isVi ? "vi" : "en";

  // resizable
  const [resizeDir, setResizeDir] = React.useState<"horizontal" | "vertical">("horizontal");
  const [layoutInfo, setLayoutInfo] = React.useState<number[]>([42, 58]);

  // carousel
  const [carouselLoop, setCarouselLoop] = React.useState(true);

  // drawer
  const [drawerOpen, setDrawerOpen] = React.useState(false);

  // hover-card
  const [hoverSide, setHoverSide] = React.useState<"top" | "bottom">("bottom");

  // collapsible
  const [collapsibleOpen, setCollapsibleOpen] = React.useState(true);

  // input-group
  const [igSize, setIgSize] = React.useState<"sm" | "md" | "lg">("md");
  const [igInvalid, setIgInvalid] = React.useState(false);
  const [igCopied, setIgCopied] = React.useState(false);

  // layout-primitives
  const [markerTone, setMarkerTone] = React.useState<
    "accent" | "success" | "warning" | "danger" | "info"
  >("accent");
  const [dividerVariant, setDividerVariant] = React.useState<
    "solid" | "dashed" | "dotted" | "pixel"
  >("pixel");

  // pixel-palette-picker
  const [palettePreset, setPalettePreset] =
    React.useState<PixelPalettePresetId>("sakura-dusk");
  const [paletteSprite, setPaletteSprite] =
    React.useState<PixelPaletteSpriteId>("slime-hero");

  // pixel-export-panel
  const [exportFormat, setExportFormat] = React.useState<PixelExportFormat>("png");
  const [exportScale, setExportScale] = React.useState<PixelExportScale>(4);

  // pixel-prompt-library
  const [promptCategory, setPromptCategory] = React.useState<
    "all" | PixelPromptCategory
  >("all");

  // pixel-speech-bubble
  const [reactions, setReactions] = React.useState<SpeechBubbleReaction[]>([
    { id: "r1", emoji: "🔥", count: 3, active: true },
    { id: "r2", emoji: "✨", count: 2, active: false },
  ]);
  const [unreadCount, setUnreadCount] = React.useState(2);

  // pixel-questionnaire
  const [qMode, setQMode] = React.useState<QuestionnaireMode>("single");

  // pixel-execution-trace
  const [expandAllTrace, setExpandAllTrace] = React.useState(false);

  const sampleAttachments = React.useMemo<MessageAttachmentItem[]>(
    () => [
      { id: "a1", name: "hero-idle-64x64.png", size: "24 KB", kind: "PNG" },
      { id: "a2", name: "palette-sakura.json", size: "1.8 KB", kind: "JSON" },
    ],
    [],
  );

  const sampleTraceSteps = React.useMemo<ExecutionTraceStep[]>(
    () => [
      {
        id: "t1",
        title: isVi ? "Phân tích bảng màu 5 sắc độ" : "Analyze 5-swatch palette",
        status: "success",
        durationMs: 180,
        summary: isVi ? "Độ tương phản đạt AA+" : "Contrast passed AA+",
        input: { preset: "sakura-dusk", colors: 5 },
        output: { ratio: 7.4, valid: true },
      },
      {
        id: "t2",
        title: isVi ? "Áp dụng lưới dither Bayer 4×4" : "Apply Bayer 4×4 dither pass",
        status: "success",
        durationMs: 420,
        summary: isVi ? "64×64 sprite sheet hoàn tất" : "64×64 sprite sheet rendered",
        output: { frames: 4, pixels: 16384 },
      },
      {
        id: "t3",
        title: isVi ? "Đóng gói registry JSON" : "Emit registry JSON bundle",
        status: "running",
        durationMs: 310,
        summary: isVi ? "Đang cập nhật llms.txt..." : "Syncing llms.txt...",
        detail: "scripts/build-registry.mjs --items=113",
      },
      {
        id: "t4",
        title: isVi ? "Kiểm tra overflow mobile 390px" : "Verify 390px mobile layout",
        status: "queued",
        summary: isVi ? "Chờ bước đóng gói hoàn tất" : "Waiting for bundle step",
      },
    ],
    [isVi],
  );

  switch (name) {
    case "resizable":
      return {
        stage: (
          <div className="w-full max-w-2xl space-y-3">
            <ResizablePanelGroup
              key={resizeDir}
              direction={resizeDir}
              defaultLayout={[42, 58]}
              onLayoutChange={setLayoutInfo}
              className="nb-frame w-full overflow-hidden bg-[var(--nb-surface)]"
              style={{ height: resizeDir === "vertical" ? 280 : 210 }}
            >
              <ResizablePanel minSize={20} maxSize={80} className="flex flex-col justify-between bg-[var(--nb-surface-alt)] p-4">
                <div className="space-y-1.5">
                  <Badge variant="accent">PANEL A</Badge>
                  <p className="text-xs text-[var(--nb-muted)]">
                    {isVi
                      ? "Kéo tay nắm pixel hoặc dùng phím mũi tên / Home / End."
                      : "Drag the pixel grip or press Arrow / Home / End keys."}
                  </p>
                </div>
                <span className="nb-font-mono text-xs font-bold">
                  {Math.round(layoutInfo[0] ?? 42)}%
                </span>
              </ResizablePanel>
              <ResizableHandle withHandle />
              <ResizablePanel minSize={20} maxSize={80} className="flex flex-col justify-between bg-[var(--nb-surface)] p-4">
                <div className="space-y-1.5">
                  <Badge variant="outline">PANEL B</Badge>
                  <p className="text-xs text-[var(--nb-muted)]">
                    {isVi
                      ? "Tự động giới hạn min/max để không bao giờ sập giao diện."
                      : "Min/max constraints prevent panels from collapsing unexpectedly."}
                  </p>
                </div>
                <span className="nb-font-mono text-xs font-bold">
                  {Math.round(layoutInfo[1] ?? 58)}%
                </span>
              </ResizablePanel>
            </ResizablePanelGroup>
          </div>
        ),
        controls: (
          <DemoSelect
            label="direction"
            value={resizeDir}
            options={["horizontal", "vertical"]}
            onChange={(v) => setResizeDir(v as "horizontal" | "vertical")}
          />
        ),
        code: `import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from "nibble-ui";\n\nexport function Demo() {\n  return (\n    <ResizablePanelGroup direction="${resizeDir}" defaultLayout={[42, 58]} className="nb-frame h-52">\n      <ResizablePanel minSize={20} maxSize={80}>Panel A</ResizablePanel>\n      <ResizableHandle withHandle />\n      <ResizablePanel minSize={20} maxSize={80}>Panel B</ResizablePanel>\n    </ResizablePanelGroup>\n  );\n}`,
      };

    case "carousel":
      return {
        stage: (
          <div className="w-full max-w-xl">
            <Carousel loop={carouselLoop} className="space-y-3">
              <div className="flex items-center gap-2">
                <CarouselPrevious aria-label={isVi ? "Slide trước" : "Previous slide"} />
                <div className="min-w-0 flex-1">
                  <CarouselContent>
                    {[
                      {
                        tag: "8-BIT",
                        title: isVi ? "Thùng máy Arcade" : "Arcade Cabinet",
                        desc: isVi
                          ? "Góc bậc thang sắc nét và bóng đổ cứng 45°."
                          : "Stepped pixel corners with hard 45° offset shadows.",
                      },
                      {
                        tag: "GAME BOY",
                        title: isVi ? "Màn hình DMG Olive" : "DMG Olive LCD",
                        desc: isVi
                          ? "Bảng màu 4 sắc độ olive kèm kết cấu chấm dot-matrix."
                          : "Classic 4-shade olive palette with subtle dot-matrix texture.",
                      },
                      {
                        tag: "16-BIT RPG",
                        title: isVi ? "Khung vàng hoàng gia" : "Royal Gold Frame",
                        desc: isVi
                          ? "Viền đôi cổ điển tối ưu cho hộp thoại và thanh HP."
                          : "Double ornamental frame crafted for dialogues and HUDs.",
                      },
                    ].map((slide) => (
                      <CarouselItem key={slide.tag}>
                        <div className="nb-frame flex min-h-[150px] flex-col justify-between bg-[var(--nb-surface)] p-5">
                          <Badge variant="accent" className="w-fit">
                            {slide.tag}
                          </Badge>
                          <div className="space-y-1">
                            <div className="nb-font-display text-lg font-bold">
                              {slide.title}
                            </div>
                            <p className="text-xs text-[var(--nb-muted)]">{slide.desc}</p>
                          </div>
                        </div>
                      </CarouselItem>
                    ))}
                  </CarouselContent>
                </div>
                <CarouselNext aria-label={isVi ? "Slide tiếp" : "Next slide"} />
              </div>
              <CarouselDots className="justify-center" />
            </Carousel>
          </div>
        ),
        controls: (
          <label className="inline-flex cursor-pointer items-center gap-2 font-medium">
            <input
              type="checkbox"
              checked={carouselLoop}
              onChange={(e) => setCarouselLoop(e.target.checked)}
            />
            <span>loop</span>
          </label>
        ),
        code: `import {\n  Carousel, CarouselContent, CarouselItem,\n  CarouselPrevious, CarouselNext, CarouselDots,\n} from "nibble-ui";\n\nexport function Demo() {\n  return (\n    <Carousel loop={${carouselLoop}}>\n      <CarouselContent>\n        <CarouselItem>Slide 1</CarouselItem>\n        <CarouselItem>Slide 2</CarouselItem>\n        <CarouselItem>Slide 3</CarouselItem>\n      </CarouselContent>\n      <CarouselPrevious />\n      <CarouselNext />\n      <CarouselDots />\n    </Carousel>\n  );\n}`,
      };

    case "drawer":
      return {
        stage: (
          <div className="flex flex-col items-center gap-3">
            <p className="max-w-sm text-center text-xs text-[var(--nb-muted)]">
              {isVi
                ? "Mở ngăn kéo đáy có tay nắm 5 khối pixel, vuốt xuống > 72px hoặc nhấn Escape để đóng."
                : "Open the bottom drawer with a 5-block pixel handle; swipe down > 72px or press Escape to dismiss."}
            </p>
            <Drawer open={drawerOpen} onOpenChange={setDrawerOpen}>
              <DrawerTrigger className={buttonVariants({ variant: "primary" })}>
                {isVi ? "Mở Pixel Drawer" : "Open Pixel Drawer"}
              </DrawerTrigger>
              <DrawerPortal>
                <DrawerBackdrop />
                <DrawerPopup>
                  <DrawerHandle />
                  <DrawerHeader closeLabel={isVi ? "Đóng" : "Close"}>
                    <div className="space-y-0.5">
                      <DrawerTitle>
                        {isVi ? "Tùy chọn xuất Asset" : "Export Asset Options"}
                      </DrawerTitle>
                      <DrawerDescription>
                        {isVi
                          ? "Cấu hình nhanh định dạng sprite ngay trên màn hình di động."
                          : "Configure sprite output settings comfortably on mobile screens."}
                      </DrawerDescription>
                    </div>
                  </DrawerHeader>
                  <DrawerBody className="space-y-3">
                    <div className="grid grid-cols-2 gap-2">
                      <div className="nb-inset p-3 text-xs">
                        <div className="nb-font-mono font-bold">FORMAT</div>
                        <div className="text-[var(--nb-muted)]">PNG · Crisp</div>
                      </div>
                      <div className="nb-inset p-3 text-xs">
                        <div className="nb-font-mono font-bold">SCALE</div>
                        <div className="text-[var(--nb-muted)]">4× (128×128 px)</div>
                      </div>
                    </div>
                    <p className="text-xs leading-relaxed text-[var(--nb-muted)]">
                      {isVi
                        ? "Drawer được gắn cổng Portal SSR-safe và giới hạn max-h-[88dvh] để luôn cuộn an toàn trên điện thoại."
                        : "Mounted via an SSR-safe portal and capped at max-h-[88dvh] for comfortable scrolling on mobile."}
                    </p>
                  </DrawerBody>
                  <DrawerFooter>
                    <DrawerClose className={buttonVariants({ variant: "outline" })}>
                      {isVi ? "Hủy" : "Cancel"}
                    </DrawerClose>
                    <DrawerClose className={buttonVariants({ variant: "primary" })}>
                      {isVi ? "Áp dụng" : "Apply"}
                    </DrawerClose>
                  </DrawerFooter>
                </DrawerPopup>
              </DrawerPortal>
            </Drawer>
          </div>
        ),
        controls: null,
        code: `import {\n  Drawer, DrawerTrigger, DrawerPortal, DrawerBackdrop,\n  DrawerPopup, DrawerHandle, DrawerHeader, DrawerTitle,\n  DrawerDescription, DrawerBody, DrawerFooter, DrawerClose,\n  buttonVariants,\n} from "nibble-ui";\n\nexport function Demo() {\n  return (\n    <Drawer>\n      <DrawerTrigger className={buttonVariants({ variant: "primary" })}>\n        Open Drawer\n      </DrawerTrigger>\n      <DrawerPortal>\n        <DrawerBackdrop />\n        <DrawerPopup>\n          <DrawerHandle />\n          <DrawerHeader>\n            <DrawerTitle>Export Options</DrawerTitle>\n          </DrawerHeader>\n          <DrawerBody>Configure pixel output.</DrawerBody>\n          <DrawerFooter>\n            <DrawerClose className={buttonVariants({ variant: "primary" })}>\n              Done\n            </DrawerClose>\n          </DrawerFooter>\n        </DrawerPopup>\n      </DrawerPortal>\n    </Drawer>\n  );\n}`,
      };

    case "hover-card":
      return {
        stage: (
          <div className="flex min-h-[160px] items-center justify-center">
            <HoverCard>
              <HoverCardTrigger>
                <button
                  type="button"
                  className="nb-surface nb-interactive inline-flex cursor-pointer items-center gap-2 px-3 py-2 text-xs font-bold"
                >
                  <SparklesIcon size={14} />
                  <span>@nibble-ui/core</span>
                </button>
              </HoverCardTrigger>
              <HoverCardContent side={hoverSide} className="w-64 space-y-2 p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="nb-font-display text-sm font-bold">Nibble UI</span>
                  <Badge variant="accent">113 ITEMS</Badge>
                </div>
                <p className="text-xs leading-relaxed text-[var(--nb-muted)]">
                  {isVi
                    ? "Thư viện pixel đa thời đại hỗ trợ 5 theme × Sáng/Tối và song ngữ EN/VI."
                    : "Multi-era pixel library spanning 5 themes × Light/Dark with bilingual EN/VI docs."}
                </p>
                <div className="flex items-center gap-3 font-mono text-[10px] text-[var(--nb-muted)]">
                  <span>51 UI</span>
                  <span>59 BLOCKS</span>
                  <span>113 ICONS</span>
                </div>
              </HoverCardContent>
            </HoverCard>
          </div>
        ),
        controls: (
          <DemoSelect
            label="side"
            value={hoverSide}
            options={["bottom", "top"]}
            onChange={(v) => setHoverSide(v as "top" | "bottom")}
          />
        ),
        code: `import { HoverCard, HoverCardTrigger, HoverCardContent } from "nibble-ui";\n\nexport function Demo() {\n  return (\n    <HoverCard>\n      <HoverCardTrigger>\n        <button>@nibble-ui/core</button>\n      </HoverCardTrigger>\n      <HoverCardContent side="${hoverSide}">\n        113 registry items across 5 pixel eras.\n      </HoverCardContent>\n    </HoverCard>\n  );\n}`,
      };

    case "scroll-area":
      return {
        stage: (
          <div className="w-full max-w-md">
            <ScrollArea maxHeight={200} className="nb-frame bg-[var(--nb-surface)]">
              <div className="divide-y divide-[var(--nb-border)]/25 p-2">
                {Array.from({ length: 14 }).map((_, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between px-2 py-2 text-xs"
                  >
                    <span className="font-mono font-bold">
                      {String(i + 1).padStart(2, "0")}. pixel-asset-{i + 1}.png
                    </span>
                    <Badge variant={i % 3 === 0 ? "success" : "outline"}>
                      {(i + 2) * 4} KB
                    </Badge>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </div>
        ),
        controls: null,
        code: `import { ScrollArea } from "nibble-ui";\n\nexport function Demo() {\n  return (\n    <ScrollArea maxHeight={200} className="nb-frame">\n      {/* long list */}\n    </ScrollArea>\n  );\n}`,
      };

    case "collapsible":
      return {
        stage: (
          <div className="w-full max-w-md">
            <Collapsible open={collapsibleOpen} onOpenChange={setCollapsibleOpen}>
              <div className="nb-frame overflow-hidden bg-[var(--nb-surface)]">
                <CollapsibleTrigger className="flex w-full cursor-pointer items-center justify-between border-b-2 border-[var(--nb-border)]/30 bg-[var(--nb-surface-alt)] px-4 py-2.5 text-xs font-bold">
                  <span>
                    {isVi
                      ? "Thông số Bayer 4×4 & Token CSS"
                      : "Bayer 4×4 & CSS Token Details"}
                  </span>
                  <span className="font-mono">{collapsibleOpen ? "[-]" : "[+]"}</span>
                </CollapsibleTrigger>
                <CollapsibleContent className="p-4 text-xs leading-relaxed text-[var(--nb-muted)]">
                  {isVi
                    ? "Mọi component đều đọc trực tiếp biến --nb-* để chuyển đổi ngay giữa 5 thời đại pixel mà không cần render lại CSS."
                    : "Every component reads --nb-* tokens directly to morph across all 5 pixel eras with zero runtime CSS regeneration."}
                </CollapsibleContent>
              </div>
            </Collapsible>
          </div>
        ),
        controls: null,
        code: `import { Collapsible, CollapsibleTrigger, CollapsibleContent } from "nibble-ui";\n\nexport function Demo() {\n  return (\n    <Collapsible defaultOpen>\n      <CollapsibleTrigger>Show details</CollapsibleTrigger>\n      <CollapsibleContent>Bayer 4×4 metadata...</CollapsibleContent>\n    </Collapsible>\n  );\n}`,
      };

    case "input-group":
      return {
        stage: (
          <div className="w-full max-w-md space-y-3">
            <InputGroup size={igSize} invalid={igInvalid}>
              <InputGroupAddon align="start">
                <InputGroupText>
                  <SearchIcon size={13} />
                </InputGroupText>
              </InputGroupAddon>
              <InputGroupInput
                defaultValue="nibble-ui/r/registry.json"
                aria-label={isVi ? "Đường dẫn Registry" : "Registry path"}
              />
              <InputGroupAddon align="end">
                <InputGroupButton
                  variant="accent"
                  onClick={() => {
                    setIgCopied(true);
                    window.setTimeout(() => setIgCopied(false), 1200);
                  }}
                >
                  {igCopied ? (isVi ? "ĐÃ CHÉP" : "COPIED") : isVi ? "CHÉP" : "COPY"}
                </InputGroupButton>
              </InputGroupAddon>
            </InputGroup>
          </div>
        ),
        controls: (
          <>
            <DemoSelect
              label="size"
              value={igSize}
              options={["sm", "md", "lg"]}
              onChange={(v) => setIgSize(v as "sm" | "md" | "lg")}
            />
            <label className="inline-flex cursor-pointer items-center gap-2 font-medium">
              <input
                type="checkbox"
                checked={igInvalid}
                onChange={(e) => setIgInvalid(e.target.checked)}
              />
              <span>invalid</span>
            </label>
          </>
        ),
        code: `import {\n  InputGroup, InputGroupAddon, InputGroupInput,\n  InputGroupButton, InputGroupText,\n} from "nibble-ui";\n\nexport function Demo() {\n  return (\n    <InputGroup size="${igSize}"${igInvalid ? " invalid" : ""}>\n      <InputGroupAddon align="start">\n        <InputGroupText>https://</InputGroupText>\n      </InputGroupAddon>\n      <InputGroupInput placeholder="nibble-ui.dev" />\n      <InputGroupAddon align="end">\n        <InputGroupButton variant="accent">COPY</InputGroupButton>\n      </InputGroupAddon>\n    </InputGroup>\n  );\n}`,
      };

    case "layout-primitives":
      return {
        stage: (
          <div className="w-full max-w-lg space-y-5">
            <AspectRatio ratio={16 / 9} className="nb-frame flex items-center justify-center bg-[var(--nb-surface-alt)]">
              <div className="text-center">
                <div className="nb-font-display text-lg font-bold">16 : 9 FRAME</div>
                <div className="text-xs text-[var(--nb-muted)]">AspectRatio</div>
              </div>
            </AspectRatio>
            <Divider variant={dividerVariant} label={isVi ? "PHÂN CÁCH" : "SECTION"} />
            <p className="text-center text-sm leading-relaxed">
              {isVi ? "Nhấn mạnh " : "Highlight "}
              <PixelMarker tone={markerTone} variant="underline">
                {isVi ? "gạch chân pixel" : "pixel underline"}
              </PixelMarker>
              {", "}
              <PixelMarker tone={markerTone} variant="highlight">
                {isVi ? "nền sáng" : "marker fill"}
              </PixelMarker>
              {" · "}
              <PixelMarker tone={markerTone} variant="badge">
                {isVi ? "NHÃN MỚI" : "NEW BADGE"}
              </PixelMarker>
            </p>
          </div>
        ),
        controls: (
          <>
            <DemoSelect
              label="divider"
              value={dividerVariant}
              options={["solid", "dashed", "dotted", "pixel"]}
              onChange={(v) => setDividerVariant(v as typeof dividerVariant)}
            />
            <DemoSelect
              label="tone"
              value={markerTone}
              options={["accent", "success", "warning", "danger", "info"]}
              onChange={(v) => setMarkerTone(v as typeof markerTone)}
            />
          </>
        ),
        code: `import { AspectRatio, Divider, PixelMarker } from "nibble-ui";\n\nexport function Demo() {\n  return (\n    <div className="space-y-4">\n      <AspectRatio ratio={16 / 9}>16:9 Stage</AspectRatio>\n      <Divider variant="${dividerVariant}" label="SECTION" />\n      <PixelMarker tone="${markerTone}" variant="highlight">Featured</PixelMarker>\n    </div>\n  );\n}`,
      };

    case "pixel-palette-picker":
      return {
        stage: (
          <div className="w-full">
            <PixelPalettePicker
              key={`${palettePreset}-${paletteSprite}-${lang}`}
              defaultPreset={palettePreset}
              defaultSprite={paletteSprite}
              locale={lang}
            />
          </div>
        ),
        controls: (
          <>
            <DemoSelect
              label="preset"
              value={palettePreset}
              options={[
                "gameboy-dmg",
                "pico-8-sunset",
                "sakura-dusk",
                "cyber-neon",
                "alpine-dawn",
                "cozy-paper",
              ]}
              onChange={(v) => setPalettePreset(v as PixelPalettePresetId)}
            />
            <DemoSelect
              label="sprite"
              value={paletteSprite}
              options={["slime-hero", "star-lantern", "mini-pagoda"]}
              onChange={(v) => setPaletteSprite(v as PixelPaletteSpriteId)}
            />
          </>
        ),
        code: `import { PixelPalettePicker } from "nibble-ui";\n\nexport function Demo() {\n  return (\n    <PixelPalettePicker\n      defaultPreset="${palettePreset}"\n      defaultSprite="${paletteSprite}"\n      locale="${lang}"\n    />\n  );\n}`,
      };

    case "pixel-export-panel":
      return {
        stage: (
          <div className="w-full max-w-2xl">
            <PixelExportPanel
              key={`${exportFormat}-${exportScale}-${lang}`}
              defaultFormat={exportFormat}
              defaultScale={exportScale}
              locale={lang}
            />
          </div>
        ),
        controls: (
          <>
            <DemoSelect
              label="format"
              value={exportFormat}
              options={["png", "svg", "css", "json"]}
              onChange={(v) => setExportFormat(v as PixelExportFormat)}
            />
            <DemoSelect
              label="scale"
              value={String(exportScale)}
              options={["1", "2", "4", "8"]}
              onChange={(v) => setExportScale(Number(v) as PixelExportScale)}
            />
          </>
        ),
        code: `import { PixelExportPanel } from "nibble-ui";\n\nexport function Demo() {\n  return (\n    <PixelExportPanel\n      defaultFormat="${exportFormat}"\n      defaultScale={${exportScale}}\n      locale="${lang}"\n    />\n  );\n}`,
      };

    case "pixel-project-checklist":
      return {
        stage: (
          <div className="w-full max-w-2xl">
            <PixelProjectChecklist key={lang} locale={lang} />
          </div>
        ),
        controls: null,
        code: `import { PixelProjectChecklist } from "nibble-ui";\n\nexport function Demo() {\n  return <PixelProjectChecklist locale="${lang}" />;\n}`,
      };

    case "pixel-prompt-library":
      return {
        stage: (
          <div className="w-full">
            <PixelPromptLibrary
              key={`${promptCategory}-${lang}`}
              defaultCategory={promptCategory}
              locale={lang}
            />
          </div>
        ),
        controls: (
          <DemoSelect
            label="category"
            value={promptCategory}
            options={["all", "landscape", "sprite", "lighting", "ui"]}
            onChange={(v) => setPromptCategory(v as "all" | PixelPromptCategory)}
          />
        ),
        code: `import { PixelPromptLibrary } from "nibble-ui";\n\nexport function Demo() {\n  return <PixelPromptLibrary defaultCategory="${promptCategory}" locale="${lang}" />;\n}`,
      };

    case "pixel-speech-bubble":
      return {
        stage: (
          <div className="w-full max-w-xl">
            <MessageScroller
              maxHeight={320}
              unreadCount={unreadCount}
              onJumpToBottom={() => setUnreadCount(0)}
              locale={lang}
              className="nb-frame bg-[var(--nb-surface)]"
            >
              <div className="space-y-3 p-3">
                <SpeechBubble variant="system" locale={lang}>
                  {isVi
                    ? "Phiên làm việc #pixel-studio đã sẵn sàng"
                    : "Session #pixel-studio is ready"}
                </SpeechBubble>
                <SpeechBubble
                  variant="incoming"
                  sender="Pixel Bot"
                  timestamp="09:41"
                  reactions={reactions}
                  onReactionClick={(clicked) =>
                    setReactions((prev) =>
                      prev.map((r) =>
                        r.id === clicked.id
                          ? { ...r, active: !r.active, count: r.active ? r.count - 1 : r.count + 1 }
                          : r,
                      ),
                    )
                  }
                  attachments={
                    <div className="space-y-1.5">
                      {sampleAttachments.map((att) => (
                        <MessageAttachment key={att.id} item={att} locale={lang} compact />
                      ))}
                    </div>
                  }
                  locale={lang}
                >
                  {isVi
                    ? "Mình đã render xong sprite 64×64 và trích xuất bảng màu Sakura Dusk."
                    : "Finished rendering the 64×64 sprite and exported the Sakura Dusk palette."}
                </SpeechBubble>
                <SpeechBubble
                  variant="outgoing"
                  sender={isVi ? "Bạn" : "You"}
                  timestamp="09:42"
                  status="read"
                  locale={lang}
                >
                  {isVi
                    ? "Tuyệt vời! Đưa lên PR để kiểm tra trên mobile 390px nhé."
                    : "Awesome! Push it to the branch so we can check mobile 390px."}
                </SpeechBubble>
              </div>
            </MessageScroller>
          </div>
        ),
        controls: (
          <Button size="sm" variant="outline" onClick={() => setUnreadCount((c) => c + 1)}>
            {isVi ? "+1 tin chưa đọc" : "+1 unread"}
          </Button>
        ),
        code: `import { SpeechBubble, MessageAttachment, MessageScroller } from "nibble-ui";\n\nexport function Demo() {\n  return (\n    <MessageScroller maxHeight={320} unreadCount={${unreadCount}} locale="${lang}">\n      <SpeechBubble variant="incoming" sender="Pixel Bot" timestamp="09:41">\n        Sprite sheet exported cleanly.\n      </SpeechBubble>\n      <SpeechBubble variant="outgoing" status="read" timestamp="09:42">\n        Ship it!\n      </SpeechBubble>\n    </MessageScroller>\n  );\n}`,
      };

    case "pixel-questionnaire":
      return {
        stage: (
          <div className="w-full max-w-lg">
            <PixelQuestionnaire
              key={`${qMode}-${lang}`}
              mode={qMode}
              allowOther
              badge={isVi ? "QUYẾT ĐỊNH THIẾT KẾ" : "DESIGN DECISION"}
              question={
                isVi
                  ? "Chọn phong cách pixel chủ đạo cho bản phát hành này?"
                  : "Which pixel era should lead this release showcase?"
              }
              subtitle={
                isVi
                  ? "Mẹo: Nhấn phím số 1–3 trên bàn phím để chọn nhanh."
                  : "Tip: Press number keys 1–3 on your keyboard to pick quickly."
              }
              options={[
                { id: "8bit", label: "8-Bit Arcade", description: "NES crisp corners" },
                { id: "gameboy", label: "Game Boy DMG", description: "4-shade olive LCD" },
                { id: "rpg", label: "16-Bit JRPG", description: "Double gold border" },
              ]}
              locale={lang}
            />
          </div>
        ),
        controls: (
          <DemoSelect
            label="mode"
            value={qMode}
            options={["single", "multiple"]}
            onChange={(v) => setQMode(v as QuestionnaireMode)}
          />
        ),
        code: `import { PixelQuestionnaire } from "nibble-ui";\n\nexport function Demo() {\n  return (\n    <PixelQuestionnaire\n      mode="${qMode}"\n      allowOther\n      question="Which pixel era should lead?"\n      options={[\n        { id: "8bit", label: "8-Bit Arcade" },\n        { id: "gameboy", label: "Game Boy DMG" },\n        { id: "rpg", label: "16-Bit JRPG" },\n      ]}\n      locale="${lang}"\n    />\n  );\n}`,
      };

    case "pixel-execution-trace":
      return {
        stage: (
          <div className="w-full max-w-2xl">
            <ExecutionTrace
              key={`${expandAllTrace}-${lang}`}
              title={isVi ? "Pipeline xuất Registry v1.0" : "Registry Release Pipeline"}
              steps={sampleTraceSteps}
              defaultExpandAll={expandAllTrace}
              locale={lang}
            />
          </div>
        ),
        controls: (
          <label className="inline-flex cursor-pointer items-center gap-2 font-medium">
            <input
              type="checkbox"
              checked={expandAllTrace}
              onChange={(e) => setExpandAllTrace(e.target.checked)}
            />
            <span>defaultExpandAll</span>
          </label>
        ),
        code: `import { ExecutionTrace } from "nibble-ui";\n\nexport function Demo() {\n  return (\n    <ExecutionTrace\n      title="Registry Release Pipeline"\n      defaultExpandAll={${expandAllTrace}}\n      steps={steps}\n      locale="${lang}"\n    />\n  );\n}`,
      };

    case "pixel-full-chat":
    default:
      return {
        stage: (
          <div className="w-full">
            <PixelFullChat key={lang} height={560} locale={lang} />
          </div>
        ),
        controls: null,
        code: `import { PixelFullChat } from "nibble-ui";\n\nexport function Demo() {\n  return <PixelFullChat height={560} locale="${lang}" />;\n}`,
      };
  }
}
