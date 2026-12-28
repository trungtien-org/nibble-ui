/**
 * @registry
 * name="pixel-speech-bubble"
 * type="block"
 * title="Pixel Speech Bubble & Scroller"
 * description="Stepped pixel speech bubbles, file attachment cards, and a smart reading-position message scroller."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider,pixel-icons"
 */

import * as React from "react";
import {
  ArrowDownIcon,
  CloseIcon,
  DownloadIcon,
  EyeIcon,
} from "../icons";
import { cn } from "../lib/cn";
import { usePixelSound } from "../provider/NibbleProvider";

/* ========================================================================== */
/* Localization                                                               */
/* ========================================================================== */

type ChatLocale = "en" | "vi";

const BUBBLE_COPY: Record<
  ChatLocale,
  {
    sending: string;
    sent: string;
    read: string;
    download: string;
    preview: string;
    remove: string;
    newMessages: string;
    jumpToBottom: string;
  }
> = {
  en: {
    sending: "Sending",
    sent: "Sent",
    read: "Read",
    download: "Download",
    preview: "Preview",
    remove: "Remove",
    newMessages: "New messages",
    jumpToBottom: "Jump to latest messages",
  },
  vi: {
    sending: "Đang gửi",
    sent: "Đã gửi",
    read: "Đã đọc",
    download: "Tải xuống",
    preview: "Xem trước",
    remove: "Gỡ bỏ",
    newMessages: "Tin mới",
    jumpToBottom: "Xuống tin nhắn mới nhất",
  },
};

/* ========================================================================== */
/* Crisp Pixel Micro-Icons (Inline 12-16px SVGs)                              */
/* ========================================================================== */

function PixelCheckSingle({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 12 12"
      width={12}
      height={12}
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={className}
    >
      <rect x="9" y="3" width="1" height="1" />
      <rect x="8" y="4" width="1" height="1" />
      <rect x="7" y="5" width="1" height="1" />
      <rect x="6" y="6" width="1" height="1" />
      <rect x="5" y="7" width="1" height="1" />
      <rect x="4" y="8" width="1" height="1" />
      <rect x="3" y="7" width="1" height="1" />
      <rect x="2" y="6" width="1" height="1" />
    </svg>
  );
}

function PixelCheckDouble({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 16 12"
      width={15}
      height={12}
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={className}
    >
      {/* First check */}
      <rect x="8" y="3" width="1" height="1" />
      <rect x="7" y="4" width="1" height="1" />
      <rect x="6" y="5" width="1" height="1" />
      <rect x="5" y="6" width="1" height="1" />
      <rect x="4" y="7" width="1" height="1" />
      <rect x="3" y="8" width="1" height="1" />
      <rect x="2" y="7" width="1" height="1" />
      <rect x="1" y="6" width="1" height="1" />
      {/* Second check */}
      <rect x="14" y="3" width="1" height="1" />
      <rect x="13" y="4" width="1" height="1" />
      <rect x="12" y="5" width="1" height="1" />
      <rect x="11" y="6" width="1" height="1" />
      <rect x="10" y="7" width="1" height="1" />
      <rect x="9" y="8" width="1" height="1" />
      <rect x="8" y="7" width="1" height="1" />
    </svg>
  );
}

function PixelBubbleTail({
  direction,
  fillVar,
}: {
  direction: "left" | "right";
  fillVar: string;
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 8 10"
      width={8}
      height={10}
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={cn(
        "shrink-0 self-start mt-2 select-none pointer-events-none",
        direction === "left" ? "-mr-[2px]" : "-ml-[2px]",
      )}
    >
      {direction === "left" ? (
        <>
          <rect x="0" y="0" width="8" height="2" fill="var(--nb-border)" />
          <rect x="2" y="2" width="6" height="2" fill={fillVar} />
          <rect x="0" y="2" width="2" height="2" fill="var(--nb-border)" />
          <rect x="4" y="4" width="4" height="2" fill={fillVar} />
          <rect x="2" y="4" width="2" height="2" fill="var(--nb-border)" />
          <rect x="6" y="6" width="2" height="2" fill={fillVar} />
          <rect x="4" y="6" width="2" height="2" fill="var(--nb-border)" />
          <rect x="6" y="8" width="2" height="2" fill="var(--nb-border)" />
        </>
      ) : (
        <>
          <rect x="0" y="0" width="8" height="2" fill="var(--nb-border)" />
          <rect x="0" y="2" width="6" height="2" fill={fillVar} />
          <rect x="6" y="2" width="2" height="2" fill="var(--nb-border)" />
          <rect x="0" y="4" width="4" height="2" fill={fillVar} />
          <rect x="4" y="4" width="2" height="2" fill="var(--nb-border)" />
          <rect x="0" y="6" width="2" height="2" fill={fillVar} />
          <rect x="2" y="6" width="2" height="2" fill="var(--nb-border)" />
          <rect x="0" y="8" width="2" height="2" fill="var(--nb-border)" />
        </>
      )}
    </svg>
  );
}

/* ========================================================================== */
/* SpeechBubble                                                               */
/* ========================================================================== */

export type SpeechBubbleVariant = "incoming" | "outgoing" | "system";
export type SpeechBubbleStatus = "sending" | "sent" | "read";

export interface SpeechBubbleReaction {
  id?: string;
  emoji: string;
  count: number;
  active?: boolean;
}

export interface SpeechBubbleProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: SpeechBubbleVariant;
  sender?: string;
  avatar?: React.ReactNode;
  avatarColor?: string;
  timestamp?: string;
  status?: SpeechBubbleStatus;
  reactions?: SpeechBubbleReaction[];
  onReactionClick?: (reaction: SpeechBubbleReaction) => void;
  attachments?: React.ReactNode;
  showTail?: boolean;
  locale?: ChatLocale;
  children: React.ReactNode;
}

function getInitials(label: string): string {
  const parts = label.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function SpeechBubble({
  variant = "incoming",
  sender,
  avatar,
  avatarColor,
  timestamp,
  status,
  reactions,
  onReactionClick,
  attachments,
  showTail,
  locale = "en",
  className,
  children,
  ...rest
}: SpeechBubbleProps) {
  const { playSound } = usePixelSound();
  const copy = BUBBLE_COPY[locale];

  if (variant === "system") {
    return (
      <div
        data-slot="speech-bubble"
        data-variant="system"
        className={cn("flex justify-center my-1 min-w-0", className)}
        {...rest}
      >
        <div className="inline-flex items-center gap-2 px-3 py-1.5 max-w-[92%] border-2 border-dashed border-[var(--nb-border)] bg-[var(--nb-surface-alt)] text-[11px] font-mono text-[var(--nb-muted)] text-center break-words">
          <span
            aria-hidden="true"
            className="w-1.5 h-1.5 bg-[var(--nb-accent)] shrink-0"
          />
          <span className="min-w-0 break-words">{children}</span>
          {timestamp ? (
            <span className="text-[10px] opacity-80 shrink-0 tabular-nums">
              {timestamp}
            </span>
          ) : null}
        </div>
      </div>
    );
  }

  const isOutgoing = variant === "outgoing";
  const renderTail = showTail ?? true;
  const fillVar = isOutgoing ? "var(--nb-accent)" : "var(--nb-surface)";

  const avatarNode =
    avatar !== undefined ? (
      typeof avatar === "string" ? (
        <span
          aria-hidden="true"
          style={
            avatarColor
              ? { backgroundColor: avatarColor, color: "var(--nb-accent-fg)" }
              : undefined
          }
          className={cn(
            "inline-flex items-center justify-center w-8 h-8 border-2 border-[var(--nb-border)] text-[11px] font-bold nb-font-display shrink-0 shadow-[2px_2px_0_0_var(--nb-shadow-color)]",
            !avatarColor &&
              (isOutgoing
                ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                : "bg-[var(--nb-surface-alt)] text-[var(--nb-fg)]"),
          )}
        >
          {avatar.slice(0, 2).toUpperCase()}
        </span>
      ) : (
        <span className="inline-flex items-center justify-center w-8 h-8 border-2 border-[var(--nb-border)] bg-[var(--nb-surface-alt)] overflow-hidden shrink-0 shadow-[2px_2px_0_0_var(--nb-shadow-color)]">
          {avatar}
        </span>
      )
    ) : sender ? (
      <span
        aria-hidden="true"
        style={
          avatarColor
            ? { backgroundColor: avatarColor, color: "var(--nb-accent-fg)" }
            : undefined
        }
        className={cn(
          "inline-flex items-center justify-center w-8 h-8 border-2 border-[var(--nb-border)] text-[11px] font-bold nb-font-display shrink-0 shadow-[2px_2px_0_0_var(--nb-shadow-color)]",
          !avatarColor &&
            (isOutgoing
              ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
              : "bg-[var(--nb-surface-alt)] text-[var(--nb-fg)]"),
        )}
      >
        {getInitials(sender)}
      </span>
    ) : null;

  const statusLabel =
    status === "sending"
      ? copy.sending
      : status === "sent"
        ? copy.sent
        : status === "read"
          ? copy.read
          : null;

  const handleReaction = (reaction: SpeechBubbleReaction) => {
    playSound("blip");
    onReactionClick?.(reaction);
  };

  return (
    <div
      data-slot="speech-bubble"
      data-variant={variant}
      data-status={status}
      className={cn(
        "flex items-start gap-2 min-w-0",
        isOutgoing ? "flex-row-reverse pr-2" : "flex-row",
        className,
      )}
      {...rest}
    >
      {avatarNode}

      <div
        className={cn(
          "flex flex-col min-w-0 max-w-[85%] sm:max-w-[78%]",
          isOutgoing ? "items-end" : "items-start",
        )}
      >
        {(sender || timestamp || status) ? (
          <div
            className={cn(
              "flex flex-wrap items-center gap-x-2 gap-y-0.5 mb-1 px-0.5 text-[10px] font-mono text-[var(--nb-muted)]",
              isOutgoing ? "justify-end" : "justify-start",
            )}
          >
            {sender ? (
              <span className="font-bold text-[var(--nb-fg)]">{sender}</span>
            ) : null}
            {timestamp ? (
              <span className="tabular-nums">{timestamp}</span>
            ) : null}
            {status && statusLabel ? (
              <span
                data-slot="speech-bubble-status"
                title={statusLabel}
                aria-label={statusLabel}
                className={cn(
                  "inline-flex items-center gap-0.5",
                  status === "read"
                    ? "text-[var(--nb-success)]"
                    : status === "sending"
                      ? "text-[var(--nb-warning)] nb-blink-low"
                      : "text-[var(--nb-muted)]",
                )}
              >
                {status === "sending" ? (
                  <span className="inline-flex gap-[2px]" aria-hidden="true">
                    <span className="w-1 h-1 bg-current" />
                    <span className="w-1 h-1 bg-current" />
                    <span className="w-1 h-1 bg-current" />
                  </span>
                ) : status === "sent" ? (
                  <PixelCheckSingle />
                ) : (
                  <PixelCheckDouble />
                )}
                <span className="sr-only">{statusLabel}</span>
              </span>
            ) : null}
          </div>
        ) : null}

        <div
          className={cn(
            "flex items-start min-w-0 max-w-full",
            isOutgoing ? "flex-row-reverse" : "flex-row",
          )}
        >
          {renderTail ? (
            <PixelBubbleTail
              direction={isOutgoing ? "right" : "left"}
              fillVar={fillVar}
            />
          ) : null}

          <div
            className={cn(
              "relative min-w-0 max-w-full px-3 py-2 text-xs sm:text-[13px] leading-relaxed break-words border-[var(--nb-border-width)] border-[var(--nb-border)] shadow-[var(--nb-shadow-offset)_var(--nb-shadow-offset)_0_0_var(--nb-shadow-color)]",
              isOutgoing
                ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                : "bg-[var(--nb-surface)] text-[var(--nb-fg)]",
            )}
          >
            {/* Retro stepped pixel corner notches */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-[var(--nb-border-width)] -left-[var(--nb-border-width)] w-[var(--nb-unit)] h-[var(--nb-unit)] bg-[var(--nb-bg)]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-[var(--nb-border-width)] -right-[var(--nb-border-width)] w-[var(--nb-unit)] h-[var(--nb-unit)] bg-[var(--nb-bg)]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-[var(--nb-border-width)] -left-[var(--nb-border-width)] w-[var(--nb-unit)] h-[var(--nb-unit)] bg-[var(--nb-bg)]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-[var(--nb-border-width)] -right-[var(--nb-border-width)] w-[var(--nb-unit)] h-[var(--nb-unit)] bg-[var(--nb-bg)]"
            />

            <div className="min-w-0 whitespace-pre-wrap break-words">
              {children}
            </div>
          </div>
        </div>

        {attachments ? (
          <div
            data-slot="speech-bubble-attachments"
            className={cn(
              "mt-1.5 flex flex-col gap-1.5 max-w-full w-full",
              isOutgoing ? "items-end" : "items-start",
            )}
          >
            {attachments}
          </div>
        ) : null}

        {reactions && reactions.length > 0 ? (
          <div
            data-slot="speech-bubble-reactions"
            className={cn(
              "mt-1.5 flex flex-wrap gap-1",
              isOutgoing ? "justify-end" : "justify-start",
            )}
          >
            {reactions.map((reaction, index) => (
              <button
                key={reaction.id ?? `${reaction.emoji}-${index}`}
                type="button"
                aria-pressed={Boolean(reaction.active)}
                onClick={() => handleReaction(reaction)}
                className={cn(
                  "nb-btn inline-flex items-center gap-1 px-1.5 py-0.5 text-[11px] font-mono border-2 border-[var(--nb-border)] leading-none",
                  reaction.active
                    ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)] shadow-[1px_1px_0_0_var(--nb-shadow-color)]"
                    : "bg-[var(--nb-surface-alt)] text-[var(--nb-fg)]",
                )}
              >
                <span>{reaction.emoji}</span>
                <span className="tabular-nums font-bold">{reaction.count}</span>
              </button>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}

/* ========================================================================== */
/* MessageAttachment                                                          */
/* ========================================================================== */

export type MessageAttachmentKind =
  | "PNG"
  | "SVG"
  | "JSON"
  | "ZIP"
  | "TXT"
  | "AUDIO";

export interface MessageAttachmentItem {
  id: string;
  name: string;
  size?: string | number;
  kind?: MessageAttachmentKind;
  thumbnail?: React.ReactNode;
  url?: string;
  mimeType?: string;
}

export interface MessageAttachmentProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  item: MessageAttachmentItem;
  onDownload?: (item: MessageAttachmentItem) => void;
  onPreview?: (item: MessageAttachmentItem) => void;
  onRemove?: (id: string) => void;
  locale?: ChatLocale;
  compact?: boolean;
}

function inferAttachmentKind(filename: string): MessageAttachmentKind {
  const lower = filename.toLowerCase();
  if (/\.(png|jpe?g|gif|webp|bmp)$/.test(lower)) return "PNG";
  if (/\.svg$/.test(lower)) return "SVG";
  if (/\.(json|jsonl|ndjson)$/.test(lower)) return "JSON";
  if (/\.(zip|tar|gz|7z|rar)$/.test(lower)) return "ZIP";
  if (/\.(mp3|wav|ogg|flac|m4a|mid|midi)$/.test(lower)) return "AUDIO";
  return "TXT";
}

function formatAttachmentSize(size?: string | number): string | null {
  if (size === undefined || size === null || size === "") return null;
  if (typeof size === "string") return size;
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1).replace(/\.0$/, "")} KB`;
  return `${(size / (1024 * 1024)).toFixed(1).replace(/\.0$/, "")} MB`;
}

const ATTACHMENT_KIND_COLOR: Record<MessageAttachmentKind, string> = {
  PNG: "var(--nb-info)",
  SVG: "var(--nb-accent)",
  JSON: "var(--nb-warning)",
  ZIP: "var(--nb-danger)",
  TXT: "var(--nb-muted)",
  AUDIO: "var(--nb-success)",
};

function PixelFileBadge({ kind }: { kind: MessageAttachmentKind }) {
  const color = ATTACHMENT_KIND_COLOR[kind];
  return (
    <span
      data-slot="attachment-kind-badge"
      style={{
        borderTopColor: color,
        borderTopWidth: "3px",
      }}
      className="relative inline-flex flex-col items-center justify-center w-10 h-10 shrink-0 border-2 border-[var(--nb-border)] bg-[var(--nb-surface-alt)] text-[var(--nb-fg)] select-none"
    >
      {/* Dog-ear pixel corner */}
      <span
        aria-hidden="true"
        className="absolute top-0 right-0 w-1.5 h-1.5 border-l border-b border-[var(--nb-border)] bg-[var(--nb-bg)]"
      />
      <span
        style={{ color }}
        className="text-[9px] font-bold font-mono leading-none tracking-tight"
      >
        {kind}
      </span>
      <span
        aria-hidden="true"
        style={{ backgroundColor: color }}
        className="mt-1 w-5 h-[2px]"
      />
    </span>
  );
}

export function MessageAttachment({
  item,
  onDownload,
  onPreview,
  onRemove,
  locale = "en",
  compact = false,
  className,
  ...rest
}: MessageAttachmentProps) {
  const { playSound } = usePixelSound();
  const copy = BUBBLE_COPY[locale];
  const kind = item.kind ?? inferAttachmentKind(item.name);
  const formattedSize = formatAttachmentSize(item.size);

  const handleDownload = () => {
    playSound("click");
    onDownload?.(item);
  };

  const handlePreview = () => {
    playSound("blip");
    onPreview?.(item);
  };

  const handleRemove = () => {
    playSound("close");
    onRemove?.(item.id);
  };

  return (
    <div
      data-slot="message-attachment"
      data-kind={kind}
      className={cn(
        "nb-surface flex items-center gap-2.5 min-w-0 max-w-full shadow-[2px_2px_0_0_var(--nb-shadow-color)]",
        compact ? "px-2 py-1.5" : "px-2.5 py-2",
        className,
      )}
      {...rest}
    >
      {item.thumbnail ? (
        <div className="w-10 h-10 nb-inset nb-pixelated flex items-center justify-center overflow-hidden shrink-0">
          {item.thumbnail}
        </div>
      ) : (
        <PixelFileBadge kind={kind} />
      )}

      <div className="flex-1 min-w-0">
        <div
          title={item.name}
          className="text-xs font-mono font-bold text-[var(--nb-fg)] truncate"
        >
          {item.name}
        </div>
        <div className="flex items-center gap-2 text-[10px] font-mono text-[var(--nb-muted)]">
          <span className="font-bold">{kind}</span>
          {formattedSize ? (
            <span className="tabular-nums">{formattedSize}</span>
          ) : null}
        </div>
      </div>

      <div className="flex items-center gap-1 shrink-0">
        {onPreview ? (
          <button
            type="button"
            onClick={handlePreview}
            aria-label={`${copy.preview} ${item.name}`}
            title={copy.preview}
            className="nb-btn inline-flex items-center justify-center w-7 h-7 border-2 border-[var(--nb-border)] bg-[var(--nb-surface-alt)] text-[var(--nb-fg)]"
          >
            <EyeIcon size={13} />
          </button>
        ) : null}

        {onDownload ? (
          <button
            type="button"
            onClick={handleDownload}
            aria-label={`${copy.download} ${item.name}`}
            title={copy.download}
            className="nb-btn inline-flex items-center gap-1 h-7 px-2 border-2 border-[var(--nb-border)] bg-[var(--nb-accent)] text-[var(--nb-accent-fg)] text-[10px] font-bold font-mono"
          >
            <DownloadIcon size={12} />
            {!compact ? (
              <span className="hidden sm:inline">{copy.download}</span>
            ) : null}
          </button>
        ) : null}

        {onRemove ? (
          <button
            type="button"
            onClick={handleRemove}
            aria-label={`${copy.remove} ${item.name}`}
            title={copy.remove}
            className="nb-btn inline-flex items-center justify-center w-7 h-7 border-2 border-[var(--nb-border)] bg-[var(--nb-surface)] text-[var(--nb-muted)] hover:text-[var(--nb-danger)]"
          >
            <CloseIcon size={12} />
          </button>
        ) : null}
      </div>
    </div>
  );
}

/* ========================================================================== */
/* MessageScroller                                                            */
/* ========================================================================== */

export interface MessageScrollerProps extends React.HTMLAttributes<HTMLDivElement> {
  maxHeight?: number | string;
  autoScroll?: boolean;
  unreadCount?: number;
  bottomThreshold?: number;
  locale?: ChatLocale;
  onNearBottomChange?: (nearBottom: boolean) => void;
  onJumpToBottom?: () => void;
  viewportClassName?: string;
  children: React.ReactNode;
}

export function MessageScroller({
  maxHeight = 420,
  autoScroll = true,
  unreadCount: controlledUnread,
  bottomThreshold = 48,
  locale = "en",
  onNearBottomChange,
  onJumpToBottom,
  viewportClassName,
  className,
  children,
  ...rest
}: MessageScrollerProps) {
  const { playSound } = usePixelSound();
  const copy = BUBBLE_COPY[locale];
  const viewportRef = React.useRef<HTMLDivElement | null>(null);
  const childCount = React.Children.count(children);
  const prevChildCountRef = React.useRef<number>(childCount);
  const nearBottomRef = React.useRef<boolean>(true);

  const [isNearBottom, setIsNearBottom] = React.useState(true);
  const [internalUnread, setInternalUnread] = React.useState(0);

  const scrollViewportToBottom = React.useCallback((smooth: boolean) => {
    const el = viewportRef.current;
    if (!el) return;
    if (smooth && typeof el.scrollTo === "function") {
      try {
        el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
        return;
      } catch {
        // Fallback for environments without ScrollToOptions support
      }
    }
    el.scrollTop = el.scrollHeight;
  }, []);

  const handleScroll = React.useCallback(() => {
    const el = viewportRef.current;
    if (!el) return;
    const distanceFromBottom =
      el.scrollHeight - el.scrollTop - el.clientHeight;
    const near = distanceFromBottom <= bottomThreshold;

    if (near !== nearBottomRef.current) {
      nearBottomRef.current = near;
      setIsNearBottom(near);
      onNearBottomChange?.(near);
    }
    if (near && internalUnread > 0) {
      setInternalUnread(0);
    }
  }, [bottomThreshold, internalUnread, onNearBottomChange]);

  // Respond when new messages arrive
  React.useEffect(() => {
    const prevCount = prevChildCountRef.current;
    prevChildCountRef.current = childCount;

    if (childCount <= prevCount) return;

    const delta = childCount - prevCount;
    if (autoScroll && nearBottomRef.current) {
      scrollViewportToBottom(true);
    } else if (!nearBottomRef.current) {
      setInternalUnread((prev) => prev + delta);
    }
  }, [autoScroll, childCount, scrollViewportToBottom]);

  const handleJumpClick = () => {
    playSound("click");
    scrollViewportToBottom(true);
    nearBottomRef.current = true;
    setIsNearBottom(true);
    setInternalUnread(0);
    onNearBottomChange?.(true);
    onJumpToBottom?.();
  };

  const badgeCount =
    controlledUnread !== undefined ? controlledUnread : internalUnread;
  const showJumpButton = !isNearBottom || badgeCount > 0;

  return (
    <div
      data-slot="message-scroller"
      data-near-bottom={isNearBottom ? "true" : "false"}
      className={cn("relative min-w-0", className)}
      {...rest}
    >
      <div
        ref={viewportRef}
        data-slot="message-scroller-viewport"
        onScroll={handleScroll}
        style={{
          maxHeight:
            typeof maxHeight === "number" ? `${maxHeight}px` : maxHeight,
        }}
        className={cn(
          "overflow-y-auto overflow-x-hidden px-3 py-3 space-y-3 min-w-0",
          viewportClassName,
        )}
      >
        {children}
      </div>

      {showJumpButton ? (
        <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center px-3 z-10">
          <button
            type="button"
            data-slot="message-scroller-jump"
            aria-label={copy.jumpToBottom}
            onClick={handleJumpClick}
            className="pointer-events-auto nb-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold font-mono border-2 border-[var(--nb-border)] bg-[var(--nb-accent)] text-[var(--nb-accent-fg)] shadow-[3px_3px_0_0_var(--nb-shadow-color)]"
          >
            {badgeCount > 0 ? (
              <span
                data-slot="message-scroller-unread"
                className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-bold border border-[var(--nb-border)] bg-[var(--nb-surface)] text-[var(--nb-fg)] tabular-nums"
              >
                {badgeCount}
              </span>
            ) : null}
            <span>{copy.newMessages}</span>
            <ArrowDownIcon size={12} />
          </button>
        </div>
      ) : null}
    </div>
  );
}
