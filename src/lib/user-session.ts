import { cookies } from "next/headers"
import { SignJWT, jwtVerify } from "jose"
import { env, isProd } from "./env"
import { freshAccount } from "./live-profiles"

export const USER_COOKIE = "ocevia_user"
const MAX_AGE = 60 * 60 * 24 * 30

/** A guest's signed-in account. Separate from the admin session: it never grants admin access. */
export type Account = {
  roblox: { id: number; username: string; displayName: string; avatar?: string; created?: number }
  discord?: { id: string; username: string; avatar?: string }
}

const key = () => new TextEncoder().encode(env.authSecret())
const opts = (maxAge: number) => ({ httpOnly: true, secure: isProd, sameSite: "lax" as const, path: "/", maxAge })

export async function createUserSession(a: Account) {
  const token = await new SignJWT({ r: a.roblox, d: a.discord, u: 1 })
    .setProtectedHeader({ alg: "HS256" }).setSubject(String(a.roblox.id)).setIssuedAt().setExpirationTime(`${MAX_AGE}s`).sign(key())
  ;(await cookies()).set(USER_COOKIE, token, opts(MAX_AGE))
}

export async function getUserSession(): Promise<Account | null> {
  if (env.authSecret().length < 32) return null
  const token = (await cookies()).get(USER_COOKIE)?.value
  if (!token) return null
  try {
    const { payload } = await jwtVerify(token, key(), { algorithms: ["HS256"] })
    if (payload.u !== 1 || !payload.r) return null
    return await freshAccount({ roblox: payload.r as Account["roblox"], discord: payload.d as Account["discord"] | undefined })
  } catch { return null }
}

export async function destroyUserSession() { (await cookies()).set(USER_COOKIE, "", opts(0)) }
