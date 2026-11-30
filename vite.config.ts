import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  nitro: {
    preset: "vercel",
  },
  tanstackStart: {
    server: { entry: "server" },
  },
  vite: {
    plugins: [
      ...VitePWA({
        strategies: "injectManifest",
        swSrc: "public/sw.js",
        swDest: "sw.js",
        injectManifest: {
          injectionPoint: undefined,
        },
        manifest: {
          name: "Kignit — Ethiopian Kignit Detector",
          short_name: "Kignit",
          description:
            "Detect the ቅኝት (kignit) of Ethiopian kirar and begena mezmurs by listening or uploading audio.",
          theme_color: "#d8cfbc",
          background_color: "#d8cfbc",
          display: "standalone",
          orientation: "portrait",
          start_url: "/",
          icons: [
            {
              src: "icons/icon-192.svg",
              sizes: "192x192",
              type: "image/svg+xml",
            },
            {
              src: "icons/icon-512.svg",
              sizes: "512x512",
              type: "image/svg+xml",
            },
            {
              src: "icons/icon-512.svg",
              sizes: "512x512",
              type: "image/svg+xml",
              purpose: "maskable",
            },
          ],
        },
      }),
    ],
  },
});
