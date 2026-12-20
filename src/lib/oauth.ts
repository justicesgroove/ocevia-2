import { env, isProd } from "./env"
import { site } from "@/config/site"

export const STATE_COOKIE = "ocevia_oauth_state"

/** The address Discord sends people back to. It must match a Redirect URI in the Discord developer portal. */
export function baseUrl(req: Request) {
  // Stay on whichever of the site's own addresses (ocevia.cc or www.ocevia.cc) the person is on.
  // Bouncing between them can loop forever when the host redirects one to the other.
  const apex = new URL(site.url).host.replace(/^www\./, "")
  const host = (req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? "").split(",")[0].trim().toLowerCase()
  if (isProd && (host === apex || host === `www.${apex}`)) return `https://${host}`
  if (env.oauthBase()) return env.oauthBase().replace(/\/$/, "")
  if (isProd) return site.url
  const u = new URL(req.url)
  return `${u.protocol}//${req.headers.get("host") ?? u.host}`
}
export const redirectUri = (req: Request) => `${baseUrl(req)}/api/auth/discord/callback`
