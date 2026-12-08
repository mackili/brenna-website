import { getCollection, getEntry, type CollectionEntry } from "astro:content";

/** A photo slot as stored in content: one photo for every theme, or a photo per theme id. */
export type PhotoSlot = NonNullable<
    CollectionEntry<"sections">["data"]["photo"]
>;

async function single<C extends "site" | "contact" | "ridge">(
    collection: C,
    id: string,
) {
    const entry = await getEntry(collection, id);
    if (!entry)
        throw new Error(
            `Missing entry "${id}" in the "${collection}" collection`,
        );
    return entry.data;
}

export const getSite = () => single("site", "site");
export const getRidge = () => single("ridge", "ridge");

/** Contact details plus the links derived from them. Placeholders such as "[TELEFON]" simply produce empty links. */
export async function getContact() {
    const contact = await single("contact", "contact");
    return {
        ...contact,
        phoneHref: `tel:${contact.phone.replace(/[^\d+]/g, "")}`,
        emailHref: `mailto:${contact.email}`,
    };
}

export async function getSection(id: string) {
    const entry = await getEntry("sections", id);
    if (!entry)
        throw new Error(`Missing entry "${id}" in the "sections" collection`);
    return entry.data;
}

type OrderedCollection =
    "facts" | "audiences" | "activities" | "practicalInfo" | "gallery";

/** Entries of a list collection in the order they appear in their content file. */
export async function getOrdered<C extends OrderedCollection>(collection: C) {
    const entries = await getCollection(collection);
    return entries.sort((a, b) => a.data.order - b.data.order);
}

export const getThemes = () => getCollection("themes");

/** Theme shown before JavaScript picks one, and the one every other theme falls back to. */
export const DEFAULT_THEME = "winter-day";

/** Season value ("winter") -> label shown in text ("zima"), taken from the themes collection. */
export async function getSeasonLabels() {
    const labels = new Map<string, string>();
    for (const { data } of await getThemes())
        labels.set(data.season, data.seasonLabel);
    return labels;
}

/** CSS custom properties for every theme. The active theme is selected by <html data-theme="season-mode">. */
export async function getThemeCss() {
    const themes = await getThemes();
    const rules = themes.map(({ id, data }) => {
        if (id !== `${data.season}-${data.mode}`) {
            throw new Error(
                `Theme id "${id}" must be "${data.season}-${data.mode}"`,
            );
        }
        const vars = [
            ...Object.entries(data.colors).map(
                ([key, value]) => `--theme-${key}:${value}`,
            ),
            ...Object.entries(data.ridge).map(
                ([key, value]) => `--theme-ridge-${key}:${value}`,
            ),
        ].join(";");
        return {
            id,
            css: `${vars};color-scheme:${data.mode === "night" ? "dark" : "light"}`,
        };
    });
    // Without JavaScript <html> has no data-theme, so the default theme applies.
    const fallback = rules.find(({ id }) => id === DEFAULT_THEME);
    if (!fallback)
        throw new Error(
            `Theme "${DEFAULT_THEME}" is missing from the themes collection`,
        );
    return [
        `:root{${fallback.css}}`,
        ...rules.map(({ id, css }) => `:root[data-theme="${id}"]{${css}}`),
    ].join("\n");
}
