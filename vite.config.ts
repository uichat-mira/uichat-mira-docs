import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";
import { folio } from "@uichat-mira/folio/vite";
import { folioStaticBuild } from "./folio-static";
import { blogTaxonomyCheck } from "./scripts/blog-taxonomy-check";
import { seo as seoConfig, siteUrl } from "./src/site.config";

import { organization } from "./src/portal/catalog";

export default defineConfig(({ mode }) => {
  // Cloudflare Pages injects CF_PAGES=1. Treat it as a root deployment even if
  // an external build setting accidentally invokes the github-pages mode.
  // GitHub Actions does not set CF_PAGES, so the repository base remains intact.
  const isCloudflarePages = process.env.CF_PAGES === "1";
  const isGitHubPagesBuild = mode === "github-pages" && !isCloudflarePages;
  const base = isGitHubPagesBuild ? "/uichat-mira-docs/" : "/";

  return {
    // The hook imports virtual:pwa-register/react. Only Vite's plugin
    // pipeline resolves that virtual module, not esbuild's pre-bundler.
    optimizeDeps: { exclude: ["@uichat-mira/folio/pwa/react"] },
    server: {
      port: 5174,
    },
    plugins: [
      folio({
        contentDir: "src/pages",
        config: {
          title: "UIChat Mira",
          description: organization.description,
          siteUrl,
        },
        staticRoutes: seoConfig.enabled ? folioStaticBuild : false,
        exclude: (sourcePath) => /(^|\/)README\.md$/i.test(sourcePath),
        route: (_sourcePath, doc) => doc.path || "/",
      }),
      blogTaxonomyCheck(),
      react(),
      tailwindcss(),
      VitePWA({
        // Auto-update prevents a stale service worker from keeping an old HTML
        // shell that points at hashed assets removed by a newer deployment.
        registerType: "autoUpdate",
        includeAssets: [
          "favicon-32x32.png",
          "apple-touch-icon.png",
          "pwa-icon-192.png",
          "pwa-icon-512.png",
          "pwa-maskable-512.png",
          // The cached portal should still have its wordmark, illustrations
          // and project icons when a visitor opens it without a connection.
          "images/portal/*.webp",
          "images/ecosystem/*",
        ],
        manifest: {
          name: "UIChat Mira",
          short_name: "Mira",
          description: organization.description,
          lang: "zh-CN",
          start_url: "./",
          scope: "./",
          display: "standalone",
          theme_color: "#cc785c",
          background_color: "#faf9f5",
          icons: [
            {
              src: "pwa-icon-192.png",
              sizes: "192x192",
              type: "image/png",
              purpose: "any",
            },
            {
              src: "pwa-icon-512.png",
              sizes: "512x512",
              type: "image/png",
              purpose: "any",
            },
            {
              src: "pwa-maskable-512.png",
              sizes: "512x512",
              type: "image/png",
              purpose: "maskable",
            },
          ],
        },
        workbox: {
          maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
          cleanupOutdatedCaches: true,
          // Blog filters and return pages only affect the client-side view.
          ignoreURLParametersMatching: [/^utm_/, /^fbclid$/, /^category$/, /^archivePage$/],
          // Keep cached pages, but let missing URLs reach the server's real 404.
          navigateFallback: undefined,
          // Folio header links can omit the trailing slash. Keep normal
          // server redirects online. Offline, only redirect a bookmark if
          // its directory index actually exists in the installed cache.
          runtimeCaching: [{
            urlPattern: ({ request, url, sameOrigin }) =>
              sameOrigin && request.mode === "navigate" && /\/[^/.]+$/.test(url.pathname),
            handler: async ({ request, url }) => {
              try {
                return await fetch(request);
              } catch (error) {
                const directory = new URL(url.href);
                directory.pathname += "/";
                const index = new URL("index.html", directory);
                if (!await caches.match(index.href, { ignoreSearch: true })) throw error;
                return Response.redirect(directory.href, 302);
              }
            },
          }],
        },
      }),
    ],
    base,
  };
});
