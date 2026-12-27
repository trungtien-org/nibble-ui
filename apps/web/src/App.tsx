import * as React from "react";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { SearchModal } from "./components/SearchModal";
import { RouterProvider, useRouter } from "./lib/router";
import { CatalogPage } from "./pages/CatalogPage";
import { ComponentDetailPage } from "./pages/ComponentDetailPage";
import { DocsPage } from "./pages/DocsPage";
import { HomePage } from "./pages/HomePage";
import { IconsPage } from "./pages/IconsPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { ThemeStudioPage } from "./pages/ThemeStudioPage";

function AppShell() {
  const { route } = useRouter();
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
        return <HomePage onOpenSearch={() => setSearchOpen(true)} />;
      case "docs":
        return <DocsPage />;
      case "components":
        return <CatalogPage mode="components" />;
      case "blocks":
        return <CatalogPage mode="blocks" />;
      case "icons":
        return <IconsPage />;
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
    <div className="flex min-h-screen flex-col">
      <Header onOpenSearch={() => setSearchOpen(true)} />
      <div className="flex-1">{renderPage()}</div>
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
