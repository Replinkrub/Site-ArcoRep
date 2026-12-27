import { FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { CatalogBrand } from "@/lib/catalog-data";

export function CatalogAccessButton({ brand, label = "Ver catálogo", className = "" }: {
  brand: CatalogBrand;
  label?: string;
  className?: string;
}) {
  return <>{brand.catalogs.map(file => {
    if (!file.href) return null;
    const title = brand.catalogs.length > 1 ? file.title : label;
    return (
      <Button asChild className={className} key={file.href}>
        <a href={"/catalogos/" + file.href.split("/").pop()!.slice(0, -4)}
          aria-label={title + " · " + brand.name + " (ler no site)"}>
          <FileText aria-hidden="true" />{title}
        </a>
      </Button>
    );
  })}</>;
}
