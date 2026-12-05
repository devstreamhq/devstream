import { loadAll, archivedList } from "../lib/data.ts";
import { lastCount } from "../lib/format.ts";

// Without this file Cloudflare Pages answers /sitemap.xml with the home page.
export function GET({ site }: { site: URL }) {
  const { entries, categories } = loadAll();
  // The list pages change with every count; the prose pages carry no lastmod rather than a false one.
  const at = lastCount(process.env.LIKES_AT).toISOString();
  const pages: [string, string | null][] = [
    ["/", at],
    ["/how-it-works/", null],
    // An empty archive is noindex, so it stays out until something is in it.
    ...(archivedList(entries).length
      ? [["/archived/", null] as [string, null]]
      : []),
    ...categories.map((c): [string, string] => [`/category/${c.slug}/`, at]),
  ];
  const urls = pages
    .map(
      ([p, mod]) =>
        `  <url><loc>${new URL(p, site)}</loc>${mod ? `<lastmod>${mod}</lastmod>` : ""}</url>`,
    )
    .join("\n");
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
    { headers: { "Content-Type": "application/xml" } },
  );
}
