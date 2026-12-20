import { json, userGuard } from "@/lib/guard"
import { loadGuilds } from "@/lib/workspaces"

export const dynamic = "force-dynamic"

export async function GET(req: Request) {
  const g = await userGuard(req); if ("res" in g) return g.res
  const d = g.account.discord
  if (!d) return json({ linked: false, servers: [] })
  let cached = null
  try { cached = await loadGuilds(g.account.roblox.id) } catch {}
  // Accounts linked before this feature have no saved server list; they reconnect once to load it.
  return json({ linked: true, discord: d.username, needsRefresh: !cached, servers: cached?.guilds ?? [] })
}
