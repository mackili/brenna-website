## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)

## Project: Dom na Stoku (Brenna)

Static one-page Astro site for a family holiday house, deployed to GitHub Pages. Design source: the "Dom na Stoku" Claude design canvas ("Na końcu doliny" page: design system, home in winter/summer x day/night, ridge). Site language is Polish; write all visitor-facing copy in Polish, in the voice of the design system: "we", short, honest, concrete ("Stok obok nas jest nieczynny" beats "bliskość tras narciarskich"). No marketing superlatives.

### Hard rules

- No tracking. No analytics, cookies, third-party scripts, embeds, or CDN requests (fonts are self-hosted by `astro.config.mjs` `fonts`). The only browser storage is `localStorage` keys `season` and `mode` (the visitor's theme choice). Do not add more.
- All visitor-facing text, links, numbers and images live in content collections, never hard-coded in components or pages.
- No single-use UI. If a piece of UI is needed, make it a generic, data-driven component in `src/components/` and reuse it; do not write one-off markup in `src/pages/index.astro`.
- Use Astro `<Image>` (through `Photo.astro`) for every photo.
- Icons: `@lucide/astro` only, through `Icon.astro`. Content files store the PascalCase Lucide name (`"MoonStar"`, `"Wifi"`); browse https://lucide.dev/icons. Never hand-draw or inline SVG icons. (Lucide has no swing or fireplace icon, so `Sprout` and `Flame` stand in.) The logo and ridge are illustrations, not icons.
- Styling: Tailwind CSS v4 utility classes only. No custom CSS and no `<style>` blocks; `src/styles/global.css` holds just the Tailwind import, the theme colour tokens and the focus ring. Write full class names (Tailwind cannot see dynamically built ones; use lookup objects as in `Button.astro`). Use the colour tokens (`bg-sky`, `bg-surface`, `bg-sunken`, `bg-near`, `text-ink`, `text-copy`, `text-muted`, `border-line`, `bg-primary`, `text-on-primary`, `fill-ridge-*`), never raw hex. Values live in the `themes` collection. Keep text at 4.5:1 contrast in all four themes.
- Theme-dependent visibility uses `in-data-[theme=winter-day]:` style variants on `<html data-theme>` (see `Photo.astro`, `Eyebrow.astro`).
- Formatting: Prettier with the Astro and Tailwind plugins (`bun fmt`). Husky runs it on every commit; do not bypass the hook.

### Content: where to edit what

All content is in `src/content/*.json`, validated by `src/content.config.ts` (the build fails with a clear message on a mistake). List files keep the order of the entries in the file. Entries need a unique `id`.

| File                  | Collection      | What it controls                                                                                                                                                                                                    |
| --------------------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `contact.json`        | `contact`       | Phone, e-mail, address. **To be filled in by the owner.** `[TELEFON]`, `[E-MAIL]`, `[ADRES]` are placeholders; `tel:` and `mailto:` links are built from them.                                                      |
| `site.json`           | `site`          | Page title and description, nav links (`href` = section id), header "call" label, footer label, theme-switcher labels.                                                                                              |
| `sections.json`       | `sections`      | Texts and buttons of the hero, "Co jest za furtką", "Praktycznie i szczerze" and the contact block. In `eyebrow`, `{season}` becomes "zima" or "lato" to match the active theme. Button `href` is an anchor or URL. |
| `facts.json`          | `facts`         | The dark band under the hero (icon + text).                                                                                                                                                                         |
| `audiences.json`      | `audiences`     | The two large cards (remote workers, families). `anchor` is the section id used by the nav.                                                                                                                         |
| `activities.json`     | `activities`    | The six outlined cards under "Co jest za furtką".                                                                                                                                                                   |
| `practical-info.json` | `practicalInfo` | Label/value rows in "Praktycznie i szczerze".                                                                                                                                                                       |
| `gallery.json`        | `gallery`       | Photos in the gallery strip, by photo id.                                                                                                                                                                           |
| `photos.json`         | `photos`        | Every photo: `id`, `image` (file in `src/assets/photos/`), Polish `alt` text (required, describe what is shown).                                                                                                    |
| `themes.json`         | `themes`        | Colours of the four themes `winter-day`, `winter-night`, `summer-day`, `summer-night`, including the ridge illustration. Keep the id as `<season>-<mode>`.                                                          |
| `ridge.json`          | `ridge`         | Mountain names and heights on the ridge illustration. `x`, `labelY`, `stem` are label positions inside the 1440x240 drawing; change them only together with the drawing in `Ridge.astro`.                           |

Remaining `[X]`, `[TAK / NIE]` and similar bracketed text in the JSON files are placeholders for facts the owner must supply. Never invent them (speeds, distances, capacities, prices); leave the placeholder.

Recipes:

- **Add a photo**: copy the file into `src/assets/photos/` (JPEG, ideally at least 1600 px wide), add an entry to `photos.json` with `alt`, then reference its id from `gallery.json`, `audiences.json` or `sections.json`.
- **Themed photo**: a `photo` field is either one photo id, or an object with an id for each of the four theme ids (see the hero in `sections.json`). Missing a theme fails the build.
- **Add a card / row / fact**: add an entry to the matching list file. For `icon`, use a Lucide icon name in PascalCase; an unknown name fails the build.
- **Add a section**: add a content collection (schema in `content.config.ts`, data in `src/content/`), then compose existing components (`Section`, `TextBlock`, `Card`, `Grid`, `Split`, `Stack`, `IconList`, `DefinitionList`, `Photo`, `Button`) in `src/pages/index.astro`. Only create a new component if no existing one fits, and make it generic.

### Themes

Four themes = season (`winter` | `summer`) x mode (`day` | `night`). `BaseLayout.astro` picks one before first paint (saved choice, else Nov-Mar = winter and the system dark-mode setting = night) and sets `data-season`, `data-mode`, `data-theme` on `<html>`. The footer toggles (`ToggleGroup.astro`) change them. The no-JavaScript fallback is `winter-day` (`DEFAULT_THEME` in `src/lib/content.ts`).

### Components (`src/components/`)

`Section` (band + container), `Grid` (auto-fit columns), `Stack`, `Split` (two columns, stacks on mobile), `TextBlock` (eyebrow, title, text, buttons), `Card` (surface or outline), `IconList`, `DefinitionList`, `Photo` (frame + `<Image>`, themed or fixed), `Ridge` (signature illustration, used under the hero and above the footer), `Button`, `Icon`, `Eyebrow`, `ToggleGroup`, `SiteHeader`, `SiteFooter`.

### Deployment

`.github/workflows/deploy.yml` builds with Bun and publishes `dist/` to GitHub Pages on every push to `main`. In the repository settings set Pages > Source to "GitHub Actions". `astro.config.mjs` reads `SITE` and `BASE_PATH` from the workflow, so the same build works on `https://<user>.github.io/<repo>/` and on a custom domain. For a custom domain add `public/CNAME` with the domain and set it in the Pages settings.

Before finishing any change: run `bun fmt` and `bun run build` (it type-checks content) and look at the page in all four themes at desktop and phone width.
