import { NextResponse } from "next/server"
import { robloxLoginConfigured } from "@/lib/env"
import { baseUrl } from "@/lib/oauth"
import { headshots } from "@/lib/roblox"
import { RBX_COOKIE, robloxExchange, robloxUserinfo } from "@/lib/roblox-oauth"
import { createUserSession } from "@/lib/user-session"

export const dynamic = "force-dynamic"

export async function GET(req: Request) {
  const base = baseUrl(req)
  const to = (path: string) => { const r = NextResponse.redirect(`${base}${path}`); r.cookies.set(RBX_COOKIE, "", { path: "/api/auth/roblox", maxAge: 0 }); return r }
  if (!robloxLoginConfigured()) return to("/signup?error=config")
  const q = new URL(req.url).searchParams
  if (q.get("error")) return to("/signup?error=cancelled")
  const raw = req.headers.get("cookie")?.split(/;\s*/).find(c => c.startsWith(`${RBX_COOKIE}=`))?.slice(RBX_COOKIE.length + 1) ?? ""
  const [state, verifier] = raw.split(".")
  const code = q.get("code")
  if (!code || !state || !verifier || state !== q.get("state")) return to("/signup?error=state")
  try {
    const token = await robloxExchange(code, `${base}/api/auth/roblox/callback`, verifier)
    const p = await robloxUserinfo(token)
    const id = Number(p.sub)
    const username = p.preferred_username ?? p.name
    if (!Number.isSafeInteger(id) || id <= 0 || !username) return to("/signup?error=roblox")
    const avatar = (await headshots([id]))[id]
    await createUserSession({ roblox: { id, username, displayName: p.nickname ?? p.name ?? username, avatar } })
    return to("/workspaces")
  } catch { return to("/signup?error=roblox") }
}
