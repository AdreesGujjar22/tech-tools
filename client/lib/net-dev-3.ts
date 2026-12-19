import { XMLValidator } from "fast-xml-parser";
export type Ipv4RangeResult = { start: string; end: string; cidr: string; total: number; addresses: string[]; truncated: boolean };

function ipToNumber(value: string) {
  const parts = value.trim().split(".");
  if (parts.length !== 4 || parts.some((part) => !/^(0|[1-9]\d{0,2})$/.test(part) || Number(part) > 255)) throw new Error("Invalid IPv4 address");
  return parts.reduce((result, part) => result * 256 + Number(part), 0);
}
function numberToIp(value: number) { return [(value >>> 24) & 255, (value >>> 16) & 255, (value >>> 8) & 255, value & 255].join("."); }
function parseCidr(value: string) { const [rawIp, rawPrefix] = value.trim().split("/"); const ip = ipToNumber(rawIp); const prefix = Number(rawPrefix); if (!Number.isInteger(prefix) || prefix < 0 || prefix > 32) throw new Error("Invalid CIDR prefix"); const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0; const start = (ip & mask) >>> 0; const end = (start | (~mask >>> 0)) >>> 0; return { start, end, prefix }; }
function cidrForRange(start: number, end: number) { let prefix = 32; for (let bit = 31; bit >= 0; bit -= 1) { if (((start >>> bit) & 1) !== ((end >>> bit) & 1)) { prefix = 31 - bit; break; } } const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0; const network = (start & mask) >>> 0; return `${numberToIp(network)}/${prefix}`; }

export function expandIpv4Range(startInput: string, endInput: string, limit = 1024): Ipv4RangeResult {
  const startParsed = startInput.includes("/") ? parseCidr(startInput) : { start: ipToNumber(startInput), end: ipToNumber(startInput) };
  const endParsed = endInput.trim() ? (endInput.includes("/") ? parseCidr(endInput) : { start: ipToNumber(endInput), end: ipToNumber(endInput) }) : startParsed;
  const start = startInput.includes("/") && !endInput.trim() ? startParsed.start : startParsed.start;
  const end = startInput.includes("/") && !endInput.trim() ? startParsed.end : endParsed.end;
  if (end < start) throw new Error("The end address must not be lower than the start address");
  if (!Number.isInteger(limit) || limit < 1 || limit > 65536) throw new Error("The output limit must be between 1 and 65536");
  const total = end - start + 1;
  const addresses = Array.from({ length: Math.min(total, limit) }, (_, index) => numberToIp(start + index));
  return { start: numberToIp(start), end: numberToIp(end), cidr: cidrForRange(start, end), total, addresses, truncated: total > limit };
}

export type XmlIndent = "2" | "4" | "tab";
// A piece of XML: a tag, a comment, CDATA, a declaration or text.
const xmlToken = /<!--[\s\S]*?-->|<!\[CDATA\[[\s\S]*?\]\]>|<\?[\s\S]*?\?>|<![^>]*>|<\/?[^\s>/]+(?:\s+[^\s=>/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'))?)*\s*\/?>|[^<]+/g;
type XmlNode = { kind: "element"; open: string; close: string; children: XmlNode[] } | { kind: "leaf"; raw: string };
// Text inside elements is never changed: an element that holds text keeps its content on one line exactly as written.
export function formatXml(input: string, indent: XmlIndent = "2") {
  const source = input.trim();
  if (!source) return "";
  const check = XMLValidator.validate(source);
  if (check !== true) throw new Error(`Invalid XML syntax: ${check.err.msg} (line ${check.err.line})`);
  const unit = indent === "tab" ? "\t" : " ".repeat(Number(indent));
  const root: XmlNode = { kind: "element", open: "", close: "", children: [] };
  const stack: Array<Extract<XmlNode, { kind: "element" }>> = [root];
  for (const token of source.match(xmlToken) ?? []) {
    const top = stack[stack.length - 1];
    if (token.startsWith("</")) { const node = stack.pop()!; node.close = token; }
    else if (token.startsWith("<") && !token.startsWith("<!") && !token.startsWith("<?") && !token.endsWith("/>")) { const node: Extract<XmlNode, { kind: "element" }> = { kind: "element", open: token, close: "", children: [] }; top.children.push(node); stack.push(node); }
    else top.children.push({ kind: "leaf", raw: token });
  }
  const flat = (node: XmlNode): string => node.kind === "leaf" ? node.raw : `${node.open}${node.children.map(flat).join("")}${node.close}`;
  const lines: string[] = [];
  const walk = (node: XmlNode, depth: number) => {
    const pad = unit.repeat(depth);
    if (node.kind === "leaf") { if (node.raw.trim()) lines.push(pad + node.raw.trim()); return; }
    const meaningful = node.children.filter((child) => child.kind !== "leaf" || child.raw.trim());
    const hasText = meaningful.some((child) => child.kind === "leaf" && (!child.raw.trim().startsWith("<") || child.raw.trim().startsWith("<![CDATA[")));
    if (!meaningful.length || hasText) { lines.push(pad + flat(node).replace(/>\s+$/, ">")); return; }
    lines.push(pad + node.open);
    meaningful.forEach((child) => walk(child, depth + 1));
    lines.push(pad + node.close);
  };
  root.children.forEach((child) => walk(child, 0));
  return lines.join("\n");
}

export function decodeOutlookSafelink(value: string) {
  let url: URL;
  // A link copied from HTML source has &amp; in place of &; undo that before reading the parameters.
  try { url = new URL(value.trim().replace(/&amp;/g, "&")); } catch { throw new Error("Invalid URL"); }
  if (!/\.safelinks\.protection\.outlook\.com$/i.test(url.hostname)) throw new Error("This is not an Outlook SafeLink URL");
  const target = url.searchParams.get("url");
  if (!target) throw new Error("The SafeLink does not contain a target URL");
  // searchParams has already removed the one layer of encoding Outlook added; decoding again would damage addresses that really contain %20 or %26.
  return target;
}

export type GitMemoCommand = { category: string; command: string; description: string };
export const gitMemoCommands: GitMemoCommand[] = [
  { category: "Setup", command: "git config --global user.name \"[name]\"", description: "Set your global author name" },
  { category: "Setup", command: "git config --global user.email \"[email]\"", description: "Set your global author email" },
  { category: "Setup", command: "git init", description: "Create a repository" },
  { category: "Setup", command: "git clone [url]", description: "Clone an existing repository" },
  { category: "Branching", command: "git branch", description: "List local branches" },
  { category: "Branching", command: "git switch -c [branch]", description: "Create and switch to a branch" },
  { category: "Branching", command: "git merge [branch]", description: "Merge a branch into the current branch" },
  { category: "Stashing", command: "git stash", description: "Temporarily save tracked changes" },
  { category: "Stashing", command: "git stash pop", description: "Restore the latest stash" },
  { category: "Inspection", command: "git status", description: "Show working tree status" },
  { category: "Inspection", command: "git log --oneline", description: "View compact commit history" },
  { category: "Inspection", command: "git diff", description: "Show unstaged changes" },
  { category: "Undo", command: "git restore [file]", description: "Discard unstaged file changes" },
  { category: "Undo", command: "git reset HEAD~1", description: "Undo the latest commit and keep changes" },
  { category: "Undo", command: "git commit --amend --no-edit", description: "Add changes to the latest commit" },
  { category: "Everyday", command: "git add [file]", description: "Stage a file for the next commit" },
  { category: "Everyday", command: "git add -p", description: "Stage changes piece by piece" },
  { category: "Everyday", command: "git commit -m \"[message]\"", description: "Commit the staged changes" },
  { category: "Everyday", command: "git push", description: "Upload local commits to the remote" },
  { category: "Everyday", command: "git pull --rebase", description: "Fetch and replay your commits on top" },
  { category: "Everyday", command: "git fetch --prune", description: "Download updates and drop deleted remote branches" },
  { category: "Remotes", command: "git remote -v", description: "List remotes with their URLs" },
  { category: "Remotes", command: "git push -u origin [branch]", description: "Push a new branch and set its upstream" },
  { category: "Branching", command: "git switch [branch]", description: "Switch to an existing branch" },
  { category: "Branching", command: "git branch -d [branch]", description: "Delete a merged branch" },
  { category: "Branching", command: "git rebase [branch]", description: "Replay your commits on top of another branch" },
  { category: "Branching", command: "git cherry-pick [commit]", description: "Copy one commit onto the current branch" },
  { category: "Tags", command: "git tag -a [tag] -m \"[message]\"", description: "Create an annotated tag" },
  { category: "Tags", command: "git push --tags", description: "Upload all local tags" },
  { category: "Stashing", command: "git stash list", description: "Show saved stashes" },
  { category: "Inspection", command: "git log --oneline --graph --all", description: "Draw the branch history as a graph" },
  { category: "Inspection", command: "git show [commit]", description: "Show one commit and its changes" },
  { category: "Inspection", command: "git blame [file]", description: "See who last changed each line" },
  { category: "Inspection", command: "git diff --staged", description: "Show changes that are staged" },
  { category: "Undo", command: "git restore --staged [file]", description: "Unstage a file and keep its changes" },
  { category: "Undo", command: "git revert [commit]", description: "Make a new commit that undoes an earlier one" },
  { category: "Undo", command: "git reset --hard HEAD", description: "Throw away all uncommitted changes (cannot be undone)" },
  { category: "Undo", command: "git clean -fd", description: "Delete untracked files and folders (cannot be undone)" },
];
