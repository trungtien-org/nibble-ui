/**
 * @registry
 * name="kanban-board"
 * type="block"
 * title="Kanban Board & Draggable Frame"
 * description="Drag-and-drop pixel Kanban board with keyboard column transfers, quick card creation, and a pointer-draggable floating panel frame."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-provider,pixel-icons"
 */

import * as React from "react";
import { CloseIcon } from "../icons";
import { cn } from "../lib/cn";
import { usePixelSound } from "../provider/NibbleProvider";

export type KanbanCardPriority = "low" | "medium" | "high";

export interface KanbanCard {
  id: string;
  title: string;
  description?: string;
  tag?: string;
  priority?: KanbanCardPriority;
}

export interface KanbanColumn {
  id: string;
  title: string;
  color?: string;
  cards: KanbanCard[];
}

export interface KanbanBoardProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  columns: KanbanColumn[];
  onMoveCard?: (cardId: string, fromColumnId: string, toColumnId: string) => void;
  onAddCard?: (columnId: string, title: string) => void;
  allowAddCard?: boolean;
  addCardPlaceholder?: string;
  addButtonLabel?: string;
  emptyColumnText?: string;
}

export interface DraggablePosition {
  x: number;
  y: number;
}

export interface DraggableFrameProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  title: string;
  icon?: React.ReactNode;
  initialPosition?: DraggablePosition;
  defaultPosition?: DraggablePosition;
  position?: DraggablePosition;
  onPositionChange?: (position: DraggablePosition) => void;
  bounds?: "parent" | "none";
  showCoordinates?: boolean;
  showReset?: boolean;
  resetLabel?: string;
  children: React.ReactNode;
}

/** Crisp inline 16x16 pixel left arrow icon. */
function ArrowLeftPixelIcon({ size = 12 }: { size?: number }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 16 16"
      width={size}
      height={size}
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <path d="M8 3h2v2h-2zM6 5h2v2h-2zM4 7h9v2h-9zM6 9h2v2h-2zM8 11h2v2h-2z" />
    </svg>
  );
}

/** Crisp inline 16x16 pixel right arrow icon. */
function ArrowRightPixelIcon({ size = 12 }: { size?: number }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 16 16"
      width={size}
      height={size}
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <path d="M6 3h2v2h-2zM8 5h2v2h-2zM3 7h9v2h-9zM8 9h2v2h-2zM6 11h2v2h-2z" />
    </svg>
  );
}

/** Crisp inline 16x16 pixel plus icon. */
function PlusPixelIcon({ size = 12 }: { size?: number }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 16 16"
      width={size}
      height={size}
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <path d="M7 3h2v10h-2zM3 7h10v2h-10z" />
    </svg>
  );
}

/** Crisp inline 16x16 pixel grip handle icon. */
function GripPixelIcon({ size = 14 }: { size?: number }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 16 16"
      width={size}
      height={size}
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <path d="M4 3h2v2h-2zM10 3h2v2h-2zM4 7h2v2h-2zM10 7h2v2h-2zM4 11h2v2h-2zM10 11h2v2h-2z" />
    </svg>
  );
}

/** Crisp inline 16x16 pixel reset icon. */
function ResetPixelIcon({ size = 12 }: { size?: number }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 16 16"
      width={size}
      height={size}
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <path d="M5 3h6v2h-6zM3 5h2v2h-2zM2 7h2v2h-2zM3 9h2v2h-2zM5 11h6v2h-6zM11 9h2v2h-2zM11 3h2v4h-2zM9 5h2v2h-2z" />
    </svg>
  );
}

const PRIORITY_STYLES: Record<KanbanCardPriority, string> = {
  low: "border-[var(--nb-info)] text-[var(--nb-info)]",
  medium: "border-[var(--nb-warning)] text-[var(--nb-warning)]",
  high: "border-[var(--nb-danger)] text-[var(--nb-danger)]",
};

const DRAG_MIME = "application/x-nibble-kanban";

interface DragPayload {
  cardId: string;
  fromColumnId: string;
}

export function KanbanBoard({
  columns,
  onMoveCard,
  onAddCard,
  allowAddCard = false,
  addCardPlaceholder = "New task title...",
  addButtonLabel = "Add card",
  emptyColumnText = "Drop a card here",
  className,
  ...rest
}: KanbanBoardProps) {
  const { playSound } = usePixelSound();
  const draggingRef = React.useRef<DragPayload | null>(null);
  const [draggingId, setDraggingId] = React.useState<string | null>(null);
  const [dragOverColumnId, setDragOverColumnId] = React.useState<string | null>(null);
  const [addingColumnId, setAddingColumnId] = React.useState<string | null>(null);
  const [draftTitle, setDraftTitle] = React.useState("");

  const handleCardMove = (cardId: string, fromColumnId: string, toColumnId: string) => {
    if (fromColumnId === toColumnId) return;
    playSound("equip");
    onMoveCard?.(cardId, fromColumnId, toColumnId);
  };

  const handleDragStart = (
    event: React.DragEvent<HTMLDivElement>,
    cardId: string,
    fromColumnId: string,
  ) => {
    const payload: DragPayload = { cardId, fromColumnId };
    draggingRef.current = payload;
    setDraggingId(cardId);
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = "move";
      event.dataTransfer.setData("text/plain", cardId);
      event.dataTransfer.setData(DRAG_MIME, JSON.stringify(payload));
    }
  };

  const handleDragEnd = () => {
    draggingRef.current = null;
    setDraggingId(null);
    setDragOverColumnId(null);
  };

  const handleColumnDragOver = (
    event: React.DragEvent<HTMLDivElement>,
    columnId: string,
  ) => {
    event.preventDefault();
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = "move";
    }
    if (dragOverColumnId !== columnId) {
      setDragOverColumnId(columnId);
    }
  };

  const handleColumnDragLeave = (
    event: React.DragEvent<HTMLDivElement>,
    columnId: string,
  ) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      if (dragOverColumnId === columnId) {
        setDragOverColumnId(null);
      }
    }
  };

  const handleColumnDrop = (
    event: React.DragEvent<HTMLDivElement>,
    toColumnId: string,
  ) => {
    event.preventDefault();
    setDragOverColumnId(null);

    let payload: DragPayload | null = draggingRef.current;
    if (!payload && event.dataTransfer) {
      const raw = event.dataTransfer.getData(DRAG_MIME);
      if (raw) {
        try {
          const parsed = JSON.parse(raw) as Partial<DragPayload>;
          if (parsed.cardId && parsed.fromColumnId) {
            payload = { cardId: parsed.cardId, fromColumnId: parsed.fromColumnId };
          }
        } catch {
          payload = null;
        }
      }
    }

    draggingRef.current = null;
    setDraggingId(null);

    if (payload && payload.fromColumnId !== toColumnId) {
      handleCardMove(payload.cardId, payload.fromColumnId, toColumnId);
    }
  };

  const handleAddSubmit = (event: React.FormEvent, columnId: string) => {
    event.preventDefault();
    const trimmed = draftTitle.trim();
    if (!trimmed) return;
    playSound("confirm");
    onAddCard?.(columnId, trimmed);
    setDraftTitle("");
    setAddingColumnId(null);
  };

  return (
    <div
      data-nibble-block="kanban-board"
      className={cn("grid w-full grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3", className)}
      {...rest}
    >
      {columns.map((column, colIndex) => {
        const isOver = dragOverColumnId === column.id;
        const prevCol = colIndex > 0 ? columns[colIndex - 1] : null;
        const nextCol = colIndex < columns.length - 1 ? columns[colIndex + 1] : null;
        const isAddingHere = addingColumnId === column.id;

        return (
          <div
            key={column.id}
            data-column-id={column.id}
            data-drag-over={isOver ? "true" : "false"}
            onDragOver={(e) => handleColumnDragOver(e, column.id)}
            onDragLeave={(e) => handleColumnDragLeave(e, column.id)}
            onDrop={(e) => handleColumnDrop(e, column.id)}
            className={cn(
              "nb-surface flex min-w-0 flex-col gap-2.5 p-3 transition-colors",
              isOver &&
                "border-dashed border-[var(--nb-accent)] bg-[color-mix(in_srgb,var(--nb-accent)_10%,var(--nb-surface-alt))] shadow-[inset_0_0_0_2px_var(--nb-accent)]",
            )}
          >
            <div className="flex items-center justify-between gap-2 border-b-2 border-[var(--nb-border)] pb-2">
              <div className="flex min-w-0 items-center gap-2">
                {column.color && (
                  <span
                    aria-hidden="true"
                    className="inline-block h-3 w-3 shrink-0 border border-[var(--nb-border)]"
                    style={{ backgroundColor: column.color }}
                  />
                )}
                <h3 className="nb-font-display truncate text-sm font-bold tracking-wide text-[var(--nb-fg)]">
                  {column.title}
                </h3>
              </div>
              <span className="inline-flex min-w-[1.5rem] items-center justify-center border-2 border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-1 py-0.5 text-[11px] font-bold leading-none text-[var(--nb-fg)]">
                {column.cards.length}
              </span>
            </div>

            <div className="flex min-h-[5rem] flex-1 flex-col gap-2">
              {column.cards.length === 0 ? (
                <div className="nb-pixel-grid-empty flex flex-1 items-center justify-center border-2 border-dashed border-[var(--nb-border)] px-3 py-5 text-center text-[11px] text-[var(--nb-muted)]">
                  {emptyColumnText}
                </div>
              ) : (
                column.cards.map((card) => {
                  const isDragging = draggingId === card.id;
                  return (
                    <div
                      key={card.id}
                      draggable
                      data-card-id={card.id}
                      data-dragging={isDragging ? "true" : "false"}
                      onDragStart={(e) => handleDragStart(e, card.id, column.id)}
                      onDragEnd={handleDragEnd}
                      className={cn(
                        "nb-frame flex cursor-grab flex-col gap-1.5 bg-[var(--nb-surface)] p-2.5 text-xs active:cursor-grabbing",
                        isDragging && "opacity-50",
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="nb-font-display text-xs font-bold leading-snug text-[var(--nb-fg)]">
                          {card.title}
                        </span>
                        <span className="shrink-0 text-[var(--nb-muted)]" aria-hidden="true">
                          <GripPixelIcon size={12} />
                        </span>
                      </div>

                      {card.description && (
                        <p className="text-[11px] leading-relaxed text-[var(--nb-muted)]">
                          {card.description}
                        </p>
                      )}

                      <div className="mt-1 flex items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1">
                          {card.tag && (
                            <span className="border border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-1.5 py-0.5 text-[10px] font-bold uppercase text-[var(--nb-fg)]">
                              {card.tag}
                            </span>
                          )}
                          {card.priority && (
                            <span
                              className={cn(
                                "border px-1.5 py-0.5 text-[10px] font-bold uppercase",
                                PRIORITY_STYLES[card.priority],
                              )}
                            >
                              {card.priority}
                            </span>
                          )}
                        </div>

                        {columns.length > 1 && (
                          <div className="flex shrink-0 items-center gap-1">
                            <button
                              type="button"
                              disabled={!prevCol}
                              aria-label={
                                prevCol
                                  ? `Move ${card.title} to ${prevCol.title}`
                                  : `Cannot move ${card.title} left`
                              }
                              title={prevCol ? `Move to ${prevCol.title}` : undefined}
                              onClick={() =>
                                prevCol && handleCardMove(card.id, column.id, prevCol.id)
                              }
                              className="nb-interactive inline-flex h-5 w-5 items-center justify-center border border-[var(--nb-border)] bg-[var(--nb-surface-alt)] text-[var(--nb-fg)] disabled:cursor-not-allowed disabled:opacity-35"
                            >
                              <ArrowLeftPixelIcon size={10} />
                            </button>
                            <button
                              type="button"
                              disabled={!nextCol}
                              aria-label={
                                nextCol
                                  ? `Move ${card.title} to ${nextCol.title}`
                                  : `Cannot move ${card.title} right`
                              }
                              title={nextCol ? `Move to ${nextCol.title}` : undefined}
                              onClick={() =>
                                nextCol && handleCardMove(card.id, column.id, nextCol.id)
                              }
                              className="nb-interactive inline-flex h-5 w-5 items-center justify-center border border-[var(--nb-border)] bg-[var(--nb-surface-alt)] text-[var(--nb-fg)] disabled:cursor-not-allowed disabled:opacity-35"
                            >
                              <ArrowRightPixelIcon size={10} />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {allowAddCard && (
              <div className="border-t-2 border-[var(--nb-border)] pt-2">
                {isAddingHere ? (
                  <form
                    onSubmit={(e) => handleAddSubmit(e, column.id)}
                    className="flex flex-col gap-1.5"
                  >
                    <input
                      type="text"
                      value={draftTitle}
                      placeholder={addCardPlaceholder}
                      onChange={(e) => setDraftTitle(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Escape") {
                          setAddingColumnId(null);
                          setDraftTitle("");
                        }
                      }}
                      aria-label={`New card title for ${column.title}`}
                      className="nb-inset w-full px-2 py-1.5 text-base sm:text-xs text-[var(--nb-fg)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--nb-accent)]"
                    />
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        aria-label="Cancel add card"
                        onClick={() => {
                          setAddingColumnId(null);
                          setDraftTitle("");
                        }}
                        className="nb-interactive inline-flex h-6 items-center gap-1 border border-[var(--nb-border)] bg-[var(--nb-surface)] px-2 text-[11px] font-bold"
                      >
                        <CloseIcon size={10} />
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={!draftTitle.trim()}
                        className="nb-interactive inline-flex h-6 items-center gap-1 border border-[var(--nb-border)] bg-[var(--nb-accent)] px-2 text-[11px] font-bold text-[var(--nb-accent-fg)] disabled:opacity-45"
                      >
                        Add
                      </button>
                    </div>
                  </form>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      playSound("click");
                      setDraftTitle("");
                      setAddingColumnId(column.id);
                    }}
                    className="nb-interactive inline-flex w-full items-center justify-center gap-1.5 border-2 border-dashed border-[var(--nb-border)] bg-transparent px-2 py-1.5 nb-font-display text-xs font-bold text-[var(--nb-muted)] hover:border-[var(--nb-accent)] hover:text-[var(--nb-fg)]"
                  >
                    <PlusPixelIcon size={11} />
                    {addButtonLabel}
                  </button>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function DraggableFrame({
  title,
  icon,
  initialPosition,
  defaultPosition,
  position: controlledPosition,
  onPositionChange,
  bounds = "parent",
  showCoordinates = true,
  showReset = true,
  resetLabel = "Reset position",
  children,
  className,
  style,
  ...rest
}: DraggableFrameProps) {
  const { playSound } = usePixelSound();
  const frameRef = React.useRef<HTMLDivElement>(null);
  const homePosition = React.useMemo<DraggablePosition>(
    () => initialPosition ?? defaultPosition ?? { x: 0, y: 0 },
    // Snapshot initial values intentionally only on value changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      initialPosition?.x,
      initialPosition?.y,
      defaultPosition?.x,
      defaultPosition?.y,
    ],
  );

  const isControlled = controlledPosition !== undefined;
  const [internalPos, setInternalPos] = React.useState<DraggablePosition>(homePosition);
  const pos = isControlled ? controlledPosition : internalPos;
  const posRef = React.useRef(pos);
  posRef.current = pos;

  const [dragging, setDragging] = React.useState(false);

  const commitPosition = React.useCallback(
    (next: DraggablePosition) => {
      const rounded = { x: Math.round(next.x), y: Math.round(next.y) };
      posRef.current = rounded;
      if (!isControlled) {
        setInternalPos(rounded);
      }
      onPositionChange?.(rounded);
    },
    [isControlled, onPositionChange],
  );

  const cleanupRef = React.useRef<(() => void) | null>(null);

  React.useEffect(() => {
    return () => {
      cleanupRef.current?.();
    };
  }, []);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    // Do not start dragging when clicking interactive controls inside titlebar
    if ((event.target as HTMLElement).closest("button, a, input, select, textarea")) {
      return;
    }

    event.preventDefault();
    const startPointerX = event.clientX;
    const startPointerY = event.clientY;
    const originX = posRef.current.x;
    const originY = posRef.current.y;
    setDragging(true);

    const handlePointerMove = (moveEvent: PointerEvent) => {
      let nextX = originX + (moveEvent.clientX - startPointerX);
      let nextY = originY + (moveEvent.clientY - startPointerY);

      if (bounds === "parent" && frameRef.current?.parentElement) {
        const parentRect = frameRef.current.parentElement.getBoundingClientRect();
        const frameRect = frameRef.current.getBoundingClientRect();
        if (parentRect.width > 0 && frameRect.width > 0) {
          const maxX = Math.max(0, parentRect.width - frameRect.width);
          const maxY = Math.max(0, parentRect.height - frameRect.height);
          nextX = Math.max(0, Math.min(maxX, nextX));
          nextY = Math.max(0, Math.min(maxY, nextY));
        } else {
          nextX = Math.max(0, nextX);
          nextY = Math.max(0, nextY);
        }
      }

      commitPosition({ x: nextX, y: nextY });
    };

    const endDrag = () => {
      setDragging(false);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", endDrag);
      window.removeEventListener("pointercancel", endDrag);
      cleanupRef.current = null;
    };

    cleanupRef.current?.();
    cleanupRef.current = endDrag;
    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", endDrag);
    window.addEventListener("pointercancel", endDrag);
  };

  const handleReset = () => {
    playSound("toggle");
    commitPosition(homePosition);
  };

  return (
    <div
      ref={frameRef}
      data-nibble-block="draggable-frame"
      data-dragging={dragging ? "true" : "false"}
      data-x={pos.x}
      data-y={pos.y}
      role="region"
      aria-label={title}
      style={{
        ...style,
        transform: `translate(${pos.x}px, ${pos.y}px)`,
      }}
      className={cn(
        "nb-frame absolute top-0 left-0 flex max-w-[calc(100%-0.5rem)] flex-col overflow-hidden bg-[var(--nb-surface)] text-[var(--nb-fg)]",
        dragging && "z-40 shadow-[6px_6px_0_0_var(--nb-shadow-color)]",
        className,
      )}
      {...rest}
    >
      <div
        data-slot="drag-handle"
        onPointerDown={handlePointerDown}
        className={cn(
          "nb-titlebar min-h-[2.25rem] select-none touch-none",
          dragging ? "cursor-grabbing" : "cursor-grab",
        )}
      >
        <div className="flex min-w-0 items-center gap-2">
          <span className="inline-flex shrink-0 opacity-85" aria-hidden="true">
            {icon ?? <GripPixelIcon size={14} />}
          </span>
          <span className="truncate text-sm leading-tight">{title}</span>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {showCoordinates && (
            <span
              data-testid="nibble-frame-coords"
              className="border border-current/40 bg-black/20 px-1.5 py-0.5 font-mono text-[10px] leading-none opacity-90"
            >
              {pos.x}, {pos.y}
            </span>
          )}
          {showReset && (
            <button
              type="button"
              aria-label={resetLabel}
              title={resetLabel}
              onClick={handleReset}
              className="nb-interactive inline-flex h-6 w-6 shrink-0 items-center justify-center border-2 border-current bg-transparent text-current hover:opacity-80"
            >
              <ResetPixelIcon size={11} />
            </button>
          )}
        </div>
      </div>

      <div className="p-3 text-sm">{children}</div>
    </div>
  );
}
