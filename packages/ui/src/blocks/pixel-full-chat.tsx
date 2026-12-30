/**
 * @registry
 * name="pixel-full-chat"
 * type="block"
 * title="Pixel Full Chat"
 * description="Multi-room pixel studio chat with per-room draft persistence, attachments, questionnaires, and traces."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider,pixel-icons,pixel-speech-bubble,pixel-questionnaire,pixel-execution-trace"
 */

import * as React from "react";
import {
  CloseIcon,
  MenuIcon,
  PlusIcon,
  SendIcon,
  TerminalIcon,
} from "../icons";
import { cn } from "../lib/cn";
import { usePixelSound } from "../provider/NibbleProvider";
import {
  ExecutionTrace,
  type ExecutionTraceProps,
} from "./pixel-execution-trace";
import {
  PixelQuestionnaire,
  type PixelQuestionnaireProps,
  type QuestionnaireResult,
} from "./pixel-questionnaire";
import {
  MessageAttachment,
  MessageScroller,
  SpeechBubble,
  type MessageAttachmentItem,
  type SpeechBubbleReaction,
  type SpeechBubbleStatus,
  type SpeechBubbleVariant,
} from "./pixel-speech-bubble";

/* ========================================================================== */
/* Localization                                                               */
/* ========================================================================== */

type FullChatLocale = "en" | "vi";

const FULL_CHAT_COPY: Record<
  FullChatLocale,
  {
    rooms: string;
    draftTag: string;
    messages: string;
    placeholder: (room: string) => string;
    attachSample: string;
    send: string;
    hint: string;
    you: string;
    closeRooms: string;
    justNow: string;
  }
> = {
  en: {
    rooms: "Rooms",
    draftTag: "[draft]",
    messages: "msgs",
    placeholder: (room) => `Message #${room}...`,
    attachSample: "Attach sample",
    send: "Send",
    hint: "Enter to send · Shift+Enter newline",
    you: "You",
    closeRooms: "Close rooms",
    justNow: "now",
  },
  vi: {
    rooms: "Phòng",
    draftTag: "[nháp]",
    messages: "tin",
    placeholder: (room) => `Nhắn tới #${room}...`,
    attachSample: "Đính kèm mẫu",
    send: "Gửi",
    hint: "Enter gửi · Shift+Enter xuống dòng",
    you: "Bạn",
    closeRooms: "Đóng danh sách phòng",
    justNow: "vừa xong",
  },
};

/* ========================================================================== */
/* Types                                                                      */
/* ========================================================================== */

export interface PixelChatMessage {
  id: string;
  variant: SpeechBubbleVariant;
  sender?: string;
  avatar?: React.ReactNode;
  avatarColor?: string;
  timestamp?: string;
  status?: SpeechBubbleStatus;
  text?: string;
  attachments?: MessageAttachmentItem[];
  reactions?: SpeechBubbleReaction[];
  questionnaire?: Omit<PixelQuestionnaireProps, "locale">;
  trace?: Omit<ExecutionTraceProps, "locale">;
}

export interface PixelChatRoom {
  id: string;
  name: string;
  description?: string;
  unreadCount?: number;
  icon?: "hash" | "bot" | "rocket";
  messages: PixelChatMessage[];
}

export interface PixelFullChatProps
  extends React.HTMLAttributes<HTMLDivElement> {
  rooms?: PixelChatRoom[];
  defaultRoomId?: string;
  activeRoomId?: string;
  onRoomChange?: (roomId: string) => void;
  onSendMessage?: (
    roomId: string,
    message: PixelChatMessage,
    attachments: MessageAttachmentItem[],
  ) => void | Promise<void>;
  onAttachmentDownload?: (item: MessageAttachmentItem, roomId: string) => void;
  onQuestionnaireSubmit?: (
    roomId: string,
    messageId: string,
    result: QuestionnaireResult,
  ) => void;
  autoReply?: (roomId: string, text: string) => PixelChatMessage | null;
  currentUserName?: string;
  showSampleAttachButton?: boolean;
  height?: number | string;
  locale?: FullChatLocale;
}

/* ========================================================================== */
/* Starter Rooms                                                              */
/* ========================================================================== */

const SAMPLE_ATTACHMENTS: MessageAttachmentItem[] = [
  { id: "sample-png", name: "hero-walk-cycle.png", size: "18 KB", kind: "PNG" },
  { id: "sample-json", name: "palette-tokens.json", size: "4.2 KB", kind: "JSON" },
  { id: "sample-svg", name: "sword-icon-16px.svg", size: "1.1 KB", kind: "SVG" },
  { id: "sample-zip", name: "release-pack-v12.zip", size: "2.4 MB", kind: "ZIP" },
];

export const DEFAULT_CHAT_ROOMS: PixelChatRoom[] = [
  {
    id: "pixel-studio",
    name: "pixel-studio",
    description: "Sprites, palettes & retro art direction",
    unreadCount: 0,
    icon: "hash",
    messages: [
      {
        id: "ps-sys-1",
        variant: "system",
        text: "Palette sync enabled across 5 pixel themes",
        timestamp: "09:40",
      },
      {
        id: "ps-1",
        variant: "incoming",
        sender: "Kira Bot",
        avatar: "KB",
        timestamp: "09:41",
        text: "Uploaded the 16×16 knight idle sheet and DMG-01 contrast map for review.",
        attachments: [
          { id: "att-hero", name: "knight-idle-16px.png", size: "24 KB", kind: "PNG" },
          { id: "att-pal", name: "theme-dmg-map.json", size: "3.8 KB", kind: "JSON" },
        ],
        reactions: [
          { id: "r1", emoji: "★", count: 3, active: true },
          { id: "r2", emoji: "♥", count: 2 },
        ],
      },
      {
        id: "ps-2",
        variant: "outgoing",
        sender: "You",
        avatar: "YO",
        timestamp: "09:42",
        status: "read",
        text: "Edges look super crisp in GameBoy dark mode. Let's pick the launch banner style.",
      },
      {
        id: "ps-q1",
        variant: "incoming",
        sender: "Kira Bot",
        avatar: "KB",
        timestamp: "09:43",
        questionnaire: {
          badge: "DECISION",
          question: "Which pixel era should headline the showcase?",
          subtitle: "Applies to the default hero preview across light and dark modes.",
          mode: "single",
          allowOther: true,
          options: [
            {
              id: "8bit",
              label: "8-bit Arcade",
              description: "Stepped corners, bold ink outlines, hard 45° shadows.",
              badge: "DEFAULT",
            },
            {
              id: "rpg",
              label: "16-bit JRPG",
              description: "Double ornamental borders and royal gold accents.",
            },
            {
              id: "win98",
              label: "Win98 Desktop",
              description: "Classic 3D bevels and crisp system titlebars.",
            },
          ],
        },
      },
    ],
  },
  {
    id: "agent-pipeline",
    name: "agent-pipeline",
    description: "Build traces, token checks & CI runs",
    unreadCount: 2,
    icon: "bot",
    messages: [
      {
        id: "ap-sys-1",
        variant: "system",
        text: "Pipeline run #412 triggered by feat/chat-suite",
        timestamp: "10:02",
      },
      {
        id: "ap-1",
        variant: "incoming",
        sender: "Runner AI",
        avatar: "RA",
        timestamp: "10:03",
        text: "Finished bundling 4 chat blocks. Expand any step below to inspect payloads.",
        trace: {
          title: "Registry bundle · phase12-chat",
          defaultExpandedIds: ["step-3"],
          steps: [
            {
              id: "step-1",
              title: "Scan @registry pragmas",
              status: "success",
              durationMs: 140,
              summary: "4 blocks found",
              output: { blocks: ["pixel-speech-bubble", "pixel-questionnaire", "pixel-execution-trace", "pixel-full-chat"] },
            },
            {
              id: "step-2",
              title: "Check symbol collisions",
              status: "success",
              durationMs: 210,
              summary: "0 conflicts",
              detail: "Confirmed no duplicate ChatAttachment export against ai-agent.tsx.",
            },
            {
              id: "step-3",
              title: "Contrast audit (5 themes)",
              status: "warning",
              durationMs: 620,
              summary: "1 soft warning",
              detail: "Verified light/dark tokens; gameboy muted timestamp nudged to higher contrast.",
              output: { minRatio: 4.58, checkedModes: 10 },
            },
            {
              id: "step-4",
              title: "Emit shadcn JSON & llms.txt",
              status: "success",
              durationMs: 450,
              summary: "4 files written",
              input: { target: "apps/web/public/r" },
              output: { bytes: 38420 },
            },
          ],
        },
      },
      {
        id: "ap-2",
        variant: "outgoing",
        sender: "You",
        avatar: "YO",
        timestamp: "10:04",
        status: "sent",
        text: "Looks clean! Queue the release desk summary.",
      },
    ],
  },
  {
    id: "release-desk",
    name: "release-desk",
    description: "Changelogs, bundles & ship approvals",
    unreadCount: 1,
    icon: "rocket",
    messages: [
      {
        id: "rd-1",
        variant: "incoming",
        sender: "Release Bot",
        avatar: "RB",
        timestamp: "11:15",
        text: "Artifacts staged for Phase 12C. Download the archive or approve publishing below.",
        attachments: [
          { id: "att-zip", name: "nibble-chat-suite-rc1.zip", size: "1.6 MB", kind: "ZIP" },
          { id: "att-txt", name: "CHANGELOG-phase12.txt", size: "6.4 KB", kind: "TXT" },
        ],
      },
      {
        id: "rd-q1",
        variant: "incoming",
        sender: "Release Bot",
        avatar: "RB",
        timestamp: "11:16",
        questionnaire: {
          badge: "SHIP CHECK",
          question: "Select targets to notify after merge:",
          mode: "multiple",
          options: [
            { id: "web", label: "Showcase docs", description: "Update interactive preview blocks." },
            { id: "cli", label: "Registry index", description: "Publish JSON manifests for CLI install." },
            { id: "llms", label: "llms.txt", description: "Refresh AI-readable block catalog." },
          ],
        },
      },
    ],
  },
];

/* ========================================================================== */
/* Helpers                                                                    */
/* ========================================================================== */

function formatNow(fallback: string): string {
  try {
    const now = new Date();
    const h = String(now.getHours()).padStart(2, "0");
    const m = String(now.getMinutes()).padStart(2, "0");
    return `${h}:${m}`;
  } catch {
    return fallback;
  }
}

function RoomGlyph({ icon }: { icon?: PixelChatRoom["icon"] }) {
  if (icon === "bot") {
    return <TerminalIcon size={13} className="shrink-0" />;
  }
  if (icon === "rocket") {
    return (
      <span
        aria-hidden="true"
        className="inline-flex items-center justify-center w-3.5 h-3.5 text-[11px] font-bold shrink-0"
      >
        ▲
      </span>
    );
  }
  return (
    <span
      aria-hidden="true"
      className="inline-flex items-center justify-center w-3.5 h-3.5 text-xs font-bold shrink-0"
    >
      #
    </span>
  );
}

/* ========================================================================== */
/* Component                                                                  */
/* ========================================================================== */

export function PixelFullChat({
  rooms: initialRooms = DEFAULT_CHAT_ROOMS,
  defaultRoomId,
  activeRoomId: controlledRoomId,
  onRoomChange,
  onSendMessage,
  onAttachmentDownload,
  onQuestionnaireSubmit,
  autoReply,
  currentUserName,
  showSampleAttachButton = true,
  height = 560,
  locale = "en",
  className,
  ...rest
}: PixelFullChatProps) {
  const { playSound } = usePixelSound();
  const copy = FULL_CHAT_COPY[locale];
  const senderName = currentUserName ?? copy.you;

  const [rooms, setRooms] = React.useState<PixelChatRoom[]>(initialRooms);
  const [internalRoomId, setInternalRoomId] = React.useState<string>(
    defaultRoomId ?? initialRooms[0]?.id ?? "",
  );
  const [drafts, setDrafts] = React.useState<Record<string, string>>({});
  const [draftAttachments, setDraftAttachments] = React.useState<
    Record<string, MessageAttachmentItem[]>
  >({});
  const [mobileSidebarOpen, setMobileSidebarOpen] = React.useState(false);

  const sampleIndexRef = React.useRef(0);
  const messageSeqRef = React.useRef(1);

  const activeRoomId = controlledRoomId ?? internalRoomId;
  const activeRoom =
    rooms.find((room) => room.id === activeRoomId) ?? rooms[0] ?? null;

  const currentDraft = activeRoom ? drafts[activeRoom.id] ?? "" : "";
  const currentAttachments = activeRoom
    ? draftAttachments[activeRoom.id] ?? []
    : [];

  const selectRoom = (roomId: string) => {
    playSound("click");
    if (controlledRoomId === undefined) {
      setInternalRoomId(roomId);
    }
    setRooms((prev) =>
      prev.map((room) =>
        room.id === roomId ? { ...room, unreadCount: 0 } : room,
      ),
    );
    setMobileSidebarOpen(false);
    onRoomChange?.(roomId);
  };

  const updateDraft = (value: string) => {
    if (!activeRoom) return;
    setDrafts((prev) => ({ ...prev, [activeRoom.id]: value }));
  };

  const attachSampleFile = () => {
    if (!activeRoom) return;
    playSound("blip");
    const template =
      SAMPLE_ATTACHMENTS[sampleIndexRef.current % SAMPLE_ATTACHMENTS.length];
    sampleIndexRef.current += 1;
    const item: MessageAttachmentItem = {
      ...template,
      id: `${template.id}-${Date.now()}-${sampleIndexRef.current}`,
    };
    setDraftAttachments((prev) => ({
      ...prev,
      [activeRoom.id]: [...(prev[activeRoom.id] ?? []), item],
    }));
  };

  const removeDraftAttachment = (id: string) => {
    if (!activeRoom) return;
    setDraftAttachments((prev) => ({
      ...prev,
      [activeRoom.id]: (prev[activeRoom.id] ?? []).filter(
        (item) => item.id !== id,
      ),
    }));
  };

  const canSend =
    Boolean(activeRoom) &&
    (currentDraft.trim().length > 0 || currentAttachments.length > 0);

  const handleSend = () => {
    if (!activeRoom || !canSend) return;
    const roomId = activeRoom.id;
    const trimmed = currentDraft.trim();
    const sentAttachments = currentAttachments;

    const newMsg: PixelChatMessage = {
      id: `user-${roomId}-${messageSeqRef.current++}`,
      variant: "outgoing",
      sender: senderName,
      avatar: senderName.slice(0, 2).toUpperCase(),
      timestamp: formatNow(copy.justNow),
      status: "sent",
      text: trimmed || undefined,
      attachments: sentAttachments.length > 0 ? sentAttachments : undefined,
    };

    const reply = trimmed ? autoReply?.(roomId, trimmed) : null;

    playSound("confirm");
    setRooms((prev) =>
      prev.map((room) =>
        room.id === roomId
          ? {
              ...room,
              messages: reply
                ? [...room.messages, newMsg, reply]
                : [...room.messages, newMsg],
            }
          : room,
      ),
    );
    setDrafts((prev) => ({ ...prev, [roomId]: "" }));
    setDraftAttachments((prev) => ({ ...prev, [roomId]: [] }));
    void onSendMessage?.(roomId, newMsg, sentAttachments);
  };

  const handleComposerKeyDown = (
    e: React.KeyboardEvent<HTMLTextAreaElement>,
  ) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleReactionToggle = (
    roomId: string,
    messageId: string,
    target: SpeechBubbleReaction,
  ) => {
    setRooms((prev) =>
      prev.map((room) => {
        if (room.id !== roomId) return room;
        return {
          ...room,
          messages: room.messages.map((msg) => {
            if (msg.id !== messageId || !msg.reactions) return msg;
            return {
              ...msg,
              reactions: msg.reactions.map((r) => {
                const match =
                  target.id !== undefined
                    ? r.id === target.id
                    : r.emoji === target.emoji;
                if (!match) return r;
                const nextActive = !r.active;
                return {
                  ...r,
                  active: nextActive,
                  count: Math.max(0, r.count + (nextActive ? 1 : -1)),
                };
              }),
            };
          }),
        };
      }),
    );
  };

  const totalUnread = rooms.reduce((acc, r) => acc + (r.unreadCount ?? 0), 0);

  return (
    <div
      data-slot="pixel-full-chat"
      style={{
        height: typeof height === "number" ? `${height}px` : height,
      }}
      className={cn(
        "nb-frame relative flex flex-col md:flex-row overflow-hidden min-w-0 max-w-full",
        className,
      )}
      {...rest}
    >
      {/* Left Room Sidebar (collapsible drawer on mobile < 768px) */}
      <aside
        data-slot="chat-room-sidebar"
        aria-label={copy.rooms}
        className={cn(
          "flex flex-col bg-[var(--nb-surface-alt)] border-[var(--nb-border)] min-w-0",
          "md:flex md:w-56 md:shrink-0 md:border-r-2 md:border-b-0",
          mobileSidebarOpen
            ? "flex w-full max-h-56 border-b-2 shrink-0 overflow-y-auto md:max-h-none"
            : "hidden md:flex",
        )}
      >
        <div className="flex items-center justify-between gap-2 px-3 py-2.5 border-b-2 border-[var(--nb-border)] bg-[var(--nb-surface)]">
          <span className="text-xs font-bold nb-font-display uppercase tracking-wider text-[var(--nb-fg)]">
            {copy.rooms}
          </span>
          <button
            type="button"
            aria-label={copy.closeRooms}
            onClick={() => setMobileSidebarOpen(false)}
            className="md:hidden nb-btn inline-flex items-center justify-center w-6 h-6 border-2 border-[var(--nb-border)] bg-[var(--nb-surface-alt)] text-[var(--nb-fg)]"
          >
            <CloseIcon size={11} />
          </button>
        </div>

        <nav className="p-2 space-y-1 overflow-y-auto flex-1">
          {rooms.map((room) => {
            const isActive = activeRoom?.id === room.id;
            const hasDraft =
              ((drafts[room.id] ?? "").trim().length > 0 ||
                (draftAttachments[room.id]?.length ?? 0) > 0) &&
              !isActive;
            const unread = room.unreadCount ?? 0;

            return (
              <button
                key={room.id}
                type="button"
                data-slot="chat-room-item"
                data-room-id={room.id}
                data-active={isActive ? "true" : "false"}
                aria-current={isActive ? "true" : undefined}
                onClick={() => selectRoom(room.id)}
                className={cn(
                  "nb-btn w-full flex items-center justify-between gap-2 px-2.5 py-2 text-left border-2 min-w-0",
                  isActive
                    ? "border-[var(--nb-border)] bg-[var(--nb-accent)] text-[var(--nb-accent-fg)] shadow-[2px_2px_0_0_var(--nb-shadow-color)]"
                    : "border-transparent bg-transparent text-[var(--nb-fg)] hover:border-[var(--nb-border)] hover:bg-[var(--nb-surface)]",
                )}
              >
                <span className="flex items-center gap-1.5 min-w-0 flex-1">
                  <RoomGlyph icon={room.icon} />
                  <span className="text-xs font-mono font-bold truncate">
                    {room.name}
                  </span>
                </span>

                <span className="flex items-center gap-1 shrink-0">
                  {hasDraft ? (
                    <span
                      data-slot="chat-room-draft"
                      className="text-[9px] font-mono font-bold text-[var(--nb-warning)]"
                    >
                      {copy.draftTag}
                    </span>
                  ) : null}
                  {unread > 0 ? (
                    <span
                      data-slot="chat-room-unread"
                      className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-mono font-bold border border-[var(--nb-border)] bg-[var(--nb-surface)] text-[var(--nb-fg)] tabular-nums"
                    >
                      {unread}
                    </span>
                  ) : null}
                </span>
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Main Chat Pane */}
      <div className="flex-1 flex flex-col min-w-0 min-h-0 bg-[var(--nb-bg)]">
        {/* Room Header */}
        <header className="flex items-center justify-between gap-2 px-3 py-2 border-b-2 border-[var(--nb-border)] bg-[var(--nb-surface)] shrink-0 min-w-0">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <button
              type="button"
              data-slot="chat-mobile-rooms-toggle"
              aria-expanded={mobileSidebarOpen}
              aria-label={copy.rooms}
              onClick={() => {
                playSound("toggle");
                setMobileSidebarOpen((v) => !v);
              }}
              className="md:hidden nb-btn inline-flex items-center gap-1 h-7 px-2 border-2 border-[var(--nb-border)] bg-[var(--nb-surface-alt)] text-[var(--nb-fg)] text-[10px] font-bold font-mono shrink-0"
            >
              <MenuIcon size={12} />
              <span>{copy.rooms}</span>
              {totalUnread > 0 ? (
                <span className="inline-flex items-center justify-center min-w-[15px] h-[15px] px-0.5 text-[9px] border border-[var(--nb-border)] bg-[var(--nb-accent)] text-[var(--nb-accent-fg)] tabular-nums">
                  {totalUnread}
                </span>
              ) : null}
            </button>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 min-w-0">
                <RoomGlyph icon={activeRoom?.icon} />
                <span className="text-xs sm:text-sm font-bold nb-font-display text-[var(--nb-fg)] truncate">
                  {activeRoom?.name ?? ""}
                </span>
              </div>
              {activeRoom?.description ? (
                <div className="hidden sm:block text-[10px] font-mono text-[var(--nb-muted)] truncate">
                  {activeRoom.description}
                </div>
              ) : null}
            </div>
          </div>

          <span className="px-1.5 py-0.5 text-[10px] font-mono font-bold border border-[var(--nb-border)] bg-[var(--nb-surface-alt)] text-[var(--nb-muted)] tabular-nums shrink-0">
            {activeRoom?.messages.length ?? 0} {copy.messages}
          </span>
        </header>

        {/* Messages Viewport */}
        <MessageScroller
          key={activeRoom?.id}
          maxHeight="100%"
          locale={locale}
          className="flex-1 min-h-0 flex flex-col"
          viewportClassName="flex-1 min-h-0"
        >
          {activeRoom?.messages.map((msg) => {
            if (msg.questionnaire) {
              return (
                <div key={msg.id} className="max-w-[96%] sm:max-w-[86%] min-w-0">
                  <div className="mb-1 flex items-center gap-2 text-[10px] font-mono text-[var(--nb-muted)]">
                    {msg.sender ? (
                      <span className="font-bold text-[var(--nb-fg)]">
                        {msg.sender}
                      </span>
                    ) : null}
                    {msg.timestamp ? (
                      <span className="tabular-nums">{msg.timestamp}</span>
                    ) : null}
                  </div>
                  <PixelQuestionnaire
                    {...msg.questionnaire}
                    locale={locale}
                    onSubmit={(result) => {
                      msg.questionnaire?.onSubmit?.(result);
                      onQuestionnaireSubmit?.(activeRoom.id, msg.id, result);
                    }}
                  />
                </div>
              );
            }

            if (msg.trace) {
              return (
                <div key={msg.id} className="max-w-[98%] sm:max-w-[92%] min-w-0 space-y-1.5">
                  {msg.text ? (
                    <SpeechBubble
                      variant={msg.variant}
                      sender={msg.sender}
                      avatar={msg.avatar}
                      avatarColor={msg.avatarColor}
                      timestamp={msg.timestamp}
                      status={msg.status}
                      locale={locale}
                    >
                      {msg.text}
                    </SpeechBubble>
                  ) : null}
                  <ExecutionTrace {...msg.trace} locale={locale} />
                </div>
              );
            }

            return (
              <SpeechBubble
                key={msg.id}
                variant={msg.variant}
                sender={msg.sender}
                avatar={msg.avatar}
                avatarColor={msg.avatarColor}
                timestamp={msg.timestamp}
                status={msg.status}
                reactions={msg.reactions}
                locale={locale}
                onReactionClick={(reaction) =>
                  handleReactionToggle(activeRoom.id, msg.id, reaction)
                }
                attachments={
                  msg.attachments && msg.attachments.length > 0 ? (
                    <div className="flex flex-col gap-1.5 w-full max-w-xs min-w-0">
                      {msg.attachments.map((att) => (
                        <MessageAttachment
                          key={att.id}
                          item={att}
                          compact
                          locale={locale}
                          onDownload={(item) =>
                            onAttachmentDownload?.(item, activeRoom.id)
                          }
                        />
                      ))}
                    </div>
                  ) : undefined
                }
              >
                {msg.text}
              </SpeechBubble>
            );
          })}
        </MessageScroller>

        {/* Composer */}
        <footer className="border-t-2 border-[var(--nb-border)] bg-[var(--nb-surface)] p-2.5 space-y-2 shrink-0 min-w-0">
          {currentAttachments.length > 0 ? (
            <div
              data-slot="chat-draft-attachments"
              className="flex flex-wrap gap-1.5"
            >
              {currentAttachments.map((item) => (
                <MessageAttachment
                  key={item.id}
                  item={item}
                  compact
                  locale={locale}
                  onRemove={removeDraftAttachment}
                  className="max-w-full sm:max-w-[240px]"
                />
              ))}
            </div>
          ) : null}

          <div className="flex items-end gap-2 min-w-0">
            <div className="nb-inset flex-1 min-w-0 px-2.5 py-1.5">
              <textarea
                data-slot="chat-composer-input"
                rows={1}
                value={currentDraft}
                onChange={(e) => updateDraft(e.target.value)}
                onKeyDown={handleComposerKeyDown}
                placeholder={copy.placeholder(activeRoom?.name ?? "room")}
                aria-label={copy.placeholder(activeRoom?.name ?? "room")}
                className="w-full resize-none border-0 bg-transparent text-base sm:text-[13px] font-mono leading-5 text-[var(--nb-fg)] placeholder:text-[var(--nb-muted)] focus-visible:outline-none max-h-24"
              />
            </div>

            {showSampleAttachButton ? (
              <button
                type="button"
                data-slot="chat-sample-attach"
                aria-label={copy.attachSample}
                title={copy.attachSample}
                onClick={attachSampleFile}
                className="nb-btn inline-flex items-center justify-center w-9 h-9 border-2 border-[var(--nb-border)] bg-[var(--nb-surface-alt)] text-[var(--nb-fg)] shrink-0"
              >
                <PlusIcon size={14} />
              </button>
            ) : null}

            <button
              type="button"
              data-slot="chat-composer-send"
              disabled={!canSend}
              onClick={handleSend}
              className="nb-btn inline-flex items-center gap-1.5 h-9 px-3 border-2 border-[var(--nb-border)] bg-[var(--nb-accent)] text-[var(--nb-accent-fg)] text-xs font-bold font-mono shadow-[2px_2px_0_0_var(--nb-shadow-color)] shrink-0"
            >
              <SendIcon size={12} />
              <span className="hidden sm:inline">{copy.send}</span>
            </button>
          </div>

          <div className="hidden sm:flex items-center justify-between text-[10px] font-mono text-[var(--nb-muted)]">
            <span>{copy.hint}</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
