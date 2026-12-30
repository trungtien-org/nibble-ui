export function DragonPortrait({ damage, defeated }: { damage: number; defeated: boolean }) {
  return (
    <div aria-hidden="true" className="relative shrink-0">
      <svg viewBox="0 0 24 20" width="68" height="56" shapeRendering="crispEdges" className={defeated ? 'opacity-40' : ''}>
        <path fill="var(--nb-fg)" d="M3 10h3V6h2V4h2V1h2v3h2V2h2v5h2V5h2V3h3v10h-3v2h2v2h-4v2H8v-2H5v-2H1v-4h2z" />
        <path fill="var(--nb-accent)" d="M3 11h4V7h2V5h6v4h3v2h1V8h2V6h1v6h-2v2h-3v2h-2v2h-5v-2H8v-2H3z" />
        <path fill="var(--nb-warning)" d="M10 6h2V3h-1v2h-1zm4 0h1V3h-1zM7 13h7v2h-2v2h-2v-2H7z" />
        <path fill="var(--nb-accent-fg)" d="M8 8h4v3H8zm-3 6h2v2H5z" />
        <path fill="var(--nb-fg)" d="M8 9h2v2H8zm-4 3h1v1H4zm8 0h2v1h-2z" />
      </svg>
      {damage > 0 && <span className="nb-font-display absolute -top-1 right-0 bg-[var(--nb-fg)] px-1 text-sm font-bold text-[var(--nb-bg)]">−{damage}</span>}
    </div>
  );
}
