import { workspacesConfig } from "@/config/account"
import { json, userGuard } from "@/lib/guard"
import { botInGuild } from "@/lib/discord"
import { groupRoles, userGroups, verifyKey } from "@/lib/roblox-groups"
import { seal } from "@/lib/seal"
import { groupsTaken, listWorkspaces, loadGuilds, saveWorkspace, toView } from "@/lib/workspaces"


/** Creates a workspace. Everything the browser says is checked again here. */
export async function POST(req: Request) {
  const g = await userGuard(req, true); if ("res" in g) return g.res
  const b = (await req.json().catch(() => ({}))) as { groupId?: number; guildId?: string; apiKey?: string; roleIds?: number[] }
  const groupId = Number(b.groupId)
  try {
    if ((await listWorkspaces(g.account.roblox.id)).length >= workspacesConfig.maxPerPerson) return json({ error: `You can have up to ${workspacesConfig.maxPerPerson} workspaces.` }, 409)
    const group = (await userGroups(g.account.roblox.id)).find(x => x.id === groupId)
    if (!group) return json({ error: "You aren't a member of that group." }, 403)
    if (group.rank < workspacesConfig.minRank) return json({ error: "You must be an admin or owner of that group." }, 403)
    if ((await groupsTaken()).has(groupId)) return json({ error: "That group already has an Ocevia workspace." }, 409)

    let discord, botVerified = false
    if (b.guildId) {
      const s = (await loadGuilds(g.account.roblox.id))?.guilds.find(x => x.id === b.guildId)
      if (!s) return json({ error: "That Discord server isn't one you can manage." }, 403)
      discord = { id: s.id, name: s.name, icon: s.icon }
      botVerified = (await botInGuild(s.id)) === true
    }
    let portalRoles: { id: number; name: string; rank: number }[] = []
    if (Array.isArray(b.roleIds) && b.roleIds.length) {
      const wanted = new Set(b.roleIds.map(Number))
      portalRoles = (await groupRoles(groupId)).filter(r => wanted.has(r.id)).map(({ id, name, rank }) => ({ id, name, rank }))
    }
    let apiKey
    if (b.apiKey) {
      const k = await verifyKey(groupId, b.apiKey.trim())
      if (!k.ok) return json({ error: k.error }, 422)
      apiKey = seal(b.apiKey.trim())
    }
    const ws = await saveWorkspace({ ownerRobloxId: g.account.roblox.id, group: { id: group.id, name: group.name, icon: group.icon, members: group.members }, role: { name: group.role, rank: group.rank }, discord, apiKey, botVerified, portalRoles })
    return json({ workspace: toView(ws) }, 201)
  } catch (e) { return json({ error: e instanceof Error ? e.message : "Couldn't create the workspace." }, 500) }
}
