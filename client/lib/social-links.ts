// Real profile links, set in the hosting dashboard (or .env). A link is shown only
// when its variable holds an https address; nothing is shown otherwise, so the site
// never points visitors at a generic github.com or twitter.com home page.
// NEXT_PUBLIC variables must be written out in full for Next.js to inline them.
export type SocialKind = "github" | "twitter" | "linkedin";

const RAW: Record<SocialKind, string | undefined> = {
  github: process.env.NEXT_PUBLIC_SOCIAL_GITHUB,
  twitter: process.env.NEXT_PUBLIC_SOCIAL_TWITTER,
  linkedin: process.env.NEXT_PUBLIC_SOCIAL_LINKEDIN,
};

export function getSocialLinks(): { kind: SocialKind; url: string }[] {
  return (Object.keys(RAW) as SocialKind[])
    .map((kind) => ({ kind, url: (RAW[kind] ?? "").trim() }))
    .filter((item) => /^https:\/\/[^\s/]+\.[^\s/]+\/\S+/.test(item.url));
}
