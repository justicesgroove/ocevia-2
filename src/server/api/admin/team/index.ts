import { revalidatePath, revalidateTag } from "next/cache"
import { limits, teams } from "@/config/team"
import { audit } from "@/lib/audit"
import { guard, json } from "@/lib/guard"
import { buildMember } from "@/lib/members"
import { freshMembers } from "@/lib/live-profiles"
import { listMembers, saveMember } from "@/lib/store"
import { parseInput } from "@/lib/team-input"

const teamLabel = (id: string) => teams.find(t => t.id === id)?.label ?? id

export async function GET(req: Request) {
  const g = await guard(req); if ("res" in g) return g.res
  return json({ members: await freshMembers(await listMembers()) })
}

export async function POST(req: Request) {
  const g = await guard(req, true); if ("res" in g) return g.res
  const p = parseInput(await req.json().catch(() => null))
  if (!p.ok) return json({ error: p.error }, 400)
  try {
    const all = await listMembers()
    if (all.length >= limits.members) return json({ error: `The team page is limited to ${limits.members} people.` }, 400)
    if (all.some(m => m.roblox.username.toLowerCase() === p.v.roblox.toLowerCase())) return json({ error: "That Roblox account is already on the team page." }, 409)
    const order = Math.max(-1, ...all.filter(m => m.team === p.v.team).map(m => m.order)) + 1
    const b = await buildMember(p.v, undefined, order)
    if (!b.ok) return json({ error: b.error }, 422)
    if (all.some(m => m.roblox.id === b.m.roblox.id)) return json({ error: "That Roblox account is already on the team page." }, 409)
    await saveMember(b.m)
    await audit(g.session, "Added a staff member", `${b.m.roblox.displayName} (@${b.m.discord.username}) to ${teamLabel(b.m.team)}`)
    revalidateTag("team"); revalidatePath("/team")
    return json({ member: b.m }, 201)
  } catch (e) {
    return json({ error: e instanceof Error ? e.message : "Something went wrong." }, 500)
  }
}
