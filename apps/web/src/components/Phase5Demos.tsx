import * as React from "react";
import {
  ActionButton,
  AnimatedNumber,
  AnnouncementBar,
  AppShell,
  ApprovalPrompt,
  AvatarGroup,
  Badge,
  BellIcon,
  Button,
  ChatComposer,
  Checkbox,
  CodeBlock as PixelCodeBlock,
  Combobox,
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuItem,
  ContextMenuPopup,
  ContextMenuPortal,
  ContextMenuPositioner,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuTrigger,
  ContextWindow,
  Countdown,
  DecodeText,
  DotMatrixCard,
  DotMatrixDisplay,
  EmptyState,
  FileIcon,
  FolderIcon,
  GlobeIcon,
  HoldButton,
  HomeIcon,
  JsonInspector,
  Menubar,
  MenubarItem,
  MenubarMenu,
  MenubarPopup,
  MenubarPortal,
  MenubarPositioner,
  MenubarSeparator,
  MenubarShortcut,
  MenubarTrigger,
  OtpInput,
  PIXEL_FLORA_META,
  PIXEL_FLORA_NAMES,
  PixelCardDeck,
  PixelCharacter,
  PixelControlCenter,
  PixelDither,
  PixelFlora,
  PixelFolder,
  PixelFrame,
  PixelHeatmap,
  PixelLiquidMeter,
  PixelScene,
  PixelSprite,
  PixelTerrarium,
  PixelWeather,
  PixelWorld,
  RadioGroup,
  RadioGroupItem,
  SearchIcon,
  SecretField,
  SegmentedControl,
  SettingsIcon,
  Skeleton,
  SparklesIcon,
  TerminalIcon,
  ToolCallCard,
  UptimeBar,
  UsersIcon,
  type ChatAttachment,
  type DotMatrixChartType,
  type HeatmapDay,
  type PixelCharacterAction,
  type PixelCharacterKind,
  type PixelDitherPattern,
  type PixelFloraName,
  type PixelFrameVariant,
  type PixelLiquidTone,
  type PixelSceneKind,
  type PixelTimeOfDay,
  type PixelWeatherKind,
  type UptimeDay,
} from "nibble-ui";
import { useI18n } from "../i18n";
import { copyToClipboard } from "../lib/copy";
import type { DemoRenderResult } from "./ComponentDemo";

const HEART_FRAMES = [
  [
    "..RR..RR..",
    ".RRRRRRRR.",
    "RRRRWRRRRR",
    "RRRRRRRRRR",
    ".RRRRRRRR.",
    "..RRRRRR..",
    "...RRRR...",
    "....RR....",
  ],
  [
    "..RR..RR..",
    ".RRWWWRRR.",
    "RRRRRRRRRR",
    "RRRRRRRRRR",
    ".RRRRRRRR.",
    "..RRRRRR..",
    "...RRRR...",
    "....RR....",
  ],
];

const HEART_PALETTE = {
  R: "var(--nb-accent)",
  W: "#ffffff",
};

const SAMPLE_CODE = `import { NibbleProvider, PixelWorld } from "nibble-ui";
import "nibble-ui/styles.css";

export function Garden() {
  return (
    <NibbleProvider defaultTheme="rpg" defaultDensity="crisp">
      <PixelWorld
        defaultScene="cottage"
        defaultWeather="rain"
        defaultTimeOfDay="night"
        locale="vi"
      />
    </NibbleProvider>
  );
}`;

const SAMPLE_JSON = {
  library: "nibble-ui",
  version: "0.7.0",
  stats: {
    baseComponents: 51,
    signatureBlocks: 49,
    pixelIcons: 113,
    floraSprites: 25,
    pixelStamps: 36,
    registryItems: 80,
  },
  themes: ["8bit", "gameboy", "rpg", "win98", "neo"],
  densities: ["micro", "crisp", "classic", "chunky"],
};

const SAMPLE_UPTIME_DAYS: UptimeDay[] = Array.from({ length: 42 }, (_, idx) => {
  const date = `2026-11-${String(Math.min(30, 1 + (idx % 30))).padStart(2, "0")}`;
  const isDec = idx >= 30;
  const labelDate = isDec ? `2026-12-${String(idx - 29).padStart(2, "0")}` : date;
  if (idx === 14) {
    return { date: labelDate, status: "outage", latencyMs: 420, note: "Edge cache restart" };
  }
  if (idx === 23 || idx === 36) {
    return { date: labelDate, status: "degraded", latencyMs: 185, note: "High traffic spike" };
  }
  if (idx === 8) {
    return { date: labelDate, status: "maintenance", latencyMs: 64, note: "Schema upgrade" };
  }
  return { date: labelDate, status: "operational", latencyMs: 32 + (idx % 19) * 3 };
});

const SAMPLE_HEATMAP_DAYS: HeatmapDay[] = Array.from({ length: 112 }, (_, idx) => {
  const month = idx < 30 ? 9 : idx < 61 ? 10 : idx < 91 ? 11 : 12;
  const day = idx < 30 ? idx + 1 : idx < 61 ? idx - 29 : idx < 91 ? idx - 60 : idx - 90;
  const count = (idx * 7 + (idx % 5) * 3) % 13 === 0 ? 0 : (idx * 3 + 1) % 9;
  return {
    date: `2026-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
    count,
  };
});

export function createSampleTeam(isVi: boolean) {
  return [
    { id: "m1", name: isVi ? "Minh Anh" : "Maya Chen", initials: "MA", status: "online" as const },
    { id: "m2", name: isVi ? "Hoàng Nam" : "Liam Park", initials: "HN", status: "online" as const },
    { id: "m3", name: isVi ? "Thu Hà" : "Elena Vance", initials: "TH", status: "busy" as const },
    { id: "m4", name: isVi ? "Tuấn Kiệt" : "Noah Sato", initials: "TK", status: "offline" as const },
    { id: "m5", name: isVi ? "Quỳnh Chi" : "Sofia Ruiz", initials: "QC", status: "online" as const },
    { id: "m6", name: isVi ? "Đức Bảo" : "Evan Reed", initials: "DB", status: "busy" as const },
  ];
}

export function usePhase5Demo(name: string): DemoRenderResult {
  const { locale } = useI18n();
  const isVi = locale === "vi";

  // 1. pixel-art
  const [spritePixelSize, setSpritePixelSize] = React.useState<1 | 2 | 3 | 4>(3);
  const [ditherPattern, setDitherPattern] = React.useState<PixelDitherPattern>("bayer4x4");
  const [frameVariant, setFrameVariant] = React.useState<PixelFrameVariant>("notched");
  // 2. otp-input
  const [otp, setOtp] = React.useState("48");
  const [otpMasked, setOtpMasked] = React.useState(false);
  const [otpError, setOtpError] = React.useState(false);
  // 3. radio-group
  const [radioPlan, setRadioPlan] = React.useState("pro");
  const [segMode, setSegMode] = React.useState("grid");
  // 4. combobox
  const [comboSingle, setComboSingle] = React.useState<string | null>("rpg");
  const [comboMulti, setComboMulti] = React.useState<string[]>(["8bit", "neo"]);
  // 5. action-button
  const [holdConfirmedCount, setHoldConfirmedCount] = React.useState(0);
  // 6. secret-field
  const [secretVal, setSecretVal] = React.useState("nb_live_9f8a2c7e1d4b6a03e5f8");
  // 7. skeleton
  const [showSkeleton, setShowSkeleton] = React.useState(true);
  // 8. animated-number
  const [metricVal, setMetricVal] = React.useState(12840);
  // 9. code-block
  const [codeCollapsed, setCodeCollapsed] = React.useState(false);
  // 10. announcement-bar
  const [bannerVariant, setBannerVariant] = React.useState<"accent" | "info" | "success" | "warning">("accent");
  const [bannerKey, setBannerKey] = React.useState(0);
  // 11. context-menu
  const [menuLog, setMenuLog] = React.useState(isVi ? "Chuột phải vào khung bên dưới" : "Right-click the canvas below");
  const [snapGrid, setSnapGrid] = React.useState(true);

  // Blocks
  // 12. app-shell
  const [shellNav, setShellNav] = React.useState("overview");
  // 13. uptime-heatmap
  const [selectedDay, setSelectedDay] = React.useState<UptimeDay | null>(null);
  // 14. ai-agent
  const [chatModel, setChatModel] = React.useState("nibble-pro");
  const [chatStreaming, setChatStreaming] = React.useState(false);
  const [chatLog, setChatLog] = React.useState<string[]>([]);
  const [chatAttachments, setChatAttachments] = React.useState<ChatAttachment[]>([
    { id: "a1", name: "tokens.css", size: "4.2 KB" },
  ]);
  const [approvalStatus, setApprovalStatus] = React.useState<"pending" | "approved" | "denied">("pending");
  const [usedTokens, setUsedTokens] = React.useState(68400);
  // 15. decode-text
  const [decodeKey, setDecodeKey] = React.useState(0);
  // 16. pixel-weather
  const [weatherKind, setWeatherKind] = React.useState<PixelWeatherKind>("sakura");
  const [weatherBitDepth, setWeatherBitDepth] = React.useState<"8bit" | "16bit" | "32bit" | "64bit">("64bit");
  // 17. pixel-scene
  const [sceneKind, setSceneKind] = React.useState<PixelSceneKind>("cottage");
  const [sceneTime, setSceneTime] = React.useState<PixelTimeOfDay>("night");
  const [sceneWeather, setSceneWeather] = React.useState<PixelWeatherKind>("rain");
  const [sceneBitDepth, setSceneBitDepth] = React.useState<"8bit" | "16bit" | "32bit" | "64bit">("64bit");
  // 18. pixel-character
  const [charKind, setCharKind] = React.useState<PixelCharacterKind>("knight");
  const [charAction, setCharAction] = React.useState<PixelCharacterAction>("walk");
  const [charFacing, setCharFacing] = React.useState<"left" | "right">("right");
  // 19. dot-matrix
  const [dotChart, setDotChart] = React.useState<DotMatrixChartType>("bars");
  // 20. pixel-liquid
  const [waterGlasses, setWaterGlasses] = React.useState(5);
  const [liquidTone, setLiquidTone] = React.useState<PixelLiquidTone>("cyan");
  // 21. pixel-flora
  const [copiedFlora, setCopiedFlora] = React.useState<PixelFloraName | null>(null);

  switch (name) {
    case "pixel-art":
      return {
        stage: (
          <div className="grid w-full gap-4 md:grid-cols-2">
            <PixelFrame variant={frameVariant} ditherBg ditherPattern={ditherPattern} padding="lg" className="flex flex-col items-center gap-3">
              <div className="flex items-center gap-6">
                <PixelSprite frames={HEART_FRAMES} palette={HEART_PALETTE} pixelSize={spritePixelSize} fps={4} label="Animated pixel heart" />
                <PixelSprite frames={HEART_FRAMES} palette={HEART_PALETTE} pixelSize={spritePixelSize} fps={4} flipX label="Flipped pixel heart" />
              </div>
              <span className="nb-font-mono text-xs text-[var(--nb-muted)]">
                pixelSize={spritePixelSize} · {frameVariant} · {ditherPattern}
              </span>
            </PixelFrame>
            <div className="relative flex min-h-[150px] items-center justify-center overflow-hidden border-2 border-[var(--nb-border)] bg-[var(--nb-surface)] p-4">
              <PixelDither pattern={ditherPattern} tone="accent" opacity={0.28} fade="radial" />
              <div className="relative z-10 text-center">
                <div className="nb-font-display text-sm font-bold uppercase">PixelDither</div>
                <div className="text-xs text-[var(--nb-muted)]">{ditherPattern} · radial fade</div>
              </div>
            </div>
          </div>
        ),
        controls: (
          <>
            <label className="inline-flex items-center gap-1.5">
              <span className="text-[var(--nb-muted)]">pixelSize:</span>
              {([1, 2, 3, 4] as const).map((s) => (
                <button key={s} type="button" onClick={() => setSpritePixelSize(s)} className={`nb-surface px-2 py-0.5 text-[11px] font-bold ${spritePixelSize === s ? "bg-[var(--nb-accent)]! text-[var(--nb-accent-fg)]!" : ""}`}>
                  {s}px
                </button>
              ))}
            </label>
            <label className="inline-flex items-center gap-1.5">
              <span className="text-[var(--nb-muted)]">pattern:</span>
              <select value={ditherPattern} onChange={(e) => setDitherPattern(e.target.value as PixelDitherPattern)} className="nb-inset px-1.5 py-0.5 text-[11px]">
                <option value="bayer2x2">bayer2x2</option>
                <option value="bayer4x4">bayer4x4</option>
                <option value="checker">checker</option>
                <option value="dots">dots</option>
                <option value="scanlines">scanlines</option>
                <option value="diagonal">diagonal</option>
                <option value="cross">cross</option>
              </select>
            </label>
            <label className="inline-flex items-center gap-1.5">
              <span className="text-[var(--nb-muted)]">frame:</span>
              <select value={frameVariant} onChange={(e) => setFrameVariant(e.target.value as PixelFrameVariant)} className="nb-inset px-1.5 py-0.5 text-[11px]">
                <option value="notched">notched</option>
                <option value="bevel">bevel</option>
                <option value="double">double</option>
                <option value="brackets">brackets</option>
                <option value="crt">crt</option>
              </select>
            </label>
          </>
        ),
        code: `import { PixelSprite, PixelDither, PixelFrame } from "nibble-ui";\n\n<PixelFrame variant="${frameVariant}" ditherBg ditherPattern="${ditherPattern}">\n  <PixelSprite frames={HEART_FRAMES} palette={HEART_PALETTE} pixelSize={${spritePixelSize}} />\n</PixelFrame>`,
      };

    case "otp-input":
      return {
        stage: (
          <div className="flex flex-col items-center gap-4">
            <OtpInput
              length={6}
              value={otp}
              onChange={setOtp}
              masked={otpMasked}
              error={otpError}
              ariaLabel="Verification code"
            />
            <div className="nb-font-mono text-xs text-[var(--nb-muted)]">
              {isVi ? "Giá trị:" : "Value:"} <strong>{otp || "—"}</strong>
            </div>
          </div>
        ),
        controls: (
          <>
            <Checkbox label="masked" checked={otpMasked} onCheckedChange={setOtpMasked} />
            <Checkbox label="error" checked={otpError} onCheckedChange={setOtpError} />
            <Button size="sm" variant="outline" onClick={() => setOtp("202612")}>
              {isVi ? "Điền mẫu" : "Fill sample"}
            </Button>
            <Button size="sm" variant="outline" onClick={() => setOtp("")}>
              {isVi ? "Xóa" : "Clear"}
            </Button>
          </>
        ),
        code: `import { OtpInput } from "nibble-ui";\n\n<OtpInput length={6} masked={${otpMasked}} error={${otpError}} onComplete={(code) => console.log(code)} />`,
      };

    case "radio-group":
      return {
        stage: (
          <div className="grid w-full max-w-2xl gap-6">
            <RadioGroup
              variant="card"
              orientation="horizontal"
              value={radioPlan}
              onValueChange={(v) => setRadioPlan(String(v))}
              className="grid gap-3 sm:grid-cols-3"
            >
              <RadioGroupItem value="free" variant="card" label="Starter" description={isVi ? "Miễn phí" : "Free forever"} badge="0$" />
              <RadioGroupItem value="pro" variant="card" label="Arcade Pro" description={isVi ? "113 mục registry" : "113 registry items"} badge="★" />
              <RadioGroupItem value="guild" variant="card" label="Guild" description={isVi ? "Đội ngũ lớn" : "Team workspace"} badge="∞" />
            </RadioGroup>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-[var(--nb-border)]/30 pt-4">
              <span className="text-xs font-bold text-[var(--nb-muted)]">SegmentedControl:</span>
              <SegmentedControl
                value={segMode}
                onChange={setSegMode}
                options={[
                  { value: "grid", label: isVi ? "Lưới" : "Grid" },
                  { value: "list", label: isVi ? "Danh sách" : "List" },
                  { value: "board", label: "Kanban" },
                ]}
              />
            </div>
          </div>
        ),
        controls: (
          <span className="nb-font-mono text-xs text-[var(--nb-muted)]">
            plan={radioPlan} · view={segMode}
          </span>
        ),
        code: `import { RadioGroup, RadioGroupItem, SegmentedControl } from "nibble-ui";\n\n<RadioGroup variant="card" defaultValue="${radioPlan}">\n  <RadioGroupItem value="pro" variant="card" label="Arcade Pro" badge="★" />\n</RadioGroup>\n<SegmentedControl options={[{ value: "grid", label: "Grid" }, { value: "list", label: "List" }]} />`,
      };

    case "combobox":
      return {
        stage: (
          <div className="grid w-full max-w-2xl gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <div className="nb-font-display text-[11px] font-bold uppercase text-[var(--nb-muted)]">
                {isVi ? "Chọn đơn (có tìm kiếm)" : "Single select"}
              </div>
              <Combobox
                value={comboSingle}
                onChange={setComboSingle}
                options={[
                  { value: "8bit", label: "8-Bit Arcade", group: "Classic" },
                  { value: "gameboy", label: "Game Boy DMG", group: "Classic" },
                  { value: "rpg", label: "16-Bit JRPG", group: "Classic" },
                  { value: "win98", label: "Retro Win98", group: "Modern" },
                  { value: "neo", label: "Neo Pixel", group: "Modern" },
                ]}
                placeholder={isVi ? "Chọn theme..." : "Pick a theme..."}
              />
            </div>
            <div className="space-y-1.5">
              <div className="nb-font-display text-[11px] font-bold uppercase text-[var(--nb-muted)]">
                {isVi ? "Chọn nhiều (chips)" : "Multi select"}
              </div>
              <Combobox
                multiple
                value={comboMulti}
                onChange={setComboMulti}
                options={[
                  { value: "8bit", label: "8-Bit" },
                  { value: "gameboy", label: "Game Boy" },
                  { value: "rpg", label: "RPG" },
                  { value: "win98", label: "Win98" },
                  { value: "neo", label: "Neo" },
                ]}
                placeholder={isVi ? "Thêm tag..." : "Add tags..."}
              />
            </div>
          </div>
        ),
        controls: (
          <span className="nb-font-mono text-xs text-[var(--nb-muted)]">
            single={comboSingle ?? "null"} · multi=[{comboMulti.join(", ")}]
          </span>
        ),
        code: `import { Combobox } from "nibble-ui";\n\n<Combobox options={themes} value={value} onChange={setValue} placeholder="Pick a theme..." />\n<Combobox multiple options={themes} defaultValue={["8bit", "neo"]} />`,
      };

    case "action-button":
      return {
        stage: (
          <div className="flex flex-wrap items-center justify-center gap-4">
            <ActionButton
              onAction={async () => {
                await new Promise((r) => setTimeout(r, 900));
              }}
              loadingText={isVi ? "Đang lưu..." : "Saving..."}
              successText={isVi ? "Đã lưu!" : "Saved!"}
            >
              {isVi ? "Lưu cấu hình" : "Save changes"}
            </ActionButton>
            <ActionButton
              variant="outline"
              onAction={async () => {
                await new Promise((r) => setTimeout(r, 700));
                throw new Error("Simulated error");
              }}
              loadingText={isVi ? "Đang thử..." : "Trying..."}
              errorText={isVi ? "Thất bại!" : "Failed!"}
            >
              {isVi ? "Mô phỏng lỗi" : "Simulate error"}
            </ActionButton>
            <HoldButton
              variant="danger"
              durationMs={1100}
              holdText={isVi ? "Giữ để xóa..." : "Keep holding..."}
              confirmedText={isVi ? "Đã xác nhận!" : "Confirmed!"}
              onConfirm={() => setHoldConfirmedCount((c) => c + 1)}
            >
              {isVi ? "Giữ để đặt lại" : "Hold to reset"}
            </HoldButton>
          </div>
        ),
        controls: (
          <span className="nb-font-mono text-xs text-[var(--nb-muted)]">
            {isVi ? "Số lần xác nhận giữ:" : "Hold confirms:"} {holdConfirmedCount}
          </span>
        ),
        code: `import { ActionButton, HoldButton } from "nibble-ui";\n\n<ActionButton onAction={saveAsync} successText="Saved!">Save changes</ActionButton>\n<HoldButton variant="danger" durationMs={1100} onConfirm={resetAll}>Hold to reset</HoldButton>`,
      };

    case "secret-field":
      return {
        stage: (
          <div className="w-full max-w-lg">
            <SecretField
              label={isVi ? "Khóa API sản xuất" : "Production API Key"}
              description={isVi ? "Dùng trong biến môi trường NIBBLE_API_KEY." : "Store inside your server NIBBLE_API_KEY env var."}
              value={secretVal}
              showPrefix={8}
              onRotate={async () => {
                await new Promise((r) => setTimeout(r, 600));
                const rand = Math.random().toString(16).slice(2, 14);
                setSecretVal(`nb_live_${rand}${rand.slice(0, 6)}`);
              }}
            />
          </div>
        ),
        controls: (
          <span className="nb-font-mono text-xs text-[var(--nb-muted)]">
            {isVi ? "Độ dài khóa:" : "Length:"} {secretVal.length} chars
          </span>
        ),
        code: `import { SecretField } from "nibble-ui";\n\n<SecretField label="Production API Key" value={apiKey} showPrefix={8} onRotate={rotateKey} />`,
      };

    case "skeleton":
      return {
        stage: (
          <div className="grid w-full max-w-2xl gap-4 sm:grid-cols-2">
            {showSkeleton ? (
              <div className="nb-surface space-y-3 p-4">
                <div className="flex items-center gap-3">
                  <Skeleton variant="avatar" width={40} height={40} />
                  <Skeleton variant="text" lines={2} className="flex-1" />
                </div>
                <Skeleton variant="card" height={72} />
              </div>
            ) : (
              <div className="nb-surface flex items-center justify-center p-4">
                <Badge variant="success">{isVi ? "Đã tải xong dữ liệu!" : "Content loaded!"}</Badge>
              </div>
            )}
            <EmptyState
              compact
              icon={<FolderIcon size={24} />}
              title={isVi ? "Chưa có bản ghi nào" : "No saves found"}
              description={isVi ? "Tạo điểm lưu đầu tiên của bạn." : "Create your first pixel checkpoint."}
              action={<Button size="sm">{isVi ? "Tạo mới" : "Create save"}</Button>}
            />
          </div>
        ),
        controls: (
          <Checkbox label={isVi ? "Hiển thị skeleton" : "Show skeleton"} checked={showSkeleton} onCheckedChange={setShowSkeleton} />
        ),
        code: `import { Skeleton, EmptyState } from "nibble-ui";\n\n<Skeleton variant="avatar" width={40} height={40} />\n<EmptyState title="No saves found" action={<Button>Create save</Button>} />`,
      };

    case "animated-number":
      return {
        stage: (
          <div className="grid w-full max-w-xl gap-4 sm:grid-cols-2">
            <div className="nb-frame flex flex-col items-center justify-center gap-2 p-6">
              <span className="nb-font-display text-[11px] font-bold uppercase text-[var(--nb-muted)]">
                {isVi ? "Lượt tải gói" : "Package installs"}
              </span>
              <AnimatedNumber
                value={metricVal}
                suffix="+"
                className="nb-font-display text-3xl font-bold text-[var(--nb-accent)]"
              />
            </div>
            <div className="nb-frame flex flex-col items-center justify-center gap-2 p-6">
              <span className="nb-font-display text-[11px] font-bold uppercase text-[var(--nb-muted)]">
                {isVi ? "Đếm ngược phát hành" : "Release countdown"}
              </span>
              <Countdown durationSec={3600 * 5 + 42 * 60 + 18} />
            </div>
          </div>
        ),
        controls: (
          <>
            <Button size="sm" onClick={() => setMetricVal((v) => v + 1250)}>+1,250</Button>
            <Button size="sm" variant="outline" onClick={() => setMetricVal((v) => Math.max(0, v - 800))}>-800</Button>
          </>
        ),
        code: `import { AnimatedNumber, Countdown } from "nibble-ui";\n\n<AnimatedNumber value={${metricVal}} suffix="+" />\n<Countdown durationSec={20538} />`,
      };

    case "code-block":
      return {
        stage: (
          <div className="grid w-full gap-4 lg:grid-cols-2">
            <PixelCodeBlock
              code={SAMPLE_CODE}
              filename="Garden.tsx"
              language="tsx"
              highlightLines={[6, 7, 8, 9]}
              collapsible
              defaultCollapsed={codeCollapsed}
              copyable
            />
            <JsonInspector data={SAMPLE_JSON} title="registry-summary.json" defaultExpandedDepth={2} />
          </div>
        ),
        controls: (
          <Checkbox label="defaultCollapsed" checked={codeCollapsed} onCheckedChange={setCodeCollapsed} />
        ),
        code: `import { CodeBlock, JsonInspector } from "nibble-ui";\n\n<CodeBlock code={code} filename="Garden.tsx" language="tsx" highlightLines={[6, 7]} collapsible />\n<JsonInspector data={summary} title="registry-summary.json" defaultExpandedDepth={2} />`,
      };

    case "announcement-bar":
      return {
        stage: (
          <div className="w-full space-y-3">
            <AnnouncementBar
              key={bannerKey}
              variant={bannerVariant}
              icon={<SparklesIcon size={14} />}
              message={
                isVi
                  ? "Nibble UI đã cập nhật — 51 Components, 49 Blocks (4 Templates · 5 RPG Realms), 9 Tranh 64-BIT, 16 VFX & 12 Skills!"
                  : "Nibble UI updated — 51 Components, 49 Blocks (4 Templates · 5 RPG Realms), 9 Paintings, 16 VFX & 12 Skills!"
              }
              countdownSec={1800}
              actionLabel={isVi ? "Khám phá" : "Explore"}
              onAction={() => setBannerKey((k) => k + 1)}
              dismissible
            />
          </div>
        ),
        controls: (
          <>
            {(["accent", "info", "success", "warning"] as const).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => {
                  setBannerVariant(v);
                  setBannerKey((k) => k + 1);
                }}
                className={`nb-surface px-2 py-0.5 text-[11px] font-bold uppercase ${bannerVariant === v ? "bg-[var(--nb-accent)]! text-[var(--nb-accent-fg)]!" : ""}`}
              >
                {v}
              </button>
            ))}
            <Button size="sm" variant="outline" onClick={() => setBannerKey((k) => k + 1)}>
              {isVi ? "Hiện lại" : "Reset"}
            </Button>
          </>
        ),
        code: `import { AnnouncementBar } from "nibble-ui";\n\n<AnnouncementBar variant="${bannerVariant}" message="Nibble UI v0.6 is live!" countdownSec={1800} actionLabel="Explore" dismissible />`,
      };

    case "context-menu":
      return {
        stage: (
          <div className="w-full max-w-xl space-y-4">
            <Menubar>
              <MenubarMenu>
                <MenubarTrigger>{isVi ? "Tệp" : "File"}</MenubarTrigger>
                <MenubarPortal>
                  <MenubarPositioner>
                    <MenubarPopup>
                      <MenubarItem onClick={() => setMenuLog("New Sprite (Ctrl+N)")}>
                        {isVi ? "Sprite mới" : "New Sprite"}
                        <MenubarShortcut>⌘N</MenubarShortcut>
                      </MenubarItem>
                      <MenubarItem onClick={() => setMenuLog("Export PNG")}>
                        {isVi ? "Xuất PNG" : "Export PNG"}
                      </MenubarItem>
                      <MenubarSeparator />
                      <MenubarItem destructive onClick={() => setMenuLog("Reset canvas")}>
                        {isVi ? "Xóa canvas" : "Clear canvas"}
                      </MenubarItem>
                    </MenubarPopup>
                  </MenubarPositioner>
                </MenubarPortal>
              </MenubarMenu>
              <MenubarMenu>
                <MenubarTrigger>{isVi ? "Xem" : "View"}</MenubarTrigger>
                <MenubarPortal>
                  <MenubarPositioner>
                    <MenubarPopup>
                      <MenubarItem onClick={() => setMenuLog("Density: 1px micro")}>1px Micro</MenubarItem>
                      <MenubarItem onClick={() => setMenuLog("Density: 2px crisp")}>2px Crisp</MenubarItem>
                    </MenubarPopup>
                  </MenubarPositioner>
                </MenubarPortal>
              </MenubarMenu>
            </Menubar>

            <ContextMenu>
              <ContextMenuTrigger className="nb-inset flex min-h-[150px] flex-col items-center justify-center gap-2 border-2 border-dashed border-[var(--nb-border)] p-6 text-center select-none">
                <span className="nb-font-display text-sm font-bold uppercase">
                  {isVi ? "Khu vực Canvas Pixel" : "Pixel Canvas Area"}
                </span>
                <span className="text-xs text-[var(--nb-muted)]">{menuLog}</span>
              </ContextMenuTrigger>
              <ContextMenuPortal>
                <ContextMenuPositioner>
                  <ContextMenuPopup>
                    <ContextMenuItem onClick={() => setMenuLog(isVi ? "Đã sao chép sprite" : "Copied sprite")}>
                      {isVi ? "Sao chép" : "Copy"}
                      <ContextMenuShortcut>⌘C</ContextMenuShortcut>
                    </ContextMenuItem>
                    <ContextMenuItem onClick={() => setMenuLog(isVi ? "Đã nhân đôi lớp" : "Duplicated layer")}>
                      {isVi ? "Nhân đôi" : "Duplicate"}
                    </ContextMenuItem>
                    <ContextMenuSeparator />
                    <ContextMenuCheckboxItem checked={snapGrid} onCheckedChange={(c) => setSnapGrid(Boolean(c))}>
                      {isVi ? "Bám lưới pixel" : "Snap to pixel grid"}
                    </ContextMenuCheckboxItem>
                    <ContextMenuSeparator />
                    <ContextMenuItem destructive onClick={() => setMenuLog(isVi ? "Đã xóa lớp" : "Deleted layer")}>
                      {isVi ? "Xóa lớp" : "Delete layer"}
                    </ContextMenuItem>
                  </ContextMenuPopup>
                </ContextMenuPositioner>
              </ContextMenuPortal>
            </ContextMenu>
          </div>
        ),
        controls: (
          <span className="nb-font-mono text-xs text-[var(--nb-muted)]">
            snapGrid={String(snapGrid)}
          </span>
        ),
        code: `import { ContextMenu, ContextMenuTrigger, ContextMenuPopup, ContextMenuItem } from "nibble-ui";\n\n<ContextMenu>\n  <ContextMenuTrigger>Right-click me</ContextMenuTrigger>\n  <ContextMenuPortal><ContextMenuPositioner><ContextMenuPopup>\n    <ContextMenuItem>Copy</ContextMenuItem>\n  </ContextMenuPopup></ContextMenuPositioner></ContextMenuPortal>\n</ContextMenu>`,
      };

    case "app-shell":
      return {
        stage: (
          <div className="w-full overflow-hidden border-2 border-[var(--nb-border)]">
            <AppShell
              contained
              brand={<span className="nb-font-display text-sm font-bold">NIBBLE OPS</span>}
              activeId={shellNav}
              onSelectNav={(item) => setShellNav(item.id)}
              headerRight={
                <div className="flex items-center gap-2">
                  <Badge variant="success">LIVE</Badge>
                  <Button size="sm" variant="outline"><BellIcon size={14} /></Button>
                </div>
              }
              navGroups={[
                {
                  label: isVi ? "Không gian" : "Workspace",
                  items: [
                    { id: "overview", label: isVi ? "Tổng quan" : "Overview", icon: <HomeIcon size={14} /> },
                    { id: "team", label: isVi ? "Thành viên" : "Team", icon: <UsersIcon size={14} />, badge: "6" },
                    { id: "logs", label: "Console", icon: <TerminalIcon size={14} /> },
                  ],
                },
                {
                  label: isVi ? "Hệ thống" : "System",
                  items: [
                    { id: "files", label: isVi ? "Tài nguyên" : "Assets", icon: <FileIcon size={14} /> },
                    { id: "settings", label: isVi ? "Cài đặt" : "Settings", icon: <SettingsIcon size={14} /> },
                  ],
                },
              ]}
              sidebarFooter={<span className="nb-font-mono text-[10px] text-[var(--nb-muted)]">v0.13.0 · 113 items</span>}
            >
              <div className="space-y-3 p-4">
                <div className="nb-font-display text-base font-bold uppercase">
                  {shellNav}
                </div>
                <p className="text-xs text-[var(--nb-muted)]">
                  {isVi
                    ? "AppShell chạy ở chế độ contained={true} để không chiếm toàn bộ viewport khi nhúng trong tài liệu."
                    : "AppShell runs with contained={true} so sidebar, header, and drawers stay inside this preview stage."}
                </p>
                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="nb-surface p-3"><div className="text-[10px] text-[var(--nb-muted)]">UPTIME</div><div className="nb-font-display text-lg font-bold">99.94%</div></div>
                  <div className="nb-surface p-3"><div className="text-[10px] text-[var(--nb-muted)]">BUILD</div><div className="nb-font-display text-lg font-bold">0.84s</div></div>
                  <div className="nb-surface p-3"><div className="text-[10px] text-[var(--nb-muted)]">AGENTS</div><div className="nb-font-display text-lg font-bold">4 ACTIVE</div></div>
                </div>
              </div>
            </AppShell>
          </div>
        ),
        controls: (
          <span className="nb-font-mono text-xs text-[var(--nb-muted)]">
            contained=true · activeId={shellNav}
          </span>
        ),
        code: `import { AppShell } from "nibble-ui";\n\n<AppShell contained brand="NIBBLE OPS" navGroups={navGroups} activeId="${shellNav}" onSelectNav={(item) => setActive(item.id)}>\n  <main>Content here</main>\n</AppShell>`,
      };

    case "uptime-heatmap":
      return {
        stage: (
          <div className="w-full space-y-5">
            <UptimeBar
              serviceName="registry.nibble-ui.dev"
              days={SAMPLE_UPTIME_DAYS}
              selectedDate={selectedDay?.date ?? null}
              onSelectDay={setSelectedDay}
              description={
                selectedDay
                  ? `${selectedDay.date} · ${selectedDay.status} (${selectedDay.latencyMs}ms)`
                  : isVi
                    ? "Bấm vào bất kỳ vạch ngày nào để xem độ trễ."
                    : "Click any day bar to inspect latency."
              }
            />
            <PixelHeatmap
              title={isVi ? "Hoạt động đóng góp (16 tuần)" : "Contribution activity (16 weeks)"}
              data={SAMPLE_HEATMAP_DAYS}
              weeks={16}
              legendLabels={isVi ? { less: "Ít", more: "Nhiều", totalLabel: "commit" } : undefined}
            />
          </div>
        ),
        controls: (
          <span className="nb-font-mono text-xs text-[var(--nb-muted)]">
            {selectedDay ? `${selectedDay.date}: ${selectedDay.status}` : "42 days · 16 weeks"}
          </span>
        ),
        code: `import { UptimeBar, PixelHeatmap } from "nibble-ui";\n\n<UptimeBar serviceName="registry.nibble-ui.dev" days={uptimeDays} />\n<PixelHeatmap title="Activity" data={heatmapDays} weeks={16} />`,
      };

    case "ai-agent":
      return {
        stage: (
          <div className="w-full space-y-4">
            <ContextWindow
              title={isVi ? "Ngữ cảnh phiên AI" : "AI Context Window"}
              usedTokens={usedTokens}
              maxTokens={128000}
              segments={[
                { label: "System", tokens: 12000, tone: "info" },
                { label: "Repo", tokens: 34400, tone: "accent" },
                { label: "Chat", tokens: usedTokens > 46400 ? usedTokens - 46400 : 0, tone: "warning" },
              ]}
              onCompact={() => setUsedTokens(42000)}
              compactLabel={isVi ? "Nén ngữ cảnh" : "Compact"}
            />
            <div className="grid gap-4 lg:grid-cols-2">
              <ToolCallCard
                toolName="build_registry"
                status="success"
                durationMs={412}
                summary={isVi ? "Đã sinh 113 mục JSON" : "Emitted 113 JSON items"}
                input={{ source: "packages/ui/src" }}
                output={{ items: 113, llmsTxt: true }}
                defaultOpen
              />
              <ApprovalPrompt
                title={isVi ? "Cập nhật apps/web/public/r/" : "Update apps/web/public/r/"}
                description={isVi ? "Ghi đè 113 tệp registry JSON đã biên dịch." : "Overwrite 113 compiled registry JSON artifacts."}
                command="npm run build:registry"
                risk="medium"
                status={approvalStatus}
                onApprove={() => setApprovalStatus("approved")}
                onDeny={() => setApprovalStatus("denied")}
                approveLabel={isVi ? "Phê duyệt" : "Approve"}
                denyLabel={isVi ? "Từ chối" : "Deny"}
                approvedLabel={isVi ? "Đã duyệt" : "Approved"}
                deniedLabel={isVi ? "Đã từ chối" : "Denied"}
              />
            </div>
            <ChatComposer
              models={[
                { id: "nibble-pro", label: "Pixel Pro" },
                { id: "nibble-fast", label: "8-Bit Flash" },
              ]}
              selectedModel={chatModel}
              onModelChange={setChatModel}
              streaming={chatStreaming}
              attachments={chatAttachments}
              onRemoveAttachment={(id) => setChatAttachments((prev) => prev.filter((a) => a.id !== id))}
              quickPrompts={
                isVi
                  ? ["Tạo form đăng nhập pixel", "Đổi sang theme RPG tối"]
                  : ["Build a pixel login form", "Switch to RPG Dark"]
              }
              placeholder={isVi ? "Nhắn yêu cầu cho trợ lý AI..." : "Ask the AI agent to build something..."}
              sendLabel={isVi ? "Gửi" : "Send"}
              stopLabel={isVi ? "Dừng" : "Stop"}
              onStop={() => setChatStreaming(false)}
              onSend={(text) => {
                setChatLog((prev) => [...prev.slice(-2), text]);
                setChatStreaming(true);
                window.setTimeout(() => setChatStreaming(false), 900);
              }}
            />
            {chatLog.length > 0 && (
              <div className="nb-font-mono text-[11px] text-[var(--nb-muted)]">
                {isVi ? "Tin vừa gửi:" : "Sent:"} {chatLog[chatLog.length - 1]}
              </div>
            )}
          </div>
        ),
        controls: (
          <Button size="sm" variant="outline" onClick={() => { setApprovalStatus("pending"); setUsedTokens(68400); }}>
            {isVi ? "Đặt lại demo" : "Reset demo"}
          </Button>
        ),
        code: `import { ChatComposer, ToolCallCard, ApprovalPrompt, ContextWindow } from "nibble-ui";\n\n<ContextWindow usedTokens={68400} maxTokens={128000} />\n<ToolCallCard toolName="build_registry" status="success" durationMs={412} />\n<ApprovalPrompt title="Rebuild registry" command="npm run build:registry" risk="medium" />\n<ChatComposer onSend={(text) => send(text)} />`,
      };

    case "decode-text":
      return {
        stage: (
          <div className="flex flex-col items-center gap-4 py-6 text-center">
            <DecodeText
              as="h2"
              playKey={decodeKey}
              text={isVi ? "THẾ GIỚI PIXEL ĐA THỜI ĐẠI" : "MULTI-ERA PIXEL ENGINE"}
              replayable
              speedMs={35}
              className="nb-font-display text-2xl font-bold tracking-wider sm:text-3xl"
            />
            <DecodeText
              playKey={decodeKey}
              text="NIBBLE_UI :: v1.0.0 :: 103_REGISTRY_ITEMS"
              speedMs={24}
              className="nb-font-mono text-xs text-[var(--nb-accent)]"
            />
          </div>
        ),
        controls: (
          <Button size="sm" onClick={() => setDecodeKey((k) => k + 1)}>
            {isVi ? "Giải mã lại" : "Replay decode"}
          </Button>
        ),
        code: `import { DecodeText } from "nibble-ui";\n\n<DecodeText as="h2" text="MULTI-ERA PIXEL ENGINE" replayable speedMs={35} />`,
      };

    case "pixel-weather":
      return {
        stage: (
          <div className="w-full max-w-md">
            <PixelWeather
              weather={weatherKind}
              onWeatherChange={setWeatherKind}
              bitDepth={weatherBitDepth}
              location={isVi ? "Hà Nội" : "Tokyo"}
              temperatureC={weatherKind === "snow" ? 1 : weatherKind === "sakura" ? 19 : 25}
              locale={isVi ? "vi" : "en"}
              interactive
            />
          </div>
        ),
        controls: (
          <>
            <select value={weatherBitDepth} onChange={(e) => setWeatherBitDepth(e.target.value as "8bit" | "16bit" | "32bit" | "64bit")} className="nb-inset px-1.5 py-0.5 text-[11px]">
              <option value="8bit">8-BIT</option>
              <option value="16bit">16-BIT</option>
              <option value="32bit">32-BIT</option>
              <option value="64bit">64-BIT</option>
            </select>
            <span className="nb-font-mono text-xs text-[var(--nb-muted)]">weather={weatherKind}</span>
          </>
        ),
        code: `import { PixelWeather } from "nibble-ui";\n\n<PixelWeather weather="${weatherKind}" bitDepth="${weatherBitDepth}" location="${isVi ? "Hà Nội" : "Tokyo"}" locale="${isVi ? "vi" : "en"}" interactive />`,
      };

    case "pixel-scene":
      return {
        stage: (
          <div className="w-full max-w-2xl overflow-hidden border-2 border-[var(--nb-border)]">
            <PixelScene
              scene={sceneKind}
              timeOfDay={sceneTime}
              weather={sceneWeather}
              bitDepth={sceneBitDepth}
              width={640}
              height={320}
            />
          </div>
        ),
        controls: (
          <>
            <select value={sceneKind} onChange={(e) => setSceneKind(e.target.value as PixelSceneKind)} className="nb-inset px-1.5 py-0.5 text-[11px]">
              <option value="meadow">meadow</option>
              <option value="cottage">cottage</option>
              <option value="castle">castle</option>
              <option value="cybercity">cybercity</option>
            </select>
            <select value={sceneTime} onChange={(e) => setSceneTime(e.target.value as PixelTimeOfDay)} className="nb-inset px-1.5 py-0.5 text-[11px]">
              <option value="dawn">dawn</option>
              <option value="day">day</option>
              <option value="sunset">sunset</option>
              <option value="night">night</option>
            </select>
            <select value={sceneWeather} onChange={(e) => setSceneWeather(e.target.value as PixelWeatherKind)} className="nb-inset px-1.5 py-0.5 text-[11px]">
              <option value="sunny">sunny</option>
              <option value="rain">rain</option>
              <option value="storm">storm</option>
              <option value="snow">snow</option>
              <option value="night">night</option>
              <option value="sakura">sakura</option>
            </select>
            <select value={sceneBitDepth} onChange={(e) => setSceneBitDepth(e.target.value as "8bit" | "16bit" | "32bit" | "64bit")} className="nb-inset px-1.5 py-0.5 text-[11px]">
              <option value="8bit">8-BIT</option>
              <option value="16bit">16-BIT</option>
              <option value="32bit">32-BIT</option>
              <option value="64bit">64-BIT</option>
            </select>
          </>
        ),
        code: `import { PixelScene } from "nibble-ui";\n\n<PixelScene scene="${sceneKind}" timeOfDay="${sceneTime}" weather="${sceneWeather}" bitDepth="${sceneBitDepth}" width={640} height={320} />`,
      };

    case "pixel-character":
      return {
        stage: (
          <div className="flex min-h-[190px] w-full flex-col items-center justify-end gap-3 p-4">
            <PixelCharacter
              character={charKind}
              action={charAction}
              facing={charFacing}
              size={64}
              name={charKind.toUpperCase()}
              hp={82}
              maxHp={100}
              speech={isVi ? "Sẵn sàng phiêu lưu!" : "Ready for quest!"}
            />
          </div>
        ),
        controls: (
          <>
            <select value={charKind} onChange={(e) => setCharKind(e.target.value as PixelCharacterKind)} className="nb-inset px-1.5 py-0.5 text-[11px]">
              {(["knight", "mage", "robot", "cat", "slime", "astronaut"] as const).map((k) => (
                <option key={k} value={k}>{k}</option>
              ))}
            </select>
            <select value={charAction} onChange={(e) => setCharAction(e.target.value as PixelCharacterAction)} className="nb-inset px-1.5 py-0.5 text-[11px]">
              {(["idle", "walk", "jump", "attack", "celebrate"] as const).map((a) => (
                <option key={a} value={a}>{a}</option>
              ))}
            </select>
            <Button size="sm" variant="outline" onClick={() => setCharFacing((f) => (f === "right" ? "left" : "right"))}>
              facing: {charFacing}
            </Button>
          </>
        ),
        code: `import { PixelCharacter } from "nibble-ui";\n\n<PixelCharacter character="${charKind}" action="${charAction}" facing="${charFacing}" size={64} hp={82} maxHp={100} speech="Ready for quest!" />`,
      };

    case "pixel-world":
      return {
        stage: (
          <div className="w-full">
            <PixelWorld
              defaultScene="cottage"
              defaultWeather="rain"
              defaultTimeOfDay="night"
              defaultCharacter="mage"
              defaultBitDepth="64bit"
              locale={isVi ? "vi" : "en"}
              location={isVi ? "Làng Pixel" : "Pixel Village"}
              interactive
              showControls
            />
          </div>
        ),
        controls: (
          <span className="nb-font-mono text-xs text-[var(--nb-muted)]">
            4 scenes × 6 weather × 4 times × 6 characters · 8/16/32/64-BIT
          </span>
        ),
        code: `import { PixelWorld } from "nibble-ui";\n\n<PixelWorld defaultScene="cottage" defaultWeather="rain" defaultTimeOfDay="night" defaultBitDepth="64bit" locale="${isVi ? "vi" : "en"}" />`,
      };

    case "dot-matrix":
      return {
        stage: (
          <div className="grid w-full gap-4 sm:grid-cols-2">
            <DotMatrixCard
              title={isVi ? "NHỊP TIM HỆ THỐNG" : "CORE TEMPO"}
              subtitle="LIVE NODE"
              value="128"
              unit="BPM"
              chartType={dotChart}
              bars={[3, 6, 4, 8, 5, 7, 9, 6, 4, 8]}
              accent
              footerLeft="CPU 18%"
              footerRight="OK"
            />
            <div className="nb-frame flex flex-col items-center justify-center gap-3 p-5">
              <DotMatrixDisplay value="20:26" dotSize={5} gap={1} charGap={2} accent />
              <span className="nb-font-mono text-[11px] text-[var(--nb-muted)]">
                DotMatrixDisplay (5×7 LED glyph map)
              </span>
            </div>
          </div>
        ),
        controls: (
          <>
            {(["bars", "wave", "grid"] as const).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setDotChart(c)}
                className={`nb-surface px-2 py-0.5 text-[11px] font-bold uppercase ${dotChart === c ? "bg-[var(--nb-accent)]! text-[var(--nb-accent-fg)]!" : ""}`}
              >
                {c}
              </button>
            ))}
          </>
        ),
        code: `import { DotMatrixCard, DotMatrixDisplay } from "nibble-ui";\n\n<DotMatrixCard title="CORE TEMPO" value="128" unit="BPM" chartType="${dotChart}" accent />\n<DotMatrixDisplay value="20:26" dotSize={5} accent />`,
      };

    case "pixel-liquid":
      return {
        stage: (
          <div className="w-full max-w-md">
            <PixelLiquidMeter
              title={isVi ? "Nhật ký uống nước" : "Hydration Meter"}
              subtitle={isVi ? "Mục tiêu hằng ngày" : "Daily target"}
              value={waterGlasses}
              max={8}
              unitLabel={isVi ? "ly" : "glasses"}
              incrementLabel={isVi ? "1 ly" : "glass"}
              undoLabel={isVi ? "Hoàn tác" : "Undo"}
              liquidTone={liquidTone}
              onChange={setWaterGlasses}
              showFaucet
            />
          </div>
        ),
        controls: (
          <>
            {(["cyan", "accent", "success", "warning"] as const).map((tone) => (
              <button
                key={tone}
                type="button"
                onClick={() => setLiquidTone(tone)}
                className={`nb-surface px-2 py-0.5 text-[11px] font-bold uppercase ${liquidTone === tone ? "bg-[var(--nb-accent)]! text-[var(--nb-accent-fg)]!" : ""}`}
              >
                {tone}
              </button>
            ))}
          </>
        ),
        code: `import { PixelLiquidMeter } from "nibble-ui";\n\n<PixelLiquidMeter title="Hydration" value={${waterGlasses}} max={8} liquidTone="${liquidTone}" showFaucet />`,
      };

    case "pixel-folder-deck":
      return {
        stage: (
          <div className="grid w-full items-start gap-6 md:grid-cols-2">
            <PixelFolder
              title={isVi ? "Tài liệu dự án" : "Project Notes"}
              subtitle="v0.6.0"
              itemCount={3}
              cards={[
                { id: "f1", title: "Micro-Pixel", subtitle: "1px/2px/3px/4px" },
                { id: "f2", title: "25 Flora", subtitle: "Living garden" },
                { id: "f3", title: "Registry", subtitle: "113 JSON items" },
              ]}
            />
            <PixelCardDeck
              cards={[
                {
                  id: "d1",
                  title: "8-BIT ARCADE",
                  badge: "ERA 01",
                  content: <p className="text-xs text-[var(--nb-muted)]">{isVi ? "Viền bậc thang, bóng cứng 45°." : "Stepped corners and bold 45° shadows."}</p>,
                },
                {
                  id: "d2",
                  title: "GAME BOY DMG",
                  badge: "ERA 02",
                  content: <p className="text-xs text-[var(--nb-muted)]">{isVi ? "Bảng màu olive 4 sắc cổ điển." : "Iconic 4-shade olive LCD palette."}</p>,
                },
                {
                  id: "d3",
                  title: "16-BIT JRPG",
                  badge: "ERA 03",
                  content: <p className="text-xs text-[var(--nb-muted)]">{isVi ? "Khung vàng kép hoàng gia." : "Ornate double gold frames."}</p>,
                },
              ]}
            />
          </div>
        ),
        controls: (
          <span className="nb-font-mono text-xs text-[var(--nb-muted)]">
            {isVi ? "Bấm mở folder hoặc lật thẻ" : "Click folder to fan or flip deck cards"}
          </span>
        ),
        code: `import { PixelFolder, PixelCardDeck } from "nibble-ui";\n\n<PixelFolder title="Project Notes" cards={notes} />\n<PixelCardDeck cards={deckItems} loop />`,
      };

    case "control-center":
      return {
        stage: (
          <div className="flex w-full flex-col items-center gap-6 md:flex-row md:items-start md:justify-center">
            <div className="w-full max-w-xs">
              <PixelControlCenter
                title={isVi ? "TRUNG TÂM ĐIỀU KHIỂN" : "CONTROL CENTER"}
                defaultBrightness={78}
                defaultVolume={64}
              />
            </div>
            <div className="nb-surface space-y-3 p-4">
              <div className="nb-font-display text-xs font-bold uppercase text-[var(--nb-muted)]">
                AvatarGroup
              </div>
              <AvatarGroup
                items={createSampleTeam(isVi)}
                max={4}
                size="md"
                inviteLabel={isVi ? "Mời" : "Invite"}
                onInvite={() => {}}
              />
            </div>
          </div>
        ),
        controls: (
          <span className="nb-font-mono text-xs text-[var(--nb-muted)]">
            2×2 toggles + vertical sliders + +N overflow
          </span>
        ),
        code: `import { PixelControlCenter, AvatarGroup } from "nibble-ui";\n\n<PixelControlCenter defaultBrightness={78} defaultVolume={64} />\n<AvatarGroup items={team} max={4} onInvite={inviteMember} />`,
      };

    case "pixel-flora":
      return {
        stage: (
          <div className="w-full space-y-5">
            <PixelTerrarium locale={isVi ? "vi" : "en"} defaultTimeOfDay="day" defaultBitDepth="64bit" animated />
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="nb-font-display font-bold uppercase text-[var(--nb-muted)]">
                  {isVi ? "25 Sprites Thiên nhiên & Sinh vật (bấm để chép)" : "25 Nature & Critter Sprites (click to copy)"}
                </span>
                {copiedFlora && (
                  <Badge variant="success">Copied &lt;PixelFlora name=&quot;{copiedFlora}&quot; /&gt;</Badge>
                )}
              </div>
              <div className="grid grid-cols-5 gap-2 sm:grid-cols-8 md:grid-cols-10">
                {PIXEL_FLORA_NAMES.map((floraName) => (
                  <button
                    key={floraName}
                    type="button"
                    onClick={() => {
                      void copyToClipboard(`<PixelFlora name="${floraName}" size={32} />`);
                      setCopiedFlora(floraName);
                    }}
                    title={isVi ? PIXEL_FLORA_META[floraName].labelVi : PIXEL_FLORA_META[floraName].label}
                    className="nb-surface nb-interactive flex cursor-pointer flex-col items-center justify-center gap-1 p-2"
                  >
                    <PixelFlora name={floraName} size={28} />
                    <span className="w-full truncate text-center font-mono text-[9px] text-[var(--nb-muted)]">
                      {floraName}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ),
        controls: (
          <span className="nb-font-mono text-xs text-[var(--nb-muted)]">
            <GlobeIcon size={12} className="mr-1 inline" />25 living sprites
          </span>
        ),
        code: `import { PixelFlora, PixelTerrarium } from "nibble-ui";\n\n<PixelTerrarium locale="${isVi ? "vi" : "en"}" defaultTimeOfDay="day" />\n<PixelFlora name="sakura-tree" size={48} animated />`,
      };

    default:
      return {
        stage: <div className="text-sm text-[var(--nb-muted)]">No demo</div>,
        controls: null,
        code: "",
      };
  }
}

// Re-export unused icon guard just in case
export const _PHASE5_DEMO_ICONS = SearchIcon;
