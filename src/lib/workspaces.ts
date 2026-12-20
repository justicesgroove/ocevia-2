import { revalidatePath, revalidateTag } from "next/cache"
import { randomInt } from "crypto"
import { workspacesConfig } from "@/config/account"
import { docAll, docDel, docGet, docSet } from "./store"
import type { ManagedGuild } from "./discord"

const NS = "workspaces", DG = "dguilds"

export type Workspace = {
  id: string
  ownerRobloxId: number
  group: { id: number; name: string; icon?: string; members: number }
  role: { name: string; rank: number }
  isGroupOwner?: boolean // set when the creator was confirmed as the group's owner
  discord?: { id: string; name: string; icon?: string }
  portalRoles?: { id: number; name: string; rank: number }[] // ranks that may open the portal (the owner always can)
  apiKey?: string // sealed
  botVerified: boolean
  plan: string
  createdAt: number
}
/** What the browser gets. Never includes the API key. */
export type WorkspaceView = Omit<Workspace, "apiKey" | "ownerRobloxId"> & { hasKey: boolean; isOwner: boolean }
export const toView = (w: Workspace): WorkspaceView => {
  const { apiKey, ownerRobloxId, ...rest } = w; void ownerRobloxId
  return { ...rest, hasKey: !!apiKey, isOwner: w.isGroupOwner ?? w.role.rank >= 255 }
}

export const listWorkspaces = async (ownerId: number) =>
  (await docAll<Workspace>(NS)).filter(w => w.ownerRobloxId === ownerId).sort((a, b) => a.createdAt - b.createdAt)
export const getWorkspace = (id: string) => docGet<Workspace>(NS, id)
/** The home page shows how many workspaces exist, so it is refreshed whenever the number changes. */
const countChanged = () => { try { revalidateTag("workspace-count"); revalidatePath("/") } catch {} }
export const deleteWorkspace = async (id: string) => { await docDel(NS, id); countChanged() }
export const groupsTaken = async () => new Set((await docAll<Workspace>(NS)).map(w => w.group.id))

export async function saveWorkspace(w: Omit<Workspace, "id" | "createdAt" | "plan">) {
  const all = await docAll<Workspace>(NS), ids = new Set(all.map(x => x.id))
  let id = ""
  do { id = String(randomInt(100000, 1000000)) } while (ids.has(id))
  const ws: Workspace = { ...w, id, plan: workspacesConfig.plan, createdAt: Date.now() }
  await docSet(NS, id, ws)
  countChanged()
  return ws
}

/** Discord servers cached when a person connects Discord. */
export const saveGuilds = (robloxId: number, guilds: ManagedGuild[]) => docSet(DG, String(robloxId), { at: Date.now(), guilds })
export const loadGuilds = async (robloxId: number) => (await docGet<{ at: number; guilds: ManagedGuild[] }>(DG, String(robloxId))) ?? null
