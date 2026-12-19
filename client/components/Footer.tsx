import { Link } from "@/lib/router-compat";
import { Github, Twitter, Linkedin, Heart } from "lucide-react";
import { getSocialLinks } from "@/lib/social-links";
import { ANALYTICS_ENABLED, CONSENT_OPEN_EVENT } from "@/lib/analytics";
import Image from "next/image";
import { useTranslations } from "next-intl";

export default function Footer() {
  const t = useTranslations("Footer");
  const catalog = useTranslations("ToolCatalog");
  const routes = useTranslations("Routes");
  const socialLinks = getSocialLinks();
  const consent = useTranslations("Consent");
  return (
    <footer className="relative bg-gradient-to-b from-[#F0F7F0] to-white border-t border-[#C5DCC9] overflow-hidden">
      {/* Background visual accents */}
      <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-[#10A968]/5 blur-[100px] rounded-full pointer-events-none" />
      <div className="absolute -bottom-20 -right-20 w-80 h-80 bg-[#10A968]/5 blur-[100px] rounded-full pointer-events-none" />

      <div className="max-w-[1280px] mx-auto px-6 pt-16 pb-12 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 lg:gap-8 mb-16">
          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-6">
            <Link
              to={routes("home")}
              className="shrink-0 flex items-center gap-2 transition-opacity hover:opacity-80"
              aria-label={t("social.website")}
            >
              <Image
                src="/images/web-logo.png"
                alt="Tech tool logo"
                className="h-10 w-auto"
                width={84}
                height={60}
                sizes="84px"
                quality={100}
              />
            </Link>
            <p className="text-[#4A6857] text-sm max-w-sm leading-relaxed">
              {t("description")}
            </p>
            {socialLinks.length > 0 && (
              <div className="flex items-center gap-3 pt-2">
                {socialLinks.map(({ kind, url }) => {
                  const Icon = kind === "github" ? Github : kind === "twitter" ? Twitter : Linkedin;
                  return (
                    <a
                      key={kind}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer me"
                      className="w-9 h-9 flex items-center justify-center rounded-xl bg-[#E8F0E8] border border-[#C5DCC9] text-[#4A6857] hover:text-[#10A968] hover:border-[#10A968] hover:bg-[#D4E8D8] transition-all duration-200"
                      aria-label={t(`social.${kind}`)}
                    >
                      <Icon className="w-5 h-5" />
                    </a>
                  );
                })}
              </div>
            )}
          </div>

          {/* Column 2: Quick Links */}
          <div className="space-y-4">
            <h4 className="text-[#1F3A26] font-bold text-sm uppercase tracking-wider">{t("quickLinks")}</h4>
            <ul className="space-y-2.5">
              <li>
                <Link to={routes("home")} className="text-[#4A6857] hover:text-[#10A968] text-sm transition-colors duration-200">
                  {t("home")}
                </Link>
              </li>
              <li>
                <Link to={routes("tools")} className="text-[#4A6857] hover:text-[#10A968] text-sm transition-colors duration-200">
                  {t("productivityTools")}
                </Link>
              </li>
              <li>
                <Link to={routes("about")} className="text-[#4A6857] hover:text-[#10A968] text-sm transition-colors duration-200">
                  {t("aboutUs")}
                </Link>
              </li>
              <li>
                <Link to={routes("blog")} className="text-[#4A6857] hover:text-[#10A968] text-sm transition-colors duration-200">
                  {t("latestBlogInsights")}
                </Link>
              </li>
              <li>
                <Link to={routes("pricing")} className="text-[#4A6857] hover:text-[#10A968] text-sm transition-colors duration-200">
                  {t("pricingPlans")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: PDF Tools */}
          <div className="space-y-4">
            <h4 className="text-[#1F3A26] font-bold text-sm uppercase tracking-wider">{t("pdfTools")}</h4>
            <ul className="space-y-2.5">
              <li>
                <Link to={routes("pdf")} className="text-[#4A6857] hover:text-[#10A968] text-sm transition-colors duration-200 font-semibold">
                  {t("pdfDashboard")}
                </Link>
              </li>
              <li>
                <Link to="/ilovepdf/merge-pdf" className="text-[#4A6857] hover:text-[#10A968] text-sm transition-colors duration-200">
                  {catalog("Pdf.mergePdf.name")}
                </Link>
              </li>
              <li>
                <Link to="/ilovepdf/split-pdf" className="text-[#4A6857] hover:text-[#10A968] text-sm transition-colors duration-200">
                  {catalog("Pdf.splitPdf.name")}
                </Link>
              </li>
              <li>
                <Link to="/ilovepdf/compress-pdf" className="text-[#4A6857] hover:text-[#10A968] text-sm transition-colors duration-200">
                  {catalog("Pdf.compressPdf.name")}
                </Link>
              </li>
              <li>
                <Link to="/ilovepdf/pdf-to-word" className="text-[#4A6857] hover:text-[#10A968] text-sm transition-colors duration-200">
                  {catalog("Pdf.pdfToWord.name")}
                </Link>
              </li>
              <li>
                <Link to="/ilovepdf/word-to-pdf" className="text-[#4A6857] hover:text-[#10A968] text-sm transition-colors duration-200">
                  {catalog("Pdf.wordToPdf.name")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Image Tools */}
          <div className="space-y-4">
            <h4 className="text-[#1F3A26] font-bold text-sm uppercase tracking-wider">{t("imageTools")}</h4>
            <ul className="space-y-2.5">
              <li>
                <Link to={routes("image")} className="text-[#4A6857] hover:text-[#10A968] text-sm transition-colors duration-200 font-semibold">
                  {t("imageDashboard")}
                </Link>
              </li>
              <li>
                <Link to="/iloveimg/compress-image" className="text-[#4A6857] hover:text-[#10A968] text-sm transition-colors duration-200">
                  {catalog("Image.compressImage.name")}
                </Link>
              </li>
              <li>
                <Link to="/iloveimg/resize-image" className="text-[#4A6857] hover:text-[#10A968] text-sm transition-colors duration-200">
                  {catalog("Image.resizeImage.name")}
                </Link>
              </li>
              <li>
                <Link to="/iloveimg/crop-image" className="text-[#4A6857] hover:text-[#10A968] text-sm transition-colors duration-200">
                  {catalog("Image.cropImage.name")}
                </Link>
              </li>
              <li>
                <Link to="/iloveimg/image-to-jpg" className="text-[#4A6857] hover:text-[#10A968] text-sm transition-colors duration-200">
                  {catalog("Image.imageToJpg.name")}
                </Link>
              </li>
              <li>
                <Link to="/iloveimg/remove-background" className="text-[#4A6857] hover:text-[#10A968] text-sm transition-colors duration-200">
                  {catalog("Image.removeBackground.name")}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Legal bar */}
        <div className="pt-8 border-t border-[#C5DCC9] flex flex-col sm:flex-row items-center justify-between gap-4 text-[#4A6857]/80 text-xs font-medium">
          <div className="flex items-center gap-1.5">
            <span>{t("allRightsReserved", { year: new Date().getFullYear() })}</span>
          </div>
          <div className="flex items-center gap-6">
            <Link to={routes("privacy")} className="text-[#4A6857] hover:text-[#10A968] transition-colors duration-200">
              {t("privacyPolicy")}
            </Link>
            <Link to={routes("terms")} className="text-[#4A6857] hover:text-[#10A968] transition-colors duration-200">
              {t("termsConditions")}
            </Link>
            {ANALYTICS_ENABLED && (
              <button
                type="button"
                onClick={() => window.dispatchEvent(new Event(CONSENT_OPEN_EVENT))}
                className="text-[#4A6857] hover:text-[#10A968] transition-colors duration-200"
              >
                {consent("settings")}
              </button>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
