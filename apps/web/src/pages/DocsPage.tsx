import * as React from "react";
import { Badge, Button, Card, CardContent, CardHeader, CardTitle, useNibble } from "nibble-ui";
import { CodeBlock } from "../components/CodeBlock";
import { DocsLayout } from "../components/DocsLayout";
import { InstallTabs } from "../components/InstallTabs";
import { CORE_CSS_TOKENS, THEME_ERAS, pickText } from "../data/themes";
import { useI18n } from "../i18n";
import { assetUrl } from "../lib/router";

const PROVIDER_SNIPPET = `import { NibbleProvider, Button } from "nibble-ui";
import "nibble-ui/styles.css";

export function App() {
  return (
    <NibbleProvider
      defaultTheme="8bit"
      defaultMode="light"
      storageKey="my-app-theme"
    >
      <Button>Ready Player One</Button>
    </NibbleProvider>
  );
}`;

const SCOPED_STAGE_SNIPPET = `<NibbleProvider target="self" theme="gameboy" mode="dark">
  <div className="nb-frame p-4">Isolated DMG-01 Preview</div>
</NibbleProvider>`;

const PRIMITIVES = [
  { cls: ".nb-surface", desc: { en: "Themed panel background, border, and subtle surface treatment.", vi: "Nền panel, viền và bề mặt cơ bản theo theme." } },
  { cls: ".nb-frame / .nb-box", desc: { en: "Signature era frame: stepped corners (8bit), olive frame (gameboy), double gold (rpg), 3D bevel (win98), hard shadow (neo).", vi: "Khung đặc trưng theo thời đại: góc bậc thang, viền olive, viền kép vàng, bevel 3D hoặc bóng cứng." } },
  { cls: ".nb-inset", desc: { en: "Recessed surface used for inputs, progress tracks, and terminal viewports.", vi: "Bề mặt lõm dùng cho ô nhập, rãnh progress và nền terminal." } },
  { cls: ".nb-interactive / .nb-btn", desc: { en: "Hover highlight and mechanical pixel press feedback on active click.", vi: "Hiệu ứng hover và nhấn lún cơ học khi bấm." } },
  { cls: ".nb-titlebar", desc: { en: "Themed window and modal titlebar (classic blue gradient in Win98).", vi: "Thanh tiêu đề cửa sổ và hộp thoại (gradient xanh ở Win98)." } },
  { cls: '[data-nibble-crt="true"]', desc: { en: "Non-interactive CRT scanline overlay (fixed on <html> or scoped on containers).", vi: "Lớp phủ scanline CRT không chặn chuột (toàn trang hoặc theo vùng)." } },
];

export function DocsPage({ focusSection }: { focusSection?: string }) {
  const { locale, t } = useI18n();
  const { theme, setTheme, playSound } = useNibble();

  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const hashId = window.location.hash ? window.location.hash.slice(1) : "";
    const targetId = hashId || focusSection;
    if (!targetId) return;
    const frame = window.requestAnimationFrame(() => {
      document.getElementById(targetId)?.scrollIntoView({
        behavior: "auto",
        block: "start",
      });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [focusSection]);

  return (
    <DocsLayout>
      <article className="space-y-10">
        <header className="space-y-3 border-b-2 border-[var(--nb-border)]/40 pb-6">
          <Badge variant="accent">{t.docs.badge}</Badge>
          <h1 className="nb-font-display text-3xl font-bold tracking-tight sm:text-4xl">
            {t.docs.title}
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-[var(--nb-muted)] sm:text-base">
            {t.docs.subtitle}
          </p>
        </header>

        {/* Install */}
        <section className="space-y-3">
          <h2 className="nb-font-display text-xl font-bold">{t.docs.installTitle}</h2>
          <p className="text-sm text-[var(--nb-muted)]">{t.docs.installDesc}</p>
          <InstallTabs defaultTab="shadcn" />
        </section>

        {/* Provider */}
        <section id="nibble-provider" className="scroll-mt-24 space-y-3">
          <h2 className="nb-font-display text-xl font-bold">{t.docs.providerTitle}</h2>
          <p className="text-sm leading-relaxed text-[var(--nb-muted)]">
            {t.docs.providerDesc}
          </p>
          <CodeBlock code={PROVIDER_SNIPPET} label="App.tsx" />
          <CodeBlock code={SCOPED_STAGE_SNIPPET} label="ScopedPreview.tsx" />
        </section>

        {/* 5 Themes */}
        <section className="space-y-3">
          <h2 className="nb-font-display text-xl font-bold">{t.docs.themesTitle}</h2>
          <p className="text-sm text-[var(--nb-muted)]">{t.docs.themesDesc}</p>
          <div className="grid gap-3 sm:grid-cols-2">
            {THEME_ERAS.map((era) => {
              const active = theme === era.id;
              return (
                <Card key={era.id} variant={active ? "elevated" : "default"}>
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between gap-2">
                      <CardTitle className="text-base">
                        {pickText(era.name, locale)} ({era.id})
                      </CardTitle>
                      <Button
                        size="sm"
                        variant={active ? "primary" : "outline"}
                        onClick={() => {
                          setTheme(era.id);
                          playSound("click");
                        }}
                      >
                        {active ? t.home.erasActive : t.home.erasApply}
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0 text-xs text-[var(--nb-muted)]">
                    {pickText(era.description, locale)}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>

        {/* Vietnamese diacritics */}
        <section className="space-y-2">
          <h2 className="nb-font-display text-xl font-bold">{t.docs.diacriticsTitle}</h2>
          <div className="nb-inset nb-font-display p-4 text-base font-bold sm:text-lg">
            {t.docs.diacriticsSample}
          </div>
        </section>

        {/* Primitives */}
        <section className="space-y-3">
          <h2 className="nb-font-display text-xl font-bold">{t.docs.primitivesTitle}</h2>
          <p className="text-sm text-[var(--nb-muted)]">{t.docs.primitivesDesc}</p>
          <div className="nb-surface overflow-x-auto">
            <table className="w-full min-w-[32rem] border-collapse text-left text-xs">
              <thead className="border-b-2 border-[var(--nb-border)] bg-[var(--nb-surface-alt)]">
                <tr>
                  <th className="nb-font-display px-3 py-2 font-bold uppercase">Class</th>
                  <th className="nb-font-display px-3 py-2 font-bold uppercase">
                    {t.common.descCol}
                  </th>
                </tr>
              </thead>
              <tbody>
                {PRIMITIVES.map((row) => (
                  <tr key={row.cls} className="border-t border-[var(--nb-border)]/25">
                    <td className="px-3 py-2.5 font-mono font-bold text-[var(--nb-accent)]">
                      {row.cls}
                    </td>
                    <td className="px-3 py-2.5 text-[var(--nb-muted)]">
                      {pickText(row.desc, locale)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Tokens */}
        <section className="space-y-3">
          <h2 className="nb-font-display text-xl font-bold">{t.docs.tokensTitle}</h2>
          <p className="text-sm text-[var(--nb-muted)]">{t.docs.tokensDesc}</p>
          <div className="nb-surface overflow-x-auto">
            <table className="w-full min-w-[35rem] border-collapse text-left text-xs">
              <thead className="border-b-2 border-[var(--nb-border)] bg-[var(--nb-surface-alt)]">
                <tr>
                  <th className="nb-font-display px-3 py-2 font-bold uppercase">
                    {t.common.tokenCol}
                  </th>
                  <th className="nb-font-display px-3 py-2 font-bold uppercase">
                    {t.common.exampleCol}
                  </th>
                  <th className="nb-font-display px-3 py-2 font-bold uppercase">
                    {t.common.purposeCol}
                  </th>
                </tr>
              </thead>
              <tbody>
                {CORE_CSS_TOKENS.map((tok) => (
                  <tr key={tok.token} className="border-t border-[var(--nb-border)]/25">
                    <td className="px-3 py-2 font-mono font-bold text-[var(--nb-fg)]">
                      {tok.token}
                    </td>
                    <td className="px-3 py-2 font-mono">
                      <span className="inline-flex items-center gap-1.5">
                        {tok.example.startsWith("#") && (
                          <span
                            className="inline-block h-3 w-3 border border-black/40"
                            style={{ backgroundColor: tok.example }}
                          />
                        )}
                        {tok.example}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-[var(--nb-muted)]">
                      {pickText(tok.purpose, locale)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* AI & Registry */}
        <section className="space-y-3">
          <h2 className="nb-font-display text-xl font-bold">{t.docs.aiTitle}</h2>
          <p className="text-sm text-[var(--nb-muted)]">{t.docs.aiDesc}</p>
          <div className="flex flex-wrap gap-3">
            <a href={assetUrl("/r/registry.json")} target="_blank" rel="noreferrer" className="no-underline">
              <Button variant="outline" size="sm">
                /r/registry.json
              </Button>
            </a>
            <a href={assetUrl("/llms.txt")} target="_blank" rel="noreferrer" className="no-underline">
              <Button variant="outline" size="sm">
                /llms.txt
              </Button>
            </a>
          </div>
        </section>
      </article>
    </DocsLayout>
  );
}
