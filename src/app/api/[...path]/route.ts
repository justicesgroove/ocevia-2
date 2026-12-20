import { NextResponse } from "next/server"

import * as rNotifAdmin from "@/server/api/admin/notifications"
import * as rNotifAdminId from "@/server/api/admin/notifications/_id"
import * as rNotif from "@/server/api/notifications"
import * as rBeat from "@/server/api/bot/heartbeat"
import * as rPublic from "@/server/api/public-status"
import * as rLookup from "@/server/api/admin/workspaces/lookup"
import * as rPlan from "@/server/api/admin/workspaces/plan"
import * as rRoles from "@/server/api/workspaces/roles"
import * as r0 from "@/server/api/admin/team/refresh"  // /api/admin/team/refresh
import * as r1 from "@/server/api/admin/team/lookup"  // /api/admin/team/lookup
import * as r2 from "@/server/api/auth/discord/link"  // /api/auth/discord/link
import * as r3 from "@/server/api/auth/discord/unlink"  // /api/auth/discord/unlink
import * as r4 from "@/server/api/auth/discord/callback"  // /api/auth/discord/callback
import * as r5 from "@/server/api/auth/discord/login"  // /api/auth/discord/login
import * as r6 from "@/server/api/auth/roblox/callback"  // /api/auth/roblox/callback
import * as r7 from "@/server/api/auth/roblox/login"  // /api/auth/roblox/login
import * as r8 from "@/server/api/admin/log"  // /api/admin/log
import * as r9 from "@/server/api/admin/team"  // /api/admin/team
import * as r10 from "@/server/api/admin/announcements"  // /api/admin/announcements
import * as r11 from "@/server/api/admin/status"  // /api/admin/status
import * as r12 from "@/server/api/auth/signout"  // /api/auth/signout
import * as r13 from "@/server/api/auth/logout"  // /api/auth/logout
import * as r14 from "@/server/api/workspaces/bot"  // /api/workspaces/bot
import * as r15 from "@/server/api/workspaces/servers"  // /api/workspaces/servers
import * as r16 from "@/server/api/workspaces/groups"  // /api/workspaces/groups
import * as r17 from "@/server/api/workspaces/verify-key"  // /api/workspaces/verify-key
import * as r18 from "@/server/api/workspaces"  // /api/workspaces
import * as r19 from "@/server/api/me"  // /api/me
import * as r20 from "@/server/api/admin/team/_id/move"  // /api/admin/team/:id/move
import * as r21 from "@/server/api/admin/team/_id"  // /api/admin/team/:id
import * as r22 from "@/server/api/admin/announcements/_id"  // /api/admin/announcements/:id
import * as r23 from "@/server/api/workspaces/_id"  // /api/workspaces/:id

type Handler = (req: Request, ctx: { params: Promise<Record<string, string>> }) => Promise<Response> | Response
type Mod = Partial<Record<"GET" | "POST" | "PUT" | "DELETE", Handler>>

/** Every API endpoint lives behind this one function (Vercel's Hobby plan allows only 12 in total). */
const routes: [string[], Mod][] = [
  [["admin", "workspaces", "plan"], rPlan as unknown as Mod],
  [["admin", "notifications"], rNotifAdmin as unknown as Mod],
  [["admin", "notifications", ":id"], rNotifAdminId as unknown as Mod],
  [["notifications"], rNotif as unknown as Mod],
  [["bot", "heartbeat"], rBeat as unknown as Mod],
  [["public-status"], rPublic as unknown as Mod],
  [["workspaces", "roles"], rRoles as unknown as Mod],
  [["admin", "workspaces", "lookup"], rLookup as unknown as Mod],
  [["admin", "team", "refresh"], r0 as unknown as Mod],
  [["admin", "team", "lookup"], r1 as unknown as Mod],
  [["auth", "discord", "link"], r2 as unknown as Mod],
  [["auth", "discord", "unlink"], r3 as unknown as Mod],
  [["auth", "discord", "callback"], r4 as unknown as Mod],
  [["auth", "discord", "login"], r5 as unknown as Mod],
  [["auth", "roblox", "callback"], r6 as unknown as Mod],
  [["auth", "roblox", "login"], r7 as unknown as Mod],
  [["admin", "log"], r8 as unknown as Mod],
  [["admin", "team"], r9 as unknown as Mod],
  [["admin", "announcements"], r10 as unknown as Mod],
  [["admin", "status"], r11 as unknown as Mod],
  [["auth", "signout"], r12 as unknown as Mod],
  [["auth", "logout"], r13 as unknown as Mod],
  [["workspaces", "bot"], r14 as unknown as Mod],
  [["workspaces", "servers"], r15 as unknown as Mod],
  [["workspaces", "groups"], r16 as unknown as Mod],
  [["workspaces", "verify-key"], r17 as unknown as Mod],
  [["workspaces"], r18 as unknown as Mod],
  [["me"], r19 as unknown as Mod],
  [["admin", "team", ":id", "move"], r20 as unknown as Mod],
  [["admin", "team", ":id"], r21 as unknown as Mod],
  [["admin", "announcements", ":id"], r22 as unknown as Mod],
  [["workspaces", ":id"], r23 as unknown as Mod],
]

function match(path: string[]) {
  for (const [pattern, mod] of routes) {
    if (pattern.length !== path.length) continue
    const params: Record<string, string> = {}
    if (pattern.every((s, i) => (s.startsWith(":") ? ((params[s.slice(1)] = path[i]), true) : s === path[i]))) return { mod, params }
  }
  return null
}

async function dispatch(method: "GET" | "POST" | "PUT" | "DELETE", req: Request, ctx: { params: Promise<{ path: string[] }> }) {
  const found = match((await ctx.params).path)
  const handler = found?.mod[method]
  if (!found) return NextResponse.json({ error: "Not found." }, { status: 404 })
  if (!handler) return NextResponse.json({ error: "Method not allowed." }, { status: 405, headers: { Allow: Object.keys(found.mod).join(", ") } })
  return handler(req, { params: Promise.resolve(found.params) })
}

export const dynamic = "force-dynamic"
type Ctx = { params: Promise<{ path: string[] }> }
export const GET = (req: Request, ctx: Ctx) => dispatch("GET", req, ctx)
export const POST = (req: Request, ctx: Ctx) => dispatch("POST", req, ctx)
export const PUT = (req: Request, ctx: Ctx) => dispatch("PUT", req, ctx)
export const DELETE = (req: Request, ctx: Ctx) => dispatch("DELETE", req, ctx)
