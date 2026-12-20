import { env } from "./env"

export type DiscordUser = { id: string; username: string; global_name?: string | null; avatar?: string | null }

export function avatarUrl(u: { id: string; avatar?: string | null }) {
  if (u.avatar) return `${env.discordCdn()}/avatars/${u.id}/${u.avatar}.png?size=128`
  return `${env.discordCdn()}/embed/avatars/${Number((BigInt(u.id) >> BigInt(22)) % BigInt(6))}.png`
}

export function authorizeUrl(redirectUri: string, state: string, scope = "identify guilds", prompt = "none") {
  const q = new URLSearchParams({
    client_id: env.clientId(), response_type: "code", redirect_uri: redirectUri,
    scope, state, prompt,
  })
  return `${env.discordAuthorize()}?${q}`
}

async function dj<T>(url: string, init: RequestInit): Promise<T> {
  const r = await fetch(url, { ...init, cache: "no-store", signal: AbortSignal.timeout(8000) })
  if (!r.ok) throw new Error(`Discord ${r.status}`)
  return r.json() as Promise<T>
}

export async function exchangeCode(code: string, redirectUri: string): Promise<string> {
  const body = new URLSearchParams({
    client_id: env.clientId(), client_secret: env.clientSecret(), grant_type: "authorization_code", code, redirect_uri: redirectUri,
  })
  const j = await dj<{ access_token: string }>(`${env.discordApi()}/oauth2/token`, {
    method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body,
  })
  return j.access_token
}

export const fetchUser = (token: string) => dj<DiscordUser>(`${env.discordApi()}/users/@me`, { headers: { Authorization: `Bearer ${token}` } })

export async function fetchIdentity(token: string) {
  const h = { Authorization: `Bearer ${token}` }
  const [user, guilds] = await Promise.all([
    dj<DiscordUser>(`${env.discordApi()}/users/@me`, { headers: h }),
    dj<{ id: string; name?: string; icon?: string | null; owner?: boolean; permissions?: string }[]>(`${env.discordApi()}/users/@me/guilds`, { headers: h }),
  ])
  return { user, guilds }
}

/** Admin = owner or Administrator permission in the configured server, or listed in ADMIN_DISCORD_IDS. */
export function isAdmin(userId: string, guilds: { id: string; owner?: boolean; permissions?: string }[]) {
  if (env.adminIds().includes(userId)) return true
  const gid = env.guildId()
  if (!gid) return false
  const g = guilds.find(x => x.id === gid)
  if (!g) return false
  if (g.owner) return true
  try { return (BigInt(g.permissions ?? "0") & BigInt(8)) !== BigInt(0) } catch { return false }
}

export type DiscordLookup =
  | { ok: true; verified: true; username: string; id: string; displayName?: string; avatar: string }
  | { ok: true; verified: false; username: string }
  | { ok: false; error: string }

/** Finds a server member by exact username. Needs the bot token + Server Members Intent. */
export async function lookupDiscord(raw: string): Promise<DiscordLookup> {
  const username = raw.trim().replace(/^@/, "").toLowerCase()
  if (!/^[a-z0-9_.]{2,32}$/.test(username)) return { ok: false, error: "Discord usernames are 2–32 letters, numbers, dots or underscores." }
  if (!env.botToken() || !env.guildId()) return { ok: true, verified: false, username }
  try {
    const list = await dj<{ user: DiscordUser; nick?: string | null }[]>(
      `${env.discordApi()}/guilds/${env.guildId()}/members/search?query=${encodeURIComponent(username)}&limit=10`,
      { headers: { Authorization: `Bot ${env.botToken()}` } })
    const m = list.find(x => x.user.username.toLowerCase() === username)
    if (!m) return { ok: false, error: "No one in the Discord server has that username. They need to join the server first." }
    return { ok: true, verified: true, username: m.user.username, id: m.user.id, displayName: m.nick ?? m.user.global_name ?? undefined, avatar: avatarUrl(m.user) }
  } catch {
    return { ok: false, error: "Couldn't reach Discord. Check the bot token, server ID and Server Members Intent on the Connections tab." }
  }
}

/* ---------- servers a person can add Ocevia to ---------- */
export type ManagedGuild = { id: string; name: string; icon?: string; owner: boolean }
const MANAGE_GUILD = BigInt(0x20), ADMINISTRATOR = BigInt(0x8)

/** Servers where the person is the owner or can manage the server. */
export function manageableGuilds(list: { id: string; name?: string; icon?: string | null; owner?: boolean; permissions?: string }[]): ManagedGuild[] {
  const out: ManagedGuild[] = []
  for (const g of list) {
    let can = !!g.owner
    try { const p = BigInt(g.permissions ?? "0"); can = can || (p & (MANAGE_GUILD | ADMINISTRATOR)) !== BigInt(0) } catch {}
    if (can) out.push({ id: g.id, name: g.name ?? "Unnamed server", icon: g.icon ? `${env.discordCdn()}/icons/${g.id}/${g.icon}.png?size=128` : undefined, owner: !!g.owner })
  }
  return out.sort((a, b) => Number(b.owner) - Number(a.owner) || a.name.localeCompare(b.name))
}

/** Asks Discord whether the Ocevia bot is a member of a server. Returns null when no bot token is configured. */
export async function botInGuild(guildId: string): Promise<boolean | null> {
  if (!env.botToken() || !/^\d{1,25}$/.test(guildId)) return null
  try {
    const r = await fetch(`${env.discordApi()}/guilds/${guildId}`, { headers: { Authorization: `Bot ${env.botToken()}` }, cache: "no-store", signal: AbortSignal.timeout(8000) })
    return r.ok
  } catch { return null }
}

// View Channels + Send Messages + Embed Links + Read Message History + Manage Nicknames + Manage Roles
const BOT_PERMISSIONS = 1024 + 2048 + 16384 + 65536 + 134217728 + 268435456
export function botInviteUrl(guildId: string) {
  if (!env.clientId()) return ""
  const q = new URLSearchParams({ client_id: env.clientId(), scope: "bot applications.commands", permissions: String(BOT_PERMISSIONS), guild_id: guildId, disable_guild_select: "true" })
  return `${env.discordAuthorize()}?${q}`
}
