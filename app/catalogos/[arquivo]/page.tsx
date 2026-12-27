import { notFound } from "next/navigation";
import { catalogBrands } from "@/lib/catalog-data";
import dimensions from "@/lib/catalog-pages.json";
import { CatalogReader } from "./reader";

export const metadata = { title: "Leitor de catálogos | ARCO", robots: { index: false } };

export default async function CatalogPage({ params }: { params: Promise<{ arquivo: string }> }) {
  const { arquivo } = await params;
  const href = "/catalog/files/" + arquivo + ".pdf";
  const file = catalogBrands.flatMap(brand => brand.catalogs).find(entry => entry.href === href);
  if (!file || !Object.hasOwn(dimensions, arquivo)) notFound();
  return <CatalogReader name={file.title} pdf={href} folder={arquivo} pages={dimensions[arquivo as keyof typeof dimensions]} />;
}
