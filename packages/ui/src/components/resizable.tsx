/**
 * @registry
 * name="resizable"
 * type="ui"
 * title="Resizable Panels"
 * description="Draggable split panels with a stepped pixel grip and keyboard resizing."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-provider"
 */

import * as React from "react";
import { cn } from "../lib/cn";
import { usePixelSound } from "../provider/NibbleProvider";

export type ResizableDirection = "horizontal" | "vertical";

interface PanelConstraint {
  minSize: number;
  maxSize: number;
  defaultSize?: number;
}

interface ResizableContextValue {
  direction: ResizableDirection;
  sizes: number[];
  getConstraints: (index: number) => { minSize: number; maxSize: number };
  resizePair: (handleIndex: number, deltaPct: number, playAudio?: boolean) => void;
  setPairAbsolute: (handleIndex: number, leftPct: number, playAudio?: boolean) => void;
  containerRef: React.RefObject<HTMLDivElement | null>;
  playClick: () => void;
}

const ResizableContext = React.createContext<ResizableContextValue | null>(null);

function useResizableContext(component: string): ResizableContextValue {
  const ctx = React.useContext(ResizableContext);
  if (!ctx) {
    throw new Error(`<${component}> must be used within <ResizablePanelGroup>.`);
  }
  return ctx;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function computeInitialSizes(
  count: number,
  constraints: PanelConstraint[],
  defaultLayout?: number[],
): number[] {
  if (count <= 0) return [];
  if (defaultLayout && defaultLayout.length === count) {
    const total = defaultLayout.reduce((sum, v) => sum + (Number.isFinite(v) && v > 0 ? v : 0), 0);
    if (total > 0) {
      return defaultLayout.map((v, i) => {
        const c = constraints[i] ?? { minSize: 15, maxSize: 85 };
        return clamp((v / total) * 100, c.minSize, c.maxSize);
      });
    }
  }

  let used = 0;
  let unspecified = 0;
  const raw = constraints.map((c) => {
    if (typeof c.defaultSize === "number" && Number.isFinite(c.defaultSize)) {
      const clamped = clamp(c.defaultSize, c.minSize, c.maxSize);
      used += clamped;
      return clamped;
    }
    unspecified += 1;
    return null;
  });

  const remaining = Math.max(0, 100 - used);
  const share = unspecified > 0 ? remaining / unspecified : 0;
  const resolved = raw.map((val, i) => {
    const c = constraints[i] ?? { minSize: 15, maxSize: 85 };
    if (val !== null) return val;
    return clamp(share, c.minSize, c.maxSize);
  });

  const sum = resolved.reduce((acc, v) => acc + v, 0);
  if (sum > 0 && Math.abs(sum - 100) > 0.01) {
    return resolved.map((v) => Number(((v / sum) * 100).toFixed(2)));
  }
  return resolved.map((v) => Number(v.toFixed(2)));
}

function flattenChildren(children: React.ReactNode): React.ReactNode[] {
  const result: React.ReactNode[] = [];
  React.Children.forEach(children, (child) => {
    if (React.isValidElement<{ children?: React.ReactNode }>(child) && child.type === React.Fragment) {
      result.push(...flattenChildren(child.props.children));
    } else {
      result.push(child);
    }
  });
  return result;
}

export interface ResizablePanelGroupProps
  extends Omit<React.ComponentPropsWithRef<"div">, "dir"> {
  /** Split axis direction. Defaults to "horizontal". */
  direction?: ResizableDirection;
  /** Initial percentage allocation for each panel (e.g. [40, 60]). */
  defaultLayout?: number[];
  /** Callback fired whenever panel sizes change. */
  onLayoutChange?: (sizes: number[]) => void;
}

export function ResizablePanelGroup({
  direction = "horizontal",
  defaultLayout,
  onLayoutChange,
  className,
  children,
  ref,
  ...props
}: ResizablePanelGroupProps) {
  const { playSound } = usePixelSound();
  const internalRef = React.useRef<HTMLDivElement | null>(null);

  const flat = React.useMemo(() => flattenChildren(children), [children]);

  const panelMeta = React.useMemo<PanelConstraint[]>(() => {
    const list: PanelConstraint[] = [];
    for (const child of flat) {
      if (React.isValidElement<ResizablePanelProps>(child) && child.type === ResizablePanel) {
        list.push({
          minSize: child.props.minSize ?? 15,
          maxSize: child.props.maxSize ?? 85,
          defaultSize: child.props.defaultSize,
        });
      }
    }
    return list;
  }, [flat]);

  const panelCount = panelMeta.length;

  const [sizes, setSizes] = React.useState<number[]>(() =>
    computeInitialSizes(panelCount, panelMeta, defaultLayout),
  );

  React.useEffect(() => {
    setSizes((prev) => {
      if (prev.length === panelCount) return prev;
      return computeInitialSizes(panelCount, panelMeta, defaultLayout);
    });
  }, [panelCount, panelMeta, defaultLayout]);

  const getConstraints = React.useCallback(
    (index: number) => {
      const c = panelMeta[index];
      return { minSize: c?.minSize ?? 15, maxSize: c?.maxSize ?? 85 };
    },
    [panelMeta],
  );

  const applyPairSize = React.useCallback(
    (handleIndex: number, nextLeftCandidate: number, playAudio?: boolean) => {
      setSizes((prev) => {
        const rightIndex = handleIndex + 1;
        if (handleIndex < 0 || rightIndex >= prev.length) return prev;

        const leftC = getConstraints(handleIndex);
        const rightC = getConstraints(rightIndex);
        const pairSum = prev[handleIndex] + prev[rightIndex];

        const minLeft = Math.max(leftC.minSize, pairSum - rightC.maxSize);
        const maxLeft = Math.min(leftC.maxSize, pairSum - rightC.minSize);
        const nextLeft = Number(clamp(nextLeftCandidate, minLeft, Math.max(minLeft, maxLeft)).toFixed(2));
        const nextRight = Number((pairSum - nextLeft).toFixed(2));

        if (Math.abs(nextLeft - prev[handleIndex]) < 0.01) {
          return prev;
        }

        const next = prev.slice();
        next[handleIndex] = nextLeft;
        next[rightIndex] = nextRight;
        onLayoutChange?.(next);
        if (playAudio) playSound("click");
        return next;
      });
    },
    [getConstraints, onLayoutChange, playSound],
  );

  const resizePair = React.useCallback(
    (handleIndex: number, deltaPct: number, playAudio?: boolean) => {
      setSizes((prev) => {
        const rightIndex = handleIndex + 1;
        if (handleIndex < 0 || rightIndex >= prev.length) return prev;

        const leftC = getConstraints(handleIndex);
        const rightC = getConstraints(rightIndex);
        const pairSum = prev[handleIndex] + prev[rightIndex];

        const minLeft = Math.max(leftC.minSize, pairSum - rightC.maxSize);
        const maxLeft = Math.min(leftC.maxSize, pairSum - rightC.minSize);
        const candidate = prev[handleIndex] + deltaPct;
        const nextLeft = Number(clamp(candidate, minLeft, Math.max(minLeft, maxLeft)).toFixed(2));
        const nextRight = Number((pairSum - nextLeft).toFixed(2));

        if (Math.abs(nextLeft - prev[handleIndex]) < 0.01) {
          return prev;
        }

        const next = prev.slice();
        next[handleIndex] = nextLeft;
        next[rightIndex] = nextRight;
        onLayoutChange?.(next);
        if (playAudio) playSound("click");
        return next;
      });
    },
    [getConstraints, onLayoutChange, playSound],
  );

  const playClick = React.useCallback(() => playSound("click"), [playSound]);

  const contextValue = React.useMemo<ResizableContextValue>(
    () => ({
      direction,
      sizes,
      getConstraints,
      resizePair,
      setPairAbsolute: applyPairSize,
      containerRef: internalRef,
      playClick,
    }),
    [direction, sizes, getConstraints, resizePair, applyPairSize, playClick],
  );

  let pIdx = 0;
  let hIdx = 0;
  const enhancedChildren = flat.map((child, idx) => {
    if (React.isValidElement<ResizablePanelProps & { __index?: number }>(child) && child.type === ResizablePanel) {
      const cloned = React.cloneElement(child, {
        key: child.key ?? `panel-${pIdx}`,
        __index: pIdx,
      });
      pIdx += 1;
      return cloned;
    }
    if (React.isValidElement<ResizableHandleProps & { __index?: number }>(child) && child.type === ResizableHandle) {
      const cloned = React.cloneElement(child, {
        key: child.key ?? `handle-${hIdx}`,
        __index: hIdx,
      });
      hIdx += 1;
      return cloned;
    }
    return React.isValidElement(child)
      ? React.cloneElement(child, { key: child.key ?? `node-${idx}` })
      : child;
  });

  const assignRef = (node: HTMLDivElement | null) => {
    internalRef.current = node;
    if (typeof ref === "function") {
      ref(node);
    } else if (ref && "current" in ref) {
      (ref as React.MutableRefObject<HTMLDivElement | null>).current = node;
    }
  };

  return (
    <ResizableContext.Provider value={contextValue}>
      <div
        ref={assignRef}
        data-slot="resizable-panel-group"
        data-direction={direction}
        className={cn(
          "flex w-full max-w-full min-h-0 min-w-0 overflow-hidden",
          "border-[length:var(--nb-border-width)] border-[var(--nb-border)] bg-[var(--nb-surface)]",
          "shadow-[var(--nb-shadow-offset)_var(--nb-shadow-offset)_0_0_var(--nb-shadow-color)]",
          direction === "horizontal" ? "flex-row" : "flex-col",
          className,
        )}
        {...props}
      >
        {enhancedChildren}
      </div>
    </ResizableContext.Provider>
  );
}

export interface ResizablePanelProps extends React.ComponentPropsWithRef<"div"> {
  /** Preferred starting percentage for this panel. */
  defaultSize?: number;
  /** Minimum percentage size allowed. Defaults to 15. */
  minSize?: number;
  /** Maximum percentage size allowed. Defaults to 85. */
  maxSize?: number;
  /** @internal Assigned automatically by ResizablePanelGroup. */
  __index?: number;
}

export function ResizablePanel({
  defaultSize: _defaultSize,
  minSize: _minSize,
  maxSize: _maxSize,
  __index = 0,
  className,
  style,
  children,
  ref,
  ...props
}: ResizablePanelProps) {
  const { direction, sizes } = useResizableContext("ResizablePanel");
  const size = sizes[__index] ?? 50;

  return (
    <div
      ref={ref}
      data-slot="resizable-panel"
      data-panel-index={__index}
      data-panel-size={size}
      className={cn("min-h-0 min-w-0 overflow-auto", className)}
      style={{
        flexBasis: `${size}%`,
        flexGrow: 0,
        flexShrink: 0,
        maxWidth: direction === "horizontal" ? `${size}%` : undefined,
        maxHeight: direction === "vertical" ? `${size}%` : undefined,
        ...style,
      }}
      {...props}
    >
      {children}
    </div>
  );
}

export interface ResizableHandleProps
  extends Omit<React.ComponentPropsWithRef<"div">, "role" | "tabIndex"> {
  /** Renders crisp 3x2 pixel grip dots centered inside the handle. Defaults to true. */
  withHandle?: boolean;
  /** @internal Assigned automatically by ResizablePanelGroup. */
  __index?: number;
}

export function ResizableHandle({
  withHandle = true,
  __index = 0,
  className,
  onPointerDown,
  onKeyDown,
  ref,
  ...props
}: ResizableHandleProps) {
  const { direction, sizes, getConstraints, resizePair, setPairAbsolute, containerRef, playClick } =
    useResizableContext("ResizableHandle");
  const [dragging, setDragging] = React.useState(false);

  const isHorizontal = direction === "horizontal";
  const leftSize = sizes[__index] ?? 50;
  const { minSize, maxSize } = getConstraints(__index);
  const pairSum = (sizes[__index] ?? 50) + (sizes[__index + 1] ?? 50);
  const rightC = getConstraints(__index + 1);
  const effectiveMin = Math.round(Math.max(minSize, pairSum - rightC.maxSize));
  const effectiveMax = Math.round(Math.min(maxSize, pairSum - rightC.minSize));

  const dragCleanupRef = React.useRef<(() => void) | null>(null);

  React.useEffect(() => {
    return () => {
      dragCleanupRef.current?.();
    };
  }, []);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    onPointerDown?.(event);
    if (event.defaultPrevented || event.button !== 0) return;

    const container = containerRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const containerSize = isHorizontal ? rect.width : rect.height;
    const startPos = isHorizontal ? event.clientX : event.clientY;
    const startLeft = sizes[__index] ?? 50;
    let moved = false;

    setDragging(true);
    event.preventDefault();
    try {
      event.currentTarget.setPointerCapture?.(event.pointerId);
    } catch {
      // Safe fallback for environments without active pointer capture.
    }

    const handleMove = (moveEvent: PointerEvent) => {
      if (containerSize <= 0) return;
      const currentPos = isHorizontal ? moveEvent.clientX : moveEvent.clientY;
      const deltaPct = ((currentPos - startPos) / containerSize) * 100;
      if (Math.abs(deltaPct) >= 0.1) moved = true;
      setPairAbsolute(__index, startLeft + deltaPct, false);
    };

    const cleanup = () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
      window.removeEventListener("pointercancel", handleUp);
      dragCleanupRef.current = null;
      setDragging(false);
    };

    const handleUp = () => {
      cleanup();
      if (moved) playClick();
    };

    dragCleanupRef.current?.();
    dragCleanupRef.current = cleanup;
    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
    window.addEventListener("pointercancel", handleUp);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;

    const step = event.shiftKey ? 10 : 5;
    if (isHorizontal) {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        resizePair(__index, -step, true);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        resizePair(__index, step, true);
      } else if (event.key === "Home") {
        event.preventDefault();
        setPairAbsolute(__index, effectiveMin, true);
      } else if (event.key === "End") {
        event.preventDefault();
        setPairAbsolute(__index, effectiveMax, true);
      }
    } else {
      if (event.key === "ArrowUp") {
        event.preventDefault();
        resizePair(__index, -step, true);
      } else if (event.key === "ArrowDown") {
        event.preventDefault();
        resizePair(__index, step, true);
      } else if (event.key === "Home") {
        event.preventDefault();
        setPairAbsolute(__index, effectiveMin, true);
      } else if (event.key === "End") {
        event.preventDefault();
        setPairAbsolute(__index, effectiveMax, true);
      }
    }
  };

  return (
    <div
      ref={ref}
      role="separator"
      tabIndex={0}
      aria-orientation={isHorizontal ? "vertical" : "horizontal"}
      aria-valuenow={Math.round(leftSize)}
      aria-valuemin={effectiveMin}
      aria-valuemax={effectiveMax}
      data-slot="resizable-handle"
      data-direction={direction}
      data-dragging={dragging ? "true" : undefined}
      onPointerDown={handlePointerDown}
      onKeyDown={handleKeyDown}
      className={cn(
        "relative flex shrink-0 touch-none select-none items-center justify-center",
        "bg-[var(--nb-surface-alt)] transition-colors",
        "hover:bg-[color-mix(in_srgb,var(--nb-accent)_22%,var(--nb-surface-alt))]",
        "data-[dragging=true]:bg-[color-mix(in_srgb,var(--nb-accent)_32%,var(--nb-surface-alt))]",
        "focus-visible:outline focus-visible:outline-[length:var(--nb-unit)] focus-visible:outline-[var(--nb-accent)] focus-visible:-outline-offset-2",
        isHorizontal
          ? "w-3 cursor-col-resize border-x-[length:var(--nb-border-width)] border-[var(--nb-border)]"
          : "h-3 cursor-row-resize border-y-[length:var(--nb-border-width)] border-[var(--nb-border)]",
        className,
      )}
      {...props}
    >
      {withHandle && (
        <span
          aria-hidden="true"
          data-slot="resizable-grip"
          className={cn(
            "grid gap-[2px] p-0.5",
            isHorizontal ? "grid-cols-2 grid-rows-3" : "grid-cols-3 grid-rows-2",
          )}
        >
          {Array.from({ length: 6 }).map((_, idx) => (
            <span
              key={idx}
              className="h-[3px] w-[3px] bg-[var(--nb-muted)]"
            />
          ))}
        </span>
      )}
    </div>
  );
}
