import { createElement, type ComponentProps } from "react";
import delivery from "@/lib/delivery-images.json";

type SiteImageProps = Omit<ComponentProps<"img">, "src" | "alt"> & {
  src: string;
  alt: string;
};

// The build produces the variants. No client image loader or remote optimizer.
// Set sizes and srcSet before src to avoid fetching the fallback on Safari.
export default function SiteImage({ src, srcSet, sizes, loading = "eager", decoding = "async", ...props }: SiteImageProps) {
  const url = src === "/logo-arco-reverse.svg" ? delivery[src] : src;
  return createElement("img", { ...props, loading, decoding, sizes, srcSet, src: url });
}
