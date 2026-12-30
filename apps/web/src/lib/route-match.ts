export type RouteMatch =
  | { page: "home" }
  | { page: "docs"; section?: string }
  | { page: "components" }
  | { page: "blocks" }
  | { page: "icons" }
  | { page: "skills" }
  | { page: "templates" }
  | { page: "world" }
  | { page: "img" }
  | { page: "releases" }
  | { page: "detail"; name: string }
  | { page: "themes" }
  | { page: "not-found"; path: string };

export const ROUTE_ALIASES: Record<string, string> = {
  "/changelog": "/releases",
  "/docs/skills": "/skills",
  "/docs/components/nibble-provider": "/docs",
  "/docs/components/pixel-icons": "/docs/icons",
};

export function normalizeBasePrefix(rawBase = "/"): string {
  if (!rawBase || rawBase === "/" || rawBase === "./") return "";
  return rawBase.replace(/\/+$/, "");
}

export function normalizePath(pathname: string): string {
  if (!pathname) return "/";
  const pathOnly = pathname.split(/[?#]/, 1)[0] ?? "/";
  const cleaned = pathOnly.replace(/\/+$/, "");
  return cleaned === "" ? "/" : cleaned;
}

export function canonicalRoutePath(pathname: string): string {
  const path = normalizePath(pathname);
  return ROUTE_ALIASES[path] ?? path;
}

export function parseTarget(to: string): {
  pathname: string;
  search: string;
  hash: string;
} {
  const hashIdx = to.indexOf("#");
  const withoutHash = hashIdx >= 0 ? to.slice(0, hashIdx) : to;
  const hash = hashIdx >= 0 ? to.slice(hashIdx + 1) : "";
  const queryIdx = withoutHash.indexOf("?");
  const rawPath = queryIdx >= 0 ? withoutHash.slice(0, queryIdx) : withoutHash;
  const search = queryIdx >= 0 ? withoutHash.slice(queryIdx) : "";
  return {
    pathname: normalizePath(rawPath || "/"),
    search,
    hash,
  };
}

export function stripBaseFromPath(pathname: string, rawBase = "/"): string {
  const base = normalizeBasePrefix(rawBase);
  const normalized = normalizePath(pathname);
  if (!base) return normalized;
  if (normalized === base) return "/";
  if (normalized.startsWith(`${base}/`)) {
    return normalizePath(normalized.slice(base.length));
  }
  return normalized;
}

export function withBasePath(path: string, rawBase = "/"): string {
  const base = normalizeBasePrefix(rawBase);
  const normalized = path.startsWith("/") ? path : `/${path}`;
  if (!base) return normalized;
  return normalized === "/" ? `${base}/` : `${base}${normalized}`;
}

export function matchRoute(pathname: string): RouteMatch {
  const path = normalizePath(pathname);
  if (path === "/") return { page: "home" };
  if (path === "/docs") return { page: "docs" };
  if (path === "/docs/components/nibble-provider") {
    return { page: "docs", section: "nibble-provider" };
  }
  if (path === "/docs/components/pixel-icons") return { page: "icons" };
  if (path === "/docs/components") return { page: "components" };
  if (path === "/docs/blocks") return { page: "blocks" };
  if (path === "/docs/icons") return { page: "icons" };
  if (path === "/skills" || path === "/docs/skills") return { page: "skills" };
  if (path === "/templates") return { page: "templates" };
  if (path === "/world") return { page: "world" };
  if (path === "/img") return { page: "img" };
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
