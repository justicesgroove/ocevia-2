import { NextResponse } from "next/server"
import { audit } from "@/lib/audit"
import { createSession } from "@/lib/auth"
import { avatarUrl, exchangeCode, fetchIdentity, isAdmin } from "@/lib/discord"
import { loginConfigured } from "@/lib/env"
import { STATE_COOKIE, baseUrl, redirectUri } from "@/lib/oauth"

export const dynamic = "force-dynamic"

export async function GET(req: Request) {
  const base = baseUrl(req)
  const to = (path: string) => {
    const r = NextResponse.redirect(`${base}${path}`)
    r.cookies.set(STATE_COOKIE, "", { path: "/api/auth/discord", maxAge: 0 })
    return r
  }
  if (!loginConfigured()) return to("/admin/login?error=config")
  const q = new URL(req.url).searchParams
  if (q.get("error")) return to("/admin/login?error=cancelled")
  const cookie = req.headers.get("cookie")?.split(/;\s*/).find(c => c.startsWith(`${STATE_COOKIE}=`))?.split("=")[1]
  const code = q.get("code")
  if (!code || !cookie || cookie !== q.get("state")) return to("/admin/login?error=state")
  try {
    const token = await exchangeCode(code, redirectUri(req))
    const { user, guilds } = await fetchIdentity(token)
    if (!isAdmin(user.id, guilds)) return to("/admin/login?error=denied")
    const me = { id: user.id, name: user.global_name || user.username, avatar: avatarUrl(user) }
    await createSession(me)
    await audit(me, "Signed in to the admin desk")
    return to("/admin")
  } catch {
    return to("/admin/login?error=discord")
  }
}
