import * as React from "react";

export type RouteMatch =
  | { page: "home" }
  | { page: "docs" }
  | { page: "components" }
  | { page: "blocks" }
  | { page: "icons" }
  | { page: "skills" }
  | { page: "templates" }
  | { page: "world" }
  | { page: "releases" }
  | { page: "detail"; name: string }
  | { page: "themes" }
  | { page: "not-found"; path: string };

function getBasePrefix(): string {
  const raw = import.meta.env.BASE_URL || "/";
  if (raw === "/" || raw === "./") return "";
  return raw.replace(/\/+$/, "");
}

function normalizePath(pathname: string): string {
  if (!pathname) return "/";
  const cleaned = pathname.replace(/\/+$/, "");
  return cleaned === "" ? "/" : cleaned;
}

export function stripBase(pathname: string): string {
  const base = getBasePrefix();
  const normalized = normalizePath(pathname);
  if (!base) return normalized;
  if (normalized === base) return "/";
  if (normalized.startsWith(`${base}/`)) {
    return normalizePath(normalized.slice(base.length));
  }
  return normalized;
}

export function withBase(path: string): string {
  const base = getBasePrefix();
  const normalized = path.startsWith("/") ? path : `/${path}`;
  if (!base) return normalized;
  return normalized === "/" ? `${base}/` : `${base}${normalized}`;
}

export function assetUrl(path: string): string {
  return withBase(path);
}

export function matchRoute(pathname: string): RouteMatch {
  const path = normalizePath(pathname);
  if (path === "/") return { page: "home" };
  if (path === "/docs") return { page: "docs" };
  if (path === "/docs/components") return { page: "components" };
  if (path === "/docs/blocks") return { page: "blocks" };
  if (path === "/docs/icons") return { page: "icons" };
  if (path === "/skills" || path === "/docs/skills") return { page: "skills" };
  if (path === "/templates") return { page: "templates" };
  if (path === "/world") return { page: "world" };
  if (path === "/releases" || path === "/changelog") return { page: "releases" };
  if (path === "/themes") return { page: "themes" };

  if (path.startsWith("/docs/components/")) {
    const name = path.slice("/docs/components/".length);
    if (/^[a-z0-9-]+$/.test(name)) {
      return { page: "detail", name };
    }
  }

  return { page: "not-found", path };
}

interface RouterContextValue {
  pathname: string;
  route: RouteMatch;
  navigate: (to: string, options?: { replace?: boolean }) => void;
}

const RouterContext = React.createContext<RouterContextValue>({
  pathname: "/",
  route: { page: "home" },
  navigate: () => {},
});

export function RouterProvider({ children }: { children: React.ReactNode }) {
  const [pathname, setPathname] = React.useState<string>(() =>
    typeof window !== "undefined" ? stripBase(window.location.pathname) : "/",
  );

  React.useEffect(() => {
    const onPopState = () => {
      setPathname(stripBase(window.location.pathname));
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const navigate = React.useCallback(
    (to: string, options?: { replace?: boolean }) => {
      const [rawPath = "/", hash = ""] = to.split("#");
      const nextPath = normalizePath(rawPath || "/");
      const browserPath = withBase(nextPath);
      const fullTarget = hash ? `${browserPath}#${hash}` : browserPath;

      if (typeof window !== "undefined") {
        const current = normalizePath(window.location.pathname);
        if (current !== normalizePath(browserPath) || window.location.hash !== (hash ? `#${hash}` : "")) {
          if (options?.replace) {
            window.history.replaceState({}, "", fullTarget);
          } else {
            window.history.pushState({}, "", fullTarget);
          }
        }
      }

      setPathname(nextPath);

      if (typeof window !== "undefined") {
        if (hash) {
          window.requestAnimationFrame(() => {
            const target = document.getElementById(hash);
            if (target) target.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
          });
        } else {
          window.scrollTo({ top: 0, behavior: "auto" });
        }
      }
    },
    [],
  );

  const route = React.useMemo(() => matchRoute(pathname), [pathname]);
  const value = React.useMemo(
    () => ({ pathname, route, navigate }),
    [pathname, route, navigate],
  );

  return (
    <RouterContext.Provider value={value}>{children}</RouterContext.Provider>
  );
}

export function useRouter() {
  return React.useContext(RouterContext);
}

export interface LinkProps
  extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  to: string;
  replace?: boolean;
}

export function Link({ to, replace, onClick, target, ...props }: LinkProps) {
  const { navigate } = useRouter();

  const handleClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (event.defaultPrevented) return;
    if (target && target !== "_self") return;
    if (event.button !== 0) return;
    if (event.metaKey || event.altKey || event.ctrlKey || event.shiftKey) return;
    if (/^(https?:|mailto:|tel:)/.test(to)) return;

    event.preventDefault();
    navigate(to, { replace });
  };

  const resolvedHref = /^(https?:|mailto:|tel:|#)/.test(to) ? to : withBase(to);
  return <a href={resolvedHref} target={target} onClick={handleClick} {...props} />;
}
