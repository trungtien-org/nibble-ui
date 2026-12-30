import * as React from "react";
import {
  ROUTE_ALIASES,
  type RouteMatch,
  canonicalRoutePath,
  matchRoute,
  normalizePath,
  parseTarget,
  stripBaseFromPath,
  withBasePath,
} from "./route-match";

export { ROUTE_ALIASES, canonicalRoutePath, matchRoute, type RouteMatch };

function getRawBase(): string {
  return import.meta.env?.BASE_URL || "/";
}

export function stripBase(pathname: string): string {
  return stripBaseFromPath(pathname, getRawBase());
}

export function withBase(path: string): string {
  return withBasePath(path, getRawBase());
}

export function assetUrl(path: string): string {
  return withBase(path);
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
      const { pathname: nextPath, search, hash } = parseTarget(to);
      const browserPath = withBase(nextPath);
      const nextHash = hash ? `#${hash}` : "";
      const fullTarget = `${browserPath}${search}${nextHash}`;

      if (typeof window !== "undefined") {
        const current = normalizePath(window.location.pathname);
        if (
          current !== normalizePath(browserPath) ||
          window.location.search !== search ||
          window.location.hash !== nextHash
        ) {
          if (options?.replace) {
            window.history.replaceState({}, "", fullTarget);
          } else {
            window.history.pushState({}, "", fullTarget);
          }
        }
      }

      setPathname(nextPath);

      if (typeof window !== "undefined") {
        const matched = matchRoute(nextPath);
        if (hash) {
          window.requestAnimationFrame(() => {
            const target = document.getElementById(hash);
            if (target) {
              target.scrollIntoView({
                behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
                  ? "auto"
                  : "smooth",
              });
            }
          });
        } else if (matched.page === "docs" && matched.section) {
          window.requestAnimationFrame(() => {
            const target = document.getElementById(matched.section!);
            if (target) target.scrollIntoView({ behavior: "auto", block: "start" });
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
