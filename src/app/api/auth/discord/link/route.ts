import { NextResponse } from "next/server"
import { randomBytes } from "crypto"
import { authorizeUrl } from "@/lib/discord"
import { isProd, loginConfigured } from "@/lib/env"
import { STATE_COOKIE, baseUrl, redirectUri } from "@/lib/oauth"
import { getUserSession } from "@/lib/user-session"

export const dynamic = "force-dynamic"

/** Lets a signed-in guest attach their Discord account. Uses the same callback as the admin login. */
export async function GET(req: Request) {
  const base = baseUrl(req)
  if (!(await getUserSession())) return NextResponse.redirect(`${base}/login`)
  if (!loginConfigured()) return NextResponse.redirect(`${base}/workspaces?discord=config`)
  if (new URL(base).host !== (req.headers.get("host") ?? new URL(req.url).host)) return NextResponse.redirect(`${base}/api/auth/discord/link`)
  const state = `link.${randomBytes(24).toString("hex")}`
  const res = NextResponse.redirect(authorizeUrl(redirectUri(req), state, "identify"))
  res.cookies.set(STATE_COOKIE, state, { httpOnly: true, secure: isProd, sameSite: "lax", path: "/api/auth/discord", maxAge: 600 })
  return res
}
