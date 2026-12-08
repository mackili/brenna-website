/** Absolute-path URL under the site's base path ("/" on a custom domain, "/<repo>" on a GitHub project site). */
export function withBase(path = "") {
    const base = import.meta.env.BASE_URL.replace(/\/+$/, "");
    return `${base}/${path.replace(/^\/+/, "")}`;
}
