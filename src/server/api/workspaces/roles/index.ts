import { json, userGuard } from "@/lib/guard"
import { groupRoles, userGroups } from "@/lib/roblox-groups"

export async function GET(req: Request) {
  const g = await userGuard(req); if ("res" in g) return g.res
  const groupId = Number(new URL(req.url).searchParams.get("groupId"))
  try {
    const mine = (await userGroups(g.account.roblox.id)).find(x => x.id === groupId)
    if (!mine || !mine.isOwner) return json({ error: "Only the group owner can set up a workspace." }, 403)
    return json({ roles: await groupRoles(groupId) })
  } catch { return json({ error: "Couldn't load the group's ranks. Try again in a moment." }, 502) }
}
