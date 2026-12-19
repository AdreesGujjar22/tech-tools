// Checks the written tool content (content/tools/<language>/<id>.json).
//   npm run check:content
// Fails (exit 1) when a file is malformed, uses filler wording, is missing from
// client/lib/tool-content-ids.ts, or shares wording with another tool.
import { readdir, readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const SHINGLE = 8; // words that may not be shared between two different tools
const words = (text) => text.toLowerCase().replace(/[^\p{L}\p{N}\s'-]/gu, " ").split(/\s+/).filter(Boolean);
const count = (text) => words(text).length;
const FILLER = [
  "in today's digital world", "seamless", "cutting-edge", "game-changer", "unlock the power", "100% secure",
  "revolutionary", "state-of-the-art", "best-in-class", "look no further", "whether you're a", "ultimate guide",
  "in the ever-evolving", "supercharge", "effortlessly", "at your fingertips",
];

const errors = [];
const fail = (file, message) => errors.push(`${file}: ${message}`);
const inRange = (file, label, n, min, max) => { if (n < min || n > max) fail(file, `${label} has ${n} words (allowed ${min}-${max})`); };

const idsSource = await readFile(path.join(ROOT, "client/lib/tool-content-ids.ts"), "utf8");
const registered = [...idsSource.matchAll(/"([a-z0-9-]+)"/g)].map((m) => m[1]).sort();

const languages = (await readdir(path.join(ROOT, "content/tools"), { withFileTypes: true })).filter((d) => d.isDirectory()).map((d) => d.name);
const english = (await readdir(path.join(ROOT, "content/tools/en"))).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5)).sort();
if (JSON.stringify(registered) !== JSON.stringify(english)) {
  fail("client/lib/tool-content-ids.ts", `lists [${registered.join(", ")}] but content/tools/en has [${english.join(", ")}]`);
}

for (const language of languages) {
  const ids = (await readdir(path.join(ROOT, "content/tools", language))).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5));
  const docs = {};
  for (const id of ids) {
    const file = `content/tools/${language}/${id}.json`;
    let data;
    const rawText = await readFile(path.join(ROOT, file), "utf8");
    // A written \uD83D-style surrogate escape inside the text is turned into a broken character by the bundler, so the page loses all its content.
    if (/\\\\u[dD][89a-fA-F][0-9a-fA-F]{2}/.test(rawText)) fail(file, "contains a written surrogate escape (\\uD800-\\uDFFF); describe it in words instead");
    try { data = JSON.parse(rawText); } catch (e) { fail(file, `not valid JSON (${e.message})`); continue; }
    docs[id] = data;
    if (language === "en") {
      inRange(file, "intro", count(data.intro ?? ""), 35, 90);
      if (!Array.isArray(data.steps) || data.steps.length < 3 || data.steps.length > 5) fail(file, "needs 3 to 5 steps");
      (data.steps ?? []).forEach((s, i) => { inRange(file, `step ${i + 1}`, count(s.text ?? ""), 12, 70); if (!s.title) fail(file, `step ${i + 1} has no title`); });
      if (!Array.isArray(data.faqs) || data.faqs.length < 4 || data.faqs.length > 6) fail(file, "needs 4 to 6 FAQs");
      (data.faqs ?? []).forEach((f, i) => { inRange(file, `FAQ ${i + 1} answer`, count(f.a ?? ""), 25, 110); if (!/\?$/.test(f.q ?? "")) fail(file, `FAQ ${i + 1} question must end with ?`); });
      (data.details ?? []).forEach((d, i) => inRange(file, `section ${i + 1}`, count(d.text ?? ""), 40, 220));
      if ((data.details ?? []).length > 4) fail(file, "at most 4 detail sections");
      if (!Array.isArray(data.related) || data.related.length !== 3) fail(file, "needs exactly 3 related tool ids");
      for (const rel of data.related ?? []) if (!existsSync(path.join(ROOT, "app", rel.split("/")[0]))) fail(file, `related tool "${rel}" has no route folder`);
    }
    const everything = JSON.stringify(data).toLowerCase();
    for (const phrase of FILLER) if (everything.includes(phrase)) fail(file, `filler phrase "${phrase}"`);
  }

  // No wording shared between two tools: exact sentences, then runs of SHINGLE words.
  const sentences = new Map();
  const shingles = new Map();
  const flat = (d) => [d.intro, ...(d.steps ?? []).flatMap((s) => [s.title, s.text]), ...(d.details ?? []).flatMap((x) => [x.heading, x.text]), ...(d.faqs ?? []).flatMap((f) => [f.q, f.a])].filter(Boolean);
  for (const [id, data] of Object.entries(docs)) {
    const parts = flat(data);
    for (const part of parts) {
      for (const sentence of part.split(/(?<=[.!?])\s+|\n\n+/)) {
        const key = words(sentence).join(" ");
        if (key.split(" ").length < 5) continue;
        if (sentences.has(key) && sentences.get(key) !== id) fail(`content/tools/${language}`, `identical sentence in ${sentences.get(key)} and ${id}: "${sentence.slice(0, 70)}"`);
        sentences.set(key, id);
      }
      const w = words(part);
      for (let i = 0; i + SHINGLE <= w.length; i++) {
        const key = w.slice(i, i + SHINGLE).join(" ");
        const owner = shingles.get(key);
        if (owner && owner !== id) fail(`content/tools/${language}`, `${SHINGLE}-word run shared by ${owner} and ${id}: "${key}"`);
        else shingles.set(key, id);
      }
    }
  }
}

if (errors.length) { console.error(errors.map((e) => `FAIL ${e}`).join("\n")); console.error(`\n${errors.length} problem(s)`); process.exit(1); }
console.log(`Content OK: ${english.length} tool(s) in ${languages.length} language folder(s), no shared wording.`);
