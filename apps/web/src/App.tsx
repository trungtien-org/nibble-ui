import * as React from "react";
import { Spinner } from "nibble-ui";
import { pageMetadata } from "./data/pages";
import { useI18n } from "./i18n";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { SearchModal } from "./components/SearchModal";
import { RouterProvider, useRouter } from "./lib/router";

const HomePage = React.lazy(() =>
  import("./pages/HomePage").then((m) => ({ default: m.HomePage })),
);
const DocsPage = React.lazy(() =>
  import("./pages/DocsPage").then((m) => ({ default: m.DocsPage })),
);
const CatalogPage = React.lazy(() =>
  import("./pages/CatalogPage").then((m) => ({ default: m.CatalogPage })),
);
const ComponentDetailPage = React.lazy(() =>
  import("./pages/ComponentDetailPage").then((m) => ({
    default: m.ComponentDetailPage,
  })),
);
const IconsPage = React.lazy(() =>
  import("./pages/IconsPage").then((m) => ({ default: m.IconsPage })),
);
const SkillsPage = React.lazy(() =>
  import("./pages/SkillsPage").then((m) => ({ default: m.SkillsPage })),
);
const TemplatesPage = React.lazy(() =>
  import("./pages/TemplatesPage").then((m) => ({ default: m.TemplatesPage })),
);
const WorldPage = React.lazy(() =>
  import("./pages/WorldPage").then((m) => ({ default: m.WorldPage })),
);
const ImgGalleryPage = React.lazy(() =>
  import("./pages/ImgGalleryPage").then((m) => ({ default: m.ImgGalleryPage })),
);
const ThemeStudioPage = React.lazy(() =>
  import("./pages/ThemeStudioPage").then((m) => ({ default: m.ThemeStudioPage })),
);
const ReleasesPage = React.lazy(() =>
  import("./pages/ReleasesPage").then((m) => ({ default: m.ReleasesPage })),
);
const NotFoundPage = React.lazy(() =>
  import("./pages/NotFoundPage").then((m) => ({ default: m.NotFoundPage })),
);

function PageLoader() {
  const { locale } = useI18n();
  const loading = locale === 'vi' ? 'Đang tải…' : 'Loading…';
  const [visible, setVisible] = React.useState(false);

  React.useEffect(() => {
    const timer = window.setTimeout(() => setVisible(true), 300);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="flex min-h-[45dvh] items-center justify-center p-10">
      {visible && (
        <div className="nb-surface flex items-center gap-3 px-5 py-3">
          <Spinner variant="blocks" size="md" label={loading} delayMs={0} />
          <span className="nb-font-mono text-xs font-bold uppercase tracking-wider text-[var(--nb-muted)]">
            {loading}
          </span>
        </div>
      )}
    </div>
  );
}

function AppShell() {
  const { route, pathname } = useRouter();
  const { locale } = useI18n();
  React.useEffect(() => {
    const { title, description, canonical } = pageMetadata(pathname, locale);
    document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', description);
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', title);
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', description);
    document.querySelector('meta[property="og:url"]')?.setAttribute('content', canonical);
    const link = document.querySelector('link[rel="canonical"]');
    if (canonical) link?.setAttribute('href', canonical);
    else link?.removeAttribute('href');
  }, [pathname, locale]);
  const [searchOpen, setSearchOpen] = React.useState(false);

  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const renderPage = () => {
    switch (route.page) {
      case "home":
        return <HomePage />;
      case "docs":
        return <DocsPage focusSection={route.section} />;
      case "components":
        return <CatalogPage key="components" mode="components" />;
      case "blocks":
        return <CatalogPage key="blocks" mode="blocks" />;
      case "icons":
        return <IconsPage />;
      case "skills":
        return <SkillsPage />;
      case "templates":
        return <TemplatesPage />;
      case "world":
        return <WorldPage />;
      case "img":
        return <ImgGalleryPage />;
      case "releases":
        return <ReleasesPage />;
      case "detail":
        return <ComponentDetailPage name={route.name} />;
      case "themes":
        return <ThemeStudioPage />;
      case "not-found":
      default:
        return <NotFoundPage />;
    }
  };

  return (
    <div className="flex min-h-svh min-h-dvh flex-col">
      <Header onOpenSearch={() => setSearchOpen(true)} />
      <div className="flex-1" data-page={route.page}>
        <React.Suspense fallback={<PageLoader />}>{renderPage()}</React.Suspense>
      </div>
      <Footer />
      <SearchModal open={searchOpen} onOpenChange={setSearchOpen} />
    </div>
  );
}

export function App() {
  return (
    <RouterProvider>
      <AppShell />
    </RouterProvider>
  );
}
