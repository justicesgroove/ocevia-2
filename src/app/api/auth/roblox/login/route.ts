import { NextResponse } from "next/server"
import { randomBytes } from "crypto"
import { isProd, robloxLoginConfigured } from "@/lib/env"
import { baseUrl } from "@/lib/oauth"
import { RBX_COOKIE, pkce, robloxAuthorizeUrl } from "@/lib/roblox-oauth"

export const dynamic = "force-dynamic"

export async function GET(req: Request) {
  const base = baseUrl(req)
  if (!robloxLoginConfigured()) return NextResponse.redirect(`${base}/signup?error=config`)
  // Start on the canonical host so the cookie is readable on the way back.
  if (new URL(base).host !== (req.headers.get("host") ?? new URL(req.url).host)) return NextResponse.redirect(`${base}/api/auth/roblox/login`)
  const state = randomBytes(24).toString("hex"), { verifier, challenge } = pkce()
  const res = NextResponse.redirect(robloxAuthorizeUrl(`${base}/api/auth/roblox/callback`, state, challenge))
  res.cookies.set(RBX_COOKIE, `${state}.${verifier}`, { httpOnly: true, secure: isProd, sameSite: "lax", path: "/api/auth/roblox", maxAge: 600 })
  return res
}
