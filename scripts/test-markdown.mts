// Checks the Markdown to HTML converter. Run: npm run test:markdown
import { markdownToHtml } from "../client/lib/dev-tools-3.ts";
import { escapeHtmlEntities, unescapeHtmlEntities } from "../client/lib/media-visual-tools.ts";
import { slugify } from "../client/lib/dev-text-4.ts";
import { createNumeronym } from "../client/lib/text-data-2.ts";
import { generateOpenGraphTags } from "../client/lib/web-tools-2.ts";
let failed = 0;
const eq = (name: string, got: string, want: string) => { if (got !== want) { failed++; console.log("FAIL", name, "\n  got ", JSON.stringify(got), "\n  want", JSON.stringify(want)); } else console.log("ok  ", name); };
eq("heading and emphasis", markdownToHtml("## Hello\n\nThis is **bold** and *italic*."), "<h2>Hello</h2>\n<p>This is <strong>bold</strong> and <em>italic</em>.</p>");
eq("unordered list", markdownToHtml("- One\n- Two"), "<ul>\n<li>One</li>\n<li>Two</li>\n</ul>");
eq("ordered list", markdownToHtml("1. One\n2. Two\n3) Three"), "<ol>\n<li>One</li>\n<li>Two</li>\n<li>Three</li>\n</ol>");
eq("list type switch", markdownToHtml("- a\n1. b"), "<ul>\n<li>a</li>\n</ul>\n<ol>\n<li>b</li>\n</ol>");
eq("blockquote", markdownToHtml("> quoted text\n> second line"), "<blockquote><p>quoted text\nsecond line</p></blockquote>");
eq("horizontal rule", markdownToHtml("above\n\n---\n\nbelow"), "<p>above</p>\n<hr>\n<p>below</p>");
eq("paragraph lines merge", markdownToHtml("one\ntwo\n\nthree"), "<p>one\ntwo</p>\n<p>three</p>");
eq("link and image", markdownToHtml("[site](https://example.com) ![pic](https://example.com/a.png)"), '<p><a href="https://example.com" rel="noreferrer noopener">site</a> <img src="https://example.com/a.png" alt="pic"></p>');
eq("snake_case untouched", markdownToHtml("use my_var_name here"), "<p>use my_var_name here</p>");
eq("underscore emphasis", markdownToHtml("an _italic_ word"), "<p>an <em>italic</em> word</p>");
eq("strikethrough", markdownToHtml("~~gone~~"), "<p><del>gone</del></p>");
eq("code block with language", markdownToHtml("```js\nlet a = '<b>';\n```"), "<pre><code class=\"language-js\">let a = '&lt;b&gt;';\n</code></pre>");
eq("unclosed code block", markdownToHtml("```\nx"), "<pre><code>x\n</code></pre>");
eq("table with header", markdownToHtml("| A | B |\n|---|---|\n| 1 | 2 |"), "<table><thead><tr><th>A</th><th>B</th></tr></thead><tbody>\n<tr><td>1</td><td>2</td></tr>\n</tbody></table>");
// Safety: raw HTML and script links must stay inert text
eq("raw html escaped", markdownToHtml("<img src=x onerror=alert(1)>"), "<p>&lt;img src=x onerror=alert(1)&gt;</p>");
eq("script tag escaped", markdownToHtml("<script>alert(1)</script>"), "<p>&lt;script&gt;alert(1)&lt;/script&gt;</p>");
eq("javascript link not a link", markdownToHtml("[x](javascript:alert(1))"), "<p>[x](javascript:alert(1))</p>");
eq("quote in link text", markdownToHtml('[a" onclick="x](https://e.com)'), '<p><a href="https://e.com" rel="noreferrer noopener">a&quot; onclick=&quot;x</a></p>');
// HTML entities
eq("entities basic", unescapeHtmlEntities("&amp;lt; &lt;b&gt; &quot;x&quot; &#39;y&#39;"), "&lt; <b> \"x\" 'y'");
eq("entities numeric", unescapeHtmlEntities("&#65;&#x1F600;&#x41;"), "A\u{1F600}A");
eq("entities latin and typographic", unescapeHtmlEntities("&copy; &eacute; &Eacute; &yuml; &hellip; &mdash; &euro;"), "\u00a9 \u00e9 \u00c9 \u00ff \u2026 \u2014 \u20ac");
eq("entities unknown kept", unescapeHtmlEntities("&notanentity; &#99999999; &#xFFFFFFFF; &#0; &#xD800;"), "&notanentity; &#99999999; &#xFFFFFFFF; &#0; &#xD800;");
eq("entities escape", escapeHtmlEntities(`<a href="x">Tom & 'Jerry'</a>`), "&lt;a href=&quot;x&quot;&gt;Tom &amp; &#39;Jerry&#39;&lt;/a&gt;");
// Slugs and numeronyms
eq("slug accents", slugify("Héllo Wörld! 100% café"), "hello-world-100-cafe");
eq("slug trims", slugify("  --Already--Slugged--  "), "already-slugged");
eq("slug special letters", slugify("Straße Æther Łódź"), "strasse-aether-lodz");
eq("slug underscore", slugify("a   b", "_"), "a_b");
eq("numeronym", createNumeronym("internationalization localization accessibility cat hello"), "i18n l10n a11y cat h3o");
// Open Graph tags
const og = generateOpenGraphTags({ title: 'Tom "&" Jerry', description: "Fun", url: "https://example.com/a?b=1&c=2", image: "", siteName: "", type: "website", twitterCard: "summary", twitterCreator: "" });
eq("og title tag escaped", og.split("\n")[0], "<title>Tom &quot;&amp;&quot; Jerry</title>");
eq("og canonical", og.split("\n")[1], '<link rel="canonical" href="https://example.com/a?b=1&amp;c=2">');
eq("og empty fields skipped", og.includes("og:image"), false);
console.log(failed ? `${failed} FAILED` : "All checks passed");
process.exit(failed ? 1 : 0);
