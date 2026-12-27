import { byId, featuredIds } from "./portfolio";

export const limits = { eyebrow: 25, title: 54, description: 100, button: 20 };
export type Campaign = Record<keyof typeof limits, string> & { items: string[] };
export const initialCampaign: Campaign = {
  eyebrow: "Seleção da ARCO",
  title: "Monte o mix de churrasco da sua loja.",
  description: "Combine sais, molhos e farofas para vender junto com as carnes.",
  button: "Ver seleção",
  items: featuredIds,
};

// The hero photos show these exact three packages. Keep their codes in the campaign.
export const requiredItems = featuredIds.slice(0, 3);
export function parseCampaign(data: unknown): Campaign | null {
  if (!data || typeof data !== "object") return null;
  const raw = data as Record<string, unknown>;
  const text = {} as Record<keyof typeof limits, string>;
  for (const key of Object.keys(limits) as (keyof typeof limits)[]) {
    const value = raw[key];
    if (typeof value !== "string" || !value.trim() || value.trim().length > limits[key]) return null;
    text[key] = value.trim();
  }
  const ids = raw.items;
  if (
    !Array.isArray(ids) ||
    ids.length > 20 ||
    ids.length !== new Set(ids).size ||
    ids.some((id) => !byId.get(id)?.code) ||
    !requiredItems.every((id) => ids.includes(id))
  )
    return null;
  return { ...text, items: ids };
}

export type CampaignVersion = {
  version: number;
  state: "draft" | "review" | "approved";
  content: Campaign;
  author: string;
  editor: string;
  createdAt: string;
};
export type CampaignDesk = {
  latest: CampaignVersion;
  active: CampaignVersion;
  previous: CampaignVersion | null;
};
