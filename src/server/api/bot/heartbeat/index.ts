import { timingSafeEqual } from "crypto"
import { json } from "@/lib/guard"
import { env } from "@/lib/env"
import { recordHeartbeat } from "@/lib/platform-health"

const same = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b))

/** The Ocevia bot calls this every minute so the site knows it is alive.
 *  Header: Authorization: Bearer <BOT_API_SECRET>.  Body: { "status": "online" | "restarting" | "offline" } */
export async function POST(req: Request) {
  const secret = env.botApiSecret()
  if (secret.length < 24) return json({ error: "BOT_API_SECRET isn't set on the site yet." }, 503)
  const given = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "")
  if (!same(given, secret)) return json({ error: "Wrong secret." }, 401)
  const b = (await req.json().catch(() => ({}))) as { status?: string }
  const status = b.status === "restarting" || b.status === "offline" ? b.status : "online"
  try { await recordHeartbeat(status); return json({ ok: true, status }) } catch (e) { return json({ error: e instanceof Error ? e.message : "Couldn't save." }, 500) }
}
