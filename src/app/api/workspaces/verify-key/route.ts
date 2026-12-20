import { json, userGuard } from "@/lib/guard"
import { userGroups, verifyKey } from "@/lib/roblox-groups"

export const dynamic = "force-dynamic"

export async function POST(req: Request) {
  const g = await userGuard(req, true); if ("res" in g) return g.res
  const b = (await req.json().catch(() => ({}))) as { groupId?: number; apiKey?: string }
  const groupId = Number(b.groupId), key = String(b.apiKey ?? "").trim()
  if (!Number.isInteger(groupId) || !key) return json({ error: "Enter your API key." }, 400)
  const mine = await userGroups(g.account.roblox.id).catch(() => [])
  if (!mine.some(x => x.id === groupId)) return json({ error: "You aren't a member of that group." }, 403)
  const r = await verifyKey(groupId, key)
  return r.ok ? json({ ok: true }) : json({ error: r.error }, 422)
}
