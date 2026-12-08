// @ts-check
import { defineConfig, fontProviders } from "astro/config";

import tailwindcss from "@tailwindcss/vite";

import sitemap from "@astrojs/sitemap";

// Deployed to GitHub Pages. The workflow passes SITE and BASE_PATH (see .github/workflows/deploy.yml);
// locally and on a custom domain the defaults apply.
export default defineConfig({
    site: process.env.SITE ?? "https://domnastoku.pl",
    base: process.env.BASE_PATH ?? "/",
    trailingSlash: "ignore",

    // Fonts are downloaded at build time and served from this site, so visitors never contact a font CDN.
    fonts: [
        {
            provider: fontProviders.fontsource(),
            name: "Schibsted Grotesk",
            cssVariable: "--font-schibsted",
            weights: [400, 500, 600, 700],
            styles: ["normal"],
            subsets: ["latin", "latin-ext"],
            fallbacks: ["system-ui", "sans-serif"],
        },
    ],

    vite: {
        plugins: [tailwindcss()],
    },

    integrations: [sitemap()],
});
