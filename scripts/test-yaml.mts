// Checks the JSON <-> YAML converter. Run: npm run test:yaml
import { jsonToYaml, yamlToJson } from "../client/lib/converter-tools.ts";
import { yamlToJson as yamlToJson2, yamlToToml } from "../client/lib/dev-tools-3.ts";
import { prettifySql } from "../client/lib/network-dev-tools.ts";
let failed = 0;
const eq = (name: string, got: unknown, want: unknown) => { const ok = JSON.stringify(got) === JSON.stringify(want); if (!ok) { failed++; console.log("FAIL", name, got, want); } else console.log("ok  ", name); };
eq("json to yaml", jsonToYaml('{"hello":"world","items":[1,2,3]}'), "hello: world\nitems:\n  - 1\n  - 2\n  - 3");
eq("yaml to json", JSON.parse(yamlToJson("hello: world\nitems:\n  - 1\n  - 2\n  - 3")), { hello: "world", items: [1, 2, 3] });
eq("nested lists", JSON.parse(yamlToJson("a:\n  - b: 1\n    c: [x, y]\n  - d: {e: true}\n")), { a: [{ b: 1, c: ["x", "y"] }, { d: { e: true } }] });
eq("comments + quotes", JSON.parse(yamlToJson("# note\nname: \"John: Doe\"\nn: null\n")), { name: "John: Doe", n: null });
eq("multiline block", JSON.parse(yamlToJson("text: |\n  line one\n  line two\n")), { text: "line one\nline two\n" });
eq("string that looks like number survives", jsonToYaml('{"v":"123"}'), "v: '123'");
eq("round trip", JSON.parse(yamlToJson(jsonToYaml('{"a":{"b":[1,{"c":"x: y"}]},"e":[]}'))), { a: { b: [1, { c: "x: y" }] }, e: [] });
eq("empty input", yamlToJson("  "), "");
// YAML to JSON and TOML page
eq("yaml page json", JSON.parse(yamlToJson2("name: example\nversion: 1\nitems:\n  - one\n  - two")), { name: "example", version: 1, items: ["one", "two"] });
eq("toml basic", yamlToToml("name: example\nversion: 1\nitems:\n  - one\n  - two"), 'name = "example"\nversion = 1\nitems = [ "one", "two" ]');
eq("toml table", yamlToToml("server:\n  host: a\n  port: 80\n"), '[server]\nhost = "a"\nport = 80');
eq("toml array of tables", yamlToToml("list:\n  - a: 1\n  - a: 2\n"), '[[list]]\na = 1\n\n[[list]]\na = 2');
eq("toml drops null", yamlToToml("a: 1\nb: null\n"), "a = 1");
eq("toml needs mapping", (() => { try { yamlToToml("- a\n- b"); return "no error"; } catch { return "error"; } })(), "error");
// SQL formatter
eq("sql basic", prettifySql("select a,b from t where x=1 and y=2;"), "SELECT a, b\nFROM t\nWHERE x=1\n  AND y=2;");
eq("sql keeps string text", prettifySql("select * from t where name = 'Tom and Jerry from here'"), "SELECT *\nFROM t\nWHERE name = 'Tom and Jerry from here'");
eq("sql keeps quoted name", prettifySql('select "order by" from t'), 'SELECT "order by"\nFROM t');
eq("sql keeps comment", prettifySql("select a -- pick from the list\nfrom t"), "SELECT a -- pick from the list\nFROM t");
eq("sql escaped quote", prettifySql("select 'it''s and' from t"), "SELECT 'it''s and'\nFROM t");
console.log(failed ? `${failed} FAILED` : "All checks passed");
process.exit(failed ? 1 : 0);
