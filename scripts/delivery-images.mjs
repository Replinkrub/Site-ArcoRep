// Generate static WebP variants at build time. Never replace the originals.
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, existsSync, writeFileSync } from "node:fs";
import sharp from "sharp";

const output = "public/delivery";
mkdirSync(output, { recursive: true });
const manifest = {};
async function variant(path, width, quality) {
  const input = readFileSync("public" + path);
  const bytes = await sharp(input).resize({width, withoutEnlargement:true}).webp({quality}).toBuffer();
  if (bytes.length >= input.length) return path;
  const id = createHash("sha256").update(bytes).digest("hex").slice(0,16);
  const href = "/delivery/" + id + ".webp";
  if (!existsSync("public" + href)) writeFileSync("public" + href, bytes);
  return href;
}
for (const [src, width, quality] of [
  ["/logo-arco-reverse.svg", 240, 96],
  ["/field/secao-churrasco-poster.jpg", 432, 82],
  ["/category-execution-1024.webp", 800, 76],
  ["/brands/cantagallo/sweet-chilli-original.webp", 165, 90],
  ["/brands/cantagallo/farofa-costela.webp", 270, 90],
  ["/brands/cantagallo/sal-parrilla-original.webp", 195, 90],
]) {
  manifest[src] = await variant(src, width, quality);
}
for (const name of ["monte-novo","cantagallo"]) {
  const src = "/catalog/covers/" + name + ".webp";
  for (const width of [480,800]) manifest[src + ":" + width] = await variant(src, width, 80);
}
const json = JSON.stringify(manifest,null,2)+"\n";
const target = "lib/delivery-images.json";
if (!existsSync(target) || readFileSync(target,"utf8") !== json) writeFileSync(target,json);
