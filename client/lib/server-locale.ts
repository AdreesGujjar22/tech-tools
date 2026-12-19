import { headers } from "next/headers";
import { loadMessages, supportedLocales, type Locale } from "../../messages";
import { hreflangFor, ogLocales } from "./locale-codes";

type PageMetadata = { title: string; description: string; keywords?: string };
type MetadataKey = "site" | "home" | "about" | "pricing" | "contact" | "help" | "privacy" | "terms" | "qrGenerator" | "barcodeGenerator" | "barcodeReader" | "passwordGenerator" | "loremGenerator" | "emojiPicker" | "notepad" | "colorPicker" | "speedTest" | "typingSpeed" | "tools" | "pdf" | "image" | "customization";
type MetadataLocale = Locale;

const BASE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || process.env.NEXT_PUBLIC_APP_URL || "https://www.ilovetechtools.com"
).replace(/\/$/, "");

const SITE_NAME = "Tech Tools";
const DEFAULT_IMAGE = "/images/og-default.png";

export async function getRequestLocale(): Promise<MetadataLocale> {
  const requestLocale = (await headers()).get("x-locale");
  return supportedLocales.includes(requestLocale as Locale) ? requestLocale as Locale : "en";
}

export async function getLocalizedAlternates(routePath: string) {
  const locale = await getRequestLocale();
  const slug = routePath === "/" ? "" : routePath;
  // No trailing slash anywhere: /en, /en/case-converter.
  const urlForLocale = (l: string) => `${BASE_URL}/${l}${slug}`;
  const canonical = urlForLocale(locale);
  const languages = Object.fromEntries(
    supportedLocales.map((supportedLocale) => [hreflangFor(supportedLocale), urlForLocale(supportedLocale)]),
  );

  return { canonical, languages: { ...languages, "x-default": urlForLocale("en") } };
}

/**
 * The one title rule for the whole site: the brand is added once, and only if
 * the title does not already name it and the result stays within 60 characters.
 */
export function finalTitle(title: string) {
  const clean = title.trim();
  if (clean.includes(SITE_NAME)) return clean;
  const withBrand = `${clean} | ${SITE_NAME}`;
  return withBrand.length <= 60 ? withBrand : clean;
}

type ComposeOptions = {
  routePath: string;
  title: string;
  description: string;
  /** Open Graph type; "website" unless the page is an article. */
  ogType?: "website" | "article";
  images?: { url: string; width?: number; height?: number; alt?: string }[];
  /** Extra Open Graph fields, for example publishedTime on an article. */
  openGraphExtra?: Record<string, unknown>;
  index?: boolean;
};

/**
 * The single place that turns a title and a description into page metadata.
 * Title, og:title and twitter:title are always the same text; the description
 * is used unchanged in all three; canonical and hreflang come from the same
 * helper; no keywords tag is emitted (search engines ignore it).
 */
export async function composeMetadata(options: ComposeOptions) {
  const locale = await getRequestLocale();
  const alternates = await getLocalizedAlternates(options.routePath);
  const title = finalTitle(options.title);
  const description = options.description;
  const images = (options.images ?? [{ url: DEFAULT_IMAGE, width: 1200, height: 630 }]).map((image) => ({
    width: 1200,
    height: 630,
    alt: title,
    ...image,
  }));

  return {
    // absolute: the root layout's "%s | Tech Tools" template must not add the brand a second time.
    title: { absolute: title },
    description,
    alternates,
    robots: {
      index: options.index ?? true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large" as const,
      "max-video-preview": -1,
    },
    openGraph: {
      title,
      description,
      type: options.ogType ?? ("website" as const),
      url: alternates.canonical,
      siteName: SITE_NAME,
      locale: ogLocales[locale],
      alternateLocale: Object.values(ogLocales).filter((value) => value !== ogLocales[locale]),
      images,
      ...options.openGraphExtra,
    },
    twitter: { card: "summary_large_image" as const, title, description, images: images.map((image) => image.url) },
  };
}

export async function buildPageMetadata(routePath: string, metadataKey: MetadataKey) {
  const locale = await getRequestLocale();
  const loaded = await loadMessages(locale, ["meta"]);
  const metadata = loaded.Metadata as Record<string, PageMetadata>;
  const pageData = metadata[metadataKey];
  return composeMetadata({ routePath, title: pageData.title, description: pageData.description });
}

type ToolCopy = {
  title?: string;
  description?: string;
  metaDescription?: string;
};

/**
 * Build metadata for a tool page from its own translated namespace.
 * The description is the tool's own text, used as written. Nothing is appended:
 * a short description is better than the same English sentence on every tool.
 * Add a hand-written metaDescription (120 to 155 characters) to a tool's
 * message file to replace its short description.
 */
export async function resolveToolCopy(namespace: string, subKey?: string): Promise<ToolCopy> {
  const locale = await getRequestLocale();
  const loaded = await loadMessages(locale, [namespace as never]);
  // loadMessages nests tool namespaces under `Tools`.
  const tools = (loaded as Record<string, unknown>).Tools as Record<string, unknown> | undefined;
  let root = (tools?.[namespace] ?? (loaded as Record<string, unknown>)[namespace]) as
    | Record<string, unknown>
    | undefined;

  // Last-resort direct read of the translation file, so a tool never falls back
  // to the generic site title/description.
  if (!root) {
    root =
      (await import(`../../messages/${locale}/tools/${namespace}.json`)
        .then((module) => module.default as Record<string, unknown>)
        .catch(() =>
          import(`../../messages/en/tools/${namespace}.json`)
            .then((module) => module.default as Record<string, unknown>)
            .catch(() => undefined),
        )) ?? undefined;
  }
  return (subKey ? (root?.[subKey] as ToolCopy | undefined) : (root as ToolCopy | undefined)) ?? {};
}

export async function buildToolMetadata(
  routePath: string,
  namespace: string,
  subKey?: string,
) {
  const locale = await getRequestLocale();
  const node = await resolveToolCopy(namespace, subKey);

  const fallback = await loadMessages(locale, ["meta"]);
  const site = ((fallback.Metadata as Record<string, PageMetadata>) ?? {}).site;

  return composeMetadata({
    routePath,
    title: node.title ?? site.title,
    description: node.metaDescription ?? node.description ?? site.description,
  });
}

export async function resolveCatalogCopy(family: "Pdf" | "Image", toolKey: string) {
  const locale = await getRequestLocale();
  const loaded = await loadMessages(locale, ["common"]);
  const catalog = (loaded.ToolCatalog as Record<string, any>)?.[family]?.[toolKey] ?? {};
  const name: string = catalog.name ?? toolKey.replace(/([A-Z])/g, " $1").trim();
  const description: string =
    catalog.long ?? catalog.short ?? `Use the free online ${name} tool securely in your browser.`;
  return { name, description };
}

export async function buildCatalogToolMetadata(
  routePath: string,
  family: "Pdf" | "Image",
  toolKey: string,
) {
  const { name, description } = await resolveCatalogCopy(family, toolKey);
  return composeMetadata({ routePath, title: name, description });
}
