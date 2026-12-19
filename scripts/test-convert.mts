// Checks the TOML, YAML and XML converters. Run: npm run test:convert
import { jsonToXml, tomlToJson } from "../client/lib/converter-tools-3.ts";
import { tomlToYaml, prettifyYaml } from "../client/lib/dev-conv-5.ts";
import { formatXml } from "../client/lib/net-dev-3.ts";
import { jsonLd } from "../client/lib/json-ld.ts";
let failed = 0;
const eq = (name: string, got: unknown, want: unknown) => { const ok = JSON.stringify(got) === JSON.stringify(want); if (!ok) { failed++; console.log("FAIL", name, "\n  got ", JSON.stringify(got), "\n  want", JSON.stringify(want)); } else console.log("ok  ", name); };
const fails = (f: () => unknown) => { try { f(); return "no error"; } catch { return "error"; } };

const toml = 'title = "A # not a comment"\nports = [\n  8000,\n  8001,\n]\n[owner]\nname = "Tom"\n[[products]]\nname = "Hammer"\n[[products]]\nname = "Nail"\n[db.conn]\nserver = { host = "a", port = 5 }\n"quoted key" = true\nml = """\nline1\nline2"""\n';
const expected = { title: "A # not a comment", ports: [8000, 8001], owner: { name: "Tom" }, products: [{ name: "Hammer" }, { name: "Nail" }], db: { conn: { server: { host: "a", port: 5 }, "quoted key": true, ml: "line1\nline2" } } };
eq("toml to json", JSON.parse(tomlToJson(toml)), expected);
eq("toml to yaml keeps data", JSON.parse(JSON.stringify(expected)) && prettifyYaml(tomlToYaml(toml), 2, true), JSON.stringify(expected));
eq("toml bad", fails(() => tomlToJson("a = ")), "error");
eq("toml empty", tomlToJson("  "), "");
eq("toml to yaml indent 4", tomlToYaml("[a]\nb = [1]\n", 4), "a:\n    b:\n        - 1");

const yaml = "a: 1\nlist:\n  - x: 1\n    y: [1, 2]\n  - z\nmulti: |\n  line1\n  line2\nq: 'it''s'\n";
eq("yaml minify", prettifyYaml(yaml, 2, true), '{"a":1,"list":[{"x":1,"y":[1,2]},"z"],"multi":"line1\\nline2\\n","q":"it\'s"}');
eq("yaml pretty", prettifyYaml("a:   1\nb:\n    - 1\n    -   2\n", 2, false), "a: 1\nb:\n  - 1\n  - 2");
eq("yaml bad", fails(() => prettifyYaml("a: [1, 2", 2, false)), "error");

const xml = '<?xml version="1.0"?><root a="1"><!-- c --><item id="x">Hello &amp; bye</item><item id="y"/><data><![CDATA[<raw>]]></data><mixed>text <b>bold</b> tail</mixed></root>';
eq("xml format", formatXml(xml, "2"), '<?xml version="1.0"?>\n<root a="1">\n  <!-- c -->\n  <item id="x">Hello &amp; bye</item>\n  <item id="y"/>\n  <data><![CDATA[<raw>]]></data>\n  <mixed>text <b>bold</b> tail</mixed>\n</root>');
eq("xml format tabs", formatXml("<a><b>1</b></a>", "tab"), "<a>\n\t<b>1</b>\n</a>");
eq("xml text unchanged", formatXml("<a>  keep   spaces  </a>", "2"), "<a>  keep   spaces  </a>");
eq("xml already formatted is stable", formatXml(formatXml(xml, "4"), "4"), formatXml(xml, "4"));
eq("xml mismatched tags", fails(() => formatXml("<a><b></a>", "2")), "error");
eq("xml open quote", fails(() => formatXml('<a b="1>x</a>', "2")), "error");
eq("xml empty", formatXml("  ", "2"), "");
eq("json to xml", jsonToXml('{"a":1,"b":[1,2],"c":{"d":"x & <y>"}}', "root"), "<root><a>1</a><b>1</b><b>2</b><c><d>x &amp; &lt;y&gt;</d></c></root>");
// JSON-LD must never be able to close its script tag
const ld = jsonLd({ a: "</script><script>alert(1)</script>", b: "x\u2028y" });
eq("jsonld no raw angle bracket", ld.includes("<"), false);
eq("jsonld round trip", JSON.parse(ld), { a: "</script><script>alert(1)</script>", b: "x\u2028y" });
console.log(failed ? `${failed} FAILED` : "All checks passed");
process.exit(failed ? 1 : 0);
