import {
  NIBBLE_THEMES,
  PIXEL_ICONS,
  PIXEL_ICON_NAMES,
  MoonIcon,
  SunIcon,
  VolumeOffIcon,
  VolumeOnIcon,
  SparklesIcon,
  TerminalIcon,
  useNibble,
} from "nibble-ui";

const THEME_LABELS: Record<(typeof NIBBLE_THEMES)[number], string> = {
  "8bit": "8-BIT",
  gameboy: "DMG-01",
  rpg: "16-BIT RPG",
  win98: "WIN98",
  neo: "NEO PIXEL",
};

export function App() {
  const {
    theme,
    setTheme,
    mode,
    toggleMode,
    soundEnabled,
    setSoundEnabled,
    crtEnabled,
    setCrtEnabled,
    playSound,
  } = useNibble();

  return (
    <div className="min-h-screen p-6 md:p-10">
      <div className="mx-auto max-w-5xl space-y-6">
        <header className="nb-frame overflow-hidden">
          <div className="nb-titlebar">
            <span className="flex items-center gap-2 text-sm tracking-wide">
              <TerminalIcon size={16} />
              NIBBLE UI — FOUNDATION SHELL
            </span>
            <span className="text-xs opacity-90">
              {THEME_LABELS[theme]} · {mode.toUpperCase()}
            </span>
          </div>
          <div className="flex flex-col gap-4 p-5 md:flex-row md:items-center md:justify-between">
            <div className="space-y-1">
              <h1 className="nb-font-display text-3xl font-bold tracking-tight">
                Nibble UI
              </h1>
              <p className="text-sm" style={{ color: "var(--nb-muted)" }}>
                Thư viện component pixel đa thời đại — 5 theme × Sáng/Tối · 32 pixel icon sắc nét.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                className="nb-surface nb-interactive flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold"
                onClick={() => {
                  toggleMode();
                  playSound("toggle");
                }}
              >
                {mode === "light" ? <MoonIcon size={14} /> : <SunIcon size={14} />}
                {mode === "light" ? "Dark" : "Light"}
              </button>
              <button
                type="button"
                className="nb-surface nb-interactive flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold"
                onClick={() => {
                  const next = !soundEnabled;
                  setSoundEnabled(next);
                  if (next) playSound("confirm");
                }}
              >
                {soundEnabled ? <VolumeOnIcon size={14} /> : <VolumeOffIcon size={14} />}
                SFX: {soundEnabled ? "ON" : "OFF"}
              </button>
              <button
                type="button"
                className="nb-surface nb-interactive flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold"
                onClick={() => {
                  setCrtEnabled(!crtEnabled);
                  playSound("blip");
                }}
              >
                <SparklesIcon size={14} />
                CRT: {crtEnabled ? "ON" : "OFF"}
              </button>
            </div>
          </div>
        </header>

        <section className="nb-surface space-y-3 p-5">
          <h2 className="nb-font-display text-lg font-bold">Theme Switcher (5 Eras)</h2>
          <div className="flex flex-wrap gap-2.5">
            {NIBBLE_THEMES.map((item) => {
              const active = item === theme;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => {
                    setTheme(item);
                    playSound("click");
                  }}
                  className="nb-frame nb-interactive px-3.5 py-2 text-xs font-bold uppercase"
                  style={
                    active
                      ? {
                          backgroundColor: "var(--nb-accent)",
                          color: "var(--nb-accent-fg)",
                        }
                      : undefined
                  }
                >
                  {THEME_LABELS[item]}
                </button>
              );
            })}
          </div>
          <div className="nb-inset p-3 text-xs">
            Kiểm tra dấu tiếng Việt: Đẹp sắc nét — Ă, Â, Đ, Ê, Ô, Ơ, Ư · “Chào thế giới pixel!”
          </div>
        </section>

        <section className="nb-frame overflow-hidden">
          <div className="nb-titlebar">
            <span className="text-xs">PIXEL ICONS ({PIXEL_ICON_NAMES.length} × 16×16)</span>
            <span className="text-xs">shapeRendering="crispEdges"</span>
          </div>
          <div className="grid grid-cols-4 gap-3 p-4 sm:grid-cols-6 md:grid-cols-8">
            {PIXEL_ICON_NAMES.map((name) => {
              const Icon = PIXEL_ICONS[name];
              return (
                <div
                  key={name}
                  className="nb-inset flex flex-col items-center justify-center gap-2 p-2.5 text-center"
                  title={name}
                >
                  <Icon size={24} />
                  <span className="w-full truncate text-[10px]" style={{ color: "var(--nb-muted)" }}>
                    {name.replace(/Icon$/, "")}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
