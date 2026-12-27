import { z } from "zod";
import { getChatGPTUser } from "@/app/chatgpt-auth";
import { appendCampaign, campaignDesk } from "@/db/campaigns";
import { parseCampaign, type CampaignVersion } from "@/lib/campaign";
import { campaignRole } from "@/lib/commercial-auth";

export const dynamic = "force-dynamic";
const command = z.object({
  version: z.number().int().nonnegative().safe(),
  action: z.enum(["draft", "submit", "approve", "return", "restore"]),
  content: z.unknown().optional(),
});
const reply = (body: object, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "private, no-store" } });
const conflict = () =>
  reply({ error: "A campanha mudou. Atualize a página para conferir a versão mais recente." }, 409);

export async function POST(request: Request) {
  const user = await getChatGPTUser();
  const role = campaignRole(user);
  if (!role || !user || request.headers.get("origin") !== new URL(request.url).origin)
    return reply({ error: "Acesso restrito à equipe autorizada." }, 403);
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json")
    return reply({ error: "Formato inválido." }, 415);
  if (Number(request.headers.get("content-length")) > 8192) return reply({ error: "Envio muito grande." }, 413);
  const parsed = command.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return reply({ error: "Revise os dados da campanha." }, 400);
  const body = parsed.data;
  if (role !== "owner" && !["draft", "submit"].includes(body.action))
    return reply({ error: "Somente o titular pode decidir sobre a campanha." }, 403);
  try {
    const { latest, previous } = await campaignDesk();
    if (body.version !== latest.version) return conflict();
    const actor = user.email;
    let source = latest;
    let state: CampaignVersion["state"];
    if (body.action === "draft" || body.action === "submit") {
      if (latest.state === "review") return conflict();
      const content = parseCampaign(body.content);
      if (!content)
        return reply(
          { error: "Confira os textos e selecione de 3 a 20 produtos, incluindo os três da foto." },
          400,
        );
      source = { ...latest, content, author: actor };
      state = body.action === "submit" ? "review" : "draft";
    } else if (body.action === "restore") {
      if (!previous || latest.state !== "approved") return conflict();
      source = previous;
      state = "approved";
    } else {
      if (latest.state !== "review") return conflict();
      state = body.action === "approve" ? "approved" : "draft";
    }
    // Decisions use only the server's stored revision, never the submitted copy.
    const ok = await appendCampaign(latest.version, {
      state,
      content: source.content,
      author: source.author,
      editor: actor,
    });
    return ok ? reply({ saved: true }) : conflict();
  } catch {
    console.error("campaign_write_unavailable");
    return reply({ error: "Não foi possível salvar a campanha. Tente novamente." }, 503);
  }
}
