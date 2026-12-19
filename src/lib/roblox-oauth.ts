import { createHash, randomBytes } from "crypto"
import { env } from "./env"

export const RBX_COOKIE = "ocevia_rbx"

export function pkce() {
  const verifier = randomBytes(32).toString("base64url")
  return { verifier, challenge: createHash("sha256").update(verifier).digest("base64url") }
}

export function robloxAuthorizeUrl(redirectUri: string, state: string, challenge: string) {
  const q = new URLSearchParams({
    client_id: env.robloxClientId(), redirect_uri: redirectUri, scope: "openid profile", response_type: "code",
    state, code_challenge: challenge, code_challenge_method: "S256",
  })
  return `${env.robloxOauth()}/authorize?${q}`
}

async function rj<T>(url: string, init: RequestInit): Promise<T> {
  const r = await fetch(url, { ...init, cache: "no-store", signal: AbortSignal.timeout(8000) })
  if (!r.ok) throw new Error(`Roblox ${r.status}`)
  return r.json() as Promise<T>
}

export async function robloxExchange(code: string, redirectUri: string, verifier: string) {
  const body = new URLSearchParams({
    grant_type: "authorization_code", code, code_verifier: verifier, redirect_uri: redirectUri,
    client_id: env.robloxClientId(), client_secret: env.robloxClientSecret(),
  })
  return (await rj<{ access_token: string }>(`${env.robloxOauth()}/token`, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body })).access_token
}

export type RobloxProfile = { sub: string; name?: string; nickname?: string; preferred_username?: string; picture?: string | null; created_at?: number | string }
export const robloxUserinfo = (token: string) => rj<RobloxProfile>(`${env.robloxOauth()}/userinfo`, { headers: { Authorization: `Bearer ${token}` } })
