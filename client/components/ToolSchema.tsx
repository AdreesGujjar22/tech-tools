import { loadMessages } from "../../messages";
import { jsonLd } from "@/lib/json-ld";
import { allDashboardTools, DASHBOARD_CATEGORIES } from "@/lib/dashboards-config";
import { buildBreadcrumbTrail } from "@/lib/breadcrumbs";
import { getRequestLocale, resolveToolCopy } from "@/lib/server-locale";
import { htmlLangFor } from "@/lib/locale-codes";

const BASE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || process.env.NEXT_PUBLIC_APP_URL || "https://www.ilovetechtools.com"
).replace(/\/$/, "");

// schema.org application categories, by the dashboard a tool lives in.
const CATEGORY_BY_DASHBOARD: Record<string, string> = {
  "pdf-tools-dashboard": "BusinessApplication",
  "image-tools-dashboard": "MultimediaApplication",
  "math-media-dashboard": "MultimediaApplication",
  "developer-tools-dashboard": "DeveloperApplication",
  "web-tools-dashboard": "DeveloperApplication",
  "network-tools-dashboard": "DeveloperApplication",
  "crypto-security-dashboard": "SecurityApplication",
};

type Props = { routePath: string } & (
  | { namespace: string; subKey?: string; metadataKey?: undefined; description?: undefined }
  | { metadataKey: string; namespace?: undefined; subKey?: undefined; description?: undefined }
  | { description: string; namespace?: undefined; subKey?: undefined; metadataKey?: undefined }
);

/**
 * WebApplication structured data for one tool page. The description is the same
 * text as the page's meta description (it comes from the same resolver), the name
 * is the same as the breadcrumb's last item. No rating or review is ever written
 * here: only publish one if it comes from real users.
 */
export default async function ToolSchema(props: Props) {
  const locale = await getRequestLocale();
  const common = (await loadMessages(locale, ["common"])) as Record<string, any>;
  const trail = buildBreadcrumbTrail(props.routePath, common);
  const name = trail.length > 1 ? trail[trail.length - 1].name : undefined;
  let description = props.description;
  if (!description && props.metadataKey) {
    const meta = (await loadMessages(locale, ["meta"])) as Record<string, any>;
    description = meta.Metadata?.[props.metadataKey]?.description;
  }
  if (!description && props.namespace) {
    const copy = await resolveToolCopy(props.namespace, props.subKey);
    description = copy.metaDescription ?? copy.description;
  }
  if (!name || !description) return null;

  // A dashboard lists tools; it is a collection page, not an application.
  if (DASHBOARD_CATEGORIES.some((category) => `/${category.slug}` === props.routePath)) {
    const collection = {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "@id": `${BASE_URL}/${locale}${props.routePath}#page`,
      name,
      description,
      url: `${BASE_URL}/${locale}${props.routePath}`,
      inLanguage: htmlLangFor(locale),
      isPartOf: { "@id": `${BASE_URL}/${locale}#website` },
    };
    return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(collection) }} />;
  }

  const dashboard = allDashboardTools.find((tool) => tool.route === props.routePath)?.dashboard;
  const schema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "@id": `${BASE_URL}/${locale}${props.routePath}#app`,
    name,
    description,
    url: `${BASE_URL}/${locale}${props.routePath}`,
    inLanguage: htmlLangFor(locale),
    applicationCategory: (dashboard && CATEGORY_BY_DASHBOARD[dashboard]) || "UtilitiesApplication",
    operatingSystem: "Any (web browser)",
    browserRequirements: "Requires JavaScript",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    publisher: { "@id": `${BASE_URL}/#organization` },
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(schema) }} />;
}
