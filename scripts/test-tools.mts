import assert from "node:assert/strict";
import yaml from "js-yaml";
import { dockerRunToCompose } from "../client/lib/dev-tools-3.ts";
import { convertList } from "../client/lib/converter-tools-3.ts";
import { convertIntegerBase } from "../client/lib/converter-tools-2.ts";
import { convertIPv4 } from "../client/lib/dev-text-4.ts";
import { generateIpv6Ula } from "../client/lib/net-dev-2.ts";
import { parseColor, colorToHex, colorToRgb, colorToHsl, colorToHsv, colorToCmyk } from "../client/lib/media-visual-tools.ts";
let n = 0; const ok = (_: string, fn: () => void) => { fn(); n++; };
const dc = (cmd: string) => yaml.load(dockerRunToCompose(cmd).replace(/^#.*\n/, "")) as any;

ok("docker basic", () => {
  const d = dc('docker run -d --name web -p 8080:80 -v ./html:/usr/share/nginx/html:ro -e NODE_ENV=production --restart unless-stopped nginx:latest');
  const s = d.services.web;
  assert.equal(s.image, "nginx:latest"); assert.deepEqual(s.ports, ["8080:80"]); assert.deepEqual(s.environment, ["NODE_ENV=production"]);
  assert.equal(s.restart, "unless-stopped"); assert.equal(s.detach, undefined); assert.equal(d.volumes, undefined);
});
ok("docker flags and command", () => {
  const d = dc('docker run --rm -it --network=host -e "A=b c" --env-file .env --cpus 2 -m 512m --privileged --cap-add NET_ADMIN --label x=y -p 127.0.0.1:80:80/tcp postgres:16 postgres -c max_connections=200');
  const s = d.services.postgres;
  assert.equal(s.network_mode, "host"); assert.deepEqual(s.environment, ["A=b c"]); assert.deepEqual(s.env_file, [".env"]);
  assert.equal(s.cpus, 2); assert.equal(s.mem_limit, "512m"); assert.equal(s.privileged, true); assert.equal(s.tty, true); assert.equal(s.stdin_open, true);
  assert.deepEqual(s.cap_add, ["NET_ADMIN"]); assert.deepEqual(s.labels, { x: "y" });
  assert.deepEqual(s.command, ["postgres", "-c", "max_connections=200"]);
});
ok("docker continuation", () => { const s = dc("docker run \\\n -p 3000:3000 \\\n node:20 npm start").services.node; assert.equal(s.image, "node:20"); assert.deepEqual(s.ports, ["3000:3000"]); assert.deepEqual(s.command, ["npm", "start"]); });
ok("docker named volume and network", () => { const d = dc("docker run -v data:/var/lib/x --network backend redis"); assert.deepEqual(d.volumes, { data: {} }); assert.deepEqual(d.networks, { backend: { external: true } }); });
ok("docker restart no quoted", () => { const t = dockerRunToCompose("docker run --restart=no alpine"); assert.equal(dc("docker run --restart=no alpine").services.alpine.restart, "no"); assert.ok(t.includes("restart:")); });
ok("docker clustered short", () => assert.equal(dc("docker run -dit -p8080:80 nginx").services.nginx.ports[0], "8080:80"));
ok("docker errors", () => { assert.throws(() => dockerRunToCompose("docker run -d")); assert.throws(() => dockerRunToCompose('docker run -e "A nginx')); assert.throws(() => dockerRunToCompose("ls -la")); });
ok("docker registry image name", () => assert.ok(dc("docker run ghcr.io/org/app:1.2").services.app));

const base = { trim: true, unique: false, sort: "none" as const, reverse: false, prefix: "", suffix: "", separator: "\n", listPrefix: "", listSuffix: "" };
ok("list numeric", () => assert.equal(convertList("10\nx\n2\n-1", { ...base, sort: "numeric" }), "-1\n2\n10\nx"));
ok("list wrap", () => assert.equal(convertList("a\nb", { ...base, prefix: "'", suffix: "'", separator: ", ", listPrefix: "[", listSuffix: "]" }), "['a', 'b']"));
ok("list unique trim", () => assert.equal(convertList(" a \na\n\nb", { ...base, unique: true }), "a\nb"));
ok("list reverse", () => assert.equal(convertList("a\nb\nc", { ...base, reverse: true }), "c\nb\na"));

ok("base basic", () => { assert.equal(convertIntegerBase("ff", 16, 2), "11111111"); assert.equal(convertIntegerBase("zz", 36, 10), "1295"); assert.equal(convertIntegerBase("0", 10, 2), "0"); });
ok("base prefix sign sep", () => { assert.equal(convertIntegerBase("0xFF", 16, 10), "255"); assert.equal(convertIntegerBase("-ff", 16, 10), "-255"); assert.equal(convertIntegerBase("1 000", 10, 16), "3e8"); assert.equal(convertIntegerBase("0b101", 2, 10), "5"); assert.equal(convertIntegerBase("1_000", 10, 10), "1000"); });
ok("base big", () => assert.equal(convertIntegerBase("ffffffffffffffffffff", 16, 10), "1208925819614629174706175"));
ok("base errors", () => { assert.throws(() => convertIntegerBase("2", 2, 10)); assert.throws(() => convertIntegerBase("1", 1, 10)); });

ok("ipv4 forms", () => {
  const a = convertIPv4("192.168.1.1", "dotted"); assert.equal(a.decimal, "3232235777"); assert.equal(a.hexadecimal, "0xC0A80101");
  assert.deepEqual(convertIPv4("0xC0A80101", "hex"), a); assert.deepEqual(convertIPv4("3232235777", "decimal"), a);
  assert.deepEqual(convertIPv4("0b11000000101010000000000100000001", "binary"), a); assert.deepEqual(convertIPv4("30052000401", "octal"), a);
  assert.equal(convertIPv4("0.0.0.0", "dotted").decimal, "0"); assert.equal(convertIPv4("255.255.255.255", "dotted").decimal, "4294967295");
});
ok("ipv4 errors", () => { for (const [v, f] of [["256.1.1.1", "dotted"], ["1.2.3", "dotted"], ["4294967296", "decimal"], ["01.2.3.4", "dotted"], ["", "dotted"]] as const) assert.throws(() => convertIPv4(v, f)); });

ok("ula", () => { for (let i = 0; i < 50; i++) { const u = generateIpv6Ula(); assert.match(u.prefix, /^fd[0-9a-f]{2}:[0-9a-f]{4}:[0-9a-f]{4}::\/48$/); assert.match(u.firstSubnet, /::\/64$/); } assert.notEqual(generateIpv6Ula().prefix, generateIpv6Ula().prefix); });

ok("color roundtrip", () => {
  const c = parseColor("#1ea54c", "hex")!;
  assert.equal(colorToRgb(c), "rgb(30, 165, 76)"); assert.equal(colorToHsl(c), "hsl(140, 69%, 38%)");
  for (const [fmt, out] of [["rgb", colorToRgb(c)], ["hsl", colorToHsl(c)], ["hsv", colorToHsv(c)], ["cmyk", colorToCmyk(c)]] as const) { const back = parseColor(out, fmt)!; assert.ok(Math.abs(back.r - 30) < 4 && Math.abs(back.g - 165) < 4 && Math.abs(back.b - 76) < 4, fmt); }
});
ok("color alpha", () => { const c = parseColor("#ff000080", "hex")!; assert.equal(colorToRgb(c), "rgba(255, 0, 0, 0.502)"); assert.ok(colorToHsl(c).startsWith("hsla(")); assert.equal(colorToHex(c), "#ff000080"); });
ok("color invalid", () => { assert.equal(parseColor("rgb(300,0,0)", "rgb"), null); assert.equal(parseColor("hsl(10,120%,50%)", "hsl"), null); assert.equal(parseColor("cmyk(0,0,0)", "cmyk"), null); assert.equal(parseColor("#12", "hex"), null); assert.equal(parseColor("rgb(1,2,3,4,5)", "rgb"), null); assert.equal(parseColor("rgb(1,2,3,2)", "rgb"), null); });
ok("color known", () => { assert.equal(colorToHex(parseColor("rgb(255, 255, 255)", "rgb")!), "#ffffff"); assert.equal(colorToHex(parseColor("hsl(0, 100%, 50%)", "hsl")!), "#ff0000"); assert.equal(colorToHex(parseColor("hsv(120, 100%, 100%)", "hsv")!), "#00ff00"); assert.equal(colorToHex(parseColor("cmyk(0%, 0%, 0%, 100%)", "cmyk")!), "#000000"); assert.equal(colorToHex(parseColor("hsl(-120, 100%, 50%)", "hsl")!), "#0000ff"); });
console.log(`All ${n} checks passed`);
