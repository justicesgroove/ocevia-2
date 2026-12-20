import { NextResponse } from "next/server"
import { audit } from "@/lib/audit"
import { createSession } from "@/lib/auth"
import { avatarUrl, exchangeCode, fetchIdentity, isAdmin, manageableGuilds } from "@/lib/discord"
import { loginConfigured } from "@/lib/env"
import { saveGuilds } from "@/lib/workspaces"
import { createUserSession, getUserSession } from "@/lib/user-session"
import { STATE_COOKIE, baseUrl, redirectUri } from "@/lib/oauth"

export const dynamic = "force-dynamic"

export async function GET(req: Request) {
  const base = baseUrl(req)
  const to = (path: string) => {
    const r = NextResponse.redirect(`${base}${path}`)
    r.cookies.set(STATE_COOKIE, "", { path: "/api/auth/discord", maxAge: 0 })
    return r
  }
  const q = new URL(req.url).searchParams
  const home = (st?: string | null) => (st?.startsWith("link.w.") ? "/workspaces/new" : "/workspaces")
  if (q.get("error")) return to(q.get("state")?.startsWith("link.") ? `${home(q.get("state"))}?discord=cancelled` : "/admin/login?error=cancelled")
  const cookie0 = req.headers.get("cookie")?.split(/;\s*/).find(c => c.startsWith(`${STATE_COOKIE}=`))?.split("=")[1]
  const cookie = cookie0
  const link = !!cookie?.startsWith("link.")
  const fail = (e: string) => to(link ? `${home(cookie)}?discord=${e === "state" ? "expired" : "error"}` : `/admin/login?error=${e}`)
  if (!loginConfigured()) return fail("config")
  const code = q.get("code")
  if (!code || !cookie || cookie !== q.get("state")) return fail("state")
  if (link) {
    try {
      const me = await getUserSession()
      if (!me) return to("/login")
      const { user: u, guilds } = await fetchIdentity(await exchangeCode(code, redirectUri(req)))
      await createUserSession({ ...me, discord: { id: u.id, username: u.username, avatar: avatarUrl(u) } })
      try { await saveGuilds(me.roblox.id, manageableGuilds(guilds)) } catch {} // server list is a convenience; linking still succeeds
      return to(`${home(cookie)}?discord=linked`)
    } catch { return fail("discord") }
  }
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
