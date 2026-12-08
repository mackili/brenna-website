import { defineCollection, reference } from "astro:content";
import { file } from "astro/loaders";
import { z } from "astro/zod";

/*
 * All site content lives in src/content/*.json and is validated here. See AGENTS.md for the editing guide.
 * List collections keep the order of the entries in the file. Single-entry collections are objects with one key.
 */

/** Lucide icon name in PascalCase (https://lucide.dev/icons). Checked when the icon is rendered. */
const icon = z
    .string()
    .regex(
        /^[A-Z][A-Za-z0-9]*$/,
        "Use a PascalCase Lucide icon name, e.g. MoonStar",
    );

/** List collections: the loader numbers entries by their position in the file, so editors never manage an order field. */
const ordered = (path: string) =>
    file(path, {
        parser: (text) =>
            (JSON.parse(text) as object[]).map((entry, order) => ({
                ...entry,
                order,
            })),
    });
const order = z.number();
const hex = z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/, "Use a 6-digit hex colour, e.g. #2F5A4C");

/** A photo slot: one photo id for every theme, or a { "<season>-<mode>": photo id } map for a themed photo. */
const photoSlot = z.union([
    reference("photos"),
    z.record(z.string(), reference("photos")),
]);

const action = z.object({
    label: z.string(),
    href: z.string(),
    variant: z.enum(["primary", "outline"]).default("primary"),
});

const site = defineCollection({
    loader: file("src/content/site.json"),
    schema: z.object({
        lang: z.string(),
        brand: z.string(),
        domain: z.string(),
        title: z.string(),
        description: z.string(),
        nav: z.array(z.object({ label: z.string(), href: z.string() })),
        callLabel: z.string(),
        footerLabel: z.string(),
        themeSwitcher: z.object({
            label: z.string(),
            seasons: z.array(
                z.object({
                    value: z.enum(["winter", "summer"]),
                    label: z.string(),
                }),
            ),
            modes: z.array(
                z.object({
                    value: z.enum(["day", "night"]),
                    label: z.string(),
                    icon,
                }),
            ),
        }),
    }),
});

const contact = defineCollection({
    loader: file("src/content/contact.json"),
    schema: z.object({
        phone: z.string(),
        email: z.string(),
        address: z.string(),
    }),
});

const themes = defineCollection({
    loader: file("src/content/themes.json"),
    schema: z.object({
        season: z.enum(["winter", "summer"]),
        mode: z.enum(["day", "night"]),
        seasonLabel: z.string(),
        colors: z.object({
            sky: hex,
            bg: hex,
            surface: hex,
            sunken: hex,
            ink: hex,
            text: hex,
            muted: hex,
            line: hex,
            primary: hex,
            onPrimary: hex,
            near: hex,
        }),
        ridge: z.object({
            far: hex,
            mid: hex,
            near: hex,
            lamp: hex,
            label: hex,
            star: hex,
            stars: z.number().min(0).max(1),
        }),
    }),
});

const photos = defineCollection({
    loader: file("src/content/photos.json"),
    schema: ({ image }) => z.object({ image: image(), alt: z.string() }),
});

const ridge = defineCollection({
    loader: file("src/content/ridge.json"),
    schema: z.object({
        ariaLabel: z.string(),
        peaks: z.array(
            z.object({
                name: z.string(),
                height: z.number(),
                // Position of the label inside the 1440x240 drawing. Geometry, change only together with the drawing.
                x: z.number(),
                labelY: z.number(),
                anchor: z.enum(["start", "middle"]),
                stem: z.tuple([z.number(), z.number()]).optional(),
            }),
        ),
    }),
});

const sections = defineCollection({
    loader: file("src/content/sections.json"),
    schema: z.object({
        eyebrow: z.string().optional(),
        title: z.string(),
        text: z.string().optional(),
        actions: z.array(action).default([]),
        photo: photoSlot.optional(),
    }),
});

const facts = defineCollection({
    loader: ordered("src/content/facts.json"),
    schema: z.object({ order, icon, text: z.string() }),
});

const audiences = defineCollection({
    loader: ordered("src/content/audiences.json"),
    schema: z.object({
        order,
        anchor: z.string(),
        eyebrow: z.string(),
        title: z.string(),
        bullets: z.array(z.string()),
        photo: photoSlot,
    }),
});

const activities = defineCollection({
    loader: ordered("src/content/activities.json"),
    schema: z.object({ order, icon, title: z.string(), text: z.string() }),
});

const practicalInfo = defineCollection({
    loader: ordered("src/content/practical-info.json"),
    schema: z.object({ order, label: z.string(), value: z.string() }),
});

const gallery = defineCollection({
    loader: ordered("src/content/gallery.json"),
    schema: z.object({ order, photo: reference("photos") }),
});

export const collections = {
    site,
    contact,
    themes,
    photos,
    ridge,
    sections,
    facts,
    audiences,
    activities,
    practicalInfo,
    gallery,
};
