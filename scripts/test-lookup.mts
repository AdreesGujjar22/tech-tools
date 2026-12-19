import assert from "node:assert/strict";
import { normalizeEmail } from "../client/lib/dev-conv-5.ts";
import { validateIban } from "../client/lib/final-tools-1.ts";
import { formatMac, lookupMacVendor, analyzeMac } from "../client/lib/net-dev-2.ts";
import { parsePhone } from "../client/lib/text-data-2.ts";
let n = 0; const ok = (_: string, fn: () => void) => { fn(); n++; };

ok("email gmail", () => { const r = normalizeEmail(" John.Doe+news@Gmail.COM "); assert.equal(r.normalized, "johndoe@gmail.com"); assert.equal(r.domain, "gmail.com"); });
ok("email googlemail", () => assert.equal(normalizeEmail("a.b+x@googlemail.com").normalized, "ab@gmail.com"));
ok("email outlook plus", () => assert.equal(normalizeEmail("Sam+tag@Outlook.com").normalized, "sam@outlook.com"));
ok("email yahoo untouched", () => assert.equal(normalizeEmail("a.b+c@yahoo.com").normalized, "a.b+c@yahoo.com"));
ok("email letters s", () => { assert.equal(normalizeEmail("susan@test.sys").normalized, "susan@test.sys"); assert.equal(normalizeEmail("user@mailinator.com").disposable, true); });
ok("email invalid", () => { for (const bad of ["noat", "a@b@c.com", "a@b", "a @b.com", "@x.com", "a@.com", "a@b..com"]) assert.throws(() => normalizeEmail(bad), bad); });

const valid = ["DE89 3704 0044 0532 0130 00", "GB82WEST12345698765432", "FR1420041010050500013M02606", "NL91ABNA0417164300", "GB29NWBK60161331926819", "ES9121000418450200051332", "NO9386011117947", "PK36SCBL0000001123456702", "BR1800360305000010009795493C1", "it60x0542811101000000123456", "CH9300762011623852957"];
for (const i of valid) ok("iban valid " + i, () => { const r = validateIban(i); assert.deepEqual(r.errors, [], i); assert.equal(r.valid, true); });
ok("iban bad check", () => { assert.equal(validateIban("DE89370400440532013001").valid, false); assert.match(validateIban("DE89370400440532013001").friendly, /checksum/); });
ok("iban bad length", () => assert.match(validateIban("DE8937040044053201300").friendly, /length/));
ok("iban unknown country", () => assert.equal(validateIban("XX00").valid, false));
ok("iban empty", () => assert.equal(validateIban("").valid, false));
ok("iban parts", () => { const r = validateIban("DE89370400440532013000"); assert.equal(r.bankIdentifier, "37040044"); assert.equal(r.country, "DE"); });

ok("mac format", () => { assert.equal(formatMac("00:1b:63:84:45:e6", "-"), "00-1B-63-84-45-E6"); assert.equal(formatMac("001B63844 5E6", ".", "lowercase"), "001b.6384.45e6"); assert.equal(formatMac("00-1b-63-84-45-e6", ""), "001B638445E6"); });
ok("mac vendor", () => { assert.equal(lookupMacVendor("001B63844 5E6").vendor, "Apple, Inc."); assert.equal(lookupMacVendor("DC:A6:32:11:22:33").vendor, "Raspberry Pi Trading Ltd"); assert.equal(lookupMacVendor("AA:BB:CC:00:00:00").vendor, "Unknown vendor"); assert.equal(lookupMacVendor("AA:B").vendor, ""); });
ok("mac flags", () => { assert.deepEqual(analyzeMac("00:1B:63:84:45:E6"), { complete: true, multicast: false, locallyAdministered: false }); assert.equal(analyzeMac("02:00:00:00:00:00").locallyAdministered, true); assert.equal(analyzeMac("01:00:5E:00:00:01").multicast, true); });

ok("phone fr", () => { const r = parsePhone("+33 1 42 68 53 00"); assert.equal(r.valid, true); assert.equal(r.e164, "+33142685300"); assert.equal(r.international, "+33 1 42 68 53 00"); assert.equal(r.national, "01 42 68 53 00"); assert.equal(r.country, "France"); assert.equal(r.countryCode, "+33"); assert.equal(r.rfc3966, "tel:+33142685300"); });
ok("phone us", () => { const r = parsePhone("+1 (415) 555-2671"); assert.equal(r.valid, true); assert.equal(r.national, "(415) 555-2671"); assert.equal(r.international, "+1 415 555 2671"); assert.equal(r.country, "United States"); });
ok("phone uk", () => { const r = parsePhone("+442071838750"); assert.equal(r.valid, true); assert.equal(r.national, "020 7183 8750"); });
ok("phone pk", () => { const r = parsePhone("+92 300 1234567"); assert.equal(r.valid, true); assert.equal(r.e164, "+923001234567"); });
ok("phone 00 prefix", () => assert.equal(parsePhone("0033142685300").e164, "+33142685300"));
ok("phone invalid", () => { const r = parsePhone("+33 1 42"); assert.equal(r.valid, false); assert.equal(r.e164, ""); });
ok("phone no plus", () => { const r = parsePhone("0142685300"); assert.equal(r.valid, false); assert.ok(r.error); });
ok("phone junk", () => { assert.equal(parsePhone("+abc").valid, false); assert.equal(parsePhone("").valid, false); });
console.log(`All ${n} checks passed`);
