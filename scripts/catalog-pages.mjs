// Pre-render approved sales PDFs only. Keep the original for download.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { basename } from "node:path";

const root = "public/catalog/pages";
mkdirSync(root, { recursive: true });
const files = [...readFileSync("lib/catalog-data.ts", "utf8").matchAll(/href:\s*"(\/catalog\/files\/[\w.-]+\.pdf)"/g)].map(m => m[1]);
if (!files.length) throw Error("Missing catalog files");
for (const href of files) {
  const pdf = "public" + href;
  const folder = root + "/" + basename(pdf, ".pdf");
  const hash = createHash("sha256").update(readFileSync(pdf)).digest("hex");
  const meta = folder + "/index.json";
  if (existsSync(meta)) {
    const saved = JSON.parse(readFileSync(meta, "utf8"));
    if (saved.hash === hash && saved.pages > 0 && Array.from({length:saved.pages}, (_,i) => existsSync(folder + "/" + (i+1) + ".jpg")).every(Boolean)) continue;
  }
  const temp = folder + ".partial";
  rmSync(temp, { recursive: true, force: true });
  mkdirSync(temp);
  execFileSync("pdftoppm", ["-jpeg", "-jpegopt", "quality=84,progressive=y", "-scale-to", "1800", pdf, temp + "/page"], {stdio:"pipe"});
  const pages = readdirSync(temp).filter(name => /^page-\d+\.jpg$/.test(name)).sort();
  if (!pages.length) throw Error("Empty catalog " + pdf);
  pages.forEach((name,i) => renameSync(temp + "/" + name, temp + "/" + (i+1) + ".jpg"));
  writeFileSync(temp + "/index.json",JSON.stringify({hash,pages:pages.length}));
  rmSync(folder, { recursive: true, force: true });
  renameSync(temp,folder);
  console.log(basename(pdf), pages.length);
}
const {default: sharp} = await import("sharp");
const dimensions = {};
for (const href of files) {
  const id = basename(href, ".pdf");
  const dir = root + "/" + id;
  const {pages} = JSON.parse(readFileSync(dir + "/index.json", "utf8"));
  dimensions[id] = [];
  for (let i = 1; i <= pages; i++) {
    const {width, height} = await sharp(dir + "/" + i + ".jpg").metadata();
    // One mobile rendition per page, loaded only at normal zoom.
    const preview = dir + "/" + i + "-mobile.webp";
    if (!existsSync(preview)) {
      const buffer = await sharp(dir + "/" + i + ".jpg")
        .resize({width: 1000, withoutEnlargement: true})
        .webp({quality: 86, smartSubsample: true}).toBuffer();
      writeFileSync(preview,buffer);
    }
    dimensions[id].push([width,height]);
  }
}
const output = "lib/catalog-pages.json";
const json = JSON.stringify(dimensions) + "\n";
if (!existsSync(output) || readFileSync(output, "utf8") !== json) writeFileSync(output,json);
