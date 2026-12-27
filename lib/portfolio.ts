import source from "./portfolio.json";
import { arcoContact, catalogBrands } from "./catalog-data";

export const categories = {
  temperos: "Sais e temperos",
  farofas: "Farofas e torresmos",
  molhos: "Molhos",
  madeira: "Tábuas e madeira",
  grelhas: "Grelhas e acessórios",
  equipamentos: "Equipamentos",
} as const;
export type Category = keyof typeof categories;
export const categoryKeys = Object.keys(categories) as Category[];

export type Item = {
  id: string;
  brand: string;
  category: Category;
  name: string;
  line: string;
  code: string;
  image?: string;
};
export const brandNames = new Map(catalogBrands.map((b) => [b.slug, b.name.replace(/^Empório /, "")]));
export const brands = [...brandNames.keys()];
const enquiries = [
  ["artmill", "parrillas", "Parrillas e fogo de chão"],
  ["orved-brock", "vacuo", "Embaladoras a vácuo"],
  ["orved-brock", "conservacao", "Conservação de alimentos"],
  ["orved-brock", "processamento", "Processamento de alimentos"],
];

export const products: Item[] = [
  ...source.map((row) => ({
    ...row,
    category: row.category as Category,
    id: row.brand + "/" + row.code,
  })),
  ...enquiries.map(([brand, id, name]) => ({
    id: brand + "/" + id,
    brand,
    name,
    category: "equipamentos" as const,
    code: "",
    line: "Linhas sob consulta",
  })),
];
export const byId = new Map(products.map((p) => [p.id, p]));
export const featuredIds = [
  "emporio-cantagallo/20.07.002.0002",
  "emporio-cantagallo/20.01.001.0003",
  "emporio-cantagallo/21.01.001.0003",
  "emporio-cantagallo/20.06.007.0012",
  "emporio-cantagallo/21.22.001.0001",
  "emporio-cantagallo/21.20.002.0001",
  "monte-novo/MV1004",
  "artmill/01.1466",
];
export function resolveItems(ids: string[]) {
  return ids.flatMap((id) => byId.get(id) ?? []);
}
const ordered = [...resolveItems(featuredIds), ...products.filter((p) => !featuredIds.includes(p.id))];

export type Scope = "all" | "selection" | Category | { brand: string };
export function inScope(scope: Scope, selection: string[]) {
  if (scope === "all") return ordered;
  if (scope === "selection") return resolveItems(selection);
  return ordered.filter((p) => (typeof scope === "string" ? p.category === scope : p.brand === scope.brand));
}

function normalize(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/(\d+)\s+(kg|g|ml|l)\b/g, "$1$2")
    .replace(
      /\b(tabuas|molhos|espetos|grelhas|farofas|temperos|torresmos|petisqueiras|gamelas|sais)\b/g,
      (word) => (word === "sais" ? "sal" : word.slice(0, -1)),
    );
}
const compact = (s: string) => s.toLowerCase().replace(/[.\s-]/g, "");
const searchable = new Map(
  products.map((p) => {
    const brand = brandNames.get(p.brand) ?? "";
    return [
      p.id,
      normalize(
        [
          p.name,
          p.line,
          brand,
          compact(brand),
          p.code,
          compact(p.code),
          p.brand === "emporio-cantagallo" ? "emporio" : "",
          p.line === "Especiarias" ? "tempero" : "",
        ].join(" "),
      ),
    ];
  }),
);
const codes = new Set(source.map((p) => compact(p.code)));
export function searchItems(items: Item[], q: string, brand = "", line = "") {
  const code = compact(q);
  const terms = normalize(q)
    .split(" ")
    .filter((t) => t && !["de", "da", "do", "e", "com", "para"].includes(t));
  return items.filter(
    (p) =>
      (!brand || p.brand === brand) &&
      (!line || p.line === line) &&
      (codes.has(code) ? compact(p.code) === code : terms.every((t) => searchable.get(p.id)?.includes(t))),
  );
}
export function describe(p: Item) {
  return brandNames.get(p.brand) + " · " + p.name + (p.code ? " (" + p.code + ")" : " · sob consulta");
}
export function listText(items: Item[]) {
  return items.map((p) => "• " + describe(p)).join("\n");
}
export function restoreList(raw: string | null): string[] {
  let ids: unknown;
  try {
    ids = JSON.parse(raw ?? "[]");
  } catch {
    return [];
  }
  if (!Array.isArray(ids)) return [];
  return [...new Set(ids.filter((id) => typeof id === "string" && byId.has(id)))];
}
export function mercosUrl(kind: "entrar" | "acesso", from: string) {
  const url = new URL(kind === "entrar" ? arcoContact.orderPlatformUrl : arcoContact.registrationUrl);
  url.searchParams.set("utm_source", "site_arco");
  url.searchParams.set("utm_medium", "home");
  url.searchParams.set("utm_campaign", "loja_b2b_" + kind);
  url.searchParams.set("utm_content", from);
  return url.href;
}
