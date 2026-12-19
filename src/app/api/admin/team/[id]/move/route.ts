import { revalidatePath, revalidateTag } from "next/cache"
import { audit } from "@/lib/audit"
import { guard, json } from "@/lib/guard"
import { listMembers, saveMany } from "@/lib/store"

export const dynamic = "force-dynamic"

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const g = await guard(req, true); if ("res" in g) return g.res
  const { id } = await params
  const dir = ((await req.json().catch(() => ({}))) as { dir?: string }).dir
  if (dir !== "up" && dir !== "down") return json({ error: "Invalid direction." }, 400)
  try {
    const all = await listMembers()
    const me = all.find(m => m.id === id)
    if (!me) return json({ error: "That person no longer exists." }, 404)
    const row = all.filter(m => m.team === me.team)   // already sorted by order
    const i = row.findIndex(m => m.id === id)
    const j = dir === "up" ? i - 1 : i + 1
    if (j < 0 || j >= row.length) return json({ members: all })
    ;[row[i], row[j]] = [row[j], row[i]]
    row.forEach((m, n) => { m.order = n })
    await saveMany(row)
    await audit(g.session, "Reordered the team page", `Moved ${me.roblox.displayName} ${dir}`)
    revalidateTag("team"); revalidatePath("/team")
    return json({ members: await listMembers() })
  } catch (e) {
    return json({ error: e instanceof Error ? e.message : "Something went wrong." }, 500)
  }
}
