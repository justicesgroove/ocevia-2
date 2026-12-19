import { revalidatePath, revalidateTag } from "next/cache"
import { audit } from "@/lib/audit"
import { guard, json } from "@/lib/guard"
import { lookupDiscord } from "@/lib/discord"
import { lookupRoblox } from "@/lib/roblox"
import { listMembers, saveMany } from "@/lib/store"

export const dynamic = "force-dynamic"

/** Re-pulls names and avatars from Discord and Roblox for everyone on the page. */
export async function POST(req: Request) {
  const g = await guard(req, true); if ("res" in g) return g.res
  try {
    const all = await listMembers()
    let updated = 0
    for (const m of all) {
      const [d, r] = await Promise.all([lookupDiscord(m.discord.username), lookupRoblox(m.roblox.username)])
      let changed = false
      if (d.ok && d.verified) { m.discord = { username: d.username, id: d.id, displayName: d.displayName, avatar: d.avatar }; changed = true }
      if (r.ok) { m.roblox = { id: r.id, username: r.username, displayName: r.displayName, avatar: r.avatar ?? m.roblox.avatar }; changed = true }
      if (changed) { m.updatedAt = Date.now(); updated++ }
    }
    await saveMany(all)
    await audit(g.session, "Refreshed staff profiles", `${updated} updated`)
    revalidateTag("team"); revalidatePath("/team")
    return json({ members: await listMembers(), updated })
  } catch (e) {
    return json({ error: e instanceof Error ? e.message : "Something went wrong." }, 500)
  }
}
