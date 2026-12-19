export type TeamId = "directory" | "management" | "crew"

export type Member = {
  id: string
  team: TeamId
  order: number
  description: string
  badges: string[]
  discord: { username: string; id?: string; displayName?: string; avatar?: string }
  roblox: { id: number; username: string; displayName: string; avatar?: string }
  createdAt: number
  updatedAt: number
}

export type Actor = { id: string; name: string; avatar?: string }
export type Announcement = { id: string; message: string; author: Actor; createdAt: number }
export type LogEntry = { id: string; at: number; actor: Actor; action: string; detail?: string }
