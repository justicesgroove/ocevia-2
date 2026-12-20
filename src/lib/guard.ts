import { NextResponse } from "next/server"
import { getSession } from "./auth"
import { getUserSession } from "./user-session"

export const json = (data: unknown, status = 200) => NextResponse.json(data, { status, headers: { "Cache-Control": "no-store" } })

/** Requires an admin session; for writes also requires a same-origin request. Returns a Response on failure. */
export async function guard(req: Request, write = false) {
  const s = await getSession()
  if (!s) return { res: json({ error: "Please sign in again." }, 401) } as const
  if (write) {
    const origin = req.headers.get("origin")
    if (!origin || new URL(origin).host !== (req.headers.get("x-forwarded-host") ?? req.headers.get("host")))
      return { res: json({ error: "Blocked: request came from another site." }, 403) } as const
  }
  return { session: s } as const
}

/** Same as guard(), but for a signed-in guest (Roblox) instead of an admin. */
export async function userGuard(req: Request, write = false) {
  const account = await getUserSession()
  if (!account) return { res: json({ error: "Please sign in again." }, 401) } as const
  if (write) {
    const origin = req.headers.get("origin")
    if (!origin || new URL(origin).host !== (req.headers.get("x-forwarded-host") ?? req.headers.get("host")))
      return { res: json({ error: "Blocked: request came from another site." }, 403) } as const
  }
  return { account } as const
}
