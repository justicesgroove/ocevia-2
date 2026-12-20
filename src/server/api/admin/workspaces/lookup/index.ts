import { env } from "@/lib/env"
import { guard, json } from "@/lib/guard"
import { getWorkspace } from "@/lib/workspaces"

export async function GET(req: Request) {
  const g = await guard(req); if ("res" in g) return g.res
  const id = (new URL(req.url).searchParams.get("id") ?? "").trim()
  if (!/^\d{6}$/.test(id)) return json({ error: "Workspace IDs are exactly 6 digits." }, 400)
  try {
    const w = await getWorkspace(id)
    if (!w) return json({ found: false })
    let owner = `Roblox user ${w.ownerRobloxId}`
    try {
      const r = await fetch(`${env.robloxUsers()}/v1/users/${w.ownerRobloxId}`, { cache: "no-store", signal: AbortSignal.timeout(6000) })
      if (r.ok) owner = ((await r.json()) as { name?: string }).name ?? owner
    } catch {}
    return json({ found: true, workspace: {
      id: w.id, name: w.group.name, icon: w.group.icon, plan: w.plan, status: "Active", owner, members: w.group.members, groupId: w.group.id,
      discordServer: w.discord?.name ?? null, hasKey: !!w.apiKey, portalRoles: (w.portalRoles ?? []).map(r => r.name), botVerified: w.botVerified, createdAt: w.createdAt,
    } })
  } catch (e) { return json({ error: e instanceof Error ? e.message : "Lookup failed." }, 500) }
}
