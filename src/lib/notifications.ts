import { listMembers, docAll } from "./store"
import { liveDiscord, liveRoblox } from "./live-profiles"
import { getUserSession } from "./user-session"
import type { Session } from "./auth"

export const NS = "notifications"
/** Who sent it. Names and pictures are looked up again whenever the notification is shown. */
export type Sender = { discordId: string; name: string; discordAvatar?: string; robloxId?: number; robloxName?: string; robloxAvatar?: string }
export type Notice = { id: string; message: string; createdAt: number; sender: Sender }

export async function listNotices(): Promise<Notice[]> {
  return (await docAll<Notice>(NS)).sort((a, b) => b.createdAt - a.createdAt)
}

/** An admin signs in with Discord, so their Roblox account comes from the team roster (matched by Discord ID),
 *  or from their own Ocevia sign-in if they linked the same Discord account. */
export async function senderFor(s: Session): Promise<Sender> {
  const base: Sender = { discordId: s.id, name: s.name, discordAvatar: s.avatar }
  try {
    const m = (await listMembers()).find(x => x.discord.id === s.id)
    if (m) return { ...base, robloxId: m.roblox.id, robloxName: m.roblox.username, robloxAvatar: m.roblox.avatar }
  } catch {}
  try {
    const a = await getUserSession()
    if (a?.discord?.id === s.id) return { ...base, robloxId: a.roblox.id, robloxName: a.roblox.username, robloxAvatar: a.roblox.avatar }
  } catch {}
  return base
}

export async function freshSenders<T extends { sender: Sender }>(list: T[]): Promise<T[]> {
  try {
    const [d, r] = await Promise.all([liveDiscord(list.map(x => x.sender.discordId)), liveRoblox(list.flatMap(x => (x.sender.robloxId ? [x.sender.robloxId] : [])))])
    return list.map(x => {
      const y = d.get(x.sender.discordId), z = x.sender.robloxId ? r.get(x.sender.robloxId) : undefined
      return { ...x, sender: { ...x.sender, ...(y ? { name: y.name, discordAvatar: y.avatar } : {}), ...(z ? { robloxName: z.username, robloxAvatar: z.avatar ?? x.sender.robloxAvatar } : {}) } }
    })
  } catch { return list }
}
