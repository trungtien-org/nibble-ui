import * as React from "react";
import {
  Badge,
  GameMenuOverlay,
  PixelArcade404,
  PixelAuthCard,
  PixelFeatureBento,
  PixelLeaderboard,
  PixelPricingTable,
  PixelQuestLog,
  PixelSaveSlots,
  PixelSkillTree,
  PixelSpriteTurntable,
  PixelTestimonialWall,
  PixelTilemapEditor,
  type Arcade404State,
  type GameMenuMode,
  type PixelAuthMode,
  type PricingBillingCycle,
  type TilemapViewMode,
  type TurntableClass,
  type TurntablePaletteId,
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

export function usePhase13Demo(name: string): DemoRenderResult {
  const { locale } = useI18n();
  const isVi = locale === "vi";
  const lang = isVi ? "vi" : "en";

  const [tilemapMode, setTilemapMode] = React.useState<TilemapViewMode>("topdown");
  const [tilemapSeed, setTilemapSeed] = React.useState<number>(42);
  const [tilemapGrid, setTilemapGrid] = React.useState<boolean>(false);

  const [ttClass, setTtClass] = React.useState<TurntableClass>("knight");
  const [ttPalette, setTtPalette] = React.useState<TurntablePaletteId>("crimson-guard");

  const [skillStatus, setSkillStatus] = React.useState<string>("");
  const [questToast, setQuestToast] = React.useState<string>("");
  const [selectedPlayer, setSelectedPlayer] = React.useState<string>("");

  const [menuMode, setMenuMode] = React.useState<GameMenuMode>("main");
  const [saveToast, setSaveToast] = React.useState<string>("");

  const [arcadeState, setArcadeState] = React.useState<Arcade404State>("idle");
  const [arcadeScore, setArcadeScore] = React.useState<number>(0);

  const [billingCycle, setBillingCycle] = React.useState<PricingBillingCycle>("monthly");
  const [selectedTier, setSelectedTier] = React.useState<string | null>(null);

  const [authMode, setAuthMode] = React.useState<PixelAuthMode>("signin");
  const [authStatus, setAuthStatus] = React.useState<string>("");

  const [bentoSelected, setBentoSelected] = React.useState<string | null>("component-library");
  const [showTestimonials, setShowTestimonials] = React.useState<boolean>(true);

  switch (name) {
    case "pixel-tilemap-editor":
      return {
        stage: (
          <div className="w-full min-w-0">
            <PixelTilemapEditor
              key={`${tilemapMode}-${tilemapSeed}-${tilemapGrid}`}
              defaultViewMode={tilemapMode}
              defaultSeed={tilemapSeed}
              defaultShowGrid={tilemapGrid}
              locale={lang}
            />
          </div>
        ),
        controls: (
          <>
            <DemoSelect
              label="viewMode"
              value={tilemapMode}
              options={["topdown", "sidescroller"]}
              onChange={(v) => setTilemapMode(v as TilemapViewMode)}
            />
            <DemoSelect
              label="seed"
              value={String(tilemapSeed)}
              options={["42", "77", "1337"]}
              onChange={(v) => setTilemapSeed(Number(v))}
            />
            <DemoSelect
              label="grid"
              value={tilemapGrid ? "on" : "off"}
              options={["off", "on"]}
              onChange={(v) => setTilemapGrid(v === "on")}
            />
          </>
        ),
        code: `import { PixelTilemapEditor } from "nibble-ui";

export function Demo() {
  return (
    <PixelTilemapEditor
      defaultViewMode="${tilemapMode}"
      defaultSeed={${tilemapSeed}}
      defaultShowGrid={${tilemapGrid}}
      locale="${lang}"
    />
  );
}`,
      };

    case "pixel-sprite-turntable":
      return {
        stage: (
          <div className="w-full min-w-0">
            <PixelSpriteTurntable
              key={`${ttClass}-${ttPalette}`}
              defaultClass={ttClass}
              defaultPalette={ttPalette}
              defaultDirection="SE"
              defaultAnimation="idle"
              locale={lang}
            />
          </div>
        ),
        controls: (
          <>
            <DemoSelect
              label="class"
              value={ttClass}
              options={["knight", "mage", "ranger"]}
              onChange={(v) => setTtClass(v as TurntableClass)}
            />
            <DemoSelect
              label="palette"
              value={ttPalette}
              options={["crimson-guard", "emerald-sage", "cobalt-drift", "gold-paladin"]}
              onChange={(v) => setTtPalette(v as TurntablePaletteId)}
            />
          </>
        ),
        code: `import { PixelSpriteTurntable } from "nibble-ui";

export function Demo() {
  return (
    <PixelSpriteTurntable
      defaultClass="${ttClass}"
      defaultPalette="${ttPalette}"
      defaultDirection="SE"
      defaultAnimation="idle"
      locale="${lang}"
    />
  );
}`,
      };

    case "pixel-skill-tree":
      return {
        stage: (
          <div className="w-full min-w-0 space-y-3">
            <PixelSkillTree
              totalPoints={10}
              locale={lang}
              onRanksChange={(_ranks, remaining) => {
                setSkillStatus(
                  isVi ? `Điểm còn lại: ${remaining}` : `Remaining points: ${remaining}`,
                );
              }}
            />
            {skillStatus ? (
              <div className="flex justify-end">
                <Badge variant="accent">{skillStatus}</Badge>
              </div>
            ) : null}
          </div>
        ),
        controls: (
          <span className="text-xs text-[var(--nb-muted)]">
            {isVi
              ? "Bấm vào các nút để mở khóa nhánh hoặc tẩy điểm."
              : "Click nodes to unlock prerequisites or respec points."}
          </span>
        ),
        code: `import { PixelSkillTree } from "nibble-ui";

export function Demo() {
  return (
    <PixelSkillTree
      totalPoints={10}
      locale="${lang}"
      onRanksChange={(ranks, remaining) => console.log({ ranks, remaining })}
    />
  );
}`,
      };

    case "pixel-quest-log":
      return {
        stage: (
          <div className="w-full min-w-0 space-y-3">
            <PixelQuestLog
              locale={lang}
              onClaimReward={(quest, totalXp) => {
                setQuestToast(
                  isVi
                    ? `Đã nhận thưởng ${quest.titleVi ?? quest.title} (+${quest.xpReward} XP · Tổng ${totalXp})`
                    : `Claimed ${quest.title} (+${quest.xpReward} XP · Total ${totalXp})`,
                );
              }}
            />
            {questToast ? (
              <div className="nb-surface px-3 py-2 text-xs font-bold text-[var(--nb-success)]">
                {questToast}
              </div>
            ) : null}
          </div>
        ),
        controls: (
          <span className="text-xs text-[var(--nb-muted)]">
            {isVi
              ? "Hoàn thành mục tiêu và bấm Nhận thưởng để tăng cấp."
              : "Toggle objectives and claim completed rewards to level up."}
          </span>
        ),
        code: `import { PixelQuestLog } from "nibble-ui";

export function Demo() {
  return (
    <PixelQuestLog
      baseXp={450}
      xpPerLevel={500}
      locale="${lang}"
      onClaimReward={(quest, totalXp) => console.log(quest.id, totalXp)}
    />
  );
}`,
      };

    case "pixel-leaderboard":
      return {
        stage: (
          <div className="w-full min-w-0 space-y-3">
            <PixelLeaderboard
              locale={lang}
              onSelectEntry={(entry) => {
                setSelectedPlayer(
                  isVi
                    ? `Đang xem: ${entry.name} (${entry.roleVi ?? entry.role})`
                    : `Inspecting: ${entry.name} (${entry.role})`,
                );
              }}
            />
            {selectedPlayer ? (
              <div className="flex justify-end">
                <Badge variant="outline">{selectedPlayer}</Badge>
              </div>
            ) : null}
          </div>
        ),
        controls: (
          <span className="text-xs text-[var(--nb-muted)]">
            {isVi
              ? "Chuyển tab Tuần / Mùa / Mọi thời đại và bấm chọn người chơi."
              : "Switch Weekly / Season / All-Time tabs and click any player row."}
          </span>
        ),
        code: `import { PixelLeaderboard } from "nibble-ui";

export function Demo() {
  return (
    <PixelLeaderboard
      defaultPeriod="weekly"
      locale="${lang}"
      onSelectEntry={(entry) => console.log(entry.name)}
    />
  );
}`,
      };

    case "pixel-save-slots":
      return {
        stage: (
          <div className="w-full min-w-0 space-y-5">
            <PixelSaveSlots
              locale={lang}
              onLoad={(slot) =>
                setSaveToast(
                  isVi
                    ? `Đã tải ô #${slot.slotIndex} (${slot.heroName})`
                    : `Loaded Slot #${slot.slotIndex} (${slot.heroName})`,
                )
              }
              onSave={(slot) =>
                setSaveToast(
                  isVi
                    ? `Đã lưu ô #${slot.slotIndex}`
                    : `Saved Slot #${slot.slotIndex}`,
                )
              }
              onDelete={(slot) =>
                setSaveToast(
                  isVi
                    ? `Đã xóa ô #${slot.slotIndex}`
                    : `Deleted Slot #${slot.slotIndex}`,
                )
              }
            />
            {saveToast ? (
              <div className="nb-surface px-3 py-2 text-xs font-bold text-[var(--nb-accent)]">
                {saveToast}
              </div>
            ) : null}
            <div className="border-t-2 border-[var(--nb-border)]/30 pt-4">
              <div className="nb-font-display mb-2 text-xs font-bold uppercase text-[var(--nb-muted)]">
                GameMenuOverlay ({menuMode.toUpperCase()})
              </div>
              <GameMenuOverlay
                mode={menuMode}
                title="NIBBLE QUEST"
                subtitle={isVi ? "Biên niên sử 5 kỷ nguyên pixel" : "Chronicles of Five Pixel Eras"}
                stage="WORLD 13-1"
                score={4820}
                highScore={9420}
                locale={lang}
                onAction={(action) =>
                  setSaveToast(
                    isVi ? `Hành động menu: ${action}` : `Menu action: ${action}`,
                  )
                }
              />
            </div>
          </div>
        ),
        controls: (
          <DemoSelect
            label="menuMode"
            value={menuMode}
            options={["main", "pause", "gameover"]}
            onChange={(v) => setMenuMode(v as GameMenuMode)}
          />
        ),
        code: `import { PixelSaveSlots, GameMenuOverlay } from "nibble-ui";

export function Demo() {
  return (
    <div className="space-y-6">
      <PixelSaveSlots locale="${lang}" />
      <GameMenuOverlay
        mode="${menuMode}"
        title="NIBBLE QUEST"
        stage="WORLD 13-1"
        score={4820}
        highScore={9420}
        locale="${lang}"
      />
    </div>
  );
}`,
      };

    case "pixel-arcade-404":
      return {
        stage: (
          <div className="w-full min-w-0 space-y-3">
            <PixelArcade404
              locale={lang}
              homeHref="/"
              onScoreChange={(score) => setArcadeScore(score)}
              onGameStateChange={(st) => setArcadeState(st)}
            />
            <div className="flex flex-wrap justify-end gap-2">
              <Badge variant="outline">STATE: {arcadeState.toUpperCase()}</Badge>
              <Badge variant="accent">SCORE: {arcadeScore}</Badge>
            </div>
          </div>
        ),
        controls: (
          <span className="text-xs text-[var(--nb-muted)]">
            {isVi
              ? "Dùng phím ←/→, kéo chuột trên màn chơi hoặc nút cảm ứng."
              : "Use Arrow keys, drag/move pointer over the screen, or tap touch controls."}
          </span>
        ),
        code: `import { PixelArcade404 } from "nibble-ui";

export function NotFound() {
  return (
    <PixelArcade404
      homeHref="/"
      locale="${lang}"
    />
  );
}`,
      };

    case "pixel-pricing-table":
      return {
        stage: (
          <div className="w-full min-w-0 space-y-3">
            <PixelPricingTable
              billingCycle={billingCycle}
              onBillingCycleChange={setBillingCycle}
              selectedTierId={selectedTier}
              onSelectTier={(tier) => setSelectedTier(tier.id)}
              locale={lang}
            />
            {selectedTier ? (
              <div className="flex justify-end">
                <Badge variant="accent">
                  {isVi ? "Đã chọn gói:" : "Selected:"} {selectedTier.toUpperCase()} ({billingCycle})
                </Badge>
              </div>
            ) : null}
          </div>
        ),
        controls: (
          <DemoSelect
            label="billingCycle"
            value={billingCycle}
            options={["monthly", "yearly"]}
            onChange={(v) => setBillingCycle(v as PricingBillingCycle)}
          />
        ),
        code: `import { PixelPricingTable } from "nibble-ui";

export function Demo() {
  return (
    <PixelPricingTable
      defaultBillingCycle="${billingCycle}"
      yearlySavingsPercent={20}
      locale="${lang}"
    />
  );
}`,
      };

    case "pixel-auth-card":
      return {
        stage: (
          <div className="flex w-full flex-col items-center gap-3">
            <div className="w-full max-w-md">
              <PixelAuthCard
                mode={authMode}
                onModeChange={setAuthMode}
                locale={lang}
                onSubmitAuth={(payload) => {
                  setAuthStatus(`${payload.mode.toUpperCase()} → ${payload.email}`);
                }}
                onOAuthClick={(provider) => {
                  setAuthStatus(`OAuth → ${provider}`);
                }}
              />
            </div>
            {authStatus ? <Badge variant="success">{authStatus}</Badge> : null}
          </div>
        ),
        controls: (
          <DemoSelect
            label="mode"
            value={authMode}
            options={["signin", "signup", "reset"]}
            onChange={(v) => setAuthMode(v as PixelAuthMode)}
          />
        ),
        code: `import { PixelAuthCard } from "nibble-ui";

export function Demo() {
  return (
    <PixelAuthCard
      defaultMode="${authMode}"
      showOAuth
      showRememberMe
      locale="${lang}"
      onSubmitAuth={(payload) => console.log(payload)}
    />
  );
}`,
      };

    case "pixel-marketing-showcase":
    default:
      return {
        stage: (
          <div className="w-full min-w-0 space-y-6">
            <PixelFeatureBento
              selectedId={bentoSelected}
              onSelectItem={(item) => setBentoSelected(item.id)}
              locale={lang}
            />
            {showTestimonials ? (
              <div className="border-t-2 border-[var(--nb-border)]/30 pt-6">
                <PixelTestimonialWall locale={lang} showFilters />
              </div>
            ) : null}
          </div>
        ),
        controls: (
          <DemoSelect
            label="testimonials"
            value={showTestimonials ? "visible" : "hidden"}
            options={["visible", "hidden"]}
            onChange={(v) => setShowTestimonials(v === "visible")}
          />
        ),
        code: `import { PixelFeatureBento, PixelTestimonialWall } from "nibble-ui";

export function Demo() {
  return (
    <div className="space-y-10">
      <PixelFeatureBento locale="${lang}" />
      ${showTestimonials ? `<PixelTestimonialWall locale="${lang}" showFilters />` : ""}
    </div>
  );
}`,
      };
  }
}
