import { guard, json } from "@/lib/guard"
import { listLog } from "@/lib/store"

export const dynamic = "force-dynamic"

export async function GET(req: Request) {
  const g = await guard(req); if ("res" in g) return g.res
  try { return json({ log: await listLog(200) }) } catch (e) { return json({ error: e instanceof Error ? e.message : "Something went wrong." }, 500) }
}
