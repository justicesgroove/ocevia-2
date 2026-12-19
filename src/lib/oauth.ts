import { env, isProd } from "./env"
import { site } from "@/config/site"

export const STATE_COOKIE = "ocevia_oauth_state"

/** The address Discord sends people back to. It must match a Redirect URI in the Discord developer portal. */
export function baseUrl(req: Request) {
  if (env.oauthBase()) return env.oauthBase().replace(/\/$/, "")
  if (isProd) return site.url
  const u = new URL(req.url)
  return `${u.protocol}//${req.headers.get("host") ?? u.host}`
}
export const redirectUri = (req: Request) => `${baseUrl(req)}/api/auth/discord/callback`
