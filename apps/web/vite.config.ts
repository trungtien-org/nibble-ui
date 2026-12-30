import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig, type Plugin } from "vite";
import { pageMetadata, publicPaths } from "./src/data/pages";

// Run after Vite has resolved all asset URLs, including the Pages base.
function staticPages(): Plugin {
  const escape = (text: string) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
  return {
    name: 'nibble-static-pages', apply: 'build', enforce: 'post',
    generateBundle(_, bundle) {
      const entry = bundle['index.html'];
      if (entry?.type !== 'asset') this.error('Missing index.html');
      const shell = String(entry.source);
      const urls = new Set<string>();
      for (const route of publicPaths) {
        const { title, description, canonical } = pageMetadata(route);
        urls.add(canonical);
        const source = shell.replace(/<title>.*?<\/title>/, () => `<title>${escape(title)}</title>
    <link rel="canonical" href="${canonical}">
    <meta property="og:url" content="${canonical}">
    <meta property="og:title" content="${escape(title)}">
    <meta property="og:description" content="${escape(description)}">`)
          .replace(/<meta\s+name="description"[^>]*>/, () => `<meta name="description" content="${escape(description)}">`);
        if (route === '/') entry.source = source;
        else this.emitFile({ type: 'asset', fileName: `${route.slice(1)}/index.html`, source });
      }
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source:
        `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${[...urls].map(url => `<url><loc>${url}</loc></url>`).join('')}</urlset>` });
    },
  };
}
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const base = process.env.VITE_BASE_PATH || "/";

export default defineConfig({
  base,
  plugins: [react(), tailwindcss(), staticPages()],
  resolve: {
    alias: {
      "nibble-ui/icons": path.resolve(__dirname, "../../packages/ui/src/icons/index.ts"),
      "nibble-ui": path.resolve(__dirname, "../../packages/ui/src/index.ts"),
    },
  },
  server: {
    port: 5173,
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules/react-dom") || id.includes("node_modules/react/")) {
            return "react-vendor";
          }
          if (id.includes("node_modules/@base-ui")) {
            return "base-ui";
          }
          if (id.includes("/packages/ui/src/icons/")) {
            return "nibble-icons";
          }
          if (
            id.includes("/packages/ui/src/lib/pixel-stamps") ||
            id.includes("/packages/ui/src/blocks/pixel-stamp")
          ) {
            return "nibble-stamps";
          }
          if (id.includes("/packages/ui/src/blocks/pixel-scene-composer")) {
            return "nibble-composer";
          }
          if (id.includes("/packages/ui/src/blocks/pixel-living-card")) {
            return "nibble-living";
          }
          if (id.includes("/packages/ui/src/blocks/pixel-scenic-footer")) {
            return "nibble-scenic";
          }
          if (
            id.includes("/packages/ui/src/blocks/pixel-sprite-editor") ||
            id.includes("/packages/ui/src/blocks/pixel-sound-studio") ||
            id.includes("/packages/ui/src/blocks/pixel-focus-timer")
          ) {
            return "nibble-creative";
          }
          if (
            id.includes("/packages/ui/src/blocks/pixel-tilemap-editor") ||
            id.includes("/packages/ui/src/blocks/pixel-sprite-turntable")
          ) {
            return "nibble-phase13-gamedev";
          }
          if (
            id.includes("/packages/ui/src/blocks/pixel-skill-tree") ||
            id.includes("/packages/ui/src/blocks/pixel-quest-log") ||
            id.includes("/packages/ui/src/blocks/pixel-leaderboard") ||
            id.includes("/packages/ui/src/blocks/pixel-save-slots") ||
            id.includes("/packages/ui/src/blocks/pixel-arcade-404")
          ) {
            return "nibble-phase13-rpg";
          }
          if (
            id.includes("/packages/ui/src/blocks/pixel-pricing-table") ||
            id.includes("/packages/ui/src/blocks/pixel-auth-card") ||
            id.includes("/packages/ui/src/blocks/pixel-marketing-showcase")
          ) {
            return "nibble-phase13-saas";
          }
          if (id.includes("/packages/ui/src/blocks/pixel-palette-picker") ||
              id.includes("/packages/ui/src/blocks/pixel-export-panel") ||
              id.includes("/packages/ui/src/blocks/pixel-project-checklist") ||
              id.includes("/packages/ui/src/blocks/pixel-prompt-library")) {
            return "nibble-phase12-studio";
          }
          if (id.includes("/packages/ui/src/blocks/pixel-speech-bubble") ||
              id.includes("/packages/ui/src/blocks/pixel-questionnaire") ||
              id.includes("/packages/ui/src/blocks/pixel-execution-trace") ||
              id.includes("/packages/ui/src/blocks/pixel-full-chat")) {
            return "nibble-phase12-chat";
          }
          if (id.includes("/packages/ui/src/components/resizable") ||
              id.includes("/packages/ui/src/components/carousel") ||
              id.includes("/packages/ui/src/components/drawer") ||
              id.includes("/packages/ui/src/components/hover-card") ||
              id.includes("/packages/ui/src/components/scroll-area") ||
              id.includes("/packages/ui/src/components/collapsible") ||
              id.includes("/packages/ui/src/components/input-group") ||
              id.includes("/packages/ui/src/components/layout-primitives")) {
            return "nibble-phase12-ui";
          }
          if (
            id.includes("/packages/ui/src/blocks/pixel-vfx") ||
            id.includes("/packages/ui/src/blocks/pixel-isometric") ||
            id.includes("/packages/ui/src/blocks/pixel-paintings")
          ) {
            return "nibble-phase6-art";
          }
          if (
            id.includes("/packages/ui/src/blocks/pixel-flora") ||
            id.includes("/packages/ui/src/blocks/pixel-scene") ||
            id.includes("/packages/ui/src/blocks/pixel-character") ||
            id.includes("/packages/ui/src/blocks/pixel-world") ||
            id.includes("/packages/ui/src/blocks/pixel-weather")
          ) {
            return "nibble-world";
          }
          if (id.includes("/packages/ui/src/blocks/template-")) {
            return "nibble-templates";
          }
          if (id.includes("/packages/ui/src/blocks/")) {
            return "nibble-blocks";
          }
          if (id.includes("/packages/ui/src/components/")) {
            return "nibble-components";
          }
          if (id.includes("/packages/ui/src/")) {
            return "nibble-core";
          }
          return undefined;
        },
      },
    },
  },
});
