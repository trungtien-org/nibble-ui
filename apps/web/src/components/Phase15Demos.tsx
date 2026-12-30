import * as React from "react";
import {
  AvatarGroup,
  Badge,
  Button,
  Callout,
  Checkbox,
  ChevronRightIcon,
  CopyField,
  EmptyState,
  FolderIcon,
  GridIcon,
  InlineEdit,
  ListIcon,
  NumberStepper,
  PixelMeter,
  PixelRating,
  PixelSparkline,
  SegmentedControl,
  SlideToConfirm,
  SparklesIcon,
  StatusDot,
  SwordIcon,
  type PixelRatingVariant,
  type StatusDotState,
} from "nibble-ui";
import { useI18n } from "../i18n";
import { Link } from "../lib/router";

export interface Phase15DemoConfig {
  stage: React.ReactNode;
  controls?: React.ReactNode;
  code: string;
}

export function usePhase15Demo(name: string): Phase15DemoConfig | null {
  const { locale } = useI18n();
  const isVi = locale === "vi";

  const [segView, setSegView] = React.useState("grid");
  const [segFull, setSegFull] = React.useState(false);

  const [stepperVal, setStepperVal] = React.useState(4);
  const [stepperStep, setStepperStep] = React.useState(1);

  const [dotStatus, setDotStatus] = React.useState<StatusDotState>("online");
  const [dotPulse, setDotPulse] = React.useState(true);

  const [calloutKey, setCalloutKey] = React.useState(0);

  const [copyMasked, setCopyMasked] = React.useState(false);

  const [heroName, setHeroName] = React.useState("Aria Blade");

  const [avatarMax, setAvatarMax] = React.useState(3);

  const [ratingVal, setRatingVal] = React.useState(3.5);
  const [ratingVariant, setRatingVariant] =
    React.useState<PixelRatingVariant>("heart");
  const [ratingHalf, setRatingHalf] = React.useState(true);

  const [sparkStepped, setSparkStepped] = React.useState(true);

  const [meterHp, setMeterHp] = React.useState(82);
  const [meterCpu, setMeterCpu] = React.useState(68);

  const [slideConfirmed, setSlideConfirmed] = React.useState(false);

  const [emptyCompact, setEmptyCompact] = React.useState(false);

  switch (name) {
    case "segmented-control":
      return {
        stage: (
          <div className="flex w-full max-w-md flex-col items-center gap-4">
            <SegmentedControl
              aria-label="View mode"
              value={segView}
              onValueChange={setSegView}
              fullWidth={segFull}
              options={[
                { value: "grid", label: isVi ? "Lưới" : "Grid", icon: <GridIcon size={13} /> },
                { value: "list", label: isVi ? "Danh sách" : "List", icon: <ListIcon size={13} /> },
                { value: "map", label: isVi ? "Bản đồ" : "Map", badge: "NEW" },
              ]}
            />
            <div className="text-xs text-[var(--nb-muted)]">
              {isVi ? "Đang chọn:" : "Selected:"}{" "}
              <strong className="nb-font-mono text-[var(--nb-fg)]">{segView}</strong>
            </div>
          </div>
        ),
        controls: (
          <Checkbox
            label="fullWidth"
            checked={segFull}
            onCheckedChange={setSegFull}
          />
        ),
        code: `import { SegmentedControl } from "nibble-ui";

<SegmentedControl
  defaultValue="grid"
  fullWidth={${segFull}}
  options={[
    { value: "grid", label: "Grid" },
    { value: "list", label: "List" },
    { value: "map", label: "Map", badge: "NEW" },
  ]}
/>`,
      };

    case "number-stepper":
      return {
        stage: (
          <div className="flex flex-col items-center gap-4">
            <NumberStepper
              aria-label="Health potions"
              value={stepperVal}
              onValueChange={setStepperVal}
              min={0}
              max={20}
              step={stepperStep}
              unit="QTY"
            />
            <p className="text-xs text-[var(--nb-muted)]">
              {isVi
                ? "Nhấn giữ − / + để tăng giảm liên tục hoặc dùng phím mũi tên."
                : "Hold − / + to auto-repeat, or focus the number and use arrow keys."}
            </p>
          </div>
        ),
        controls: (
          <div className="flex items-center gap-2">
            {[1, 2, 5].map((s) => (
              <Button
                key={s}
                size="sm"
                variant={stepperStep === s ? "primary" : "outline"}
                onClick={() => setStepperStep(s)}
              >
                step {s}
              </Button>
            ))}
          </div>
        ),
        code: `import { NumberStepper } from "nibble-ui";

<NumberStepper
  defaultValue={4}
  min={0}
  max={20}
  step={${stepperStep}}
  unit="QTY"
/>`,
      };

    case "status-dot":
      return {
        stage: (
          <div className="flex flex-wrap items-center justify-center gap-5">
            <StatusDot status={dotStatus} pulse={dotPulse} label={dotStatus.toUpperCase()} size="lg" />
            <StatusDot status="online" pulse={dotPulse} label="API Ready" />
            <StatusDot status="idle" label="Idle 4m" />
            <StatusDot status="busy" pulse={dotPulse} label="Building" shape="diamond" />
            <StatusDot status="error" label="Failed" />
            <StatusDot status="offline" label="Offline" />
          </div>
        ),
        controls: (
          <div className="flex flex-wrap items-center gap-2">
            {(["online", "idle", "busy", "error", "offline"] as const).map((s) => (
              <Button
                key={s}
                size="sm"
                variant={dotStatus === s ? "primary" : "outline"}
                onClick={() => setDotStatus(s)}
              >
                {s}
              </Button>
            ))}
            <Checkbox label="pulse" checked={dotPulse} onCheckedChange={setDotPulse} />
          </div>
        ),
        code: `import { StatusDot } from "nibble-ui";

<StatusDot status="${dotStatus}" pulse={${dotPulse}} label="API Ready" />`,
      };

    case "callout":
      return {
        stage: (
          <div key={calloutKey} className="w-full max-w-lg space-y-3">
            <Callout tone="info" title={isVi ? "Mẹo hệ thống" : "System Note"}>
              {isVi
                ? "Mọi component đều chuyển tức thì qua 5 kỷ nguyên pixel bằng data-nibble-theme."
                : "Every component switches across 5 pixel eras live via data-nibble-theme."}
            </Callout>
            <Callout tone="success" title={isVi ? "Lưu game thành công" : "Checkpoint Saved"} compact>
              {isVi ? "Slot #1 đã được sao lưu an toàn." : "Slot #1 synced to local cartridge."}
            </Callout>
            <Callout tone="warning" title={isVi ? "Pin yếu" : "Low Battery"} dismissible>
              {isVi ? "Hãy lưu tiến trình trước khi đóng trình duyệt." : "Save your progress before closing the tab."}
            </Callout>
            <Callout tone="danger" title={isVi ? "Mất kết nối" : "Connection Lost"} compact>
              {isVi ? "Đang thử kết nối lại máy chủ..." : "Retrying sync with pixel server..."}
            </Callout>
          </div>
        ),
        controls: (
          <Button size="sm" variant="outline" onClick={() => setCalloutKey((k) => k + 1)}>
            {isVi ? "Khôi phục callout đã đóng" : "Reset dismissed callouts"}
          </Button>
        ),
        code: `import { Callout } from "nibble-ui";

<Callout tone="warning" title="Low Battery" dismissible>
  Save your progress before closing the tab.
</Callout>`,
      };

    case "copy-field":
      return {
        stage: (
          <div className="w-full max-w-lg space-y-3">
            <CopyField
              label={isVi ? "Lệnh cài shadcn Registry" : "shadcn Registry Command"}
              value="npx shadcn@latest add https://trungtien-org.github.io/nibble-ui/r/button.json"
            />
            <CopyField
              label={isVi ? "Mã bí mật phiên" : "Session Token"}
              value="nbl_live_8bit_9942_a7f1"
              masked={copyMasked}
              size="sm"
            />
          </div>
        ),
        controls: (
          <Checkbox
            label="masked"
            checked={copyMasked}
            onCheckedChange={setCopyMasked}
          />
        ),
        code: `import { CopyField } from "nibble-ui";

<CopyField
  label="shadcn Registry Command"
  value="npx shadcn@latest add https://trungtien-org.github.io/nibble-ui/r/button.json"
  masked={${copyMasked}}
/>`,
      };

    case "inline-edit":
      return {
        stage: (
          <div className="w-full max-w-sm space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-[var(--nb-muted)]">
              {isVi ? "Tên nhân vật (nhấp để sửa)" : "Character Name (click to edit)"}
            </div>
            <InlineEdit
              aria-label="Character name"
              value={heroName}
              onSave={setHeroName}
            />
            <p className="text-xs text-[var(--nb-muted)]">
              {isVi
                ? "Nhấn Enter để lưu, Esc để hủy. Layout không hề bị giật."
                : "Press Enter to commit, Escape to revert. Zero layout shift."}
            </p>
          </div>
        ),
        code: `import { InlineEdit } from "nibble-ui";

<InlineEdit
  aria-label="Character name"
  defaultValue="Aria Blade"
  onSave={(next) => console.log("Saved:", next)}
/>`,
      };

    case "avatar-group":
      return {
        stage: (
          <div className="flex flex-col items-center gap-4">
            <AvatarGroup
              max={avatarMax}
              size="lg"
              items={[
                { name: "Aria Blade", role: "Knight", status: "online", tone: "accent" },
                { name: "Kai Volt", role: "Mage", status: "online", tone: "info" },
                { name: "Nora Pixel", role: "Healer", status: "idle", tone: "success" },
                { name: "Toby Byte", role: "Rogue", status: "busy", tone: "warning" },
                { name: "Mina Flux", role: "Bard", status: "offline", tone: "neutral" },
              ]}
            />
            <p className="text-xs text-[var(--nb-muted)]">
              {isVi
                ? "Di chuột hoặc Tab vào từng avatar để xem tooltip tên & vai trò."
                : "Hover or Tab across avatars to inspect member name tooltips."}
            </p>
          </div>
        ),
        controls: (
          <div className="flex items-center gap-2">
            {[2, 3, 4].map((m) => (
              <Button
                key={m}
                size="sm"
                variant={avatarMax === m ? "primary" : "outline"}
                onClick={() => setAvatarMax(m)}
              >
                max={m}
              </Button>
            ))}
          </div>
        ),
        code: `import { AvatarGroup } from "nibble-ui";

<AvatarGroup
  max={${avatarMax}}
  items={[
    { name: "Aria Blade", role: "Knight", status: "online" },
    { name: "Kai Volt", role: "Mage", status: "online" },
    { name: "Nora Pixel", role: "Healer", status: "idle" },
    { name: "Toby Byte", role: "Rogue", status: "busy" },
  ]}
/>`,
      };

    case "rating":
      return {
        stage: (
          <div className="flex flex-col items-center gap-4">
            <PixelRating
              aria-label="Quest rating"
              value={ratingVal}
              onValueChange={setRatingVal}
              variant={ratingVariant}
              allowHalf={ratingHalf}
              size="lg"
              showValue
            />
            <p className="text-xs text-[var(--nb-muted)]">
              {isVi
                ? "Nhấp nửa trái/phải để chọn 0.5 hoặc dùng phím mũi tên."
                : "Click left/right half for 0.5 increments or use Arrow keys."}
            </p>
          </div>
        ),
        controls: (
          <div className="flex flex-wrap items-center gap-2">
            {(["heart", "star", "exp"] as const).map((v) => (
              <Button
                key={v}
                size="sm"
                variant={ratingVariant === v ? "primary" : "outline"}
                onClick={() => setRatingVariant(v)}
              >
                {v}
              </Button>
            ))}
            <Checkbox label="allowHalf" checked={ratingHalf} onCheckedChange={setRatingHalf} />
          </div>
        ),
        code: `import { PixelRating } from "nibble-ui";

<PixelRating
  defaultValue={3.5}
  variant="${ratingVariant}"
  allowHalf={${ratingHalf}}
  showValue
/>`,
      };

    case "sparkline":
      return {
        stage: (
          <div className="grid w-full max-w-lg gap-5 sm:grid-cols-2">
            <div className="nb-well p-3.5">
              <PixelSparkline
                label="FPS · 60Hz"
                data={[48, 52, 58, 54, 60, 59, 60, 57, 60]}
                labels={["01s", "02s", "03s", "04s", "05s", "06s", "07s", "08s", "09s"]}
                stepped={sparkStepped}
                tone="success"
                formatValue={(v) => `${v} fps`}
              />
            </div>
            <div className="nb-well p-3.5">
              <PixelSparkline
                label="Latency"
                data={[42, 39, 51, 34, 28, 31, 24, 26, 21]}
                stepped={sparkStepped}
                tone="accent"
                formatValue={(v) => `${v} ms`}
              />
            </div>
          </div>
        ),
        controls: (
          <Checkbox
            label="stepped"
            checked={sparkStepped}
            onCheckedChange={setSparkStepped}
          />
        ),
        code: `import { PixelSparkline } from "nibble-ui";

<PixelSparkline
  label="FPS"
  data={[48, 52, 58, 54, 60, 59, 60]}
  stepped={${sparkStepped}}
  tone="success"
  formatValue={(v) => \`\${v} fps\`}
/>`,
      };

    case "meter":
      return {
        stage: (
          <div className="w-full max-w-md space-y-4">
            <PixelMeter
              label={isVi ? "Máu nhân vật (HP)" : "Hero Health (HP)"}
              value={meterHp}
              low={30}
              high={70}
              optimum={100}
            />
            <PixelMeter
              label={isVi ? "Tải CPU máy chủ" : "Server CPU Load"}
              value={meterCpu}
              low={40}
              high={80}
              optimum={0}
            />
          </div>
        ),
        controls: (
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <label className="inline-flex items-center gap-2">
              <span className="font-mono text-[var(--nb-muted)]">HP: {meterHp}%</span>
              <input
                type="range"
                min={0}
                max={100}
                value={meterHp}
                onChange={(e) => setMeterHp(Number(e.target.value))}
                className="w-24 accent-[var(--nb-accent)]"
              />
            </label>
            <label className="inline-flex items-center gap-2">
              <span className="font-mono text-[var(--nb-muted)]">CPU: {meterCpu}%</span>
              <input
                type="range"
                min={0}
                max={100}
                value={meterCpu}
                onChange={(e) => setMeterCpu(Number(e.target.value))}
                className="w-24 accent-[var(--nb-accent)]"
              />
            </label>
          </div>
        ),
        code: `import { PixelMeter } from "nibble-ui";

<PixelMeter label="Hero HP" value={${meterHp}} low={30} high={70} optimum={100} />
<PixelMeter label="CPU Load" value={${meterCpu}} low={40} high={80} optimum={0} />`,
      };

    case "slide-to-confirm":
      return {
        stage: (
          <div className="w-full max-w-sm space-y-3">
            <SlideToConfirm
              label={isVi ? "Kéo để xóa slot lưu" : "Slide to wipe save slot"}
              confirmedLabel={isVi ? "Đã xác nhận!" : "Save slot wiped!"}
              tone="danger"
              confirmed={slideConfirmed}
              onConfirm={() => setSlideConfirmed(true)}
              resettable
              onReset={() => setSlideConfirmed(false)}
            />
            <p className="text-xs text-[var(--nb-muted)]">
              {isVi
                ? "Kéo qua ngưỡng 82% hoặc nhấn Tab + Enter trên nút trượt."
                : "Drag past 82% threshold or focus the thumb and press Enter."}
            </p>
          </div>
        ),
        code: `import { SlideToConfirm } from "nibble-ui";

<SlideToConfirm
  label="Slide to wipe save slot"
  confirmedLabel="Save slot wiped!"
  tone="danger"
  resettable
  onConfirm={() => console.log("Confirmed")}
/>`,
      };

    case "empty-state":
      return {
        stage: (
          <div className="w-full max-w-md">
            <EmptyState
              compact={emptyCompact}
              icon={<FolderIcon size={20} />}
              title={isVi ? "Chưa có nhiệm vụ nào" : "No quests logged yet"}
              description={
                isVi
                  ? "Tạo nhiệm vụ đầu tiên để theo dõi EXP và chiến lợi phẩm của đội."
                  : "Create your first quest entry to start tracking party EXP and loot."
              }
              action={
                <Button size="sm">
                  <SwordIcon size={13} />
                  {isVi ? "Tạo nhiệm vụ" : "New Quest"}
                </Button>
              }
            />
          </div>
        ),
        controls: (
          <Checkbox
            label="compact"
            checked={emptyCompact}
            onCheckedChange={setEmptyCompact}
          />
        ),
        code: `import { Button, EmptyState, FolderIcon } from "nibble-ui";

<EmptyState
  compact={${emptyCompact}}
  icon={<FolderIcon size={20} />}
  title="No quests logged yet"
  description="Create your first quest entry to start tracking party EXP."
  action={<Button size="sm">New Quest</Button>}
/>`,
      };

    default:
      return null;
  }
}

/**
 * Live interactive 12 Micro-Components Lab embedded on the Homepage.
 * Follows knu-* hierarchy rules: max 2 bordered surface layers, generous whitespace,
 * tonal .nb-well grouping, zero clutter, 100% live interactive across all 5 eras.
 */
export function MicroComponentsLab() {
  const { locale } = useI18n();
  const isVi = locale === "vi";

  const [segMode, setSegMode] = React.useState("arcade");
  const [potions, setPotions] = React.useState(6);
  const [heroTitle, setHeroTitle] = React.useState("Pixel Paladin");
  const [rating, setRating] = React.useState(4.5);
  const [hp, setHp] = React.useState(86);
  const [cpu, setCpu] = React.useState(58);
  const [confirmed, setConfirmed] = React.useState(false);

  return (
    <section id="micro-components" className="space-y-6 scroll-mt-24">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div className="space-y-2">
          <Badge variant="accent">
            <SparklesIcon size={12} />
            {isVi ? "V0.15.0 · 12 MICRO-COMPONENTS MỚI" : "V0.15.0 · 12 NEW MICRO-COMPONENTS"}
          </Badge>
          <h2 className="nb-font-display text-2xl font-bold tracking-tight sm:text-3xl">
            {isVi
              ? "Những mảnh ghép nhỏ gọn, tinh xảo từng pixel"
              : "Essential Micro-Components, Crafted to the Pixel"}
          </h2>
          <p className="max-w-2xl text-sm text-[var(--nb-muted)]">
            {isVi
              ? "12 component nhỏ thiết yếu cho ứng dụng thực tế — phản hồi chạm sắc gọn, 0 box lồng thừa, bàn phím & reduced-motion chuẩn mực."
              : "12 tactile everyday primitives built from scratch in Nibble's pixel grammar — crisp press feedback, zero box-in-box clutter, full keyboard & reduced-motion parity."}
          </p>
        </div>
        <Link to="/docs/components" className="shrink-0 no-underline">
          <Button variant="outline" size="sm" className="nb-font-mono tabular-nums">
            {isVi ? "Xem tất cả 125 mục" : "Browse all 125 items"}
            <ChevronRightIcon size={14} />
          </Button>
        </Link>
      </div>

      {/* 3-column clean grid — single outer .nb-surface per tile, zero nested heavy borders */}
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {/* Tile 1: SegmentedControl + NumberStepper */}
        <article className="nb-surface flex min-w-0 flex-col justify-between gap-4 bg-[var(--nb-surface)] p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="nb-font-display text-xs font-bold uppercase tracking-wider text-[var(--nb-muted)]">
              SegmentedControl · NumberStepper
            </span>
            <Link
              to="/docs/components/segmented-control"
              className="inline-flex min-h-6 items-center px-1 text-[11px] font-bold text-[var(--nb-accent)] no-underline hover:underline"
            >
              Docs →
            </Link>
          </div>
          <div className="space-y-4">
            <SegmentedControl
              aria-label="Difficulty preset"
              value={segMode}
              onValueChange={setSegMode}
              fullWidth
              size="sm"
              options={[
                { value: "story", label: isVi ? "Cốt truyện" : "Story" },
                { value: "arcade", label: "Arcade" },
                { value: "hard", label: isVi ? "Khó" : "Hard" },
              ]}
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-medium text-[var(--nb-muted)]">
                {isVi ? "Bình hồi máu" : "Health Potions"}
              </span>
              <NumberStepper
                aria-label="Health potions"
                value={potions}
                onValueChange={setPotions}
                min={0}
                max={99}
                unit="x"
                size="sm"
              />
            </div>
          </div>
        </article>

        {/* Tile 2: StatusDot + AvatarGroup */}
        <article className="nb-surface flex min-w-0 flex-col justify-between gap-4 bg-[var(--nb-surface)] p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="nb-font-display text-xs font-bold uppercase tracking-wider text-[var(--nb-muted)]">
              StatusDot · AvatarGroup
            </span>
            <Link
              to="/docs/components/status-dot"
              className="inline-flex min-h-6 items-center px-1 text-[11px] font-bold text-[var(--nb-accent)] no-underline hover:underline"
            >
              Docs →
            </Link>
          </div>
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3.5">
              <StatusDot status="online" pulse label="Online" />
              <StatusDot status="busy" shape="diamond" label="Questing" />
              <StatusDot status="idle" label="AFK" />
              <StatusDot status="offline" label="Offline" />
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-medium text-[var(--nb-muted)]">
                {isVi ? "Tổ đội hoạt động" : "Active Party"}
              </span>
              <AvatarGroup
                max={3}
                size="sm"
                items={[
                  { name: "Aria Blade", role: "Knight", status: "online" },
                  { name: "Kai Volt", role: "Mage", status: "online" },
                  { name: "Nora Pixel", role: "Healer", status: "idle" },
                  { name: "Toby Byte", role: "Rogue", status: "busy" },
                  { name: "Mina Flux", role: "Bard", status: "offline" },
                ]}
              />
            </div>
          </div>
        </article>

        {/* Tile 3: PixelRating + InlineEdit */}
        <article className="nb-surface flex min-w-0 flex-col justify-between gap-4 bg-[var(--nb-surface)] p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="nb-font-display text-xs font-bold uppercase tracking-wider text-[var(--nb-muted)]">
              PixelRating · InlineEdit
            </span>
            <Link
              to="/docs/components/rating"
              className="inline-flex min-h-6 items-center px-1 text-[11px] font-bold text-[var(--nb-accent)] no-underline hover:underline"
            >
              Docs →
            </Link>
          </div>
          <div className="space-y-3">
            <InlineEdit
              aria-label="Hero name"
              value={heroTitle}
              onSave={setHeroTitle}
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <PixelRating
                aria-label="Heart rating"
                value={rating}
                onValueChange={setRating}
                allowHalf
                variant="heart"
                showValue
              />
              <PixelRating
                aria-label="EXP pips"
                defaultValue={4}
                variant="exp"
                size="sm"
              />
            </div>
          </div>
        </article>

        {/* Tile 4: PixelSparkline + PixelMeter */}
        <article className="nb-surface flex min-w-0 flex-col justify-between gap-4 bg-[var(--nb-surface)] p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="nb-font-display text-xs font-bold uppercase tracking-wider text-[var(--nb-muted)]">
              PixelSparkline · PixelMeter
            </span>
            <Link
              to="/docs/components/sparkline"
              className="inline-flex min-h-6 items-center px-1 text-[11px] font-bold text-[var(--nb-accent)] no-underline hover:underline"
            >
              Docs →
            </Link>
          </div>
          <div className="space-y-3.5">
            <PixelSparkline
              label="Frame Rate"
              data={[50, 54, 60, 57, 60, 59, 60, 58, 60]}
              tone="success"
              formatValue={(v) => `${v} fps`}
            />
            <div className="space-y-2.5">
              <PixelMeter label="HP" value={hp} low={30} high={70} optimum={100} size="sm" />
              <PixelMeter label="CPU" value={cpu} low={40} high={80} optimum={0} size="sm" />
              <div className="flex gap-2 pt-0.5">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setHp((v) => (v <= 24 ? 92 : v - 32));
                    setCpu((v) => (v >= 85 ? 28 : v + 24));
                  }}
                >
                  {isVi ? "Đổi ngưỡng" : "Cycle Zones"}
                </Button>
              </div>
            </div>
          </div>
        </article>

        {/* Tile 5: CopyField + Callout + SlideToConfirm */}
        <article className="nb-surface flex min-w-0 flex-col justify-between gap-3.5 bg-[var(--nb-surface)] p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="nb-font-display text-xs font-bold uppercase tracking-wider text-[var(--nb-muted)]">
              CopyField · Callout · SlideToConfirm
            </span>
            <Link
              to="/docs/components/slide-to-confirm"
              className="inline-flex min-h-6 items-center px-1 text-[11px] font-bold text-[var(--nb-accent)] no-underline hover:underline"
            >
              Docs →
            </Link>
          </div>
          <div className="space-y-3">
            <CopyField
              size="sm"
              value="npx shadcn@latest add https://trungtien-org.github.io/nibble-ui/r/meter.json"
            />
            <Callout tone="info" compact>
              {isVi
                ? "Kéo thanh dưới qua 82% hoặc nhấn Enter để chốt hành động."
                : "Slide past 82% or press Enter to commit high-stakes actions."}
            </Callout>
            <SlideToConfirm
              label={isVi ? "Kéo để triển khai v0.15" : "Slide to deploy v0.15"}
              confirmedLabel={isVi ? "Đã triển khai!" : "Deployed v0.15!"}
              confirmed={confirmed}
              onConfirm={() => setConfirmed(true)}
              resettable
              onReset={() => setConfirmed(false)}
            />
          </div>
        </article>

        {/* Tile 6: EmptyState */}
        <article className="nb-surface flex min-w-0 flex-col justify-between gap-3 bg-[var(--nb-surface)] p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="nb-font-display text-xs font-bold uppercase tracking-wider text-[var(--nb-muted)]">
              EmptyState
            </span>
            <Link
              to="/docs/components/empty-state"
              className="inline-flex min-h-6 items-center px-1 text-[11px] font-bold text-[var(--nb-accent)] no-underline hover:underline"
            >
              Docs →
            </Link>
          </div>
          <EmptyState
            compact
            bordered={false}
            icon={<FolderIcon size={18} />}
            title={isVi ? "Hòm đồ đang trống" : "No loot collected yet"}
            description={
              isVi
                ? "Hoàn thành nhiệm vụ đầu tiên để mở khóa vật phẩm pixel."
                : "Finish your first quest to unlock themed pixel gear."
            }
            action={
              <Link to="/docs/components/empty-state" className="no-underline">
                <Button size="sm" variant="secondary">
                  <SwordIcon size={13} />
                  {isVi ? "Mở EmptyState" : "Open Demo"}
                </Button>
              </Link>
            }
          />
        </article>
      </div>
    </section>
  );
}
