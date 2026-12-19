import yaml from "js-yaml";
export function encodeBase64(value: string, urlSafe = false) {
  const bytes = new TextEncoder().encode(value);
  let binary = "";
  bytes.forEach((byte) => { binary += String.fromCharCode(byte); });
  const encoded = btoa(binary);
  return urlSafe ? encoded.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "") : encoded;
}

export function decodeBase64(value: string, urlSafe = false) {
  const normalized = value.trim().replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized + "=".repeat((4 - normalized.length % 4) % 4);
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(padded)) throw new Error("Invalid base64");
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
}

function words(value: string) {
  return value.replace(/([a-z\d])([A-Z])/g, "$1 $2").split(/[^\p{L}\p{N}]+/u).filter(Boolean);
}
function title(value: string) { return value ? value[0].toLocaleUpperCase() + value.slice(1).toLocaleLowerCase() : ""; }
export function convertCases(value: string) {
  const parts = words(value).map((part) => part.toLocaleLowerCase());
  return { lowercase: value.toLocaleLowerCase(), uppercase: value.toLocaleUpperCase(), camelCase: parts.map((part, index) => index ? title(part) : part).join(""), capitalCase: parts.map(title).join(" "), constantCase: parts.map((part) => part.toLocaleUpperCase()).join("_"), dotCase: parts.join("."), headerCase: parts.map(title).join(" "), noCase: parts.join(" "), kebabCase: parts.join("-"), PascalCase: parts.map(title).join(""), pathCase: parts.join("/"), sentenceCase: parts.length ? `${title(parts.join(" "))}.` : "", snakeCase: parts.join("_"), mockingCase: [...value].map((char, index) => index % 2 ? char.toLocaleLowerCase() : char.toLocaleUpperCase()).join("") };
}

export function encodeUrl(value: string) { return encodeURIComponent(value); }
export function decodeUrl(value: string) { return decodeURIComponent(value); }

function scalar(value: string): unknown {
  const trimmed = value.trim();
  if (trimmed === "null") return null;
  if (trimmed === "true") return true;
  if (trimmed === "false") return false;
  if (/^-?\d+(\.\d+)?$/.test(trimmed)) return Number(trimmed);
  if ((trimmed.startsWith("\"") && trimmed.endsWith("\"")) || (trimmed.startsWith("'") && trimmed.endsWith("'"))) return trimmed.slice(1, -1);
  return trimmed;
}

export function jsonToYaml(value: string) {
  return yaml.dump(JSON.parse(value), { indent: 2, lineWidth: -1, noRefs: true }).trimEnd();
}

export function yamlToJson(value: string) {
  if (!value.trim()) return "";
  return JSON.stringify(yaml.load(value, { schema: yaml.JSON_SCHEMA }), null, 2);
}
