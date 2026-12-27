"use client";

import { useState } from "react";
import SiteImage from "@/components/site-image";
import { limits, parseCampaign, requiredItems, type CampaignDesk, type CampaignVersion } from "@/lib/campaign";
import { describe, products, searchItems, resolveItems } from "@/lib/portfolio";
import s from "./page.module.css";

const fields = { eyebrow: "Chamada", title: "Título", description: "Descrição", button: "Texto do botão" };
const status = { draft: "Rascunho", review: "Aguardando aprovação", approved: "Em exibição" };
const choices = products.filter((p) => p.code);
function stamp(v: CampaignVersion) {
  if (!v.version) return "Seleção inicial da ARCO";
  const date = new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "America/Recife",
  }).format(new Date(v.createdAt));
  return "Versão " + v.version + " · " + v.editor + " · " + date;
}
export function CampaignEditor({ desk, owner }: { desk: CampaignDesk; owner: boolean }) {
  const { latest, active, previous } = desk;
  const review = latest.state === "review";
  const [draft, setDraft] = useState(latest.content);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState<"approve" | "restore" | null>(null);
  const valid = !!parseCampaign(draft);
  const changed = JSON.stringify(draft) !== JSON.stringify(latest.content);
  const hits = searchItems(choices, query).filter((p) => !draft.items.includes(p.id));
  async function send(action: "draft" | "submit" | "approve" | "return" | "restore") {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/campanhas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          version: latest.version,
          action,
          content: review || action === "restore" ? undefined : draft,
        }),
      });
      const result = (await res.json()) as { saved?: boolean; error?: string };
      if (!res.ok || !result.saved) {
        setError(result.error || "Confira os dados e tente de novo.");
        setBusy(false);
        return;
      }
      window.location.reload();
    } catch {
      setError("Confira a conexão e atualize a página antes de repetir o envio.");
      setBusy(false);
    }
  }
  return (
    <div className={s.grid}>
      <section>
        <div className={s.status}>{status[latest.state]}</div>
        <p>{stamp(latest)}</p>
        {review && (
          <p>Os dados abaixo aguardam decisão do titular. A campanha em exibição continua disponível.</p>
        )}
        <fieldset disabled={review || busy || !!confirm}>
          {(Object.keys(fields) as (keyof typeof fields)[]).map((k) => (
            <label key={k}>
              {fields[k]}{" "}
              <small>
                {draft[k].length}/{limits[k]}
              </small>
              <input
                maxLength={limits[k]}
                value={draft[k]}
                onChange={(e) => setDraft({ ...draft, [k]: e.target.value })}
              />
            </label>
          ))}
          <h2>Produtos da seleção ({draft.items.length}/20)</h2>
          <p>Os três produtos da foto permanecem na seleção.</p>
          <ul>
            {resolveItems(draft.items).map((p) => (
              <li key={p.id}>
                <span>{describe(p)}</span>
                {!review && !requiredItems.includes(p.id) && (
                  <button
                    type="button"
                    onClick={() => setDraft({ ...draft, items: draft.items.filter((id) => id !== p.id) })}
                  >
                    Retirar
                  </button>
                )}
              </li>
            ))}
          </ul>
          {!review && draft.items.length < 20 && (
            <>
              <label>
                Incluir produto
                <input
                  type="search"
                  placeholder="Nome, marca ou código"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </label>
              {query.trim() && (
                <ul>
                  {hits.length ? (
                    hits.slice(0, 6).map((p) => (
                      <li key={p.id}>
                        <span>{describe(p)}</span>
                        <button
                          onClick={() => {
                            setDraft({ ...draft, items: [...draft.items, p.id] });
                            setQuery("");
                          }}
                        >
                          Incluir
                        </button>
                      </li>
                    ))
                  ) : (
                    <li>Nenhum produto disponível com esse termo.</li>
                  )}
                </ul>
              )}
            </>
          )}
        </fieldset>
      </section>
      <aside>
        <h2>Prévia da campanha</h2>
        <div className={s.preview}>
          <small>{draft.eyebrow}</small>
          <h3>{draft.title}</h3>
          <p>{draft.description}</p>
          <div>
            {resolveItems(requiredItems).map((p) => (
              <SiteImage key={p.id} src={p.image!} alt={p.name} width={76} height={88} />
            ))}
          </div>
          <span>{draft.button}</span>
        </div>
        <div className={s.controls}>
          {!review && (
            <>
              <button disabled={!valid || busy || !changed} onClick={() => send("draft")}>
                Salvar rascunho
              </button>
              <button
                className={s.main}
                disabled={!valid || busy || (!changed && latest.state === "approved")}
                onClick={() => send("submit")}
              >
                Enviar para revisão
              </button>
            </>
          )}
          {review && owner && !confirm && (
            <>
              <button disabled={busy} onClick={() => send("return")}>
                Devolver para ajustes
              </button>
              <button className={s.main} disabled={busy} onClick={() => setConfirm("approve")}>
                Aprovar campanha
              </button>
            </>
          )}
        </div>
        {!valid && <p role="alert">Preencha todos os textos para salvar a seleção.</p>}
        {error && <p role="alert">{error}</p>}
        <h2>Na vitrine agora</h2>
        <strong>{active.content.title}</strong>
        <p>{stamp(active)}</p>
        {owner && latest.state === "approved" && previous && !changed && (
          <>
            <h2>Versão anterior</h2>
            <strong>{previous.content.title}</strong>
            <p>{stamp(previous)}</p>
            {!confirm && (
              <button disabled={busy} onClick={() => setConfirm("restore")}>
                Restaurar anterior
              </button>
            )}
          </>
        )}
        {confirm && (
          <div className={s.decision}>
            <strong>
              Exibir “{confirm === "approve" ? latest.content.title : previous?.content.title}” na vitrine deste
              ambiente?
            </strong>
            <div className={s.controls}>
              <button disabled={busy} onClick={() => setConfirm(null)}>
                Cancelar
              </button>
              <button disabled={busy} className={s.main} onClick={() => send(confirm)}>
                Confirmar alteração
              </button>
            </div>
          </div>
        )}
        {busy && <p role="status">Salvando…</p>}
      </aside>
    </div>
  );
}
