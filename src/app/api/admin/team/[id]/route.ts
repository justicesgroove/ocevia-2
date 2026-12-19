import { revalidatePath, revalidateTag } from "next/cache"
import { audit } from "@/lib/audit"
import { teams } from "@/config/team"
import { guard, json } from "@/lib/guard"
import { buildMember } from "@/lib/members"
import { deleteMember, listMembers, saveMember } from "@/lib/store"
import { parseInput } from "@/lib/team-input"

export const dynamic = "force-dynamic"
type Ctx = { params: Promise<{ id: string }> }
const bust = () => { revalidateTag("team"); revalidatePath("/team") }

export async function PUT(req: Request, { params }: Ctx) {
  const g = await guard(req, true); if ("res" in g) return g.res
  const { id } = await params
  const p = parseInput(await req.json().catch(() => null))
  if (!p.ok) return json({ error: p.error }, 400)
  try {
    const all = await listMembers()
    const prev = all.find(m => m.id === id)
    if (!prev) return json({ error: "That person no longer exists." }, 404)
    const order = Math.max(-1, ...all.filter(m => m.team === p.v.team).map(m => m.order)) + 1
    const b = await buildMember(p.v, prev, order)
    if (!b.ok) return json({ error: b.error }, 422)
    if (all.some(m => m.id !== id && m.roblox.id === b.m.roblox.id)) return json({ error: "That Roblox account is already on the team page." }, 409)
    if (prev.team !== b.m.team) b.m.order = order
    await saveMember(b.m); bust()
    const moved = prev.team !== b.m.team ? ` (moved to ${teams.find(t => t.id === b.m.team)?.label})` : ""
    await audit(g.session, "Edited a staff member", `${b.m.roblox.displayName} (@${b.m.discord.username})${moved}`)
    return json({ member: b.m })
  } catch (e) {
    return json({ error: e instanceof Error ? e.message : "Something went wrong." }, 500)
  }
}

export async function DELETE(req: Request, { params }: Ctx) {
  const g = await guard(req, true); if ("res" in g) return g.res
  try {
    const id = (await params).id
    const prev = (await listMembers()).find(m => m.id === id)
    await deleteMember(id); bust()
    await audit(g.session, "Removed a staff member", prev ? `${prev.roblox.displayName} (@${prev.discord.username})` : undefined)
    return json({ ok: true })
  }
  catch (e) { return json({ error: e instanceof Error ? e.message : "Something went wrong." }, 500) }
}
