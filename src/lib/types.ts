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
