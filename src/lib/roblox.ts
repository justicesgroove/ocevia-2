import { env } from "./env"

export type RobloxLookup =
  | { ok: true; id: number; username: string; displayName: string; avatar?: string }
  | { ok: false; error: string }

const RBX = /^https:\/\/[a-z0-9.-]+\.rbxcdn\.com\//i
const timeout = () => AbortSignal.timeout(8000)

export async function headshots(ids: number[]): Promise<Record<number, string>> {
  if (!ids.length) return {}
  try {
    const r = await fetch(`${env.robloxThumbs()}/v1/users/avatar-headshot?userIds=${ids.join(",")}&size=150x150&format=Png&isCircular=false`, { cache: "no-store", signal: timeout() })
    if (!r.ok) return {}
    const j = (await r.json()) as { data?: { targetId: number; imageUrl?: string; state?: string }[] }
    const out: Record<number, string> = {}
    for (const d of j.data ?? []) if (d.imageUrl && RBX.test(d.imageUrl)) out[d.targetId] = d.imageUrl
    return out
  } catch { return {} }
}

export async function lookupRoblox(raw: string): Promise<RobloxLookup> {
  const name = raw.trim().replace(/^@/, "")
  if (!/^[A-Za-z0-9_]{3,20}$/.test(name)) return { ok: false, error: "Roblox usernames are 3–20 letters, numbers or underscores." }
  try {
    const r = await fetch(`${env.robloxUsers()}/v1/usernames/users`, {
      method: "POST", headers: { "Content-Type": "application/json" }, cache: "no-store", signal: timeout(),
      body: JSON.stringify({ usernames: [name], excludeBannedUsers: true }),
    })
    if (!r.ok) throw new Error(String(r.status))
    const j = (await r.json()) as { data?: { id: number; name: string; displayName: string }[] }
    const u = j.data?.[0]
    if (!u) return { ok: false, error: "No Roblox account with that username." }
    const avatar = (await headshots([u.id]))[u.id]
    return { ok: true, id: u.id, username: u.name, displayName: u.displayName, avatar }
  } catch {
    return { ok: false, error: "Couldn't reach Roblox. Try again in a moment." }
  }
}

/** When a Roblox account was created (ms since epoch), from the public users API. */
export async function robloxCreated(id: number): Promise<number | undefined> {
  try {
    const r = await fetch(`${env.robloxUsers()}/v1/users/${id}`, { next: { revalidate: 3600 }, signal: timeout() })
    if (!r.ok) return undefined
    const t = Date.parse(((await r.json()) as { created?: string }).created ?? "")
    return Number.isFinite(t) ? t : undefined
  } catch { return undefined }
}
