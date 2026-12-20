import { json, userGuard } from "@/lib/guard"
import { freshSenders, listNotices } from "@/lib/notifications"

/** What shows in the bell on /workspaces. Any signed-in guest can read it. */
export async function GET(req: Request) {
  const g = await userGuard(req); if ("res" in g) return g.res
  try { return json({ notifications: await freshSenders(await listNotices()) }) } catch { return json({ notifications: [] }) }
}
