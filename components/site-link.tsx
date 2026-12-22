"use client";

import { forwardRef, type ComponentPropsWithoutRef } from "react";

type SiteLinkProps = Omit<ComponentPropsWithoutRef<"a">, "href"> & {
  href: string;
  prefetch?: boolean;
};

/** Native navigation keeps page links, hashes and keyboard shortcuts independent of the client router. */
const SiteLink = forwardRef<HTMLAnchorElement, SiteLinkProps>(function SiteLink(
  { prefetch: _prefetch, ...props }, ref,
) {
  void _prefetch;
  return <a {...props} ref={ref} />;
});

export default SiteLink;
