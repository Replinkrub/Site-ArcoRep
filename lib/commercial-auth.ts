import { env } from "cloudflare:workers";
import { getChatGPTUser, type ChatGPTUser } from "@/app/chatgpt-auth";

export function isCommercialOwner(user: ChatGPTUser | null) {
  const allowed = env.ARCO_ADMIN_EMAIL?.trim().toLowerCase();
  return Boolean(allowed && user?.userId && user.email.toLowerCase() === allowed);
}
export async function commercialOwner() {
  const user = await getChatGPTUser();
  return isCommercialOwner(user) ? user : null;
}

export function campaignRole(user: ChatGPTUser | null) {
  if (!user?.userId || !user.email) return null;
  if (isCommercialOwner(user)) return "owner";
  const editors = (env.ARCO_CAMPAIGN_EDITORS || "").split(",").map(value => value.trim().toLowerCase());
  return editors.includes(user.email.toLowerCase()) ? "editor" : null;
}
