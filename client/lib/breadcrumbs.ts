import { allDashboardTools, DASHBOARD_CATEGORIES } from "@/lib/dashboards-config";

// The ONLY place that builds the BreadcrumbList for a page. app/layout.tsx calls
// it on the server, so the structured data is in the first HTML. Names come from
// the translation files; URLs always carry the language prefix.
export type Crumb = { name: string; path: string };

type Messages = Record<string, any>;

// Fixed pages and which existing translation key names them.
const STATIC_PAGES: Record<string, [string, string]> = {
  "/about-us": ["Navbar", "links.about"],
  "/pricing": ["Navbar", "links.pricing"],
  "/contact-us": ["Navbar", "links.contact"],
  "/help": ["Navbar", "links.help"],
  "/blog": ["Navbar", "links.blog"],
  "/tools": ["Navbar", "links.tools"],
  "/privacy-policy": ["Footer", "privacyPolicy"],
  "/terms-and-conditions": ["Footer", "termsConditions"],
  "/ilovepdf": ["Footer", "pdfTools"],
  "/iloveimg": ["Footer", "imageTools"],
};

// Tools that are not in a dashboard list; names come from Home.toolCards.
const STANDALONE_TOOLS: Record<string, string> = {
  "/qr-generator": "qrGenerator",
  "/barcode-generator": "barcodeGenerator",
  "/barcode-reader": "barcodeReader",
  "/lorem-ipsum-generator": "loremGenerator",
  "/emoji-picker": "emojiPicker",
  "/notepad": "notepad",
  "/color-picker": "colorPicker",
  "/speed-test": "speedTest",
  "/typing-speed": "typingSpeed",
};

function pick(messages: Messages, root: string, key: string): string | undefined {
  let node: any = messages?.[root];
  for (const part of key.split(".")) node = node?.[part];
  return typeof node === "string" && node.trim() ? node : undefined;
}

function camel(id: string) {
  return id.replace(/-([a-z0-9])/g, (_, c: string) => c.toUpperCase());
}

export function buildBreadcrumbTrail(
  path: string,
  messages: Messages,
  blogTitle?: string,
): Crumb[] {
  const home = pick(messages, "Footer", "home") ?? "Home";
  const trail: Crumb[] = [{ name: home, path: "" }];
  if (path === "/" || path === "") return trail;

  const dashboard = DASHBOARD_CATEGORIES.find((c) => `/${c.slug}` === path);
  if (dashboard) {
    const name = messages?.Home?.dashboardCards?.[dashboard.titleKey]?.title ?? dashboard.title;
    trail.push({ name, path });
    return trail;
  }

  const tool = allDashboardTools.find((t) => t.route === path);
  if (tool) {
    const category = DASHBOARD_CATEGORIES.find((c) => c.slug === tool.dashboard);
    if (category) {
      const name = messages?.Home?.dashboardCards?.[category.titleKey]?.title ?? category.title;
      trail.push({ name, path: `/${category.slug}` });
    }
    // Catalog tools (PDF and image) have translated names; the rest keep their English name until their wave.
    const catalog = path.match(/^\/(ilovepdf|iloveimg)\/([a-z0-9-]+)$/);
    const translated = catalog
      ? messages?.ToolCatalog?.[catalog[1] === "ilovepdf" ? "Pdf" : "Image"]?.[camel(catalog[2])]?.name
      : undefined;
    trail.push({ name: typeof translated === "string" ? translated : tool.title, path });
    return trail;
  }

  const standalone = STANDALONE_TOOLS[path];
  if (standalone) {
    const name = pick(messages, "Home", `toolCards.${standalone}`);
    if (name) trail.push({ name, path });
    return trail.length > 1 ? trail : [];
  }

  const fixed = STATIC_PAGES[path];
  if (fixed) {
    const name = pick(messages, fixed[0], fixed[1]);
    if (name) trail.push({ name, path });
    return trail.length > 1 ? trail : [];
  }

  const blog = path.match(/^\/blog\/[^/]+$/);
  if (blog && blogTitle) {
    const blogName = pick(messages, "Navbar", "links.blog");
    if (blogName) trail.push({ name: blogName, path: "/blog" });
    trail.push({ name: blogTitle, path });
    return trail;
  }

  // Unknown or unnamed route: say nothing rather than publish a guessed name.
  return [];
}
