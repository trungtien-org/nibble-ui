export function BrandMark({
  size = 24,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={className}
    >
      <rect x="0" y="0" width="16" height="16" fill="var(--nb-border)" />
      <rect x="2" y="2" width="12" height="12" fill="var(--nb-accent)" />
      <rect x="4" y="4" width="2" height="8" fill="var(--nb-accent-fg)" />
      <rect x="6" y="6" width="2" height="2" fill="var(--nb-accent-fg)" />
      <rect x="8" y="8" width="2" height="2" fill="var(--nb-accent-fg)" />
      <rect x="10" y="4" width="2" height="8" fill="var(--nb-accent-fg)" />
    </svg>
  );
}

export function HeroPortraitSvg({ size = 48 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <rect x="4" y="1" width="8" height="2" fill="#f5d76e" />
      <rect x="3" y="3" width="10" height="3" fill="#475569" />
      <rect x="4" y="4" width="8" height="2" fill="#1e293b" />
      <rect x="5" y="4" width="2" height="1" fill="#38bdf8" />
      <rect x="9" y="4" width="2" height="1" fill="#38bdf8" />
      <rect x="4" y="6" width="8" height="2" fill="#f59e0b" />
      <rect x="2" y="8" width="12" height="5" fill="#1d4ed8" />
      <rect x="5" y="8" width="6" height="4" fill="#93c5fd" />
      <rect x="7" y="9" width="2" height="2" fill="#f5d76e" />
      <rect x="1" y="9" width="2" height="3" fill="#cbd5e1" />
      <rect x="13" y="7" width="1" height="5" fill="#e2e8f0" />
      <rect x="12" y="10" width="3" height="1" fill="#f59e0b" />
      <rect x="4" y="13" width="3" height="2" fill="#334155" />
      <rect x="9" y="13" width="3" height="2" fill="#334155" />
    </svg>
  );
}

export function WizardPortraitSvg({ size = 48 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <rect x="6" y="1" width="4" height="2" fill="#6366f1" />
      <rect x="5" y="3" width="6" height="2" fill="#4f46e5" />
      <rect x="3" y="5" width="10" height="1" fill="#f5d76e" />
      <rect x="4" y="6" width="8" height="3" fill="#fed7aa" />
      <rect x="5" y="7" width="2" height="1" fill="#0f172a" />
      <rect x="9" y="7" width="2" height="1" fill="#0f172a" />
      <rect x="4" y="9" width="8" height="2" fill="#e2e8f0" />
      <rect x="3" y="11" width="10" height="4" fill="#4338ca" />
      <rect x="7" y="11" width="2" height="4" fill="#f5d76e" />
      <rect x="13" y="4" width="1" height="11" fill="#92400e" />
      <rect x="12" y="3" width="3" height="2" fill="#38bdf8" />
    </svg>
  );
}
