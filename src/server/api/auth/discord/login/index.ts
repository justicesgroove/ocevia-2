import { NextResponse } from "next/server"
import { randomBytes } from "crypto"
import { authorizeUrl } from "@/lib/discord"
import { loginConfigured, isProd } from "@/lib/env"
import { STATE_COOKIE, baseUrl, redirectUri } from "@/lib/oauth"


export async function GET(req: Request) {
  const base = baseUrl(req)
  if (!loginConfigured()) return NextResponse.redirect(`${base}/admin/login?error=config`)
  const state = `admin.${randomBytes(24).toString("hex")}`
  const res = NextResponse.redirect(authorizeUrl(redirectUri(req), state))
  res.cookies.set(STATE_COOKIE, state, { httpOnly: true, secure: isProd, sameSite: "lax", path: "/api/auth/discord", maxAge: 600 })
  return res
}
