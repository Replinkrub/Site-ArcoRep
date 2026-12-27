"use client";

import { useRef, useState } from "react";
import { ChevronLeft, Download, ZoomIn, ZoomOut } from "lucide-react";
import SiteImage from "@/components/site-image";
import styles from "./reader.module.css";

export function CatalogReader({ name, pdf, folder, pages }: {
  name: string; pdf: string; folder: string; pages: number[][];
}) {
  const [zoom, setZoom] = useState(false);
  const pane = useRef<HTMLDivElement>(null);
  function back() {
    if (document.referrer && new URL(document.referrer).origin === location.origin && history.length > 1) history.back();
    else location.assign("/catalogos");
  }
  function toggle() {
    const el = pane.current;
    if (!el) return;
    const fraction = el.scrollTop / el.scrollHeight;
    setZoom(!zoom);
    requestAnimationFrame(() => {
      el.scrollTop = el.scrollHeight * fraction;
      el.scrollLeft = 0;
    });
  }
  return (
    <main className={styles.reader}>
      <header>
        <button onClick={back} aria-label="Voltar"><ChevronLeft /></button>
        <div><h1>{name}</h1><span>{pages.length} páginas</span></div>
        <button onClick={toggle} aria-label={zoom ? "Reduzir" : "Ampliar"}>{zoom ? <ZoomOut /> : <ZoomIn />}</button>
        <a href={pdf} download aria-label="Baixar PDF original"><Download size={18} /> PDF</a>
      </header>
      <div className={styles.pane} ref={pane} tabIndex={0} aria-label="Páginas do catálogo" role="region">
        <div className={styles.stack} data-zoom={zoom}>
          {pages.map(([width,height], i) => (
            <figure key={i}>
              <picture>
                <source type="image/webp" media={zoom ? "not all" : "(max-width: 600px)"}
                  srcSet={`/catalog/pages/${folder}/${i+1}-mobile.webp`} />
                <SiteImage width={width} height={height} src={`/catalog/pages/${folder}/${i+1}.jpg`}
                  alt={`${name}, página ${i+1}`} loading={i === 0 ? "eager" : "lazy"}
                  fetchPriority={i === 0 ? "high" : "auto"}
                  onError={event => {
                    const image = event.currentTarget;
                    const picture = image.closest("picture");
                    if (image.currentSrc.endsWith("-mobile.webp")) {
                      picture?.querySelector("source")?.setAttribute("media", "not all");
                    } else if (picture) picture.hidden = true;
                  }} />
              </picture>
              <a href={pdf}>Não foi possível carregar a página {i+1}. Abrir PDF original</a>
            </figure>
          ))}
        </div>
      </div>
    </main>
  );
}
