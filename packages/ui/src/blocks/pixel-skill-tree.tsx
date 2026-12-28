/**
 * @registry
 * name="pixel-skill-tree"
 * type="block"
 * title="Pixel Skill Tree"
 * description="Interactive RPG skill tree with stepped pixel connectors, prerequisite unlocking, skill points, and respec."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider"
 */

import * as React from "react";
import { cn } from "../lib/cn";
import { usePixelSound } from "../provider/NibbleProvider";

/* -------------------------------------------------------------------------- */
/* Public Types                                                               */
/* -------------------------------------------------------------------------- */

export type SkillBranchId = "craft" | "motion" | "systems";
export type SkillTreeLocale = "en" | "vi";

export type SkillIconKind =
  | "grid"
  | "palette"
  | "crown"
  | "spark"
  | "wave"
  | "bolt"
  | "shield"
  | "gear"
  | "castle";

export interface SkillTreeNode {
  id: string;
  branch: SkillBranchId;
  tier: 1 | 2 | 3;
  title: string;
  titleVi?: string;
  shortLabel: string;
  shortLabelVi?: string;
  description: string;
  descriptionVi?: string;
  maxRank: number;
  cost: number;
  requires: string[];
  icon: SkillIconKind;
  bonus: string;
  bonusVi?: string;
}

export interface PixelSkillTreeProps {
  /** Skill node definitions (defaults to `DEFAULT_SKILL_TREE`). */
  nodes?: readonly SkillTreeNode[];
  /** Total skill point budget available before spending. Defaults to 10. */
  totalPoints?: number;
  /** Controlled ranks map keyed by node ID. */
  ranks?: Record<string, number>;
  /** Initial ranks when uncontrolled. */
  defaultRanks?: Record<string, number>;
  /** Called whenever a node is unlocked or the tree is reset. */
  onRanksChange?: (ranks: Record<string, number>, availablePoints: number) => void;
  /** UI language (`en | vi`, default `en`). */
  locale?: SkillTreeLocale;
  /** Optional className for the root container. */
  className?: string;
}

/* -------------------------------------------------------------------------- */
/* Default Skill Tree Data (3 branches × 3 tiers = 9 nodes)                   */
/* -------------------------------------------------------------------------- */

const BRANCHES: readonly SkillBranchId[] = ["craft", "motion", "systems"];
const TIERS: readonly (1 | 2 | 3)[] = [1, 2, 3];

export const DEFAULT_SKILL_TREE: readonly SkillTreeNode[] = [
  {
    id: "craft-grid",
    branch: "craft",
    tier: 1,
    title: "Crisp Grid Mastery",
    titleVi: "Bậc Thầy Lưới Pixel",
    shortLabel: "Grid",
    shortLabelVi: "Lưới",
    description: "Snap every icon, frame, and bevel strictly to integer pixel coordinates.",
    descriptionVi: "Căn chỉnh mọi biểu tượng, khung viền và gờ nổi chuẩn từng điểm ảnh nguyên.",
    maxRank: 1,
    cost: 1,
    requires: [],
    icon: "grid",
    bonus: "+10% Silhouette Clarity",
    bonusVi: "+10% Độ rõ nét hình khối",
  },
  {
    id: "craft-palette",
    branch: "craft",
    tier: 2,
    title: "Hue-Shift Alchemy",
    titleVi: "Giả Kim Chuyển Sắc",
    shortLabel: "Palette",
    shortLabelVi: "Bảng màu",
    description: "Blend warm highlights and cool shadows across Light & Dark palettes.",
    descriptionVi: "Pha vùng sáng ấm và bóng lạnh hài hòa trên cả giao diện Sáng và Tối.",
    maxRank: 3,
    cost: 1,
    requires: ["craft-grid"],
    icon: "palette",
    bonus: "+8% Contrast per rank",
    bonusVi: "+8% Độ tương phản mỗi cấp",
  },
  {
    id: "craft-masterpiece",
    branch: "craft",
    tier: 3,
    title: "Artisan Crown",
    titleVi: "Vương Miện Nghệ Nhân",
    shortLabel: "Crown",
    shortLabelVi: "Nghệ nhân",
    description: "Forge multi-era pixel scenes with layered depth and balanced negative space.",
    descriptionVi: "Chế tác cảnh pixel đa kỷ nguyên với chiều sâu đa lớp và khoảng thở chuẩn mực.",
    maxRank: 1,
    cost: 2,
    requires: ["craft-palette"],
    icon: "crown",
    bonus: "+25% Visual Polish",
    bonusVi: "+25% Độ trau chuốt thị giác",
  },
  {
    id: "motion-spark",
    branch: "motion",
    tier: 1,
    title: "Chiptune Feedback",
    titleVi: "Phản Hồi Chiptune",
    shortLabel: "SFX",
    shortLabelVi: "Âm SFX",
    description: "Pair clicks, toggles, and level-ups with crisp 8-bit micro audio cues.",
    descriptionVi: "Kết hợp cú nhấp, công tắc và lên cấp với âm thanh 8-bit ngắn gọn sắc nét.",
    maxRank: 1,
    cost: 1,
    requires: [],
    icon: "spark",
    bonus: "Unlocks 11 SFX cues",
    bonusVi: "Mở khóa 11 hiệu ứng âm",
  },
  {
    id: "motion-wave",
    branch: "motion",
    tier: 2,
    title: "Stepped Timing",
    titleVi: "Nhịp Frame Rời Rạc",
    shortLabel: "Timing",
    shortLabelVi: "Nhịp độ",
    description: "Animate idle loops and transitions at authentic 15–24 FPS stepped cadence.",
    descriptionVi: "Tạo hoạt ảnh nhàn rỗi và chuyển cảnh chuẩn nhịp 15–24 FPS cổ điển.",
    maxRank: 3,
    cost: 1,
    requires: ["motion-spark"],
    icon: "wave",
    bonus: "+5% Frame Crispness per rank",
    bonusVi: "+5% Độ mượt khung mỗi cấp",
  },
  {
    id: "motion-overdrive",
    branch: "motion",
    tier: 3,
    title: "Viewport Overdrive",
    titleVi: "Tăng Tốc Khung Nhìn",
    shortLabel: "Freeze",
    shortLabelVi: "Tự nghỉ",
    description: "Auto-pause off-screen canvas loops while keeping first frames instant.",
    descriptionVi: "Tự động đóng băng canvas ngoài màn hình nhưng vẫn vẽ sẵn frame đầu tức thì.",
    maxRank: 1,
    cost: 2,
    requires: ["motion-wave"],
    icon: "bolt",
    bonus: "0% Idle Off-Screen CPU",
    bonusVi: "0% CPU khi khuất tầm nhìn",
  },
  {
    id: "systems-tokens",
    branch: "systems",
    tier: 1,
    title: "Token Armor",
    titleVi: "Giáp Biến Giao Diện",
    shortLabel: "Tokens",
    shortLabelVi: "Biến CSS",
    description: "Drive five distinct pixel eras from one semantic CSS custom property layer.",
    descriptionVi: "Điều khiển năm thời đại pixel từ duy nhất một lớp biến CSS ngữ nghĩa.",
    maxRank: 1,
    cost: 1,
    requires: [],
    icon: "shield",
    bonus: "5 Themes × 2 Modes",
    bonusVi: "5 Chủ đề × 2 Chế độ",
  },
  {
    id: "systems-registry",
    branch: "systems",
    tier: 2,
    title: "Registry Forge",
    titleVi: "Lò Rèn Registry",
    shortLabel: "Registry",
    shortLabelVi: "Registry",
    description: "Ship copy-paste shadcn registry items alongside standalone npm exports.",
    descriptionVi: "Phát hành song song item registry shadcn và gói npm độc lập.",
    maxRank: 3,
    cost: 1,
    requires: ["systems-tokens"],
    icon: "gear",
    bonus: "+10% Build Velocity per rank",
    bonusVi: "+10% Tốc độ tích hợp mỗi cấp",
  },
  {
    id: "systems-citadel",
    branch: "systems",
    tier: 3,
    title: "Guild Citadel",
    titleVi: "Thành Trì Bang Hội",
    shortLabel: "Citadel",
    shortLabelVi: "Thành trì",
    description: "Combine craft, motion, and tokens into production-ready RPG apps.",
    descriptionVi: "Hợp nhất nghệ thuật, chuyển động và kiến trúc thành ứng dụng RPG thực chiến.",
    maxRank: 1,
    cost: 2,
    requires: ["systems-registry", "motion-wave"],
    icon: "castle",
    bonus: "Apex Architecture Aura",
    bonusVi: "Hào quang kiến trúc đỉnh cao",
  },
];

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

export function getSpentSkillPoints(
  nodes: readonly SkillTreeNode[],
  ranks: Record<string, number>,
): number {
  let spent = 0;
  for (const node of nodes) {
    const r = Math.max(0, Math.min(node.maxRank, ranks[node.id] ?? 0));
    spent += r * node.cost;
  }
  return spent;
}

/**
 * Returns true if the given node can currently be ranked up at least once.
 */
export function canUnlockSkillNode(
  node: SkillTreeNode,
  ranks: Record<string, number>,
  availablePoints?: number,
): boolean {
  const currentRank = ranks[node.id] ?? 0;
  if (currentRank >= node.maxRank) return false;
  if (availablePoints !== undefined && availablePoints < node.cost) return false;
  return node.requires.every((reqId) => (ranks[reqId] ?? 0) >= 1);
}

type UnlockStatus =
  | { ok: true }
  | { ok: false; reason: "maxed" | "locked" | "insufficient_sp"; missingIds?: string[] };

function getUnlockStatus(
  node: SkillTreeNode,
  ranks: Record<string, number>,
  availablePoints: number,
): UnlockStatus {
  const currentRank = ranks[node.id] ?? 0;
  if (currentRank >= node.maxRank) {
    return { ok: false, reason: "maxed" };
  }
  const missingIds = node.requires.filter((reqId) => (ranks[reqId] ?? 0) < 1);
  if (missingIds.length > 0) {
    return { ok: false, reason: "locked", missingIds };
  }
  if (availablePoints < node.cost) {
    return { ok: false, reason: "insufficient_sp" };
  }
  return { ok: true };
}

/* -------------------------------------------------------------------------- */
/* Bilingual Copy                                                             */
/* -------------------------------------------------------------------------- */

const COPY = {
  en: {
    title: "Skill Tree",
    subtitle: "Invest skill points across branches to unlock RPG perks.",
    spLabel: "SP",
    unlockedLabel: "Unlocked",
    respec: "Respec",
    tierPrefix: "T",
    costLabel: "Cost",
    requiresLabel: "Requires",
    noneRequired: "Root skill",
    rankLabel: "Rank",
    bonusLabel: "Effect",
    unlock: "Unlock",
    upgrade: "Upgrade",
    maxed: "Maxed Out",
    reasonMaxed: "Already at maximum rank.",
    reasonLocked: "Unlock prerequisites first.",
    reasonPoints: (needed: number) => `Need ${needed} SP to unlock.`,
    branches: {
      craft: "Craft",
      motion: "Motion",
      systems: "Systems",
    },
    unlockedToast: (name: string) => `Unlocked ${name}!`,
    respecToast: "Skill points refunded.",
  },
  vi: {
    title: "Cây Kỹ Năng",
    subtitle: "Phân bổ điểm kỹ năng để mở khóa đặc quyền RPG theo nhánh.",
    spLabel: "SP",
    unlockedLabel: "Đã mở",
    respec: "Đặt lại",
    tierPrefix: "B",
    costLabel: "Chi phí",
    requiresLabel: "Yêu cầu",
    noneRequired: "Kỹ năng gốc",
    rankLabel: "Cấp độ",
    bonusLabel: "Hiệu ứng",
    unlock: "Mở khóa",
    upgrade: "Nâng cấp",
    maxed: "Tối đa",
    reasonMaxed: "Đã đạt cấp độ tối đa.",
    reasonLocked: "Cần mở kỹ năng tiên quyết trước.",
    reasonPoints: (needed: number) => `Cần ${needed} SP để mở khóa.`,
    branches: {
      craft: "Mỹ thuật",
      motion: "Chuyển động",
      systems: "Hệ thống",
    },
    unlockedToast: (name: string) => `Đã nâng cấp ${name}!`,
    respecToast: "Đã hoàn trả toàn bộ điểm SP.",
  },
} as const;

/* -------------------------------------------------------------------------- */
/* Crisp Inline Pixel Icons (12×12 viewBox)                                   */
/* -------------------------------------------------------------------------- */

function SkillPixelIcon({
  icon,
  className,
}: {
  icon: SkillIconKind;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 12 12"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={cn("h-5 w-5 shrink-0 nb-pixelated", className)}
      fill="currentColor"
    >
      {icon === "grid" && (
        <>
          <rect x="1" y="1" width="4" height="4" />
          <rect x="7" y="1" width="4" height="4" />
          <rect x="1" y="7" width="4" height="4" />
          <rect x="7" y="7" width="4" height="4" opacity="0.55" />
        </>
      )}
      {icon === "palette" && (
        <>
          <rect x="2" y="2" width="8" height="2" />
          <rect x="1" y="4" width="10" height="4" />
          <rect x="2" y="8" width="5" height="2" />
          <rect x="3" y="4" width="2" height="2" fill="var(--nb-surface)" />
          <rect x="6" y="4" width="2" height="2" fill="var(--nb-accent)" />
          <rect x="3" y="7" width="2" height="1" fill="var(--nb-warning)" />
        </>
      )}
      {icon === "crown" && (
        <>
          <rect x="1" y="3" width="2" height="6" />
          <rect x="5" y="2" width="2" height="7" />
          <rect x="9" y="3" width="2" height="6" />
          <rect x="2" y="6" width="8" height="3" />
          <rect x="1" y="9" width="10" height="2" />
        </>
      )}
      {icon === "spark" && (
        <>
          <rect x="5" y="1" width="2" height="10" />
          <rect x="1" y="5" width="10" height="2" />
          <rect x="4" y="4" width="4" height="4" opacity="0.7" />
        </>
      )}
      {icon === "wave" && (
        <>
          <rect x="1" y="5" width="2" height="2" />
          <rect x="3" y="3" width="2" height="2" />
          <rect x="5" y="5" width="2" height="2" />
          <rect x="7" y="7" width="2" height="2" />
          <rect x="9" y="5" width="2" height="2" />
        </>
      )}
      {icon === "bolt" && (
        <>
          <rect x="6" y="1" width="3" height="2" />
          <rect x="4" y="3" width="4" height="2" />
          <rect x="3" y="5" width="6" height="2" />
          <rect x="4" y="7" width="3" height="2" />
          <rect x="3" y="9" width="2" height="2" />
        </>
      )}
      {icon === "shield" && (
        <>
          <rect x="2" y="1" width="8" height="2" />
          <rect x="2" y="3" width="8" height="4" />
          <rect x="3" y="7" width="6" height="2" />
          <rect x="4" y="9" width="4" height="2" />
          <rect x="5" y="3" width="2" height="5" fill="var(--nb-surface)" opacity="0.6" />
        </>
      )}
      {icon === "gear" && (
        <>
          <rect x="5" y="1" width="2" height="2" />
          <rect x="5" y="9" width="2" height="2" />
          <rect x="1" y="5" width="2" height="2" />
          <rect x="9" y="5" width="2" height="2" />
          <rect x="3" y="3" width="6" height="6" />
          <rect x="5" y="5" width="2" height="2" fill="var(--nb-surface)" />
        </>
      )}
      {icon === "castle" && (
        <>
          <rect x="1" y="2" width="2" height="2" />
          <rect x="5" y="1" width="2" height="3" />
          <rect x="9" y="2" width="2" height="2" />
          <rect x="1" y="4" width="10" height="7" />
          <rect x="5" y="7" width="2" height="4" fill="var(--nb-surface)" />
          <rect x="2" y="6" width="2" height="2" fill="var(--nb-surface)" opacity="0.6" />
          <rect x="8" y="6" width="2" height="2" fill="var(--nb-surface)" opacity="0.6" />
        </>
      )}
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* Stepped Connector SVG Geometry                                             */
/* -------------------------------------------------------------------------- */

const BRANCH_X: Record<SkillBranchId, number> = {
  craft: 50,
  motion: 150,
  systems: 250,
};

const TIER_Y: Record<1 | 2 | 3, number> = {
  1: 36,
  2: 112,
  3: 188,
};

function buildSteppedPoints(from: SkillTreeNode, to: SkillTreeNode): string {
  const x1 = BRANCH_X[from.branch];
  const y1 = TIER_Y[from.tier];
  const x2 = BRANCH_X[to.branch];
  const y2 = TIER_Y[to.tier];
  if (x1 === x2) {
    return `${x1},${y1} ${x2},${y2}`;
  }
  const midY = Math.round((y1 + y2) / 2);
  return `${x1},${y1} ${x1},${midY} ${x2},${midY} ${x2},${y2}`;
}

/* -------------------------------------------------------------------------- */
/* Main Component                                                             */
/* -------------------------------------------------------------------------- */

export function PixelSkillTree({
  nodes = DEFAULT_SKILL_TREE,
  totalPoints = 10,
  ranks: controlledRanks,
  defaultRanks,
  onRanksChange,
  locale = "en",
  className,
}: PixelSkillTreeProps) {
  const t = COPY[locale];
  const { playSound } = usePixelSound();

  const [internalRanks, setInternalRanks] = React.useState<Record<string, number>>(() => ({
    ...(defaultRanks ?? { "craft-grid": 1, "systems-tokens": 1 }),
  }));
  const [selectedId, setSelectedId] = React.useState<string>(nodes[0]?.id ?? "");
  const [statusMessage, setStatusMessage] = React.useState<string>("");

  const ranks = controlledRanks ?? internalRanks;
  const nodeMap = React.useMemo(() => {
    const map = new Map<string, SkillTreeNode>();
    for (const n of nodes) map.set(n.id, n);
    return map;
  }, [nodes]);

  const spentPoints = React.useMemo(() => getSpentSkillPoints(nodes, ranks), [nodes, ranks]);
  const availablePoints = Math.max(0, totalPoints - spentPoints);

  const unlockedNodesCount = nodes.filter((n) => (ranks[n.id] ?? 0) >= 1).length;
  const totalRankSum = nodes.reduce(
    (sum, n) => sum + Math.min(n.maxRank, ranks[n.id] ?? 0),
    0,
  );
  const maxRankSum = nodes.reduce((sum, n) => sum + n.maxRank, 0);

  const selectedNode = nodeMap.get(selectedId) ?? nodes[0];

  const commitRanks = (next: Record<string, number>) => {
    const nextAvail = Math.max(0, totalPoints - getSpentSkillPoints(nodes, next));
    if (controlledRanks === undefined) {
      setInternalRanks(next);
    }
    onRanksChange?.(next, nextAvail);
  };

  const handleUnlock = (node: SkillTreeNode) => {
    const status = getUnlockStatus(node, ranks, availablePoints);
    if (!status.ok) {
      playSound("error");
      return;
    }
    const nextRank = (ranks[node.id] ?? 0) + 1;
    const next = { ...ranks, [node.id]: nextRank };
    commitRanks(next);

    const displayName = locale === "vi" && node.titleVi ? node.titleVi : node.title;
    setStatusMessage(t.unlockedToast(displayName));

    if (nextRank >= node.maxRank || node.tier === 3) {
      playSound("levelup");
    } else {
      playSound("confirm");
    }
  };

  const handleRespec = () => {
    commitRanks({});
    setStatusMessage(t.respecToast);
    playSound("blip");
  };

  const connectors = React.useMemo(() => {
    const list: Array<{ key: string; points: string; lit: boolean }> = [];
    for (const node of nodes) {
      for (const reqId of node.requires) {
        const parent = nodeMap.get(reqId);
        if (!parent) continue;
        const lit = (ranks[reqId] ?? 0) >= 1;
        list.push({
          key: `${reqId}->${node.id}`,
          points: buildSteppedPoints(parent, node),
          lit,
        });
      }
    }
    return list;
  }, [nodes, nodeMap, ranks]);

  const selectedStatus = selectedNode
    ? getUnlockStatus(selectedNode, ranks, availablePoints)
    : { ok: false as const, reason: "locked" as const };
  const selectedRank = selectedNode ? ranks[selectedNode.id] ?? 0 : 0;

  return (
    <section
      data-slot="pixel-skill-tree"
      className={cn(
        "nb-frame w-full min-w-0 max-w-full overflow-hidden bg-[var(--nb-surface)] p-3 text-[var(--nb-fg)] sm:p-4",
        className,
      )}
    >
      {/* Header */}
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2 border-b-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] pb-3">
        <div className="min-w-0">
          <h3 className="nb-font-display text-base font-bold leading-snug tracking-wide sm:text-lg">
            {t.title}
          </h3>
          <p className="nb-font-mono mt-0.5 text-[11px] leading-snug text-[var(--nb-muted)]">
            {t.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span
            data-slot="skill-tree-sp"
            className="nb-font-mono border-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] bg-[var(--nb-accent)] px-2 py-1 text-[11px] font-bold tabular-nums text-[var(--nb-accent-fg)]"
          >
            {availablePoints} {t.spLabel}
          </span>
          <span
            data-slot="skill-tree-count"
            className="nb-font-mono border-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-2 py-1 text-[11px] font-bold tabular-nums"
          >
            {t.unlockedLabel}: {unlockedNodesCount}/{nodes.length}
          </span>
          <button
            type="button"
            onClick={handleRespec}
            disabled={spentPoints === 0}
            className="nb-interactive nb-font-mono border-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-2.5 py-1 text-[11px] font-bold disabled:opacity-50"
          >
            {t.respec}
          </button>
        </div>
      </div>

      {/* Main layout: Tree Grid + Detail Card */}
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1.45fr)_minmax(240px,1fr)]">
        {/* Skill Tree Matrix */}
        <div className="nb-inset min-w-0 bg-[var(--nb-bg)] p-2 sm:p-3">
          {/* Branch Column Headers */}
          <div className="mb-2 grid grid-cols-3 gap-1.5 sm:gap-2">
            {BRANCHES.map((branch) => (
              <div
                key={branch}
                className="nb-font-mono border border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-1 py-0.5 text-center text-[10px] font-bold uppercase tracking-wide sm:text-[11px]"
              >
                {t.branches[branch]}
              </div>
            ))}
          </div>

          {/* Relative grid with SVG stepped orthogonal connectors behind */}
          <div className="relative h-[224px] w-full">
            <svg
              viewBox="0 0 300 224"
              preserveAspectRatio="none"
              shapeRendering="crispEdges"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              {connectors.map((c) => (
                <polyline
                  key={c.key}
                  points={c.points}
                  fill="none"
                  data-lit={c.lit ? "true" : "false"}
                  stroke={c.lit ? "var(--nb-accent)" : "var(--nb-muted)"}
                  strokeWidth={c.lit ? 3 : 2}
                  strokeDasharray={c.lit ? undefined : "5 4"}
                  opacity={c.lit ? 1 : 0.55}
                />
              ))}
            </svg>

            <div className="relative z-10 grid h-full grid-cols-3 grid-rows-3 gap-x-1.5 gap-y-3 sm:gap-x-3 sm:gap-y-3">
              {TIERS.map((tier) =>
                BRANCHES.map((branch) => {
                  const node = nodes.find((n) => n.branch === branch && n.tier === tier);
                  if (!node) return <div key={`${branch}-${tier}`} />;

                  const rank = ranks[node.id] ?? 0;
                  const unlocked = rank >= 1;
                  const maxed = rank >= node.maxRank;
                  const unlockable = canUnlockSkillNode(node, ranks, availablePoints);
                  const isSelected = selectedNode?.id === node.id;
                  const shortLabel =
                    locale === "vi" && node.shortLabelVi ? node.shortLabelVi : node.shortLabel;

                  return (
                    <button
                      key={node.id}
                      type="button"
                      data-slot="skill-node"
                      data-node-id={node.id}
                      data-state={maxed ? "maxed" : unlocked ? "unlocked" : unlockable ? "available" : "locked"}
                      aria-pressed={isSelected}
                      aria-label={`${locale === "vi" && node.titleVi ? node.titleVi : node.title} (${rank}/${node.maxRank})`}
                      onClick={() => {
                        setSelectedId(node.id);
                        playSound("blip");
                      }}
                      className={cn(
                        "nb-interactive flex min-w-0 flex-col items-center justify-center gap-0.5 border-[length:var(--nb-border-width)] border-solid px-1 py-1 text-center transition-colors",
                        maxed
                          ? "border-[var(--nb-accent)] bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                          : unlocked
                            ? "border-[var(--nb-accent)] bg-[var(--nb-surface)] text-[var(--nb-fg)]"
                            : unlockable
                              ? "border-[var(--nb-border)] bg-[var(--nb-surface-alt)] text-[var(--nb-fg)]"
                              : "border-[var(--nb-border)]/50 bg-[var(--nb-surface)]/70 text-[var(--nb-muted)] opacity-80",
                        isSelected &&
                          "outline outline-2 outline-offset-1 outline-[var(--nb-fg)]",
                      )}
                    >
                      <SkillPixelIcon icon={node.icon} />
                      <span className="nb-font-mono w-full truncate text-[9px] font-bold leading-none sm:text-[10px]">
                        {shortLabel}
                      </span>
                      <span className="nb-font-mono text-[9px] font-bold leading-none tabular-nums opacity-90">
                        {rank}/{node.maxRank}
                      </span>
                    </button>
                  );
                }),
              )}
            </div>
          </div>

          {/* Compact rank progress meter */}
          <div className="nb-font-mono mt-2.5 flex items-center justify-between gap-2 text-[10px] font-bold tabular-nums text-[var(--nb-muted)]">
            <span>
              {totalRankSum} / {maxRankSum} {t.rankLabel}
            </span>
            <span>
              {t.tierPrefix}1 → {t.tierPrefix}3
            </span>
          </div>
        </div>

        {/* Selected Node Detail Card */}
        {selectedNode && (
          <div
            data-slot="skill-detail-card"
            className="nb-surface flex min-w-0 flex-col justify-between gap-3 bg-[var(--nb-surface-alt)] p-3"
          >
            <div className="space-y-2.5">
              <div className="flex items-start gap-2.5">
                <div
                  className={cn(
                    "flex h-10 w-10 shrink-0 items-center justify-center border-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)]",
                    selectedRank >= 1
                      ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                      : "bg-[var(--nb-bg)] text-[var(--nb-fg)]",
                  )}
                >
                  <SkillPixelIcon icon={selectedNode.icon} className="h-6 w-6" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1">
                    <span className="nb-font-mono border border-[var(--nb-border)] bg-[var(--nb-surface)] px-1.5 py-0.5 text-[9px] font-bold uppercase">
                      {t.branches[selectedNode.branch]}
                    </span>
                    <span className="nb-font-mono border border-[var(--nb-border)] bg-[var(--nb-bg)] px-1.5 py-0.5 text-[9px] font-bold tabular-nums">
                      {t.tierPrefix}
                      {selectedNode.tier}
                    </span>
                  </div>
                  <h4 className="nb-font-display mt-1 text-sm font-bold leading-snug sm:text-base">
                    {locale === "vi" && selectedNode.titleVi
                      ? selectedNode.titleVi
                      : selectedNode.title}
                  </h4>
                </div>
              </div>

              <p className="nb-font-mono text-[11px] leading-relaxed text-[var(--nb-fg)]">
                {locale === "vi" && selectedNode.descriptionVi
                  ? selectedNode.descriptionVi
                  : selectedNode.description}
              </p>

              <div className="grid grid-cols-2 gap-1.5">
                <div className="nb-inset bg-[var(--nb-bg)] px-2 py-1.5">
                  <div className="nb-font-mono text-[9px] font-bold uppercase text-[var(--nb-muted)]">
                    {t.rankLabel}
                  </div>
                  <div className="nb-font-mono text-xs font-bold tabular-nums">
                    {selectedRank} / {selectedNode.maxRank}
                  </div>
                </div>
                <div className="nb-inset bg-[var(--nb-bg)] px-2 py-1.5">
                  <div className="nb-font-mono text-[9px] font-bold uppercase text-[var(--nb-muted)]">
                    {t.costLabel}
                  </div>
                  <div className="nb-font-mono text-xs font-bold tabular-nums">
                    {selectedNode.cost} {t.spLabel}
                  </div>
                </div>
              </div>

              <div className="nb-inset bg-[var(--nb-bg)] px-2 py-1.5">
                <div className="nb-font-mono text-[9px] font-bold uppercase text-[var(--nb-muted)]">
                  {t.bonusLabel}
                </div>
                <div className="nb-font-mono text-[11px] font-bold text-[var(--nb-success)]">
                  {locale === "vi" && selectedNode.bonusVi
                    ? selectedNode.bonusVi
                    : selectedNode.bonus}
                </div>
              </div>

              <div>
                <div className="nb-font-mono mb-1 text-[9px] font-bold uppercase text-[var(--nb-muted)]">
                  {t.requiresLabel}
                </div>
                {selectedNode.requires.length === 0 ? (
                  <span className="nb-font-mono text-[11px] text-[var(--nb-muted)]">
                    {t.noneRequired}
                  </span>
                ) : (
                  <div className="flex flex-wrap gap-1">
                    {selectedNode.requires.map((reqId) => {
                      const reqNode = nodeMap.get(reqId);
                      const met = (ranks[reqId] ?? 0) >= 1;
                      const reqLabel = reqNode
                        ? locale === "vi" && reqNode.shortLabelVi
                          ? reqNode.shortLabelVi
                          : reqNode.shortLabel
                        : reqId;
                      return (
                        <span
                          key={reqId}
                          className={cn(
                            "nb-font-mono border border-[var(--nb-border)] px-1.5 py-0.5 text-[10px] font-bold",
                            met
                              ? "bg-[var(--nb-success)]/20 text-[var(--nb-fg)]"
                              : "bg-[var(--nb-bg)] text-[var(--nb-muted)]",
                          )}
                        >
                          {met ? "✓" : "×"} {reqLabel}
                        </span>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <button
                type="button"
                disabled={!selectedStatus.ok}
                onClick={() => handleUnlock(selectedNode)}
                className={cn(
                  "nb-interactive nb-font-mono w-full border-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] px-3 py-2 text-xs font-bold uppercase",
                  selectedStatus.ok
                    ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                    : "cursor-not-allowed bg-[var(--nb-bg)] text-[var(--nb-muted)] opacity-75",
                )}
              >
                {selectedStatus.ok
                  ? `${selectedRank > 0 ? t.upgrade : t.unlock} (-${selectedNode.cost} ${t.spLabel})`
                  : selectedStatus.reason === "maxed"
                    ? t.maxed
                    : t.unlock}
              </button>

              {!selectedStatus.ok && (
                <p
                  data-slot="skill-disabled-reason"
                  className="nb-font-mono text-center text-[10px] text-[var(--nb-muted)]"
                >
                  {selectedStatus.reason === "maxed"
                    ? t.reasonMaxed
                    : selectedStatus.reason === "locked"
                      ? t.reasonLocked
                      : t.reasonPoints(selectedNode.cost)}
                </p>
              )}

              {statusMessage && (
                <p
                  role="status"
                  className="nb-font-mono border border-[var(--nb-success)] bg-[var(--nb-bg)] px-2 py-1 text-center text-[10px] font-bold text-[var(--nb-success)]"
                >
                  {statusMessage}
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
