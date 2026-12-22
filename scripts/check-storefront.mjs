import { strict as assert } from "node:assert";
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { createRequire } from "node:module";

const root = fileURLToPath(new URL("../", import.meta.url));
const require = createRequire(import.meta.url);
const ts = require("typescript");
const db = new DatabaseSync(":memory:");
const owner = { userId: "owner", email: "owner@example.test" };
const editor = { userId: "editor", email: "editor@example.test" };
let user = null;
const env = {
  ARCO_ADMIN_EMAIL: owner.email,
  ARCO_CAMPAIGN_EDITORS: editor.email,
  DB: {
    prepare(sql) {
      const statement = db.prepare(sql);
      function bind(...args) {
        return {
          bind,
          first: async () => statement.get(...args) ?? null,
          all: async () => ({ results: statement.all(...args) }),
        };
      }
      return bind();
    },
  },
};
const modules = new Map();
function load(file) {
  const filename = path.resolve(root, file);
  if (modules.has(filename)) return modules.get(filename);
  if (filename.endsWith(".json")) return { default: JSON.parse(readFileSync(filename, "utf8")) };
  const code = ts.transpileModule(readFileSync(filename, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const unit = { exports: {} };
  function resolve(name) {
    if (name === "cloudflare:workers") return { env };
    if (name === "@/app/chatgpt-auth") return { getChatGPTUser: async () => user };
    if (name.startsWith("@/") || name.startsWith(".")) {
      const id = name.startsWith("@/")
        ? path.resolve(root, name.slice(2))
        : path.resolve(path.dirname(filename), name);
      return load(existsSync(id) ? id : id + ".ts");
    }
    return require(name);
  }
  new Function("require", "module", "exports", code)(resolve, unit, unit.exports);
  modules.set(filename, unit.exports);
  return unit.exports;
}

const {
  products,
  byId,
  brands,
  categories,
  inScope,
  searchItems,
  restoreList,
  mercosUrl,
  listText,
  resolveItems,
} = load("lib/portfolio.ts");
const { initialCampaign, parseCampaign } = load("lib/campaign.ts");
assert.equal(byId.size, products.length);
assert.equal(products.length, 119);
assert.equal(products.filter((p) => p.code).length, 115);
assert.equal(brands.length, 5);
assert.equal(Object.keys(categories).length, 6);
for (const p of products) {
  assert.ok(brands.includes(p.brand));
  assert.ok(Object.hasOwn(categories, p.category));
  if (p.image) assert.ok(existsSync(path.join(root, "public", p.image)));
  if (p.code) assert.deepEqual(searchItems(products, p.code), [p]);
  assert.ok(!("price" in p));
}
const selection = inScope("selection", initialCampaign.items);
assert.equal(selection.length, 8);
assert.deepEqual(searchItems(products, "20070020002"), [selection[0]]);
assert.equal(searchItems(products, "TABUA california")[0].code, "MV1004");
assert.equal(searchItems(selection, "costela 200g", "emporio-cantagallo", "Farofas crocantes").length, 1);
assert.equal(searchItems(selection, "monte novo", "artmill").length, 0);
assert.equal(searchItems(products, "semresultado").length, 0);
assert.equal(inScope({ brand: "orved-brock" }, []).length, 3);
assert.deepEqual(restoreList("{"), []);
assert.deepEqual(restoreList(JSON.stringify(["other", selection[0].id, selection[0].id, 99])), [selection[0].id]);
assert.equal(listText(resolveItems(initialCampaign.items)).split("\n").length, 8);
for (const [kind, pathname] of [
  ["entrar", "/entrar"],
  ["acesso", "/solicitar-acesso"],
]) {
  const link = new URL(mercosUrl(kind, "lista"));
  assert.equal(link.origin, "https://arcorep.meuspedidos.com.br");
  assert.equal(link.pathname, pathname);
  assert.equal(link.searchParams.get("utm_content"), "lista");
  assert.deepEqual([...link.searchParams.keys()].sort(), [
    "utm_campaign",
    "utm_content",
    "utm_medium",
    "utm_source",
  ]);
}
assert.deepEqual(parseCampaign(initialCampaign), initialCampaign);
assert.equal(parseCampaign({ ...initialCampaign, items: ["inexistente"] }), null);
assert.equal(parseCampaign({ ...initialCampaign, items: [...initialCampaign.items, selection[0].id] }), null);
assert.equal(parseCampaign({ ...initialCampaign, title: "x".repeat(55) }), null);
assert.equal(parseCampaign({ ...initialCampaign, button: " " }), null);

for (const file of readdirSync(path.join(root, "drizzle"))
  .filter((f) => f.endsWith(".sql"))
  .sort())
  db.exec(readFileSync(path.join(root, "drizzle", file), "utf8"));
const { POST } = load("app/api/campanhas/route.ts");
const { activeCampaign, campaignDesk } = load("db/campaigns.ts");
const { isCommercialOwner } = load("lib/commercial-auth.ts");
const candidate = {
  ...initialCampaign,
  title: "Seleção para o varejo",
  items: initialCampaign.items.slice(0, 5),
};
async function write(action, version, content = candidate, origin = "https://arco.example.test") {
  const response = await POST(
    new Request("https://arco.example.test/api/campanhas", {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: origin },
      body: JSON.stringify({ action, version, content }),
    }),
  );
  assert.equal(response.headers.get("cache-control"), "private, no-store");
  return response.status;
}
assert.deepEqual(await activeCampaign(), initialCampaign);
assert.equal(await write("draft", 0), 403);
user = { userId: "stranger", email: "visitor@example.test" };
assert.equal(await write("submit", 0), 403);
user = editor;
assert.equal(isCommercialOwner(user), false);
assert.equal(await write("draft", 0, candidate, "https://other.example.test"), 403);
assert.equal(await write("draft", 0, { ...candidate, title: "" }), 400);
assert.equal(await write("draft", 0), 200);
assert.equal(await write("submit", 0), 409);
assert.equal(await write("submit", 1), 200);
assert.equal(await write("approve", 2), 403);
assert.equal(await write("draft", 2), 409);
assert.deepEqual(await activeCampaign(), initialCampaign);
user = owner;
assert.equal(await write("return", 2), 200);
assert.equal(await write("submit", 3), 200);
assert.equal(await write("approve", 4, { ...candidate, title: "alteração que não foi revisada" }), 200);
assert.deepEqual(await activeCampaign(), candidate);
assert.deepEqual((await campaignDesk()).previous.content, initialCampaign);
user = editor;
assert.equal(await write("restore", 5), 403);
user = owner;
assert.equal(await write("restore", 5), 200);
assert.deepEqual(await activeCampaign(), initialCampaign);
assert.deepEqual((await campaignDesk()).previous.content, candidate);
assert.deepEqual((await Promise.all([write("draft", 6), write("draft", 6)])).sort(), [200, 409]);
assert.equal(db.prepare("SELECT COUNT(*) AS n FROM leads").get().n, 0);
db.close();
console.log(
  "OK: 115 SKUs, 4 lines, image files, filters, list, Mercos, access controls, review, rollback and concurrent edits.",
);
