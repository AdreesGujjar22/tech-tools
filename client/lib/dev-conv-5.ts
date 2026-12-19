import yaml from "js-yaml";
import { parse as parseTomlText } from "smol-toml";

export type JsonValue = null | boolean | number | string | JsonValue[] | { [key: string]: JsonValue };

// Dates in TOML keep their written form when the data goes through JSON.
export function tomlToYaml(input: string, indent: 2 | 4 = 2) {
  if (!input.trim()) return "";
  const data = JSON.parse(JSON.stringify(parseTomlText(input))) as JsonValue;
  return yaml.dump(data, { indent, lineWidth: -1, noRefs: true }).trimEnd();
}

export function prettifyYaml(input: string, indent: 2 | 4, minify: boolean) {
  if (!input.trim()) return "";
  const parsed = yaml.load(input);
  return minify ? JSON.stringify(parsed) : yaml.dump(parsed, { indent, lineWidth: -1, noRefs: true }).trimEnd();
}

export type EmailDetails = { original: string; normalized: string; localPart: string; domain: string; provider: string; disposable: boolean };
const disposableDomains = new Set(["mailinator.com", "10minutemail.com", "guerrillamail.com", "tempmail.com", "yopmail.com", "dispostable.com"]);
export function normalizeEmail(input: string): EmailDetails {
  const original = input.trim();
  const match = original.match(/^([^@\s]+)@([^@\s]+)$/);
  if (!match || !match[2].includes(".") || match[2].startsWith(".") || match[2].endsWith(".") || match[2].includes("..")) throw new Error(`Invalid email: ${input}`);
  let localPart = match[1];
  let domain = match[2].toLowerCase();
  const provider = domain.split(".")[0];
  if (["gmail.com", "googlemail.com"].includes(domain)) { localPart = localPart.split("+")[0].split(".").join("").toLowerCase(); domain = "gmail.com"; }
  else if (["outlook.com", "hotmail.com", "live.com", "msn.com"].includes(domain)) localPart = localPart.split("+")[0].toLowerCase();
  return { original, normalized: `${localPart}@${domain}`, localPart, domain, provider, disposable: disposableDomains.has(domain) };
}

export type BenchmarkResult = { name: string; duration: number; opsPerSecond: number; percentFromFastest: number };
export function runBenchmarks(snippets: { name: string; code: string }[], iterations: number): BenchmarkResult[] { if (!Number.isInteger(iterations) || iterations < 1 || iterations > 10000000) throw new Error("Iterations must be between 1 and 10,000,000"); const results = snippets.map(({ name, code }, position) => { let run: () => void; try { run = new Function(code) as () => void; run(); } catch (error) { throw new Error(`${name || `Snippet ${position + 1}`}: ${error instanceof Error ? error.message : "could not run"}`); } for (let warm = 0; warm < Math.min(iterations, 200); warm += 1) run(); const start = performance.now(); for (let index = 0; index < iterations; index += 1) run(); const duration = performance.now() - start; return { name: name || "Unnamed", duration, opsPerSecond: duration > 0 ? iterations / (duration / 1000) : Infinity, percentFromFastest: 0 }; }); const fastest = Math.min(...results.map((result) => result.duration)); return results.map((result) => ({ ...result, percentFromFastest: fastest > 0 ? ((result.duration - fastest) / fastest) * 100 : 0 })).sort((a, b) => a.duration - b.duration); }
