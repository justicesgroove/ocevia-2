import { guard, json } from "@/lib/guard"
import { listLog } from "@/lib/store"
import { freshActors } from "@/lib/live-profiles"


export async function GET(req: Request) {
  const g = await guard(req); if ("res" in g) return g.res
  try { return json({ log: await freshActors(await listLog(200)) }) } catch (e) { return json({ error: e instanceof Error ? e.message : "Something went wrong." }, 500) }
}
