import { useEffect, useRef, useState } from "react";
import { ArrowLeft, CookingPot, Flame, Milk, Package, Wheat, Utensils, X, Check } from "lucide-react";
import SiteImage from "@/components/site-image";
import { whatsappUrl } from "@/lib/catalog-data";
import Link from "@/components/site-link";
import { attendanceUrl } from "@/lib/attendance";
import { segments } from "@/lib/form-options";
import {
  brandNames,
  categories,
  describe,
  inScope,
  listText,
  mercosUrl,
  resolveItems,
  searchItems,
  type Scope,
  type Item,
  type Category,
} from "@/lib/portfolio";
import type { Campaign } from "@/lib/campaign";
import s from "./storefront.module.css";

export type Screen =
  | { kind: "catalog"; scope: Scope; query: string; brand?: string; line?: string; limit?: number }
  | { kind: "store" | "menu" | "list" }
  | { kind: "item"; product: Item }
  | { kind: "contact"; context: string };

const icons = {
  temperos: CookingPot,
  farofas: Wheat,
  molhos: Milk,
  madeira: Utensils,
  grelhas: Flame,
  equipamentos: Package,
};
export function CategoryIcon({ category }: { category: Category }) {
  const Icon = icons[category];
  return <Icon aria-hidden="true" strokeWidth={1.65} />;
}

function Photo({ item }: { item: Item }) {
  return item.image ? (
    <SiteImage width={70} height={90} src={item.image} alt="" loading="lazy" />
  ) : (
    <span className={s.placeholder}>
      <CategoryIcon category={item.category} />
    </span>
  );
}

function Copy({ text, label }: { text: string; label: string }) {
  const [state, setState] = useState<"idle" | "copied" | "manual">("idle");
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setState("copied");
    } catch {
      setState("manual");
    }
  }
  return (
    <>
      <button className={s.textButton} onClick={copy}>
        {state === "copied" ? "Copiado" : label}
      </button>
      {state === "manual" && (
        <label>
          Selecione e copie o texto
          <textarea readOnly rows={4} value={text} onFocus={(e) => e.target.select()} />
        </label>
      )}
    </>
  );
}

function Contact({ context, saved }: { context: string; saved: Item[] }) {
  const fiscal = context === "ARCO Fiscal";
  const [include, setInclude] = useState(!fiscal && saved.length > 0);
  const [message, setMessage] = useState<string | null>(null);
  const form = useRef<HTMLFormElement>(null);
  function review(fill: boolean) {
    const data = new FormData(form.current!);
    const about = fill
      ? ["nome", "loja", "cidade", "segmento"]
          .map((k) => String(data.get(k) || "").trim())
          .filter(Boolean)
          .join(" · ")
      : "";
    const subject = fiscal
      ? "Quero saber quando o ARCO Fiscal estará disponível."
      : context === "Orientação de mix"
        ? "Quero ajuda para escolher o mix da minha loja."
        : context === "Minha lista" || context === "Produtos"
          ? "Podem me orientar sobre as condições de compra?"
          : context.startsWith("Busca por")
            ? context + ". Podem verificar a disponibilidade?"
            : "Tenho interesse em " + context + ".";
    setMessage(
      ["Olá, equipe da ARCO!", about, subject, include ? "\nMinha seleção\n" + listText(saved) : ""]
        .filter(Boolean)
        .join("\n"),
    );
  }
  const url = message && whatsappUrl(message.trim());
  return (
    <>
      <div hidden={message !== null}>
        <strong className={s.context}>{context}</strong>
        <form
          ref={form}
          onSubmit={(e) => {
            e.preventDefault();
            review(true);
          }}
        >
          <p>Se quiser, informe os dados da loja. Eles entram apenas na mensagem.</p>
          <div className={s.formGrid}>
            <label>
              Seu nome
              <input name="nome" autoComplete="given-name" maxLength={60} />
            </label>
            <label>
              Empresa ou loja
              <input name="loja" autoComplete="organization" maxLength={80} />
            </label>
            <label>
              Cidade e UF
              <input name="cidade" placeholder="Olinda, PE" maxLength={60} />
            </label>
            <label>
              Tipo de negócio
              <select name="segmento">
                <option value="">Selecione</option>
                {segments.map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </label>
          </div>
          {!fiscal && saved.length > 0 && (
            <label className={s.include}>
              <input type="checkbox" checked={include} onChange={(e) => setInclude(e.target.checked)} /> Incluir
              minha lista ({saved.length})
            </label>
          )}
          <div className={s.buttons}>
            <button className={s.primary}>Revisar mensagem</button>
            <button className={s.textButton} type="button" onClick={() => review(false)}>
              Continuar sem os dados da loja
            </button>
          </div>
        </form>
        {context === "Orientação de mix" && (
          <p>
            <Link className={s.textButton} href={attendanceUrl("mix")}>
              Prefiro solicitar atendimento pelo site
            </Link>
          </p>
        )}
      </div>
      {message !== null && (
        <>
          <label>
            Revise antes de enviar
            <textarea rows={9} value={message} onChange={(e) => setMessage(e.target.value)} />
          </label>
          <p>Você confirma o envio no WhatsApp.</p>
          {url && url.length > 2000 && (
            <p role="status">
              A mensagem é longa. Copie o texto e cole na conversa para enviar a lista completa.
            </p>
          )}
          <div className={s.buttons}>
            {url && message.trim() && (
              <a
                className={s.primary}
                href={url.length > 2000 ? url.split("?")[0] : url}
                target="_blank"
                rel="noopener noreferrer"
              >
                Abrir WhatsApp
              </a>
            )}
            <Copy key={message} label="Copiar mensagem" text={message} />
            <button className={s.textButton} onClick={() => setMessage(null)}>
              Rever dados
            </button>
          </div>
        </>
      )}
    </>
  );
}

type Props = {
  first: Screen;
  campaign: Campaign;
  ids: string[];
  save: (ids: string[]) => void;
  close: () => void;
  persistent: boolean;
  navigation: string[][];
};

export function CatalogDialog({ first, campaign, ids, save, close, persistent, navigation }: Props) {
  const [stack, setStack] = useState<Screen[]>([first]);
  const [confirm, setConfirm] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const positions = useRef<number[]>([]);
  const current = stack[stack.length - 1];
  const saved = resolveItems(ids).sort((a, b) => a.brand.localeCompare(b.brand));
  const itemWord = "Lista (" + ids.length + ")";
  const change = (screen: Screen) => setStack([...stack.slice(0, -1), screen]);
  const open = (screen: Screen) => {
    positions.current[stack.length - 1] = body.current?.scrollTop || 0;
    positions.current[stack.length] = 0;
    setConfirm(false);
    setStack([...stack, screen]);
  };
  const back = () => {
    setConfirm(false);
    setStack(stack.slice(0, -1));
  };
  const list = () => open({ kind: "list" });
  const store = () => open({ kind: "store" });
  const ask = (context: string) => open({ kind: "contact", context });
  const explore = () => open({ kind: "catalog", scope: "all", query: "" });
  const toggle = (item: Item) => {
    setConfirm(false);
    save(ids.includes(item.id) ? ids.filter((id) => id !== item.id) : [...ids, item.id]);
  };

  useEffect(() => {
    const node = dialog.current!;
    const previous = document.body.style.overflow;
    node.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      node.close();
      document.body.style.overflow = previous;
    };
  }, []);
  useEffect(() => {
    const target =
      dialog.current?.querySelector<HTMLElement>("[data-start]") ?? dialog.current?.querySelector("h2");
    target?.focus({ preventScroll: true });
    if (body.current) body.current.scrollTop = positions.current[stack.length - 1] || 0;
  }, [stack.length]);

  const card = (p: Item, remove = false) => {
    const active = ids.includes(p.id);
    return (
      <li key={p.id} className={s.item}>
        <Photo item={p} />
        <button className={s.itemName} onClick={() => open({ kind: "item", product: p })}>
          <small>{brandNames.get(p.brand)}</small>
          <strong>{p.name}</strong>
          <span>{p.code ? "Cód. " + p.code : "Linha sob consulta"}</span>
        </button>
        <button
          className={s.add}
          aria-label={(active ? "Retirar da lista, " : "Adicionar à lista, ") + describe(p)}
          aria-pressed={active}
          onClick={() => toggle(p)}
        >
          {remove ? (
            "Remover"
          ) : active ? (
            <>
              <Check size={15} /> Na lista
            </>
          ) : (
            "+ Lista"
          )}
        </button>
      </li>
    );
  };
  const storeBtn = (
    <button className={s.secondary} onClick={store}>
      Loja B2B
    </button>
  );
  const listBtn = (
    <button className={s.primary} onClick={list}>
      {itemWord}
    </button>
  );
  let title: string, content: React.ReactNode, actions: React.ReactNode;
  switch (current.kind) {
    case "catalog": {
      const { scope, query, brand = "", line = "", limit = 10 } = current;
      const brandSlug = typeof scope === "object" ? scope.brand : "";
      title =
        typeof scope === "object"
          ? brandNames.get(scope.brand)!
          : scope === "all"
            ? "Buscar produtos"
            : scope === "selection"
              ? "Seleção da campanha"
              : categories[scope];
      const base = inScope(scope, campaign.items);
      const choices = [...new Set(base.map((p) => p.brand))];
      const lines = [...new Set(base.filter((p) => !brand || brand === p.brand).map((p) => p.line))];
      const results = searchItems(base, query, brand, line);
      function filter(next: Partial<Extract<Screen, { kind: "catalog" }>>) {
        if (current.kind !== "catalog") return;
        change({ ...current, ...next, limit: 10 });
        if (body.current) body.current.scrollTop = 0;
      }
      const context = query.trim()
        ? "Busca por “" + query.trim() + "”"
        : [
            scope === "selection"
              ? "campanha “" + campaign.title.replace(/\.$/, "") + "”"
              : scope === "all"
                ? "Produtos"
                : title,
            brandNames.get(brand),
            line,
          ]
            .filter(Boolean)
            .join(" · ");
      const reset = (
        <button className={s.textButton} onClick={() => filter({ scope: "all", query: "", brand: "", line: "" })}>
          Ver tudo
        </button>
      );
      content = (
        <>
          <div>
            <input
              type="search"
              data-start={scope === "all" && !(first.kind === "catalog" && first.query) ? true : undefined}
              aria-label="Buscar na seleção"
              maxLength={70}
              value={query}
              placeholder="Nome, marca ou código"
              onChange={(e) => filter({ query: e.target.value })}
            />
            <div className={s.filters}>
              {choices.length > 1 && (
                <select
                  aria-label="Filtrar marca"
                  value={brand}
                  onChange={(e) => filter({ brand: e.target.value, line: "" })}
                >
                  <option value="">Marcas</option>
                  {choices.map((b) => (
                    <option key={b} value={b}>
                      {brandNames.get(b)}
                    </option>
                  ))}
                </select>
              )}
              {(lines.length > 1 || line) && (
                <select
                  aria-label="Filtrar linha"
                  value={line}
                  onChange={(e) => filter({ line: e.target.value })}
                >
                  <option value="">Linhas</option>
                  {lines.map((l) => (
                    <option key={l}>{l}</option>
                  ))}
                </select>
              )}
              {(scope !== "all" || query || brand || line) && reset}
            </div>
          </div>
          <div className={s.info}>
            <span role="status">
              {results.length} {results.length === 1 ? "resultado" : "resultados"}
            </span>
            <a href={brandSlug ? "/catalogos?marca=" + brandSlug : "/catalogos"}>
              {brandSlug ? "Catálogos da marca" : "Catálogos"}
            </a>
          </div>
          {results.length ? (
            <ul>{results.slice(0, limit).map((p) => card(p))}</ul>
          ) : (
            <div className={s.notice}>
              <strong>
                {query.trim()
                  ? "Não encontramos “" + query.trim() + "” nesta seleção."
                  : "Nenhum item com esses filtros."}
              </strong>
              <p>Consulte outras opções com a equipe ou volte ao portfólio completo.</p>
              {reset}
            </div>
          )}
          {results.length > limit && (
            <button className={s.secondary} onClick={() => change({ ...current, limit: limit + 10 })}>
              Mostrar mais {Math.min(10, results.length - limit)}
            </button>
          )}
        </>
      );
      actions = (
        <>
          {listBtn}
          {storeBtn}
          <button className={s.textButton} onClick={() => ask(context)}>
            Consultar no WhatsApp
          </button>
        </>
      );
      break;
    }
    case "item": {
      const p = current.product;
      title = p.code ? "Produto" : "Linha sob consulta";
      content = (
        <>
          <div className={s.detail}>
            <Photo item={p} />
            <div>
              <a href={"/representadas/" + p.brand}>{brandNames.get(p.brand)}</a>
              <h3>{p.name}</h3>
              <p>{p.line}</p>
              {p.code && <strong>Cód. {p.code}</strong>}
            </div>
          </div>
          <p>
            {p.code
              ? "Consulte preços no Mercos com o código acima."
              : "Consulte a equipe para conhecer os modelos disponíveis."}
          </p>
          <div className={s.buttons}>
            <button className={s.secondary} onClick={() => toggle(p)}>
              {ids.includes(p.id) ? "Retirar da lista" : "Adicionar à lista"}
            </button>
            {listBtn}
          </div>
        </>
      );
      actions = (
        <>
          <button className={s.primary} onClick={() => ask(describe(p))}>
            Consultar no WhatsApp
          </button>
          {storeBtn}
        </>
      );
      break;
    }
    case "list":
      title = "Minha lista (" + saved.length + ")";
      content = saved.length ? (
        <>
          <p>
            {persistent
              ? "Sua seleção fica salva neste navegador."
              : "Sua seleção só fica disponível nesta página."}{" "}
            Use a lista como referência para o atendimento.
          </p>
          <ul>{saved.map((p) => card(p, true))}</ul>
          <div className={s.buttons}>
            <Copy text={listText(saved)} label="Copiar lista" />
            <button className={s.textButton} onClick={explore}>
              Adicionar itens
            </button>
            <button className={s.textButton} onClick={() => setConfirm(true)}>
              Limpar lista
            </button>
          </div>
          {confirm && (
            <div className={s.notice}>
              <p>Remover todos os itens?</p>
              <div className={s.buttons}>
                <button
                  className={s.primary}
                  onClick={() => {
                    save([]);
                    setConfirm(false);
                  }}
                >
                  Remover todos
                </button>
                <button onClick={() => setConfirm(false)}>Manter lista</button>
              </div>
            </div>
          )}
        </>
      ) : (
        <>
          <p>Sua lista está vazia. Adicione itens para consultar a equipe ou levar os códigos à loja.</p>
          <button className={s.primary} onClick={explore}>
            Explorar produtos
          </button>
        </>
      );
      if (saved.length)
        actions = (
          <>
            <button className={s.primary} onClick={() => ask("Minha lista")}>
              Pedir atendimento
            </button>
            {storeBtn}
          </>
        );
      break;
    case "store": {
      const from = stack.some((s) => s.kind === "list") ? "lista" : stack.length > 1 ? "catalogo" : "menu";
      title = "Loja B2B da ARCO";
      content = (
        <>
          <h3>Já tenho acesso</h3>
          <p>Entre no Mercos para consultar preços e enviar pedidos.</p>
          <a className={s.primary} href={mercosUrl("entrar", from)} target="_blank" rel="noopener noreferrer">
            Entrar no Mercos
          </a>
          <h3>Primeira compra</h3>
          <p>Solicite acesso com os dados da empresa e aguarde a liberação.</p>
          <a className={s.secondary} href={mercosUrl("acesso", from)} target="_blank" rel="noopener noreferrer">
            Solicitar acesso
          </a>
          {saved.length > 0 && (
            <div className={s.notice}>
              <strong>A lista não vai para o carrinho automaticamente.</strong>
              <p>Copie os códigos para localizar os produtos na loja.</p>
              <Copy text={listText(saved)} label="Copiar lista" />
            </div>
          )}
          <p>
            <button className={s.textButton} onClick={explore}>
              Explorar produtos sem cadastro
            </button>
          </p>
        </>
      );
      break;
    }
    case "contact":
      title = "Falar com o comercial";
      content = <Contact context={current.context} saved={saved} />;
      break;
    case "menu":
      title = "Menu";
      content = (
        <nav className={s.links}>
          {[
            ...navigation,
            ["/catalogos", "Catálogos"],
            ["/atendimento", "Atendimento"],
            ["/perguntas-frequentes", "Dúvidas"],
          ].map(([href, label]) => (
            <a key={href} href={href} onClick={close}>
              {label}
            </a>
          ))}
        </nav>
      );
      break;
  }
  return (
    <dialog
      ref={dialog}
      className={s.dialog}
      aria-labelledby="dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === dialog.current) close();
      }}
    >
      <div className={s.panel} data-catalog={current.kind === "catalog"}>
        <div className={s.heading}>
          {stack.length > 1 && (
            <button onClick={back} aria-label="Voltar">
              <ArrowLeft />
            </button>
          )}
          <h2 tabIndex={-1} id="dialog-title">
            {title}
          </h2>
          <button aria-label="Fechar" onClick={close}>
            <X />
          </button>
        </div>
        <div className={s.content} ref={body} key={stack.length}>
          {content}
        </div>
        {actions && <div className={s.bottom}>{actions}</div>}
      </div>
    </dialog>
  );
}
