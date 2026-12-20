import { workspacesConfig } from "@/config/account"
import { json, userGuard } from "@/lib/guard"
import { userGroups } from "@/lib/roblox-groups"
import { groupsTaken } from "@/lib/workspaces"

export const dynamic = "force-dynamic"

export async function GET(req: Request) {
  const g = await userGuard(req); if ("res" in g) return g.res
  try {
    const [groups, taken] = await Promise.all([userGroups(g.account.roblox.id), groupsTaken().catch(() => new Set<number>())])
    return json({ minRank: workspacesConfig.minRank, groups: groups.map(x => ({ ...x, eligible: x.rank >= workspacesConfig.minRank, taken: taken.has(x.id) })) })
  } catch { return json({ error: "Couldn't load your Roblox groups. Try again in a moment." }, 502) }
}
