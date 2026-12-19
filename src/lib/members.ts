import { randomUUID } from "crypto"
import { lookupDiscord } from "./discord"
import { lookupRoblox } from "./roblox"
import type { Input } from "./team-input"
import type { Member } from "./types"

/** Looks up both accounts and builds the record. Pass `prev` when editing. */
export async function buildMember(v: Input, prev?: Member, order = 0): Promise<{ ok: true; m: Member } | { ok: false; error: string }> {
  const [d, r] = await Promise.all([lookupDiscord(v.discord), lookupRoblox(v.roblox)])
  if (!d.ok) return { ok: false, error: d.error }
  if (!r.ok) return { ok: false, error: r.error }
  const now = Date.now()
  return {
    ok: true,
    m: {
      id: prev?.id ?? randomUUID(),
      team: v.team,
      order: prev && prev.team === v.team ? prev.order : order,
      description: v.description,
      badges: v.badges,
      discord: d.verified
        ? { username: d.username, id: d.id, displayName: d.displayName, avatar: d.avatar }
        : { username: d.username },
      roblox: { id: r.id, username: r.username, displayName: r.displayName, avatar: r.avatar },
      createdAt: prev?.createdAt ?? now,
      updatedAt: now,
    },
  }
}
