import * as React from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  ArcadeDock,
  Avatar,
  AvatarFallback,
  Badge,
  BoltIcon,
  Button,
  Checkbox,
  CoinIcon,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandMenu,
  CommandSeparator,
  CrtOverlay,
  HeartIcon,
  InventoryGrid,
  Kbd,
  PixelPlayer,
  SearchIcon,
  Select,
  SelectGroup,
  SelectGroupLabel,
  SelectItem,
  SelectPopup,
  SelectPortal,
  SelectPositioner,
  SelectTrigger,
  SelectValue,
  SettingsIcon,
  ShieldIcon,
  SimpleTooltip,
  Slider,
  SparklesIcon,
  Spinner,
  StarIcon,
  SwordIcon,
  TerminalIcon,
  ToastProvider,
  ToastViewport,
  Toggle,
  ToggleGroup,
  TrophyIcon,
  type CrtIntensity,
  type CrtPhosphor,
  type InventoryItem,
  useToast,
} from "nibble-ui";
import { useI18n } from "../i18n";

export interface Phase2DemoResult {
  stage: React.ReactNode;
  controls: React.ReactNode;
  code: string;
}

function ControlSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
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

function ToastDemoInner({ isVi }: { isVi: boolean }) {
  const { toast } = useToast();

  return (
    <div className="flex flex-wrap items-center justify-center gap-2.5">
      <Button
        size="sm"
        variant="outline"
        onClick={() =>
          toast({
            title: isVi ? "Đã lưu khe băng #1" : "Saved Slot #1",
            description: isVi
              ? "Toàn bộ tiến độ ở Lâu đài Pixel đã được ghi."
              : "All progress in Pixel Citadel has been stored.",
            variant: "default",
          })
        }
      >
        Default
      </Button>
      <Button
        size="sm"
        variant="secondary"
        onClick={() =>
          toast({
            title: isVi ? "Nhiệm vụ hoàn thành!" : "Quest Completed!",
            description: isVi ? "+250 XP · +100 Vàng" : "+250 XP · +100 Gold",
            variant: "success",
          })
        }
      >
        Success
      </Button>
      <Button
        size="sm"
        variant="primary"
        onClick={() =>
          toast({
            title: isVi ? "Cảnh báo HP thấp" : "Low HP Warning",
            description: isVi
              ? "Chỉ còn 18% máu — hãy dùng bình hồi phục."
              : "Only 18% health left — use a potion.",
            variant: "warning",
          })
        }
      >
        Warning
      </Button>
      <Button
        size="sm"
        variant="danger"
        onClick={() =>
          toast({
            title: isVi ? "Kết nối thất bại" : "Connection Lost",
            description: isVi
              ? "Không thể đồng bộ bảng xếp hạng arcade."
              : "Unable to sync arcade leaderboard.",
            variant: "danger",
          })
        }
      >
        Danger
      </Button>
    </div>
  );
}

export function createSampleInventory(isVi: boolean): InventoryItem[] {
  return [
    {
      id: "sword-wood",
      name: isVi ? "Kiếm Gỗ Tập Sự" : "Apprentice Blade",
      rarity: "common",
      category: isVi ? "Vũ khí" : "Weapon",
      icon: <SwordIcon size={20} />,
      description: isVi
        ? "Thanh kiếm nhẹ dành cho người mới bước vào thế giới 8-bit."
        : "A balanced starter sword forged for new 8-bit adventurers.",
      stats: [
        { label: "ATK", value: "+12" },
        { label: "SPD", value: "+4" },
      ],
    },
    {
      id: "shield-crt",
      name: isVi ? "Khiên Kính CRT" : "CRT Glass Shield",
      rarity: "rare",
      category: isVi ? "Giáp" : "Armor",
      icon: <ShieldIcon size={20} />,
      equipped: true,
      description: isVi
        ? "Hấp thụ nhiễu scanline và tăng phòng thủ phép thuật."
        : "Deflects scanline interference and boosts arcane defense.",
      stats: [
        { label: "DEF", value: "+28" },
        { label: "RES", value: "+15%" },
      ],
    },
    {
      id: "potion-hp",
      name: isVi ? "Bình Hồi Máu" : "Ruby Potion",
      rarity: "common",
      category: isVi ? "Tiêu hao" : "Consumable",
      quantity: 5,
      icon: <HeartIcon size={20} />,
      description: isVi
        ? "Khôi phục ngay 50 HP giữa trận chiến căng thẳng."
        : "Restores 50 HP instantly during heated encounters.",
      stats: [{ label: "HEAL", value: "+50 HP" }],
    },
    {
      id: "spark-core",
      name: isVi ? "Lõi Pha Lê Tím" : "Void Crystal",
      rarity: "epic",
      category: isVi ? "Cổ vật" : "Relic",
      icon: <SparklesIcon size={20} />,
      description: isVi
        ? "Cộng hưởng với token CSS giúp đòn đánh nổ tia chớp pixel."
        : "Resonates with CSS tokens to unleash crisp pixel lightning.",
      stats: [
        { label: "INT", value: "+42" },
        { label: "CRIT", value: "+18%" },
      ],
    },
    {
      id: "bolt-boots",
      name: isVi ? "Huy Hiệu Tia Chớp" : "Volt Emblem",
      rarity: "rare",
      category: isVi ? "Phụ kiện" : "Charm",
      icon: <BoltIcon size={20} />,
      description: isVi
        ? "Tăng tốc độ gõ typewriter và phản xạ bàn phím."
        : "Boosts typewriter speed and keyboard reflex timing.",
      stats: [{ label: "AGI", value: "+22" }],
    },
    {
      id: "crown-nibble",
      name: isVi ? "Cúp Huyền Thoại" : "Arcade Crown",
      rarity: "legendary",
      category: isVi ? "Vũ khí" : "Relic",
      icon: <TrophyIcon size={20} />,
      description: isVi
        ? "Phần thưởng tối thượng cho nhà thiết kế chinh phục đủ 5 thời đại."
        : "Ultimate trophy granted for mastering all 5 pixel eras.",
      stats: [
        { label: "ALL", value: "+35" },
        { label: "LCK", value: "+99" },
      ],
    },
    {
      id: "coin-pouch",
      name: isVi ? "Túi Xu Vàng" : "Arcade Tokens",
      rarity: "epic",
      category: isVi ? "Tiêu hao" : "Currency",
      quantity: 99,
      icon: <CoinIcon size={20} />,
      description: isVi
        ? "Dùng để chơi thử máy thùng không giới hạn tại trung tâm."
        : "Redeemable for unlimited continues at any cabinet.",
      stats: [{ label: "GOLD", value: "990" }],
    },
  ];
}

export function createSampleDockItems(isVi: boolean) {
  return [
    {
      id: "home",
      label: isVi ? "Trang chủ" : "Home",
      icon: <StarIcon size={20} />,
    },
    {
      id: "quests",
      label: isVi ? "Nhiệm vụ" : "Quests",
      icon: <SwordIcon size={20} />,
      badge: 3,
    },
    {
      id: "gear",
      label: isVi ? "Trang bị" : "Gear",
      icon: <ShieldIcon size={20} />,
    },
    {
      id: "term",
      label: "Terminal",
      icon: <TerminalIcon size={20} />,
    },
    {
      id: "trophy",
      label: isVi ? "Thành tích" : "Trophies",
      icon: <TrophyIcon size={20} />,
      badge: "NEW",
    },
    {
      id: "settings",
      label: isVi ? "Cài đặt" : "Settings",
      icon: <SettingsIcon size={20} />,
    },
  ];
}

export const PHASE2_NAMES = new Set([
  "select",
  "slider",
  "accordion",
  "tooltip",
  "toast",
  "avatar",
  "toggle-group",
  "spinner",
  "command-menu",
  "pixel-player",
  "inventory-grid",
  "arcade-dock",
  "crt-overlay",
]);

export function usePhase2Demo(name: string): Phase2DemoResult | null {
  const { locale } = useI18n();
  const isVi = locale === "vi";

  // Select
  const [selectVal, setSelectVal] = React.useState("rpg");
  const [selectDisabled, setSelectDisabled] = React.useState(false);

  // Slider
  const [sliderVal, setSliderVal] = React.useState(65);
  const [sliderSegmented, setSliderSegmented] = React.useState(true);
  const [sliderDisabled, setSliderDisabled] = React.useState(false);

  // Accordion
  const [accMultiple, setAccMultiple] = React.useState(true);

  // Tooltip
  const [tipSide, setTipSide] = React.useState<"top" | "right" | "bottom" | "left">("top");

  // Avatar
  const [avatarSize, setAvatarSize] = React.useState<"sm" | "md" | "lg">("lg");
  const [avatarStatus, setAvatarStatus] = React.useState<"online" | "busy" | "offline">("online");

  // ToggleGroup
  const [tgMultiple, setTgMultiple] = React.useState(false);
  const [tgSize, setTgSize] = React.useState<"sm" | "md">("md");
  const [tgVal, setTgVal] = React.useState<string[]>(["grid"]);

  // Spinner
  const [spinVariant, setSpinVariant] = React.useState<"dots" | "blocks" | "orbit">("blocks");
  const [spinSize, setSpinSize] = React.useState<"sm" | "md" | "lg">("lg");

  // CommandMenu
  const [cmdOpen, setCmdOpen] = React.useState(false);
  const [cmdLast, setCmdLast] = React.useState<string>("");

  // InventoryGrid
  const [invItems, setInvItems] = React.useState<InventoryItem[]>(() =>
    createSampleInventory(isVi),
  );
  const [invFilterable, setInvFilterable] = React.useState(true);

  React.useEffect(() => {
    setInvItems((prev) => {
      const equippedMap = new Map(prev.map((i) => [i.id, i.equipped]));
      return createSampleInventory(isVi).map((item) => ({
        ...item,
        equipped: equippedMap.get(item.id) ?? item.equipped,
      }));
    });
  }, [isVi]);

  // ArcadeDock
  const [dockActive, setDockActive] = React.useState("quests");
  const [dockMag, setDockMag] = React.useState(true);

  // CrtOverlay
  const [crtOn, setCrtOn] = React.useState(true);
  const [crtIntensity, setCrtIntensity] = React.useState<CrtIntensity>("medium");
  const [crtPhosphor, setCrtPhosphor] = React.useState<CrtPhosphor>("green");
  const [crtVignette, setCrtVignette] = React.useState(true);
  const [crtCurvature, setCrtCurvature] = React.useState(true);
  const [crtGrille, setCrtGrille] = React.useState(true);
  const [crtClicks, setCrtClicks] = React.useState(0);

  if (!PHASE2_NAMES.has(name)) {
    return null;
  }

  switch (name) {
    case "select": {
      const eraItems = [
        { value: "8bit", label: "8-Bit Arcade" },
        { value: "gameboy", label: "Game Boy DMG-01" },
        { value: "rpg", label: "16-Bit RPG" },
        { value: "win98", label: "Win98 OS" },
        { value: "neo", label: "Neo Pixel" },
      ];
      return {
        stage: (
          <div className="w-full max-w-xs space-y-2">
            <Select
              items={eraItems}
              value={selectVal}
              disabled={selectDisabled}
              onValueChange={(next) => {
                if (typeof next === "string") setSelectVal(next);
              }}
            >
              <SelectTrigger aria-label={isVi ? "Chọn thời đại theme" : "Choose theme era"}>
                <SelectValue placeholder={isVi ? "Chọn theme..." : "Pick an era..."} />
              </SelectTrigger>
              <SelectPortal>
                <SelectPositioner>
                  <SelectPopup>
                    <SelectGroup>
                      <SelectGroupLabel>
                        {isVi ? "5 Thời đại Pixel" : "5 Pixel Eras"}
                      </SelectGroupLabel>
                      {eraItems.map((item) => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectPopup>
                </SelectPositioner>
              </SelectPortal>
            </Select>
            <div className="text-center font-mono text-[11px] text-[var(--nb-muted)]">
              value: <strong className="text-[var(--nb-fg)]">{selectVal}</strong>
            </div>
          </div>
        ),
        controls: (
          <Checkbox
            label="disabled"
            checked={selectDisabled}
            onCheckedChange={setSelectDisabled}
          />
        ),
        code: `import { SimpleSelect } from "nibble-ui";\n\n// One-line data-driven wrapper (or use composable <Select> primitives):\nexport function Demo() {\n  return (\n    <SimpleSelect\n      defaultValue="${selectVal}"${selectDisabled ? "\n      disabled" : ""}\n      placeholder="Pick an era..."\n      options={[\n        { value: "8bit", label: "8-Bit Arcade" },\n        { value: "gameboy", label: "Game Boy DMG-01" },\n        { value: "rpg", label: "16-Bit RPG" },\n        { value: "win98", label: "Win98 OS" },\n        { value: "neo", label: "Neo Pixel" },\n      ]}\n    />\n  );\n}`,
      };
    }

    case "slider":
      return {
        stage: (
          <div className="w-full max-w-md space-y-5">
            <Slider
              label={isVi ? "Âm lượng Chiptune" : "Chiptune Volume"}
              value={sliderVal}
              onValueChange={setSliderVal}
              min={0}
              max={100}
              step={5}
              showValue
              segmented={sliderSegmented}
              disabled={sliderDisabled}
            />
          </div>
        ),
        controls: (
          <>
            <Checkbox
              label="segmented"
              checked={sliderSegmented}
              onCheckedChange={setSliderSegmented}
            />
            <Checkbox
              label="disabled"
              checked={sliderDisabled}
              onCheckedChange={setSliderDisabled}
            />
          </>
        ),
        code: `import { Slider } from "nibble-ui";\n\nexport function Demo() {\n  return (\n    <Slider\n      label="Chiptune Volume"\n      defaultValue={${sliderVal}}\n      min={0}\n      max={100}\n      step={5}\n      showValue\n      segmented={${sliderSegmented}}${sliderDisabled ? "\n      disabled" : ""}\n    />\n  );\n}`,
      };

    case "accordion":
      return {
        stage: (
          <div className="w-full max-w-md">
            <Accordion
              key={String(accMultiple)}
              defaultValue={["item-1"]}
              multiple={accMultiple}
            >
              <AccordionItem value="item-1">
                <AccordionTrigger>
                  {isVi ? "Nibble UI khác gì thư viện thường?" : "What makes Nibble UI unique?"}
                </AccordionTrigger>
                <AccordionContent>
                  {isVi
                    ? "Một API React 19 duy nhất biến hình tức thì qua 5 thời đại pixel cả Sáng lẫn Tối chỉ bằng CSS token."
                    : "One React 19 API that morphs instantly across 5 pixel eras in both Light and Dark modes using pure CSS tokens."}
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-2">
                <AccordionTrigger>
                  {isVi ? "Hỗ trợ cài qua shadcn CLI không?" : "Does it work with shadcn CLI?"}
                </AccordionTrigger>
                <AccordionContent>
                  {isVi
                    ? "Có! Toàn bộ 31 mục đều xuất sẵn JSON chuẩn tại /r/registry.json."
                    : "Yes! All 31 items compile into standard Registry JSON served at /r/registry.json."}
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-3">
                <AccordionTrigger>
                  {isVi ? "Dấu tiếng Việt có sắc nét?" : "How about Vietnamese diacritics?"}
                </AccordionTrigger>
                <AccordionContent>
                  {isVi
                    ? "Sử dụng Pixelify Sans & JetBrains Mono hỗ trợ đầy đủ Ă, Â, Đ, Ê, Ô, Ơ, Ư."
                    : "Paired with Pixelify Sans & JetBrains Mono for crisp multilingual diacritics."}
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        ),
        controls: (
          <Checkbox
            label="multiple"
            checked={accMultiple}
            onCheckedChange={setAccMultiple}
          />
        ),
        code: `import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "nibble-ui";\n\nexport function Demo() {\n  return (\n    <Accordion defaultValue={["item-1"]} multiple={${accMultiple}}>\n      <AccordionItem value="item-1">\n        <AccordionTrigger>What makes Nibble UI unique?</AccordionTrigger>\n        <AccordionContent>One API across 5 pixel eras.</AccordionContent>\n      </AccordionItem>\n      <AccordionItem value="item-2">\n        <AccordionTrigger>Does it work with shadcn CLI?</AccordionTrigger>\n        <AccordionContent>Yes, all 31 items are in /r/registry.json.</AccordionContent>\n      </AccordionItem>\n    </Accordion>\n  );\n}`,
      };

    case "tooltip":
      return {
        stage: (
          <div className="flex flex-wrap items-center justify-center gap-4">
            <SimpleTooltip
              side={tipSide}
              content={isVi ? "Nhấn để trang bị khiên CRT" : "Click to equip CRT Shield"}
            >
              <Button variant="primary">
                <ShieldIcon size={15} />
                {isVi ? "Di chuột vào tôi" : "Hover me"}
              </Button>
            </SimpleTooltip>
            <SimpleTooltip
              side={tipSide}
              content={isVi ? "Phím tắt tìm kiếm toàn trang" : "Global quick search shortcut"}
            >
              <Button variant="outline">
                <Kbd size="sm">⌘K</Kbd>
              </Button>
            </SimpleTooltip>
          </div>
        ),
        controls: (
          <ControlSelect
            label="side"
            value={tipSide}
            options={["top", "right", "bottom", "left"]}
            onChange={(v) => setTipSide(v as typeof tipSide)}
          />
        ),
        code: `import { SimpleTooltip, Button } from "nibble-ui";\n\nexport function Demo() {\n  return (\n    <SimpleTooltip side="${tipSide}" content="Click to equip CRT Shield">\n      <Button>Hover me</Button>\n    </SimpleTooltip>\n  );\n}`,
      };

    case "toast":
      return {
        stage: (
          <ToastProvider>
            <div className="space-y-3 text-center">
              <p className="text-xs text-[var(--nb-muted)]">
                {isVi
                  ? "Bấm một nút để bắn thông báo Toast thật ở góc phải dưới màn hình."
                  : "Click any variant below to fire a live pixel toast in the bottom-right corner."}
              </p>
              <ToastDemoInner isVi={isVi} />
            </div>
            <ToastViewport closeLabel={isVi ? "Đóng thông báo" : "Close notification"} />
          </ToastProvider>
        ),
        controls: null,
        code: `import { ToastProvider, ToastViewport, useToast, Button } from "nibble-ui";\n\nfunction Trigger() {\n  const { toast } = useToast();\n  return (\n    <Button\n      onClick={() =>\n        toast({\n          title: "Quest Completed!",\n          description: "+250 XP · +100 Gold",\n          variant: "success",\n        })\n      }\n    >\n      Show Toast\n    </Button>\n  );\n}\n\nexport function Demo() {\n  return (\n    <ToastProvider>\n      <Trigger />\n      <ToastViewport />\n    </ToastProvider>\n  );\n}`,
      };

    case "avatar":
      return {
        stage: (
          <div className="flex flex-wrap items-end justify-center gap-6">
            <Avatar size={avatarSize} status={avatarStatus}>
              <AvatarFallback>PK</AvatarFallback>
            </Avatar>
            <Avatar size="md" status="online">
              <AvatarFallback>MG</AvatarFallback>
            </Avatar>
            <Avatar size="sm" status="offline">
              <AvatarFallback>8B</AvatarFallback>
            </Avatar>
          </div>
        ),
        controls: (
          <>
            <ControlSelect
              label="size"
              value={avatarSize}
              options={["sm", "md", "lg"]}
              onChange={(v) => setAvatarSize(v as typeof avatarSize)}
            />
            <ControlSelect
              label="status"
              value={avatarStatus}
              options={["online", "busy", "offline"]}
              onChange={(v) => setAvatarStatus(v as typeof avatarStatus)}
            />
          </>
        ),
        code: `import { Avatar, AvatarFallback } from "nibble-ui";\n\nexport function Demo() {\n  return (\n    <Avatar size="${avatarSize}" status="${avatarStatus}">\n      <AvatarFallback>PK</AvatarFallback>\n    </Avatar>\n  );\n}`,
      };

    case "toggle-group":
      return {
        stage: (
          <div className="space-y-3 text-center">
            <ToggleGroup
              key={String(tgMultiple)}
              size={tgSize}
              multiple={tgMultiple}
              value={tgVal}
              onValueChange={(next) => setTgVal(next)}
            >
              <Toggle value="grid">{isVi ? "Lưới" : "Grid"}</Toggle>
              <Toggle value="list">{isVi ? "Danh sách" : "List"}</Toggle>
              <Toggle value="crt">CRT</Toggle>
            </ToggleGroup>
            <div className="font-mono text-[11px] text-[var(--nb-muted)]">
              selected: <strong className="text-[var(--nb-fg)]">[{tgVal.join(", ")}]</strong>
            </div>
          </div>
        ),
        controls: (
          <>
            <ControlSelect
              label="size"
              value={tgSize}
              options={["sm", "md"]}
              onChange={(v) => setTgSize(v as typeof tgSize)}
            />
            <Checkbox
              label="multiple"
              checked={tgMultiple}
              onCheckedChange={(checked) => {
                setTgMultiple(checked);
                if (!checked && tgVal.length > 1) setTgVal([tgVal[0]!]);
              }}
            />
          </>
        ),
        code: `import { ToggleGroup, Toggle } from "nibble-ui";\n\nexport function Demo() {\n  return (\n    <ToggleGroup size="${tgSize}" multiple={${tgMultiple}} defaultValue={["grid"]}>\n      <Toggle value="grid">Grid</Toggle>\n      <Toggle value="list">List</Toggle>\n      <Toggle value="crt">CRT</Toggle>\n    </ToggleGroup>\n  );\n}`,
      };

    case "spinner":
      return {
        stage: (
          <div className="flex flex-wrap items-center justify-center gap-8">
            <div className="flex flex-col items-center gap-2">
              <Spinner variant={spinVariant} size={spinSize} label={isVi ? "Đang tải..." : "Loading..."} />
              <span className="font-mono text-[11px] text-[var(--nb-muted)]">{spinVariant}</span>
            </div>
          </div>
        ),
        controls: (
          <>
            <ControlSelect
              label="variant"
              value={spinVariant}
              options={["dots", "blocks", "orbit"]}
              onChange={(v) => setSpinVariant(v as typeof spinVariant)}
            />
            <ControlSelect
              label="size"
              value={spinSize}
              options={["sm", "md", "lg"]}
              onChange={(v) => setSpinSize(v as typeof spinSize)}
            />
          </>
        ),
        code: `import { Spinner } from "nibble-ui";\n\nexport function Demo() {\n  return <Spinner variant="${spinVariant}" size="${spinSize}" label="Loading..." />;\n}`,
      };

    case "command-menu":
      return {
        stage: (
          <div className="flex flex-col items-center gap-3">
            <Button onClick={() => setCmdOpen(true)}>
              <SearchIcon size={14} />
              {isVi ? "Mở bảng lệnh demo" : "Open Demo Command Menu"}
            </Button>
            {cmdLast && (
              <Badge variant="success">
                {isVi ? "Đã chạy:" : "Executed:"} {cmdLast}
              </Badge>
            )}
            <p className="max-w-sm text-center text-[11px] text-[var(--nb-muted)]">
              {isVi
                ? "Dùng phím ↑ ↓, Enter và Esc để điều hướng (shortcut toàn trang tắt riêng ở demo này để không đụng ⌘K của docs)."
                : "Use ↑ ↓, Enter, and Esc to navigate (global shortcut is disabled here so it won't conflict with the site's ⌘K search)."}
            </p>
            <CommandMenu
              open={cmdOpen}
              onOpenChange={setCmdOpen}
              shortcut={false}
              label={isVi ? "Bảng lệnh Demo" : "Demo Command Menu"}
            >
              <CommandInput
                placeholder={isVi ? "Gõ lệnh hoặc tìm vật phẩm..." : "Type a command or search..."}
              />
              <CommandList>
                <CommandEmpty>
                  {isVi ? "Không tìm thấy lệnh phù hợp." : "No matching commands."}
                </CommandEmpty>
                <CommandGroup heading={isVi ? "Hành động nhanh" : "Quick Actions"}>
                  <CommandItem
                    shortcut="S"
                    onSelect={() => setCmdLast(isVi ? "Lưu game" : "Save Game")}
                  >
                    <StarIcon size={14} />
                    <span>{isVi ? "Lưu game" : "Save Game"}</span>
                  </CommandItem>
                  <CommandItem
                    shortcut="I"
                    onSelect={() => setCmdLast(isVi ? "Mở túi đồ" : "Open Inventory")}
                  >
                    <ShieldIcon size={14} />
                    <span>{isVi ? "Mở túi đồ" : "Open Inventory"}</span>
                  </CommandItem>
                </CommandGroup>
                <CommandSeparator />
                <CommandGroup heading={isVi ? "Hiệu ứng" : "Effects"}>
                  <CommandItem
                    shortcut="C"
                    onSelect={() => setCmdLast(isVi ? "Bật/tắt CRT" : "Toggle CRT")}
                  >
                    <SparklesIcon size={14} />
                    <span>{isVi ? "Bật/tắt CRT" : "Toggle CRT"}</span>
                  </CommandItem>
                  <CommandItem
                    shortcut="T"
                    onSelect={() => setCmdLast(isVi ? "Mở Terminal" : "Launch Terminal")}
                  >
                    <TerminalIcon size={14} />
                    <span>{isVi ? "Mở Terminal" : "Launch Terminal"}</span>
                  </CommandItem>
                </CommandGroup>
              </CommandList>
            </CommandMenu>
          </div>
        ),
        controls: null,
        code: `import { CommandMenu, CommandInput, CommandList, CommandGroup, CommandItem, CommandEmpty, CommandSeparator } from "nibble-ui";\n\nexport function Demo() {\n  return (\n    <CommandMenu>\n      <CommandInput placeholder="Type a command or search..." />\n      <CommandList>\n        <CommandEmpty>No matching commands.</CommandEmpty>\n        <CommandGroup heading="Quick Actions">\n          <CommandItem shortcut="S" onSelect={() => console.log("Save")}>Save Game</CommandItem>\n          <CommandItem shortcut="I" onSelect={() => console.log("Inventory")}>Open Inventory</CommandItem>\n        </CommandGroup>\n        <CommandSeparator />\n        <CommandGroup heading="Effects">\n          <CommandItem shortcut="C" onSelect={() => console.log("CRT")}>Toggle CRT</CommandItem>\n        </CommandGroup>\n      </CommandList>\n    </CommandMenu>\n  );\n}`,
      };

    case "pixel-player":
      return {
        stage: (
          <div className="w-full flex justify-center">
            <PixelPlayer />
          </div>
        ),
        controls: null,
        code: `import { PixelPlayer } from "nibble-ui";\n\nexport function Demo() {\n  return (\n    <PixelPlayer\n      title="PIXEL PLAYER"\n      bars={12}\n      showTrackList\n      defaultVolume={0.65}\n    />\n  );\n}`,
      };

    case "inventory-grid":
      return {
        stage: (
          <div className="w-full">
            <InventoryGrid
              title={isVi ? "TÚI ĐỒ HIỆP SĨ" : "HERO INVENTORY"}
              items={invItems}
              columns={4}
              totalSlots={8}
              filterable={invFilterable}
              onEquip={(item) =>
                setInvItems((prev) =>
                  prev.map((entry) =>
                    entry.id === item.id
                      ? { ...entry, equipped: !entry.equipped }
                      : entry,
                  ),
                )
              }
            />
          </div>
        ),
        controls: (
          <Checkbox
            label="filterable"
            checked={invFilterable}
            onCheckedChange={setInvFilterable}
          />
        ),
        code: `import { InventoryGrid, SwordIcon, ShieldIcon } from "nibble-ui";\n\nconst items = [\n  { id: "blade", name: "Apprentice Blade", rarity: "common", icon: <SwordIcon size={20} /> },\n  { id: "shield", name: "CRT Glass Shield", rarity: "rare", equipped: true, icon: <ShieldIcon size={20} /> },\n];\n\nexport function Demo() {\n  return (\n    <InventoryGrid\n      items={items}\n      columns={4}\n      totalSlots={8}\n      filterable={${invFilterable}}\n      onEquip={(item) => console.log("Equip", item.id)}\n    />\n  );\n}`,
      };

    case "arcade-dock":
      return {
        stage: (
          <div className="flex flex-col items-center gap-4 pt-6">
            <ArcadeDock
              items={createSampleDockItems(isVi)}
              activeId={dockActive}
              magnification={dockMag}
              onSelect={(item) => setDockActive(item.id)}
            />
            <span className="font-mono text-[11px] text-[var(--nb-muted)]">
              activeId: <strong className="text-[var(--nb-fg)]">{dockActive}</strong>
            </span>
          </div>
        ),
        controls: (
          <Checkbox
            label="magnification"
            checked={dockMag}
            onCheckedChange={setDockMag}
          />
        ),
        code: `import { ArcadeDock, StarIcon, SwordIcon, TerminalIcon } from "nibble-ui";\n\nconst items = [\n  { id: "home", label: "Home", icon: <StarIcon size={20} /> },\n  { id: "quests", label: "Quests", icon: <SwordIcon size={20} />, badge: 3 },\n  { id: "term", label: "Terminal", icon: <TerminalIcon size={20} /> },\n];\n\nexport function Demo() {\n  return <ArcadeDock items={items} magnification={${dockMag}} />;\n}`,
      };

    case "crt-overlay":
      return {
        stage: (
          <div className="nb-frame relative isolate w-full max-w-md overflow-hidden bg-[var(--nb-surface)] p-6">
            <div className="relative z-10 space-y-3 text-center">
              <Badge variant="accent">CRT_DISPLAY.SYS</Badge>
              <div className="nb-font-display text-xl font-bold">
                {isVi ? "Màn hình ống tia âm cực" : "Cathode Ray Display"}
              </div>
              <p className="text-xs leading-relaxed text-[var(--nb-muted)]">
                {isVi
                  ? "Lớp phủ dùng pointer-events: none nên mọi nút bên dưới vẫn bấm bình thường."
                  : "Overlay uses pointer-events: none so controls underneath remain fully clickable."}
              </p>
              <Button size="sm" onClick={() => setCrtClicks((c) => c + 1)}>
                {isVi ? `Đã bấm: ${crtClicks}` : `Clicked: ${crtClicks}`}
              </Button>
            </div>
            <CrtOverlay
              enabled={crtOn}
              intensity={crtIntensity}
              phosphor={crtPhosphor}
              vignette={crtVignette}
              curvature={crtCurvature}
              apertureGrille={crtGrille}
              scope="container"
            />
          </div>
        ),
        controls: (
          <>
            <Checkbox label="enabled" checked={crtOn} onCheckedChange={setCrtOn} />
            <ControlSelect
              label="intensity"
              value={crtIntensity}
              options={["subtle", "medium", "heavy"]}
              onChange={(v) => setCrtIntensity(v as CrtIntensity)}
            />
            <ControlSelect
              label="phosphor"
              value={crtPhosphor}
              options={["none", "green", "amber", "cyan"]}
              onChange={(v) => setCrtPhosphor(v as CrtPhosphor)}
            />
            <Checkbox
              label="vignette"
              checked={crtVignette}
              onCheckedChange={setCrtVignette}
            />
            <Checkbox
              label="curvature"
              checked={crtCurvature}
              onCheckedChange={setCrtCurvature}
            />
            <Checkbox
              label="apertureGrille"
              checked={crtGrille}
              onCheckedChange={setCrtGrille}
            />
          </>
        ),
        code: `import { CrtOverlay } from "nibble-ui";\n\nexport function Demo() {\n  return (\n    <div className="relative overflow-hidden p-6">\n      <p>Your content remains interactive.</p>\n      <CrtOverlay\n        enabled={${crtOn}}\n        intensity="${crtIntensity}"\n        phosphor="${crtPhosphor}"\n        vignette={${crtVignette}}\n        curvature={${crtCurvature}}\n        apertureGrille={${crtGrille}}\n        scope="container"\n      />\n    </div>\n  );\n}`,
      };

    default:
      return null;
  }
}
