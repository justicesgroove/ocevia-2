import { avatarUrl } from "./discord"
import { env } from "./env"
import { headshots } from "./roblox"
import type { Account } from "./user-session"
import type { Member } from "./types"

// Avatars and names are looked up again whenever a page needs them, and remembered for a couple of
// minutes so busy pages don't hammer Roblox or Discord. If a lookup fails, the saved copy is used.
const TTL = 120_000
const FAIL_TTL = 30_000
type Rbx = { username: string; displayName: string; avatar?: string }
type Dsc = { username: string; name: string; avatar: string }
const rbx = new Map<number, { at: number; v?: Rbx }>()
const dsc = new Map<string, { at: number; v?: Dsc }>()
const fresh = <T,>(e: { at: number; v?: T } | undefined) => !!e && Date.now() - e.at < (e.v ? TTL : FAIL_TTL)
const within = <T,>(p: Promise<T>, ms: number, fallback: T) => Promise.race([p, new Promise<T>(r => setTimeout(() => r(fallback), ms))])

export async function liveRoblox(ids: number[]): Promise<Map<number, Rbx>> {
  const want = [...new Set(ids.filter(Number.isFinite))]
  const need = want.filter(id => !fresh(rbx.get(id)))
  for (let i = 0; i < need.length; i += 100) {
    const chunk = need.slice(i, i + 100)
    try {
      const [r, shots] = await Promise.all([
        fetch(`${env.robloxUsers()}/v1/users`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ userIds: chunk, excludeBannedUsers: false }), cache: "no-store", signal: AbortSignal.timeout(4000) }),
        within(headshots(chunk), 5000, {} as Record<number, string>),
      ])
      const j = r.ok ? ((await r.json()) as { data?: { id: number; name: string; displayName: string }[] }) : { data: [] }
      const byId = new Map((j.data ?? []).map(u => [u.id, u]))
      for (const id of chunk) {
        const u = byId.get(id)
        rbx.set(id, { at: Date.now(), v: u ? { username: u.name, displayName: u.displayName, avatar: shots[id] } : undefined })
      }
    } catch { for (const id of chunk) rbx.set(id, { at: Date.now() }) }
  }
  return new Map(want.flatMap(id => { const v = rbx.get(id)?.v; return v ? [[id, v] as const] : [] }))
}

export async function liveDiscord(ids: string[]): Promise<Map<string, Dsc>> {
  const want = [...new Set(ids.filter(id => /^\d{5,25}$/.test(id)))]
  if (env.botToken()) {
    await Promise.all(want.filter(id => !fresh(dsc.get(id))).map(async id => {
      try {
        const r = await fetch(`${env.discordApi()}/users/${id}`, { headers: { Authorization: `Bot ${env.botToken()}` }, cache: "no-store", signal: AbortSignal.timeout(4000) })
        if (!r.ok) throw new Error(String(r.status))
        const u = (await r.json()) as { id: string; username: string; global_name?: string | null; avatar?: string | null }
        dsc.set(id, { at: Date.now(), v: { username: u.username, name: u.global_name || u.username, avatar: avatarUrl(u) } })
      } catch { dsc.set(id, { at: Date.now() }) }
    }))
  }
  return new Map(want.flatMap(id => { const v = dsc.get(id)?.v; return v ? [[id, v] as const] : [] }))
}

/** Staff cards: Roblox and Discord avatars and names follow the real accounts. */
export async function freshMembers(list: Member[]): Promise<Member[]> {
  try {
    const [r, d] = await Promise.all([liveRoblox(list.map(m => m.roblox.id)), liveDiscord(list.flatMap(m => (m.discord.id ? [m.discord.id] : [])))])
    return list.map(m => {
      const a = r.get(m.roblox.id), b = m.discord.id ? d.get(m.discord.id) : undefined
      return {
        ...m,
        roblox: a ? { ...m.roblox, username: a.username, displayName: a.displayName, avatar: a.avatar ?? m.roblox.avatar } : m.roblox,
        discord: b ? { ...m.discord, username: b.username, avatar: b.avatar } : m.discord,
      }
    })
  } catch { return list }
}

/** A signed-in guest: their avatar and names follow their real accounts. */
export async function freshAccount(a: Account): Promise<Account> {
  try {
    const [r, d] = await Promise.all([liveRoblox([a.roblox.id]), a.discord ? liveDiscord([a.discord.id]) : Promise.resolve(new Map<string, Dsc>())])
    const x = r.get(a.roblox.id), y = a.discord ? d.get(a.discord.id) : undefined
    return {
      ...a,
      roblox: x ? { ...a.roblox, username: x.username, displayName: x.displayName, avatar: x.avatar ?? a.roblox.avatar } : a.roblox,
      discord: a.discord && y ? { ...a.discord, username: y.username, avatar: y.avatar } : a.discord,
    }
  } catch { return a }
}

/** Anyone shown by Discord name and picture (admins in the logbook, announcement authors, the admin bar). */
export async function freshActors<T extends { actor?: { id: string; name: string; avatar?: string }; author?: { id: string; name: string; avatar?: string } }>(list: T[]): Promise<T[]> {
  try {
    const who = (x: T) => x.actor ?? x.author
    const d = await liveDiscord(list.flatMap(x => { const w = who(x); return w ? [w.id] : [] }))
    return list.map(x => {
      const w = who(x), y = w ? d.get(w.id) : undefined
      if (!w || !y) return x
      const next = { ...w, name: y.name, avatar: y.avatar }
      return x.actor ? { ...x, actor: next } : { ...x, author: next }
    })
  } catch { return list }
}

export async function freshSession<S extends { id: string; name: string; avatar?: string }>(s: S): Promise<S> {
  try { const y = (await liveDiscord([s.id])).get(s.id); return y ? { ...s, name: y.name, avatar: y.avatar } : s } catch { return s }
}
