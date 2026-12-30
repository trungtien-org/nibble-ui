/**
 * @registry
 * name="carousel"
 * type="ui"
 * title="Carousel"
 * description="Swipeable pixel slide carousel with stepped pixel position dots and keyboard navigation."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-provider,pixel-icons"
 */

import * as React from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "../icons/PixelIcon";
import { cn } from "../lib/cn";
import { usePixelSound } from "../provider/NibbleProvider";

interface CarouselContextValue {
  activeIndex: number;
  slideCount: number;
  setSlideCount: (count: number) => void;
  loop: boolean;
  orientation: "horizontal";
  goTo: (index: number) => void;
  prev: () => void;
  next: () => void;
  canPrev: boolean;
  canNext: boolean;
  carouselId: string;
}

const CarouselContext = React.createContext<CarouselContextValue | null>(null);

function useCarouselContext(component: string): CarouselContextValue {
  const ctx = React.useContext(CarouselContext);
  if (!ctx) {
    throw new Error(`<${component}> must be used within <Carousel>.`);
  }
  return ctx;
}

export interface CarouselProps extends React.ComponentPropsWithRef<"div"> {
  /** Controlled active slide index. */
  index?: number;
  /** Uncontrolled starting slide index. Defaults to 0. */
  defaultIndex?: number;
  /** Callback fired when active slide changes. */
  onIndexChange?: (index: number) => void;
  /** Wraps around at first/last slide. Defaults to true. */
  loop?: boolean;
  /** Carousel scroll axis. Defaults to "horizontal". */
  orientation?: "horizontal";
}

export function Carousel({
  index: controlledIndex,
  defaultIndex = 0,
  onIndexChange,
  loop = true,
  orientation = "horizontal",
  className,
  onKeyDown,
  children,
  ref,
  ...props
}: CarouselProps) {
  const { playSound } = usePixelSound();
  const carouselId = React.useId();
  const isControlled = controlledIndex !== undefined;
  const [internalIndex, setInternalIndex] = React.useState(defaultIndex);
  const [slideCount, setSlideCount] = React.useState(0);

  const rawIndex = isControlled ? controlledIndex : internalIndex;
  const activeIndex =
    slideCount > 0 ? Math.max(0, Math.min(slideCount - 1, rawIndex)) : Math.max(0, rawIndex);

  const goTo = React.useCallback(
    (target: number) => {
      if (slideCount <= 0) return;
      let nextIdx = target;
      if (loop) {
        nextIdx = ((target % slideCount) + slideCount) % slideCount;
      } else {
        nextIdx = Math.max(0, Math.min(slideCount - 1, target));
      }
      if (nextIdx === activeIndex) return;
      if (!isControlled) {
        setInternalIndex(nextIdx);
      }
      playSound("click");
      onIndexChange?.(nextIdx);
    },
    [slideCount, loop, activeIndex, isControlled, playSound, onIndexChange],
  );

  const prev = React.useCallback(() => goTo(activeIndex - 1), [goTo, activeIndex]);
  const next = React.useCallback(() => goTo(activeIndex + 1), [goTo, activeIndex]);

  const canPrev = slideCount > 1 && (loop || activeIndex > 0);
  const canNext = slideCount > 1 && (loop || activeIndex < slideCount - 1);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    const tag = (event.target as HTMLElement | null)?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      prev();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      next();
    } else if (event.key === "Home") {
      event.preventDefault();
      goTo(0);
    } else if (event.key === "End" && slideCount > 0) {
      event.preventDefault();
      goTo(slideCount - 1);
    }
  };

  const contextValue = React.useMemo<CarouselContextValue>(
    () => ({
      activeIndex,
      slideCount,
      setSlideCount,
      loop,
      orientation,
      goTo,
      prev,
      next,
      canPrev,
      canNext,
      carouselId,
    }),
    [activeIndex, slideCount, loop, orientation, goTo, prev, next, canPrev, canNext, carouselId],
  );

  return (
    <CarouselContext.Provider value={contextValue}>
      <div
        ref={ref}
        role="region"
        aria-roledescription="carousel"
        tabIndex={0}
        data-slot="carousel"
        data-orientation={orientation}
        onKeyDown={handleKeyDown}
        className={cn(
          "relative w-full max-w-full outline-none",
          "focus-visible:outline focus-visible:outline-[length:var(--nb-unit)] focus-visible:outline-[var(--nb-accent)] focus-visible:outline-offset-2",
          className,
        )}
        {...props}
      >
        {children}
      </div>
    </CarouselContext.Provider>
  );
}

export interface CarouselContentProps extends React.ComponentPropsWithRef<"div"> {
  /** Extra classes applied to the outer overflow-hidden viewport. */
  viewportClassName?: string;
}

export function CarouselContent({
  className,
  viewportClassName,
  children,
  onPointerDown,
  onPointerUp,
  onPointerCancel,
  ref,
  ...props
}: CarouselContentProps) {
  const { activeIndex, setSlideCount, prev, next } = useCarouselContext("CarouselContent");
  const startXRef = React.useRef<number | null>(null);
  const pointerIdRef = React.useRef<number | null>(null);

  const items = React.useMemo(() => React.Children.toArray(children), [children]);

  React.useEffect(() => {
    setSlideCount(items.length);
  }, [items.length, setSlideCount]);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    onPointerDown?.(event);
    if (event.defaultPrevented || event.button !== 0) return;
    const target = event.target as HTMLElement | null;
    if (target?.closest("button, a, input, textarea, select")) return;
    startXRef.current = event.clientX;
    pointerIdRef.current = event.pointerId;
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    onPointerUp?.(event);
    if (startXRef.current === null) return;
    if (pointerIdRef.current !== null && event.pointerId !== pointerIdRef.current) return;

    const deltaX = event.clientX - startXRef.current;
    startXRef.current = null;
    pointerIdRef.current = null;

    if (deltaX <= -36) {
      next();
    } else if (deltaX >= 36) {
      prev();
    }
  };

  const handlePointerCancel = (event: React.PointerEvent<HTMLDivElement>) => {
    onPointerCancel?.(event);
    startXRef.current = null;
    pointerIdRef.current = null;
  };

  return (
    <div
      data-slot="carousel-viewport"
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
      className={cn(
        "overflow-hidden touch-pan-y select-none",
        "nb-frame bg-[var(--nb-surface)]",
        viewportClassName,
      )}
    >
      <div
        ref={ref}
        data-slot="carousel-content"
        className={cn("flex w-full transition-transform duration-150 ease-out", className)}
        style={{ transform: `translateX(-${activeIndex * 100}%)` }}
        {...props}
      >
        {items.map((child, idx) =>
          React.isValidElement<CarouselItemProps & { __index?: number }>(child) &&
          child.type === CarouselItem
            ? React.cloneElement(child, {
                key: child.key ?? `slide-${idx}`,
                __index: idx,
              })
            : child,
        )}
      </div>
    </div>
  );
}

export interface CarouselItemProps extends React.ComponentPropsWithRef<"div"> {
  /** @internal Assigned automatically by CarouselContent. */
  __index?: number;
}

export function CarouselItem({
  __index = 0,
  className,
  ref,
  ...props
}: CarouselItemProps) {
  const { activeIndex, slideCount, carouselId } = useCarouselContext("CarouselItem");
  const isActive = __index === activeIndex;

  return (
    <div
      ref={ref}
      id={`${carouselId}-slide-${__index}`}
      role="group"
      aria-roledescription="slide"
      aria-label={slideCount > 0 ? `${__index + 1} of ${slideCount}` : undefined}
      data-slot="carousel-item"
      data-state={isActive ? "active" : "inactive"}
      className={cn("w-full min-w-0 shrink-0 basis-full", className)}
      {...props}
    />
  );
}

export type CarouselPreviousProps = React.ComponentPropsWithRef<"button">;

export function CarouselPrevious({
  className,
  children,
  onClick,
  disabled,
  ref,
  ...props
}: CarouselPreviousProps) {
  const { prev, canPrev } = useCarouselContext("CarouselPrevious");
  const isDisabled = disabled ?? !canPrev;

  return (
    <button
      ref={ref}
      type="button"
      aria-label="Previous slide"
      data-slot="carousel-previous"
      disabled={isDisabled}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented) prev();
      }}
      className={cn(
        "nb-interactive inline-flex h-8 w-8 shrink-0 items-center justify-center",
        "border-[length:var(--nb-border-width)] border-[var(--nb-border)] bg-[var(--nb-surface)] text-[var(--nb-fg)]",
        "shadow-[var(--nb-px)_var(--nb-px)_0_0_var(--nb-shadow-color)]",
        "hover:bg-[var(--nb-surface-alt)]",
        className,
      )}
      {...props}
    >
      {children ?? <ChevronLeftIcon size={14} />}
    </button>
  );
}

export type CarouselNextProps = React.ComponentPropsWithRef<"button">;

export function CarouselNext({
  className,
  children,
  onClick,
  disabled,
  ref,
  ...props
}: CarouselNextProps) {
  const { next, canNext } = useCarouselContext("CarouselNext");
  const isDisabled = disabled ?? !canNext;

  return (
    <button
      ref={ref}
      type="button"
      aria-label="Next slide"
      data-slot="carousel-next"
      disabled={isDisabled}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented) next();
      }}
      className={cn(
        "nb-interactive inline-flex h-8 w-8 shrink-0 items-center justify-center",
        "border-[length:var(--nb-border-width)] border-[var(--nb-border)] bg-[var(--nb-surface)] text-[var(--nb-fg)]",
        "shadow-[var(--nb-px)_var(--nb-px)_0_0_var(--nb-shadow-color)]",
        "hover:bg-[var(--nb-surface-alt)]",
        className,
      )}
      {...props}
    >
      {children ?? <ChevronRightIcon size={14} />}
    </button>
  );
}

export type CarouselDotsProps = Omit<React.ComponentPropsWithRef<"div">, "role">;

export function CarouselDots({ className, ref, ...props }: CarouselDotsProps) {
  const { activeIndex, slideCount, goTo, carouselId } = useCarouselContext("CarouselDots");

  if (slideCount <= 0) return null;

  return (
    <div
      ref={ref}
      role="tablist"
      aria-label="Carousel slides"
      data-slot="carousel-dots"
      className={cn("flex items-center justify-center gap-1.5 pt-3", className)}
      {...props}
    >
      {Array.from({ length: slideCount }).map((_, idx) => {
        const isActive = idx === activeIndex;
        return (
          <button
            key={idx}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-controls={`${carouselId}-slide-${idx}`}
            aria-label={`Go to slide ${idx + 1}`}
            data-slot="carousel-dot"
            data-state={isActive ? "active" : "inactive"}
            onClick={() => goTo(idx)}
            className={cn(
              "nb-interactive h-2.5 border border-[var(--nb-border)] transition-[width,background-color] duration-150 motion-reduce:transition-none",
              isActive
                ? "w-6 bg-[var(--nb-accent)]"
                : "w-2.5 bg-[var(--nb-surface-alt)] hover:bg-[var(--nb-muted)]",
            )}
          />
        );
      })}
    </div>
  );
}
