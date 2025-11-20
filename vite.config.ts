import path from "path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
    plugins: [
        react(),
        VitePWA({
            registerType: "autoUpdate",
            includeAssets: [
                "vite.svg",
                "bg.jpg",
                "wood.png",
                "bubble-pop.mp3",
                "click.mp3",
            ],
            manifest: {
                name: "Wordomia - Massive Online Word Search",
                short_name: "Wordomia",
                description:
                    "Explore a massive online word search game where you can find words on an infinite grid",
                theme_color: "#1b1b1b",
                background_color: "#1b1b1b",
                display: "standalone",
                orientation: "portrait",
                scope: "/",
                start_url: "/",
                icons: [
                    {
                        src: "pwa-64x64.png",
                        sizes: "64x64",
                        type: "image/png",
                    },
                    {
                        src: "pwa-192x192.png",
                        sizes: "192x192",
                        type: "image/png",
                    },
                    {
                        src: "pwa-512x512.png",
                        sizes: "512x512",
                        type: "image/png",
                        purpose: "any",
                    },
                    {
                        src: "maskable-icon-512x512.png",
                        sizes: "512x512",
                        type: "image/png",
                        purpose: "maskable",
                    },
                ],
                screenshots: [
                    {
                        src: "screenshot-mobile-1.png",
                        sizes: "540x720",
                        type: "image/png",
                        label: "Wordomia game view on mobile",
                    },
                    {
                        src: "screenshot-mobile-2.png",
                        sizes: "540x720",
                        type: "image/png",
                        label: "Word discovery on mobile",
                    },
                    {
                        src: "screenshot-desktop-1.png",
                        sizes: "1280x720",
                        type: "image/png",
                        form_factor: "wide",
                        label: "Wordomia game view on desktop",
                    },
                    {
                        src: "screenshot-desktop-2.png",
                        sizes: "1280x720",
                        type: "image/png",
                        form_factor: "wide",
                        label: "Multiplayer word search on desktop",
                    },
                ],
            },
            workbox: {
                globPatterns: ["**/*.{js,css,html,ico,png,svg,jpg,mp3}"],
                runtimeCaching: [
                    {
                        urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
                        handler: "CacheFirst",
                        options: {
                            cacheName: "google-fonts-cache",
                            expiration: {
                                maxEntries: 10,
                                maxAgeSeconds: 60 * 60 * 24 * 365, // 1 year
                            },
                            cacheableResponse: {
                                statuses: [0, 200],
                            },
                        },
                    },
                    {
                        urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
                        handler: "CacheFirst",
                        options: {
                            cacheName: "gstatic-fonts-cache",
                            expiration: {
                                maxEntries: 10,
                                maxAgeSeconds: 60 * 60 * 24 * 365, // 1 year
                            },
                            cacheableResponse: {
                                statuses: [0, 200],
                            },
                        },
                    },
                ],
            },
            devOptions: {
                enabled: true,
            },
        }),
    ],
    resolve: {
        alias: {
            "@": path.resolve(__dirname, "./src"),
        },
    },
});
