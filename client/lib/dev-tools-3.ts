import yaml from "js-yaml";
import { stringify as stringifyToml } from "smol-toml";
export type RegexMatch = { index: number; value: string; captures: Array<{ name: string; value: string; start: number; end: number }>; groups: Array<{ name: string; value: string; start: number; end: number }> };

export function testRegex(pattern: string, text: string, flags: string) {
  const regex = new RegExp(pattern, flags.includes("g") ? flags : `${flags}g`);
  const matches: RegexMatch[] = [];
  let match: RegExpExecArray | null;
  while ((match = regex.exec(text))) {
    matches.push({ index: match.index, value: match[0], captures: match.slice(1).map((value, index) => ({ name: String(index + 1), value: value ?? "", start: value == null ? -1 : match!.index + match![0].indexOf(value), end: value == null ? -1 : match!.index + match![0].indexOf(value) + value.length })), groups: Object.entries(match.groups ?? {}).map(([name, value]) => ({ name, value: value ?? "", start: value == null ? -1 : match!.index + match![0].indexOf(value), end: value == null ? -1 : match!.index + match![0].indexOf(value) + value.length })) });
    if (!match[0]) regex.lastIndex += 1;
  }
  return matches;
}

function shellTokens(command: string) {
  const tokens: string[] = []; let current = ""; let quote = ""; let has = false;
  const text = command.trim().replace(/\\\r?\n/g, " ");
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (quote) {
      if (char === quote) quote = "";
      else if (char === "\\" && quote === '"' && i + 1 < text.length && '"\\$`'.includes(text[i + 1])) current += text[++i];
      else current += char;
    } else if (char === "'" || char === '"') { quote = char; has = true; }
    else if (char === "\\" && i + 1 < text.length) { current += text[++i]; has = true; }
    else if (/\s/.test(char)) { if (current || has) { tokens.push(current); current = ""; has = false; } }
    else { current += char; has = true; }
  }
  if (quote) throw new Error("Unclosed quote in the command");
  if (current || has) tokens.push(current);
  return tokens;
}

const VALUE_FLAGS = new Set(["-p", "--publish", "-v", "--volume", "-e", "--env", "--env-file", "--name", "--restart", "--network", "--net", "-h", "--hostname", "-u", "--user", "-w", "--workdir", "-l", "--label", "--entrypoint", "--cap-add", "--cap-drop", "--device", "--add-host", "--dns", "--tmpfs", "-m", "--memory", "--cpus", "--shm-size", "--platform", "--stop-signal", "--pull", "--expose", "--group-add", "--security-opt", "--sysctl", "--ulimit", "--log-driver", "--log-opt", "--mount", "--link", "--ip", "--ip6", "--mac-address", "--network-alias", "--health-cmd", "--health-interval", "--health-retries", "--health-timeout", "--health-start-period", "--runtime", "--pid", "--ipc", "--uts", "--cgroup-parent", "--cpuset-cpus", "--cpu-shares", "--memory-swap", "--memory-reservation", "--pids-limit", "--stop-timeout", "--volumes-from", "-a", "--attach", "--gpus", "--cidfile", "--label-file", "--oom-score-adj", "--blkio-weight", "--isolation", "--storage-opt", "--volume-driver", "--domainname", "--dns-search", "--dns-option", "--device-cgroup-rule"]);
const SHORT_WITH_VALUE = ["p", "v", "e", "h", "u", "w", "l", "m", "a"];
const SHORT_BOOLEANS = "dit";

export function dockerRunToCompose(command: string) {
  let tokens = shellTokens(command);
  while (tokens[0] === "sudo") tokens = tokens.slice(1);
  if (tokens[0] === "docker") tokens = tokens.slice(1);
  if (tokens[0] === "container") tokens = tokens.slice(1);
  if (tokens[0] === "run") tokens = tokens.slice(1);
  else if (tokens.length) throw new Error("Start the command with docker run");
  const ports: string[] = [], volumes: string[] = [], environment: string[] = [], envFiles: string[] = [], networks: string[] = [], capAdd: string[] = [], capDrop: string[] = [], devices: string[] = [], extraHosts: string[] = [], dns: string[] = [], tmpfs: string[] = [], expose: string[] = [], skipped: string[] = [];
  const labels: Record<string, string> = {};
  const service: Record<string, unknown> = {};
  let image = ""; let command_: string[] = []; let networkMode = "";
  const apply = (flag: string, value: string) => {
    switch (flag) {
      case "-p": case "--publish": ports.push(value); break;
      case "-v": case "--volume": volumes.push(value); break;
      case "-e": case "--env": environment.push(value); break;
      case "--env-file": envFiles.push(value); break;
      case "--name": service.container_name = value; break;
      case "--restart": service.restart = value; break;
      case "--network": case "--net": if (["host", "none", "bridge"].includes(value) || value.startsWith("container:")) networkMode = value; else networks.push(value); break;
      case "-h": case "--hostname": service.hostname = value; break;
      case "-u": case "--user": service.user = value; break;
      case "-w": case "--workdir": service.working_dir = value; break;
      case "-l": case "--label": { const at = value.indexOf("="); if (at < 0) labels[value] = ""; else labels[value.slice(0, at)] = value.slice(at + 1); break; }
      case "--entrypoint": service.entrypoint = shellTokens(value).length > 1 ? shellTokens(value) : value; break;
      case "--cap-add": capAdd.push(value); break;
      case "--cap-drop": capDrop.push(value); break;
      case "--device": devices.push(value); break;
      case "--add-host": extraHosts.push(value.replace(/^([^:=]+)[:=]/, "$1:")); break;
      case "--dns": dns.push(value); break;
      case "--tmpfs": tmpfs.push(value); break;
      case "--expose": expose.push(value); break;
      case "-m": case "--memory": service.mem_limit = value; break;
      case "--cpus": service.cpus = Number.isFinite(Number(value)) ? Number(value) : value; break;
      case "--shm-size": service.shm_size = value; break;
      case "--platform": service.platform = value; break;
      case "--stop-signal": service.stop_signal = value; break;
      case "--pull": service.pull_policy = value; break;
      default: skipped.push(`${flag} ${value}`.trim());
    }
  };
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    if (token === "--") { if (!image) { image = tokens[i + 1] ?? ""; command_ = tokens.slice(i + 2); } else command_ = tokens.slice(i + 1); break; }
    if (!token.startsWith("-") || token === "-") { image = token; command_ = tokens.slice(i + 1); break; }
    if (token.startsWith("--")) {
      const eq = token.indexOf("=");
      const flag = eq > 0 ? token.slice(0, eq) : token;
      if (eq > 0) apply(flag, token.slice(eq + 1));
      else if (VALUE_FLAGS.has(flag)) { if (i + 1 >= tokens.length) throw new Error(`${flag} needs a value`); apply(flag, tokens[++i]); }
      else if (flag === "--detach" || flag === "--rm" || flag === "--sig-proxy" || flag === "--quiet") skipped.push(flag);
      else if (flag === "--interactive") service.stdin_open = true;
      else if (flag === "--tty") service.tty = true;
      else if (flag === "--privileged") service.privileged = true;
      else if (flag === "--init") service.init = true;
      else if (flag === "--read-only") service.read_only = true;
      else skipped.push(flag);
      continue;
    }
    const body = token.slice(1);
    if ([...body].every((ch) => SHORT_BOOLEANS.includes(ch))) {
      for (const ch of body) { if (ch === "i") service.stdin_open = true; else if (ch === "t") service.tty = true; else skipped.push("-d"); }
    } else if (SHORT_WITH_VALUE.includes(body[0])) {
      if (body.length > 1) apply(`-${body[0]}`, body.slice(body[1] === "=" ? 2 : 1));
      else { if (i + 1 >= tokens.length) throw new Error(`-${body} needs a value`); apply(token, tokens[++i]); }
    } else skipped.push(token);
  }
  if (!image) throw new Error("A Docker image is required");

  const baseName = (service.container_name as string | undefined) ?? image.replace(/@.*$/, "").replace(/:[^/:]*$/, "").split("/").pop() ?? "app";
  const serviceName = baseName.replace(/[^A-Za-z0-9_.-]/g, "-").replace(/^-+/, "") || "app";
  const body: Record<string, unknown> = { image };
  if (service.container_name) body.container_name = service.container_name;
  if (command_.length) body.command = command_;
  for (const key of ["entrypoint", "restart", "hostname", "user", "working_dir", "platform", "pull_policy", "stop_signal", "mem_limit", "cpus", "shm_size", "privileged", "init", "read_only", "stdin_open", "tty"]) if (service[key] !== undefined) body[key] = service[key];
  if (ports.length) body.ports = ports;
  if (expose.length) body.expose = expose;
  if (volumes.length) body.volumes = volumes;
  if (tmpfs.length) body.tmpfs = tmpfs;
  if (environment.length) body.environment = environment;
  if (envFiles.length) body.env_file = envFiles;
  if (Object.keys(labels).length) body.labels = labels;
  if (capAdd.length) body.cap_add = capAdd;
  if (capDrop.length) body.cap_drop = capDrop;
  if (devices.length) body.devices = devices;
  if (extraHosts.length) body.extra_hosts = extraHosts;
  if (dns.length) body.dns = dns;
  if (networkMode) body.network_mode = networkMode;
  else if (networks.length) body.networks = networks;

  const namedVolumes = volumes.map((entry) => entry.split(":")[0]).filter((source) => source && !/^[./~]/.test(source) && !source.includes("/") && !/^[A-Za-z]:/.test(source));
  const doc: Record<string, unknown> = { services: { [serviceName]: body } };
  if (!networkMode && networks.length) doc.networks = Object.fromEntries(networks.map((name) => [name, { external: true }]));
  if (namedVolumes.length) doc.volumes = Object.fromEntries([...new Set(namedVolumes)].map((name) => [name, {}]));
  const comments = skipped.length ? `# Not converted (no Compose key, or run-time only): ${skipped.join(", ")}\n` : "";
  return comments + yaml.dump(doc, { lineWidth: -1, noRefs: true, indent: 2 }).trimEnd();
}

function scalar(value: string): unknown { const clean = value.trim().replace(/\s+#.*$/, ""); if (!clean) return {}; if (clean === "null" || clean === "~") return null; if (clean === "true") return true; if (clean === "false") return false; if (/^-?\d+(\.\d+)?$/.test(clean)) return Number(clean); if ((clean.startsWith('"') && clean.endsWith('"')) || (clean.startsWith("'") && clean.endsWith("'"))) return clean.slice(1, -1); if (clean.startsWith("[") && clean.endsWith("]")) return clean.slice(1, -1).split(",").map(item => scalar(item)); return clean; }
export function parseYaml(value: string): unknown { const lines = value.split(/\r?\n/).map(line => ({ indent: line.search(/\S|$/), text: line.trim() })).filter(line => line.text && !line.text.startsWith("#")); const parse = (start: number, indent: number): [unknown, number] => { const array = lines[start]?.text.startsWith("-"); const object: Record<string, unknown> = {}; const list: unknown[] = []; let index = start; while (index < lines.length && lines[index].indent === indent) { const line = lines[index].text; if (array) { if (!line.startsWith("-")) break; const content = line.slice(1).trim(); if (content.includes(": ")) { const [key, rest] = content.split(/:(.*)/s).slice(0, 2); const item: Record<string, unknown> = { [key.trim()]: scalar(rest) }; index++; while (index < lines.length && lines[index].indent > indent) { const nested = lines[index].text.split(/:(.*)/s); item[nested[0].trim()] = scalar(nested[1] ?? ""); index++; } list.push(item); } else { list.push(scalar(content)); index++; } } else { const match = line.match(/^([^:]+):(.*)$/); if (!match) throw new Error("Invalid YAML mapping"); const key = match[1].trim(); const rest = match[2].trim(); if (rest) { object[key] = scalar(rest); index++; } else if (index + 1 < lines.length && lines[index + 1].indent > indent) { const [child, next] = parse(index + 1, lines[index + 1].indent); object[key] = child; index = next; } else { object[key] = null; index++; } } } return [array ? list : object, index]; }; if (!lines.length) return null; return parse(0, lines[0].indent)[0]; }
export function yamlToJson(value: string) { if (!value.trim()) return ""; return JSON.stringify(yaml.load(value, { schema: yaml.JSON_SCHEMA }), null, 2); }
function tomlScalar(value: unknown) { if (typeof value === "string") return JSON.stringify(value); if (value === null) return ""; return String(value); }
// TOML has no null, so keys whose value is null are left out (arrays keep their other items).
function withoutNulls(value: unknown): unknown {
  if (Array.isArray(value)) return value.filter((item) => item !== null).map(withoutNulls);
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).filter(([, item]) => item !== null).map(([key, item]) => [key, withoutNulls(item)]));
  return value;
}
export function yamlToToml(value: string) {
  if (!value.trim()) return "";
  const data = yaml.load(value, { schema: yaml.JSON_SCHEMA });
  if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("TOML requires a top-level mapping");
  return stringifyToml(withoutNulls(data) as Record<string, unknown>).trimEnd();
}

export function escapeHtml(value: string) { return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
// Everything typed is HTML-escaped first, so Markdown can never add its own tags or attributes.
function inlineMarkdown(value: string) {
  return escapeHtml(value)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/!\[([^\]]*)\]\((https?:\/\/[^\s)]+)\)/g, '<img src="$2" alt="$1">')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" rel="noreferrer noopener">$1</a>')
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[^\w])__([^_]+)__(?!\w)/g, "$1<strong>$2</strong>")
    .replace(/~~([^~]+)~~/g, "<del>$1</del>")
    .replace(/\*([^*]+)\*/g, "<em>$1</em>")
    .replace(/(^|[^\w])_([^_]+)_(?!\w)/g, "$1<em>$2</em>");
}
export function markdownToHtml(markdown: string) {
  const lines = markdown.replace(/\r/g, "").split("\n");
  const output: string[] = [];
  let inCode = false;
  let codeOpen = "";
  let codeLines: string[] = [];
  let list: "" | "ul" | "ol" = "";
  let table = false;
  let paragraph: string[] = [];
  let quote: string[] = [];
  const flushParagraph = () => { if (paragraph.length) output.push(`<p>${inlineMarkdown(paragraph.join("\n"))}</p>`); paragraph = []; };
  const flushQuote = () => { if (quote.length) output.push(`<blockquote><p>${inlineMarkdown(quote.join("\n"))}</p></blockquote>`); quote = []; };
  const closeList = () => { if (list) output.push(`</${list}>`); list = ""; };
  const closeTable = () => { if (table) output.push("</tbody></table>"); table = false; };
  const closeBlocks = () => { flushParagraph(); flushQuote(); closeList(); closeTable(); };
  for (let index = 0; index < lines.length; index++) {
    const line = lines[index];
    const fence = line.match(/^```\s*([\w-]*)/);
    if (fence) {
      if (inCode) { output.push(`${codeOpen}${codeLines.map(escapeHtml).join("\n")}\n</code></pre>`); inCode = false; codeLines = []; }
      else { closeBlocks(); codeOpen = fence[1] ? `<pre><code class="language-${fence[1]}">` : "<pre><code>"; inCode = true; }
      continue;
    }
    if (inCode) { codeLines.push(line); continue; }
    if (/^\|.*\|\s*$/.test(line)) {
      if (/^\|\s*:?-+/.test(line)) continue;
      flushParagraph(); flushQuote(); closeList();
      const cells = line.trim().split("|").slice(1, -1).map((cell) => cell.trim());
      if (!table) {
        const hasHeader = /^\|\s*:?-+/.test(lines[index + 1] ?? "");
        output.push(hasHeader ? `<table><thead><tr>${cells.map((cell) => `<th>${inlineMarkdown(cell)}</th>`).join("")}</tr></thead><tbody>` : "<table><tbody>");
        table = true;
        if (hasHeader) continue;
      }
      output.push(`<tr>${cells.map((cell) => `<td>${inlineMarkdown(cell)}</td>`).join("")}</tr>`);
      continue;
    }
    closeTable();
    if (!line.trim()) { closeBlocks(); continue; }
    if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(line)) { closeBlocks(); output.push("<hr>"); continue; }
    const heading = line.match(/^(#{1,6})\s+(.+?)\s*#*\s*$/);
    if (heading) { closeBlocks(); output.push(`<h${heading[1].length}>${inlineMarkdown(heading[2])}</h${heading[1].length}>`); continue; }
    const quoted = line.match(/^\s{0,3}>\s?(.*)$/);
    if (quoted) { flushParagraph(); closeList(); quote.push(quoted[1]); continue; }
    flushQuote();
    const bullet = line.match(/^\s*[-*+]\s+(.+)$/);
    const numbered = line.match(/^\s*\d{1,9}[.)]\s+(.+)$/);
    if (bullet || numbered) {
      flushParagraph();
      const kind = bullet ? "ul" : "ol";
      if (list !== kind) { closeList(); output.push(`<${kind}>`); list = kind; }
      output.push(`<li>${inlineMarkdown((bullet || numbered)![1])}</li>`);
      continue;
    }
    closeList();
    paragraph.push(line.trim());
  }
  if (inCode) output.push(`${codeOpen}${codeLines.map(escapeHtml).join("\n")}\n</code></pre>`);
  closeBlocks();
  return output.join("\n");
}
export function sanitizeHtml(value: string) { return value.replace(/<\/?(script|style|iframe|object|embed|form)(?:\s[^>]*)?>/gi, "").replace(/\s(on\w+|style|srcdoc)\s*=\s*(?:"[^"]*"|'[^']*')/gi, ""); }
