import assert from "node:assert/strict";
import { jsonToToml } from "../client/lib/net-text-5.ts";
import { tomlToJson } from "../client/lib/converter-tools-3.ts";
import { textToBinary, binaryToText, arabicToRoman, romanToArabic } from "../client/lib/converter-tools-2.ts";
import { textToUnicode, unicodeToText, textToNato, natoToText } from "../client/lib/crypto-conv-3.ts";
import { obfuscateBase64, obfuscateHex, obfuscateCharCode } from "../client/lib/text-data-2.ts";
let n = 0; const ok = (name: string, fn: () => void) => { fn(); n++; };

ok("toml roundtrip", () => {
  const src = { title: "a # b", n: 3, f: 1.5, list: [1, 2], t: { x: true, deep: { y: "z" } }, arr: [{ a: 1 }, { a: 2 }], "odd key": 1 };
  assert.deepEqual(JSON.parse(tomlToJson(jsonToToml(JSON.stringify(src)))), src);
});
ok("toml drops null", () => { assert.equal(jsonToToml('{"a":null,"b":1}'), "b = 1"); });
ok("toml top-level array error", () => { assert.throws(() => jsonToToml("[1]"), /object/); });
ok("toml bad json", () => { assert.throws(() => jsonToToml("{")); });
ok("toml empty array kept", () => { assert.match(jsonToToml('{"a":[]}'), /a = \[\]/); });

ok("binary ascii", () => { assert.equal(textToBinary("Hi"), "01001000 01101001"); });
ok("binary utf8 euro", () => { assert.equal(textToBinary("€"), "11100010 10000010 10101100"); });
for (const s of ["Hello", "€ café 😀", "日本語"]) ok("binary roundtrip8 " + s, () => assert.equal(binaryToText(textToBinary(s, 8), 8), s));
for (const s of ["Hello", "€ 😀"]) ok("binary roundtrip16 " + s, () => assert.equal(binaryToText(textToBinary(s, 16), 16), s));
ok("binary bad length", () => assert.throws(() => binaryToText("0101")));
ok("binary invalid utf8", () => assert.throws(() => binaryToText("11111111")));

ok("unicode codepoint", () => assert.equal(textToUnicode("A😀"), "U+0041 U+1F600"));
ok("unicode escape", () => assert.equal(textToUnicode("é😀", "escape"), "\\u00E9 \\u{1F600}"));
ok("unicode decode pair", () => assert.equal(unicodeToText("\\uD83D\\uDE00 \\u0041 U+1F600 \\u{1F600}"), "😀 A 😀 😀"));
ok("unicode lone surrogate kept", () => assert.equal(unicodeToText("\\uD83D"), "\\uD83D"));

ok("nato", () => assert.equal(textToNato("Ab1"), "Alpha Bravo One"));
ok("nato roundtrip", () => assert.equal(natoToText(textToNato("Hi 5")), "HI 5"));

ok("roman", () => { assert.equal(arabicToRoman(1994), "MCMXCIV"); assert.equal(arabicToRoman(3999), "MMMCMXCIX"); assert.equal(arabicToRoman(0), ""); assert.equal(arabicToRoman(4000), ""); });
ok("roman parse", () => { assert.equal(romanToArabic("mcmxciv"), 1994); assert.equal(romanToArabic("IIII"), null); assert.equal(romanToArabic("IC"), null); assert.equal(romanToArabic(""), null); });
ok("roman all", () => { for (let i = 1; i <= 3999; i++) assert.equal(romanToArabic(arabicToRoman(i)), i); });

ok("obf base64 ascii", () => { const o = obfuscateBase64("Hi"); assert.equal(o, 'atob("SGk=")'); assert.equal(eval(o), "Hi"); });
ok("obf base64 utf8", () => { assert.equal(eval(obfuscateBase64("é😀")), "é😀"); });
ok("obf charcode emoji", () => { assert.equal(eval(obfuscateCharCode("a😀")), "a😀"); });
ok("obf hex utf8", () => assert.equal(obfuscateHex("é"), "c3 a9"));
console.log(`All ${n} checks passed`);
