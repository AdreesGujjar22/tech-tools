import type { Metadata } from "next";
import { jsonLd } from "@/lib/json-ld";
import { Plus_Jakarta_Sans } from "next/font/google";
import Script from "next/script";
import { headers } from "next/headers";
import "@/global.css";
import Providers from "@/components/Providers";
import { loadMessages } from "../messages";
import { getRouteNamespaces } from "@/lib/route-namespaces";
import { getLocalizedAlternates, getRequestLocale } from "@/lib/server-locale";
import { buildBreadcrumbTrail } from "@/lib/breadcrumbs";
import { getSocialLinks } from "@/lib/social-links";
import { ANALYTICS_ENABLED, CONSENT_KEY, GA_ID } from "@/lib/analytics";
import { getBlogBySlug } from "@/lib/blog-server";
import { htmlLangFor, ogLocales as openGraphLocales } from "@/lib/locale-codes";

const BASE_URL =
  (process.env.NEXT_PUBLIC_SITE_URL || process.env.NEXT_PUBLIC_APP_URL || "https://www.ilovetechtools.com").replace(/\/$/, "");

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-jakarta",
});

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  const loaded = await loadMessages(locale, ["meta"]);
  const siteMetadata = (loaded.Metadata as Record<string, { title: string; description: string; keywords: string }>).site;

  return {
    metadataBase: new URL(BASE_URL),
    title: {
      default: siteMetadata.title,
      template: "%s | Tech Tools",
    },
    description: siteMetadata.description,

    // <-- 2. Google Search Console Verification added here
    verification: {
      google: "OV20fZCUF7uLzykR-5TucUuS0yktGuZz2D3tRi-2dAg",
      // Bing Webmaster Tools: set NEXT_PUBLIC_BING_VERIFICATION to the code Bing shows you
      // (or skip it and import the site from Google Search Console instead).
      ...(process.env.NEXT_PUBLIC_BING_VERIFICATION
        ? { other: { "msvalidate.01": process.env.NEXT_PUBLIC_BING_VERIFICATION } }
        : {}),
    },

    icons: {
      icon: "/images/fav-icon.png",
      apple: "/images/fav-icon.png",
    },

    alternates: await getLocalizedAlternates("/"),

    openGraph: {
      title: siteMetadata.title,
      description: siteMetadata.description,
      siteName: "Tech Tools",
      locale: openGraphLocales[locale],
      alternateLocale: Object.values(openGraphLocales).filter((value) => value !== openGraphLocales[locale]),
      type: "website",
      images: [
        {
          url: "/images/og-default.png",
          width: 1200,
          height: 630,
          alt: "Tech Tools Logo",
        },
      ],
    },

    twitter: {
      card: "summary_large_image",
      title: siteMetadata.title,
      description: siteMetadata.description,
      images: ["/images/og-default.png"],
    },
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = await getRequestLocale();
  const loaded = await loadMessages(locale, ["meta", "common"]);
  const siteMetadata = (loaded.Metadata as Record<string, { title: string; description: string; keywords: string }>).site;
  const localizedUrl = `${BASE_URL}/${locale}`;
  // Both blocks share one Organization through its @id, so Google sees a single entity.
  const organizationId = `${BASE_URL}/#organization`;
  const siteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${localizedUrl}#website`,
    name: "Tech Tools",
    alternateName: "ilovetechtools.com",
    description: siteMetadata.description,
    url: localizedUrl,
    inLanguage: htmlLangFor(locale),
    publisher: { "@id": organizationId },
  };

  const sameAs = getSocialLinks().map((item) => item.url);
  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": organizationId,
    name: "Tech Tools",
    alternateName: "ilovetechtools.com",
    url: BASE_URL,
    logo: {
      "@type": "ImageObject",
      url: `${BASE_URL}/images/web-logo.png`,
      width: 1151,
      height: 351,
    },
    description: siteMetadata.description,
    ...(sameAs.length ? { sameAs } : {}),
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer support",
      email: "support@ilovetechtools.com",
      availableLanguage: ["en", "de", "es", "fr", "id", "it", "nl", "pt-BR", "tr"],
    },
  };

  // One BreadcrumbList per page, built here (see client/lib/breadcrumbs.ts).
  const pathname = (await headers()).get("x-pathname") || "/";
  let blogTitle: string | undefined;
  if (/^\/blog\/[^/]+$/.test(pathname)) {
    try {
      blogTitle = (await getBlogBySlug(pathname.split("/")[2]))?.title;
    } catch {
      blogTitle = undefined;
    }
  }
  const crumbs = buildBreadcrumbTrail(pathname, loaded as Record<string, any>, blogTitle);
  const breadcrumbSchema = crumbs.length > 1
    ? {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: crumbs.map((crumb, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: crumb.name,
          item: `${BASE_URL}/${locale}${crumb.path}`,
        })),
      }
    : null;

  // Load this route's translations on the server so the first HTML already
  // contains the page text. The key must equal what LocaleProvider computes in
  // the browser: "<locale>:<path including the language prefix>".
  const isAdminRoute = pathname === "/admin" || pathname.startsWith("/admin/");
  const initialMessages = isAdminRoute
    ? undefined
    : ((await loadMessages(locale, getRouteNamespaces(pathname))) as Record<string, any>);
  const initialKey = `${locale}:/${locale}${pathname === "/" ? "" : pathname}`;

  return (
    <html lang={htmlLangFor(locale)} suppressHydrationWarning className={`${jakarta.variable} bg-background`}>
      <head>
        <link rel="icon" type="image/png" href="/images/fav-icon.png" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(siteSchema) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(organizationSchema) }} />
        {breadcrumbSchema ? (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbSchema) }}
          />
        ) : null}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var storedTheme = localStorage.getItem('theme');
                  var theme = storedTheme === 'dark' ? 'dark' : 'light';
                  document.documentElement.classList.remove('light', 'dark');
                  document.documentElement.classList.add(theme);
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body suppressHydrationWarning className="bg-background text-foreground font-sans">
        <Providers initialMessages={initialMessages} initialKey={initialKey}>
          {children}
        </Providers>

        {/* Google Analytics with Consent Mode v2: everything starts "denied"; the visitor's saved
            choice (see ConsentBanner) is read before the first hit. Page views are sent by
            AnalyticsPageViews, so the automatic one is switched off. */}
        {ANALYTICS_ENABLED && (
          <>
            <Script id="google-analytics" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                var stored = null;
                try { stored = window.localStorage.getItem(${JSON.stringify(CONSENT_KEY)}); } catch (e) {}
                gtag('consent', 'default', {
                  ad_storage: 'denied',
                  ad_user_data: 'denied',
                  ad_personalization: 'denied',
                  analytics_storage: stored === 'granted' ? 'granted' : 'denied',
                  wait_for_update: 500
                });
                gtag('js', new Date());
                gtag('config', ${JSON.stringify(GA_ID)}, { send_page_view: false });
              `}
            </Script>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
          </>
        )}
      </body>
    </html>
  );
}
