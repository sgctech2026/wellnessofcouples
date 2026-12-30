import { defineConfig } from "@lovable.dev/vite-tanstack-config";

const isVercel = process.env.VERCEL === "1" || process.env.VERCEL === "true";
const isNetlify = process.env.NETLIFY === "1" || process.env.NETLIFY === "true";
const isLovableSandbox = process.env.LOVABLE_SANDBOX === "1" || !!process.env.DEV_SERVER__PROJECT_PATH;

const isStaticHost = (isVercel || isNetlify) && !isLovableSandbox;

// The gummies site (public/gummies) is its own small app: in the local preview, send its pages
// (/gummies, /gummies/shop, ...) to its index.html. Live, vercel.json and _redirects do the same.
const gummiesSite = {
  name: "gummies-site",
  apply: "serve" as const,
  configureServer(server: { middlewares: { use: (fn: (req: { url?: string }, res: unknown, next: () => void) => void) => void } }) {
    server.middlewares.use((req, _res, next) => {
      const path = (req.url || "").split("?")[0];
      if (/^\/gummies(\/|$)/.test(path) && !path.startsWith("/gummies/assets/") && !/\.[a-z0-9]+$/i.test(path)) {
        req.url = "/gummies/index.html";
      }
      next();
    });
  },
};

export default defineConfig({
  plugins: [gummiesSite],
  // Disable Nitro for static SPA hosts so it doesn't collide with the
  // TanStack Start SPA shell prerender (which expects dist/server/server.js).
  ...(isStaticHost ? { nitro: false } : {}),
  tanstackStart: {
    // SPA/static shell mode is required for static hosting deployments.
    // Keep SSR enabled inside the Lovable sandbox so the live preview works.
    spa: {
      enabled: isStaticHost,
      // Emit the shell as index.html (default is /_shell) so static hosts
      // like Netlify serve it as the app entry point.
      ...(isStaticHost ? { prerender: { outputPath: "/index" } } : {}),
    },
  },
});
