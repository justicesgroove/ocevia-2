import { botInGuild, botInviteUrl } from "@/lib/discord"
import { json, userGuard } from "@/lib/guard"
import { loadGuilds } from "@/lib/workspaces"

export const dynamic = "force-dynamic"

/** Invite link for the Ocevia bot, plus whether it's already in the chosen server. */
export async function GET(req: Request) {
  const g = await userGuard(req); if ("res" in g) return g.res
  const guildId = new URL(req.url).searchParams.get("guildId") ?? ""
  const mine = await loadGuilds(g.account.roblox.id).catch(() => null)
  if (!mine?.guilds.some(x => x.id === guildId)) return json({ error: "That server isn't one you can manage." }, 403)
  const present = await botInGuild(guildId)
  return json({ inviteUrl: botInviteUrl(guildId), checkable: present !== null, present: present === true })
}
