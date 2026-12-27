import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import sharp from "sharp";
import { createHash } from "node:crypto";

await import("./catalog-pages.mjs");
await import("./delivery-images.mjs");
const read = name => JSON.parse(readFileSync(name, "utf8"));
const size = name => statSync(name).size;
const delivery = read("lib/delivery-images.json");
const catalogs = read("lib/catalog-pages.json");
const hash = path => createHash("sha256").update(readFileSync(path)).digest("hex");
let previews = 0, normal = 0, pages = 0;
for (const [src, rendition] of Object.entries(delivery)) {
  const original = "public" + src.split(":")[0];
  const output = "public" + rendition;
  assert.ok(existsSync(output), "Run node scripts/delivery-images.mjs before testing " + output);
  assert.ok(size(output) <= size(original));
  if (rendition.startsWith("/delivery/")) assert.equal(rendition, "/delivery/" + hash(output).slice(0,16) + ".webp");
}
for (const [id, dimensions] of Object.entries(catalogs)) {
  assert.ok(hash("public/catalog/files/" + id + ".pdf").startsWith(id.split(".").at(-1)));
  for (const [index, [width,height]] of dimensions.entries()) {
    const path = "public/catalog/pages/" + id + "/" + (index+1);
    const preview = path + "-mobile.webp";
    const info = await sharp(preview).metadata();
    assert.equal(info.format,"webp");
    assert.equal(info.width,Math.min(width,1000));
    assert.ok(Math.abs(info.height - info.width * height / width) < 1, path);
    normal += size(path + ".jpg");
    previews += size(preview);
    pages++;
  }
}
assert.ok(pages > 0 && previews < normal);
console.log({pages, normal, previews});
