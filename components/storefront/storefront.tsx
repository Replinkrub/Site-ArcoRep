"use client";

import { useEffect, useState } from "react";
import {
  Calculator,
  ClipboardList,
  Menu,
  Search,
  MessageCircle,
  ShoppingBag,
  UserPlus,
  ReceiptText,
} from "lucide-react";
import delivery from "@/lib/delivery-images.json";
import SiteImage from "@/components/site-image";
import Link from "@/components/site-link";
import { BrandLogoRail } from "@/components/catalog/brand-logo-rail";
import { categories, categoryKeys, mercosUrl, restoreList, type Scope } from "@/lib/portfolio";
import type { Campaign } from "@/lib/campaign";
import { CatalogDialog, CategoryIcon, type Screen } from "./catalog-dialog";
import s from "./storefront.module.css";

const storageKey = "arco.portfolio.v1";
const navigation = [
  ["#inicio", "Oportunidades"],
  ["#categorias", "Produtos"],
  ["#marcas", "Representadas"],
  ["#como-comprar", "Como comprar"],
  ["#ferramentas", "Ferramentas"],
  ["#sobre", "A ARCO"],
];
const highlights = [
  { brand: "Cantagallo", title: "Sais e temperos", image: "cantagallo", category: "temperos" },
  { brand: "Monte Novo", title: "Tábuas e utensílios", image: "monte-novo", category: "madeira" },
] as const;

function usePortfolio() {
  const [screen, setScreen] = useState<Screen | null>(null);
  const [ids, setIds] = useState<string[]>([]);
  const [persistent, setPersistent] = useState(true);
  useEffect(() => {
    function loadList() {
      try {
        setIds(restoreList(localStorage.getItem(storageKey)));
      } catch {
        setPersistent(false);
      }
    }
    loadList();
    window.addEventListener("storage", loadList);
    return () => window.removeEventListener("storage", loadList);
  }, []);
  function save(items: string[]) {
    setIds(items);
    try {
      localStorage.setItem(storageKey, JSON.stringify(items));
      setPersistent(true);
    } catch {
      setPersistent(false);
    }
  }
  const browse = (scope: Scope = "all", query = "") => setScreen({ kind: "catalog", scope, query });
  return { screen, setScreen, ids, persistent, save, browse };
}

export function BrandProducts({ slug, campaign }: { slug: string; campaign: Campaign }) {
  const { screen, setScreen, ids, persistent, save, browse } = usePortfolio();
  const items = campaign.items.filter(id => id.startsWith(slug + "/"));
  return (
    <>
      <button type="button" className="discovery-catalog-button brand-products" onClick={() => browse({ brand: slug })}>
        Ver produtos
      </button>
      {items.length > 0 && (
        <button type="button" className="brand-contact-button" onClick={() => browse("selection")}>
          Seleção da campanha
        </button>
      )}
      {screen && (
        <CatalogDialog first={screen} campaign={{ ...campaign, items }} ids={ids} save={save}
          persistent={persistent} close={() => setScreen(null)} navigation={[]} />
      )}
    </>
  );
}

export function Storefront({ campaign }: { campaign: Campaign }) {
  const { screen, setScreen, ids, persistent, save, browse } = usePortfolio();
  const ask = (context: string) => setScreen({ kind: "contact", context });
  const link = (kind: "entrar" | "acesso", from: string, label: string, className?: string) => (
    <a className={className} href={mercosUrl(kind, from)} target="_blank" rel="noopener noreferrer">
      {label}
    </a>
  );

  return (
    <>
      <a className={s.skip} href="#categorias">
        Pular para os produtos
      </a>
      <div className={s.top}>
        <div className={s.wrap}>
          <span>Vendas para empresas em Pernambuco</span>
          <span>
            {link("entrar", "topo", "Já sou cliente")}
            {link("acesso", "topo", "Solicitar acesso")}
          </span>
        </div>
      </div>
      <header className={s.header}>
        <div className={s.wrap}>
          <a href="#inicio" aria-label="Início ARCO">
            <SiteImage className={s.logo} src="/logo-arco-reverse.svg" width={57} height={57} alt="ARCO" />
          </a>
          <nav aria-label="Navegação principal">
            {navigation.map(([url, label]) => (
              <a href={url} key={url}>
                {label}
              </a>
            ))}
          </nav>
          <div className={s.actions}>
            <button aria-label="Buscar produtos" onClick={() => browse()}>
              <Search />
            </button>
            <button
              aria-label={"Lista de interesse (" + ids.length + ")"}
              onClick={() => setScreen({ kind: "list" })}
            >
              <ClipboardList />
              <span className={s.count}>{ids.length}</span>
            </button>
            <button className={s.primary} onClick={() => setScreen({ kind: "store" })}>
              Loja B2B
            </button>
            <button className={s.menu} aria-label="Abrir menu" onClick={() => setScreen({ kind: "menu" })}>
              <Menu />
            </button>
          </div>
        </div>
      </header>
      <section aria-label="Oportunidades comerciais" className={s.hero}>
        <article className={s.campaign}>
          <SiteImage
            className={s.shelf}
            src={delivery["/category-execution-1024.webp"]}
            alt=""
            width={1024}
            height={576}
            fetchPriority="high"
          />
          <div className={s.packs} aria-hidden="true">
            {(["sweet-chilli-original", "farofa-costela", "sal-parrilla-original"] as const).map((pack) => (
              <SiteImage
                key={pack}
                src={delivery[`/brands/cantagallo/${pack}.webp`]}
                alt=""
                width={260}
                height={320}
              />
            ))}
          </div>
          <div className={s.copy}>
            <div className={s.kicker}>{campaign.eyebrow}</div>
            <h1>{campaign.title}</h1>
            <p>{campaign.description}</p>
            <div className={s.buttons}>
              <button className={s.primary} onClick={() => browse("selection")}>
                {campaign.button}
              </button>
              {link("entrar", "destaque", "Fazer pedido", s.secondary)}
            </div>
          </div>
        </article>
        <div className={s.featured}>
          {highlights.map((h) => (
            <button
              key={h.category}
              onClick={() => browse(h.category)}
              aria-label={"Explorar " + h.title.toLowerCase() + " " + h.brand}
            >
              <SiteImage
                src={delivery[`/catalog/covers/${h.image}.webp:800`]}
                srcSet={`${delivery[`/catalog/covers/${h.image}.webp:480`]} 480w, ${delivery[`/catalog/covers/${h.image}.webp:800`]} 800w`}
                sizes="(max-width: 900px) 45vw, (max-width: 1280px) 30vw, 380px"
                alt="" width={800} height={600}
              />
              <span className={s.kicker}>{h.brand}</span>
              <strong>{h.title}</strong>
              <span>Explorar linha</span>
            </button>
          ))}
        </div>
      </section>
      <section id="categorias" className={s.portfolio} aria-labelledby="categoria-titulo">
        <div className={s.row}>
          <div>
            <p className={s.kicker}>Portfólio</p>
            <h2 id="categoria-titulo">Encontre por categoria</h2>
          </div>
          <form
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              browse("all", String(new FormData(e.currentTarget).get("produto") || "").trim());
            }}
          >
            <input
              name="produto"
              type="search"
              placeholder="Produto, marca ou código"
              maxLength={70}
              aria-label="Produto, marca ou código"
            />
            <button aria-label="Pesquisar no portfólio">
              <Search size={22} />
            </button>
          </form>
        </div>
        <div className={s.categories}>
          {categoryKeys.map((key) => (
            <button key={key} onClick={() => browse(key)}>
              <CategoryIcon category={key} />
              <strong>{categories[key]}</strong>
            </button>
          ))}
        </div>
        <div className={s.info}>
          <span>Explore sem cadastro e salve sua lista. Preços e pedidos na loja B2B.</span>
          <Link href="/catalogos">Catálogos das marcas</Link>
        </div>
      </section>
      <section id="como-comprar" className={s.buy}>
        <div className={s.wrap}>
          <h2>Como comprar com a ARCO</h2>
          <div className={s.cards}>
            <article>
              <ShoppingBag />
              <h3>Já sou cliente</h3>
              <p>Consulte preços e condições da sua empresa e monte o pedido no Mercos.</p>
              {link("entrar", "comprar", "Entrar na loja B2B", s.primary)}
            </article>
            <article>
              <UserPlus />
              <h3>É minha primeira compra</h3>
              <p>
                Solicite o acesso com o CNPJ da loja. Aguarde a confirmação para consultar preços e fazer pedidos.
              </p>
              {link("acesso", "comprar", "Solicitar acesso", s.secondary)}
            </article>
            <article>
              <MessageCircle />
              <h3>Quero ajuda com o mix</h3>
              <p>
                Conte o que já vende e quanto espaço tem. A gente ajuda a escolher os produtos para começar ou
                repor.
              </p>
              <button className={s.secondary} onClick={() => ask("Orientação de mix")}>
                Pedir orientação
              </button>
            </article>
          </div>
        </div>
      </section>
      <section id="marcas" className={s.brands} aria-labelledby="marcas-titulo">
        <div className={s.wrap} id="portfolio">
          <p className={s.kicker}>Representadas</p>
          <h2 id="marcas-titulo">Conheça nossas marcas</h2>
          <div className={s.info}>
            Escolha uma marca para conhecer seus produtos e catálogos.<Link href="/representadas">Todas as representadas</Link>
          </div>
        </div>
        <BrandLogoRail variant="home" />
      </section>
      <section id="ferramentas" className={s.tools}>
        <div className={s.wrap}>
          <h2>Ferramentas para lojistas</h2>
          <div className={s.cards}>
            <article>
              <Calculator />
              <h3>Calculadora de preço</h3>
              <p>Simule o preço de venda com custo, frete, encargos e margem desejada.</p>
              <a className={s.secondary} href="/calculadora">
                Simular preço de venda
              </a>
            </article>
            <article>
              <ReceiptText />
              <h3>ARCO Fiscal</h3>
              <p>A ferramenta de consulta fiscal está em avaliação. Fale com a equipe para saber mais.</p>
              <button className={s.secondary} onClick={() => ask("ARCO Fiscal")}>
                Consultar a equipe
              </button>
            </article>
          </div>
        </div>
      </section>
      {screen && (
        <CatalogDialog
          first={screen}
          campaign={campaign}
          ids={ids}
          save={save}
          persistent={persistent}
          close={() => setScreen(null)}
          navigation={navigation}
        />
      )}
    </>
  );
}
