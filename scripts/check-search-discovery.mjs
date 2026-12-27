import assert from "node:assert/strict";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
const project = new URL("../", import.meta.url);
const ts = createRequire(new URL("package.json", project))("typescript");
const file = name => new URL(name, project);
function load(name) {
  const compiled = ts.transpileModule(readFileSync(file(name), "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const unit = { exports: {} };
  new Function("module", "exports", compiled)(unit, unit.exports);
  return unit.exports;
}
const { siteOrigin } = load("lib/seo.ts");
const { catalogBrands } = load("lib/catalog-data.ts");
const routes = ["/", "/quem-somos", "/representadas", "/catalogos", "/atendimento", "/perguntas-frequentes", "/calculadora",
  ...catalogBrands.map(({slug}) => "/representadas/" + slug)];
assert.equal(new Set(routes).size, routes.length);
for (const route of routes) {
  assert.match(route, /^\/[a-z/-]*$/);
  assert.ok(existsSync(file(route === "/" ? "app/page.tsx" : route.startsWith("/representadas/") ? "app/representadas/[slug]/page.tsx" : "app" + route + "/page.tsx")));
}
const xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  routes.map(route => '  <url><loc>' + new URL(route, siteOrigin).href + '</loc></url>').join('\n') + '\n</urlset>\n';
const robots = 'User-agent: *\nDisallow: /api/\nDisallow: /comercial/\n\nSitemap: ' + siteOrigin + '/sitemap.xml\n';
const output = [["public/sitemap.xml", xml], ["public/robots.txt", robots]];
for (const [name, data] of output) {
  if (process.argv.includes("--write")) writeFileSync(file(name), data);
  assert.equal(readFileSync(file(name), "utf8"), data, 'Run node scripts/check-search-discovery.mjs --write after changing discovery routes.');
}
assert.ok(existsSync(file("public/arco-logo-icon.png")));
console.log(`Search discovery: ${routes.length} public URLs, robots rules and logo verified.`);
