import { guard, json } from "@/lib/guard"
import { lookupDiscord } from "@/lib/discord"
import { lookupRoblox } from "@/lib/roblox"

export const dynamic = "force-dynamic"

export async function POST(req: Request) {
  const g = await guard(req, true); if ("res" in g) return g.res
  const b = (await req.json().catch(() => ({}))) as { discord?: string; roblox?: string }
  const [discord, roblox] = await Promise.all([
    b.discord ? lookupDiscord(String(b.discord)) : null,
    b.roblox ? lookupRoblox(String(b.roblox)) : null,
  ])
  return json({ discord, roblox })
}
