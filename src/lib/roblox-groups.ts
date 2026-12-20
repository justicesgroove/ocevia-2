import { env } from "./env"

export type UserGroup = { id: number; name: string; members: number; role: string; rank: number; icon?: string; isOwner: boolean }
const RBX = /^https:\/\/[a-z0-9.-]+\.rbxcdn\.com\//i
const t = () => AbortSignal.timeout(8000)

/** Groups a Roblox user belongs to, with their role in each. Public Roblox data, so no extra sign-in scope is needed. */
export async function userGroups(userId: number): Promise<UserGroup[]> {
  const r = await fetch(`${env.robloxGroups()}/v2/users/${userId}/groups/roles?includeLocked=false`, { cache: "no-store", signal: t() })
  if (!r.ok) throw new Error(`Roblox ${r.status}`)
  const j = (await r.json()) as { data?: { group: { id: number; name: string; memberCount?: number }; role: { name: string; rank: number } }[] }
  const groups: UserGroup[] = (j.data ?? []).map(d => ({ id: d.group.id, name: d.group.name, members: d.group.memberCount ?? 0, role: d.role.name, rank: d.role.rank, isOwner: false }))
  if (groups.length) {
    // The real owner comes from the group itself. A rank number says nothing about who owns it.
    for (let i = 0; i < groups.length; i += 100) {
      const chunk = groups.slice(i, i + 100)
      const or = await fetch(`${env.robloxGroups()}/v2/groups?groupIds=${chunk.map(g => g.id).join(",")}`, { cache: "no-store", signal: t() })
      if (!or.ok) throw new Error(`Roblox ${or.status}`)
      const oj = (await or.json()) as { data?: { id: number; owner?: { id: number; type?: string } | null }[] }
      const owners = new Map((oj.data ?? []).map(d => [d.id, d.owner?.id]))
      for (const g of chunk) g.isOwner = owners.get(g.id) === userId
    }
    try {
      const ir = await fetch(`${env.robloxThumbs()}/v1/groups/icons?groupIds=${groups.map(g => g.id).join(",")}&size=150x150&format=Png&isCircular=false`, { cache: "no-store", signal: t() })
      if (ir.ok) {
        const ij = (await ir.json()) as { data?: { targetId: number; imageUrl?: string }[] }
        const m = new Map((ij.data ?? []).filter(d => d.imageUrl && RBX.test(d.imageUrl)).map(d => [d.targetId, d.imageUrl as string]))
        for (const g of groups) g.icon = m.get(g.id)
      }
    } catch {}
  }
  return groups.sort((a, b) => b.rank - a.rank || a.name.localeCompare(b.name))
}

export type KeyCheck = { ok: true } | { ok: false; error: string }
/** Checks that an Open Cloud API key can read the group. */
export async function verifyKey(groupId: number, apiKey: string): Promise<KeyCheck> {
  if (!/^[\w+/=.-]{20,}$/.test(apiKey)) return { ok: false, error: "That doesn't look like a Roblox API key. Copy the whole key from Creator Hub." }
  try {
    const r = await fetch(`${env.robloxCloud()}/cloud/v2/groups/${groupId}`, { headers: { "x-api-key": apiKey }, cache: "no-store", signal: t() })
    if (r.ok) return { ok: true }
    if (r.status === 401) return { ok: false, error: "Roblox didn't accept that key. Check that you copied it fully and that it hasn't expired." }
    if (r.status === 403 || r.status === 404) return { ok: false, error: "The key works, but it can't read this group. Make sure this group is added to the key with Read access." }
    return { ok: false, error: `Roblox returned an unexpected answer (${r.status}). Try again in a moment.` }
  } catch { return { ok: false, error: "Couldn't reach Roblox. Try again in a moment." } }
}

export type GroupRole = { id: number; name: string; rank: number; members: number }
/** Every rank in a group, Guest included. Public Roblox data. */
export async function groupRoles(groupId: number): Promise<GroupRole[]> {
  const r = await fetch(`${env.robloxGroups()}/v1/groups/${groupId}/roles`, { cache: "no-store", signal: t() })
  if (!r.ok) throw new Error(`Roblox ${r.status}`)
  const j = (await r.json()) as { roles?: { id: number; name: string; rank: number; memberCount?: number }[] }
  return (j.roles ?? []).map(x => ({ id: x.id, name: x.name, rank: x.rank, members: x.memberCount ?? 0 })).sort((a, b) => b.rank - a.rank)
}
