import type { Metadata } from "next";
import { requireChatGPTUser, chatGPTSignOutPath } from "@/app/chatgpt-auth";
import { campaignRole } from "@/lib/commercial-auth";
import { campaignDesk } from "@/db/campaigns";
import { CampaignEditor } from "./editor";
import s from "./page.module.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Campanhas | ARCO", robots: { index: false, follow: false } };

export default async function CampaignPage() {
  const path = "/comercial/campanhas";
  const user = await requireChatGPTUser(path);
  const role = campaignRole(user);
  if (!role)
    return (
      <main className={s.desk}>
        <h1>Acesso restrito à ARCO</h1>
        <p>Esta conta não pode editar campanhas.</p>
        <a href={chatGPTSignOutPath(path)} target="_top">
          Trocar de conta
        </a>
      </main>
    );
  const desk = await campaignDesk().catch(() => null);
  return (
    <main className={s.desk}>
      <header>
        <strong>ARCO · Área comercial</strong>
        <nav>
          <a href="/" target="_blank" rel="noopener">
            Abrir vitrine
          </a>
          {role === "owner" && <a href="/comercial/contatos">Contatos</a>}
          <a href={chatGPTSignOutPath("/")} target="_top">
            Sair
          </a>
        </nav>
      </header>
      <h1>Campanha principal</h1>
      <p>
        {role === "owner" ? "Titular" : "Colaborador"} · {user.email}
      </p>
      {desk ? (
        <CampaignEditor desk={desk} owner={role === "owner"} />
      ) : (
        <p role="alert">Não foi possível carregar as campanhas. Atualize a página para tentar de novo.</p>
      )}
    </main>
  );
}
