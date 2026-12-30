import { GithubIcon, HeartIcon } from "nibble-ui";
import { useI18n } from "../i18n";
import { Link, assetUrl } from "../lib/router";
import { BrandMark } from "./BrandMark";

export function Footer() {
  const { locale, t } = useI18n();

  return (
    <footer className="mt-16 border-t-[length:var(--nb-border-width)] border-[var(--nb-border)] bg-[var(--nb-surface-alt)]">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-3">
        <div className="space-y-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-[var(--nb-fg)] no-underline"
          >
            <BrandMark size={22} />
            <span className="nb-font-display text-lg font-bold tracking-wider">
              NIBBLE UI
            </span>
          </Link>
          <p className="max-w-xs text-xs leading-relaxed text-[var(--nb-muted)]">
            {t.footer.tagline}
          </p>
        </div>

        <div className="space-y-2 text-xs">
          <div className="nb-font-display font-bold uppercase tracking-wider text-[var(--nb-fg)]">
            {t.nav.docs}
          </div>
          <div className="flex flex-col gap-1.5 text-[var(--nb-muted)]">
            <Link to="/docs" className="hover:text-[var(--nb-fg)]">
              {t.sidebar.overview}
            </Link>
            <Link to="/docs/components" className="hover:text-[var(--nb-fg)]">
              {t.sidebar.baseComponents}
            </Link>
            <Link to="/docs/blocks" className="hover:text-[var(--nb-fg)]">
              {t.sidebar.signatureBlocks}
            </Link>
            <Link to="/templates" className="hover:text-[var(--nb-fg)]">
              {locale === "vi" ? "Mẫu Ứng dụng (4 App)" : "Full-App Templates"}
            </Link>
            <Link to="/docs/icons" className="hover:text-[var(--nb-fg)]">
              {t.sidebar.pixelIcons}
            </Link>
            <Link to="/docs/skills" className="hover:text-[var(--nb-fg)]">
              {locale === "vi" ? "Kỹ năng AI & MCP" : "AI Skills & MCP"}
            </Link>
            <Link to="/world" className="hover:text-[var(--nb-fg)]">
              {locale === "vi" ? "Thế giới Pixel" : "Pixel World"}
            </Link>
            <Link to="/img" className="hover:text-[var(--nb-fg)]">
              {locale === "vi" ? "Thư viện Ảnh động (Img)" : "Animated Pixel Gallery (Img)"}
            </Link>
            <Link to="/themes" className="hover:text-[var(--nb-fg)]">
              {t.nav.themeStudio}
            </Link>
            <Link to="/releases" className="inline-flex items-center gap-1.5 hover:text-[var(--nb-fg)]">
              <span>{locale === "vi" ? "Phiên bản / Nhật ký" : "Releases / Changelog"}</span>
              <span className="font-mono text-[10px] font-bold text-[var(--nb-accent)]">v0.15.0</span>
            </Link>
          </div>
        </div>

        <div className="space-y-2 text-xs">
          <div className="nb-font-display font-bold uppercase tracking-wider text-[var(--nb-fg)]">
            {t.footer.resources}
          </div>
          <div className="flex flex-col gap-1.5 text-[var(--nb-muted)]">
            <a href={assetUrl("/r/registry.json")} target="_blank" rel="noreferrer" className="hover:text-[var(--nb-fg)]">
              {t.footer.registryJson} (/r/registry.json)
            </a>
            <a href={assetUrl("/llms.txt")} target="_blank" rel="noreferrer" className="hover:text-[var(--nb-fg)]">
              {t.footer.llmsTxt} (/llms.txt)
            </a>
            <a
              href="https://github.com/trungtien-org/nibble-ui"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-[var(--nb-fg)]"
            >
              <GithubIcon size={13} />
              trungtien-org/nibble-ui
            </a>
          </div>
        </div>
      </div>

      <div className="border-t border-[var(--nb-border)]/30 px-4 py-4 text-center text-xs text-[var(--nb-muted)]">
        <span className="inline-flex items-center gap-1.5">
          <HeartIcon size={12} style={{ color: "var(--nb-accent)" }} />
          {t.footer.builtWith}
        </span>
      </div>
    </footer>
  );
}
