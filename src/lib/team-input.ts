import { badges, limits, teams } from "@/config/team"
import type { TeamId } from "./types"

export type Input = { discord: string; roblox: string; team: TeamId; description: string; badges: string[] }

export function parseInput(b: unknown): { ok: true; v: Input } | { ok: false; error: string } {
  if (!b || typeof b !== "object") return { ok: false, error: "Invalid request." }
  const o = b as Record<string, unknown>
  const discord = typeof o.discord === "string" ? o.discord.trim() : ""
  const roblox = typeof o.roblox === "string" ? o.roblox.trim() : ""
  const team = o.team as TeamId
  const description = typeof o.description === "string" ? o.description.trim() : ""
  const bs = Array.isArray(o.badges) ? o.badges.filter((x): x is string => typeof x === "string") : []
  if (!discord) return { ok: false, error: "Enter a Discord username." }
  if (!roblox) return { ok: false, error: "Enter a Roblox username." }
  if (!teams.some(t => t.id === team)) return { ok: false, error: "Pick a team." }
  if (description.length > limits.description) return { ok: false, error: `Description is over ${limits.description} characters.` }
  const valid = [...new Set(bs)].filter(x => badges.some(b => b.id === x))
  if (valid.length > limits.badges) return { ok: false, error: `Pick up to ${limits.badges} badges.` }
  return { ok: true, v: { discord, roblox, team, description, badges: valid } }
}
