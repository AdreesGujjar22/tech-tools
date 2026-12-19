import type { MetadataRoute } from "next";
import { publicRoutes, supportedLocales } from "../messages";
import { hreflangFor } from "@/lib/locale-codes";
import { PDF_TOOLS } from "@/components/pdf-tools/toolsData";
import { IMAGE_TOOLS } from "@/components/image-tools/toolsData";
import { IMAGE_TOOL_IDS, PDF_TOOL_IDS } from "@/lib/catalog-ids";

const baseUrl = (
  process.env.NEXT_PUBLIC_SITE_URL || process.env.NEXT_PUBLIC_APP_URL || "https://www.ilovetechtools.com"
).replace(/\/$/, "");

function stringValue(value: { stringValue?: string; timestampValue?: string } | undefined) {
  return value?.stringValue || value?.timestampValue || "";
}

type BlogEntry = { slug: string; updatedAt?: string };

async function getPublishedBlogs(): Promise<BlogEntry[]> {
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  if (!projectId) return [];

  const blogs: BlogEntry[] = [];
  let pageToken = "";

  do {
    const url = new URL(
      `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/blogs`,
    );
    url.searchParams.set("pageSize", "1000");
    if (pageToken) url.searchParams.set("pageToken", pageToken);

    const response = await fetch(url, { next: { revalidate: 300 } });
    if (!response.ok) return blogs;

    const data = (await response.json()) as {
      documents?: Array<{
        updateTime?: string;
        fields?: {
          slug?: { stringValue?: string };
          status?: { stringValue?: string };
          updatedAt?: { stringValue?: string; timestampValue?: string };
        };
      }>;
      nextPageToken?: string;
    };

    for (const document of data.documents || []) {
      const fields = document.fields;
      if (stringValue(fields?.status) === "published") {
        const slug = stringValue(fields?.slug);
        if (slug) blogs.push({ slug, updatedAt: stringValue(fields?.updatedAt) || document.updateTime });
      }
    }

    pageToken = data.nextPageToken || "";
  } while (pageToken);

  return blogs;
}

/**
 * Last-modified dates. A date here must change only when the page content
 * really changes. Pages without their own entry use SITE_CONTENT_DATE, which is
 * the date of the last review of the whole site. Update the date (or add a
 * path to PAGE_UPDATED) in the same release that changes a page.
 */
const SITE_CONTENT_DATE = "2026-12-11";
const PAGE_UPDATED: Record<string, string> = {};

function lastModifiedFor(path: string) {
  return new Date(PAGE_UPDATED[path] ?? SITE_CONTENT_DATE);
}

function localeUrl(locale: string, path: string) {
  // Same format as the canonical tags: no trailing slash.
  return path === "/" ? `${baseUrl}/${locale}` : `${baseUrl}/${locale}${path}`;
}

/**
 * One generated sitemap for the whole site.
 *
 * The old public/sitemap.xml shadowed this route (files in /public win over
 * app routes), so the generated URLs - including every blog post - were never
 * served to Google. The static file has been removed and each entry now ships
 * hreflang alternates plus a lastModified date.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const sameIds = (listed: readonly string[], tools: { id: string }[]) =>
    listed.length === tools.length && tools.every((tool) => listed.includes(tool.id));
  if (!sameIds(PDF_TOOL_IDS, PDF_TOOLS) || !sameIds(IMAGE_TOOL_IDS, IMAGE_TOOLS)) {
    console.warn("client/lib/catalog-ids.ts is out of step with the PDF/image tool lists; update it.");
  }
  const catalogPaths = [...PDF_TOOLS, ...IMAGE_TOOLS].map((tool) => tool.route);
  const paths = Array.from(new Set([...(Object.values(publicRoutes) as string[]), ...catalogPaths]));

  const languagesFor = (path: string) =>
    Object.fromEntries(supportedLocales.map((locale) => [hreflangFor(locale), localeUrl(locale, path)]));

  const routes: MetadataRoute.Sitemap = [];
  for (const path of paths) {
    for (const locale of supportedLocales) {
      routes.push({
        url: localeUrl(locale, path),
        lastModified: lastModifiedFor(path),
        changeFrequency: path === "/" ? "weekly" : "monthly",
        priority: path === "/" ? 1 : 0.7,
        alternates: { languages: { ...languagesFor(path), "x-default": localeUrl("en", path) } },
      });
    }
  }

  const blogs = await getPublishedBlogs();
  const blogEntries: MetadataRoute.Sitemap = [];
  for (const blog of blogs) {
    const path = `/blog/${encodeURIComponent(blog.slug)}`;
    for (const locale of supportedLocales) {
      blogEntries.push({
        url: localeUrl(locale, path),
        lastModified: blog.updatedAt ? new Date(blog.updatedAt) : undefined,
        changeFrequency: "weekly",
        priority: 0.6,
        alternates: { languages: { ...languagesFor(path), "x-default": localeUrl("en", path) } },
      });
    }
  }

  const seen = new Set<string>();
  return [...routes, ...blogEntries].filter((entry) => {
    if (seen.has(entry.url)) return false;
    seen.add(entry.url);
    return true;
  });
}
