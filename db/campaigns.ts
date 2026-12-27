import { env } from "cloudflare:workers";
import { initialCampaign, parseCampaign, type CampaignDesk, type CampaignVersion } from "@/lib/campaign";

const initial: CampaignVersion = {
  version: 0,
  state: "approved",
  content: initialCampaign,
  author: "ARCO",
  editor: "ARCO",
  createdAt: "",
};
type Row = Omit<CampaignVersion, "content"> & { content: string };
function database() {
  if (!env.DB) throw new Error("campaign_database_unavailable");
  return env.DB;
}
function read(row: Row): CampaignVersion {
  const content = parseCampaign(JSON.parse(row.content));
  if (!content) throw new Error("invalid_campaign");
  return { ...row, content };
}

// Never serialize an author's account or an unapproved version on the public route.
export async function activeCampaign() {
  try {
    const row = await database()
      .prepare("SELECT content FROM campaign_versions WHERE state = 'approved' ORDER BY version DESC LIMIT 1")
      .first<{ content: string }>();
    if (!row) return initialCampaign;
    const parsed = parseCampaign(JSON.parse(row.content));
    if (parsed) return parsed;
  } catch {
    /* Keep the initial selection available if storage is offline. */
  }
  console.error("campaign_read_unavailable");
  return initialCampaign;
}

export async function campaignDesk(): Promise<CampaignDesk> {
  // One snapshot for the newest revision, the live campaign and the rollback target.
  const { results } = await database()
    .prepare(
      `
    SELECT version, state, content, author, editor, created_at AS createdAt
    FROM campaign_versions WHERE version = (SELECT MAX(version) FROM campaign_versions)
      OR version IN (SELECT version FROM campaign_versions WHERE state = 'approved' ORDER BY version DESC LIMIT 2)
    ORDER BY version DESC`,
    )
    .all<Row>();
  const history = results.map(read);
  const approved = history.filter((row) => row.state === "approved");
  return {
    latest: history[0] ?? initial,
    active: approved[0] ?? initial,
    previous: approved.length ? (approved[1] ?? initial) : null,
  };
}

export async function appendCampaign(base: number, next: Omit<CampaignVersion, "version" | "createdAt">) {
  // The version comparison and the append must run together, even for two open tabs.
  const saved = await database()
    .prepare(
      `
    INSERT INTO campaign_versions (state, content, author, editor, created_at)
    SELECT ?, ?, ?, ?, ? WHERE (SELECT COALESCE(MAX(version),0) FROM campaign_versions) = ?
    RETURNING version`,
    )
    .bind(next.state, JSON.stringify(next.content), next.author, next.editor, new Date().toISOString(), base)
    .first<{ version: number }>();
  return Boolean(saved);
}
