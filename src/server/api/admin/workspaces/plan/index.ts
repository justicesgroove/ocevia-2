import { plans } from "@/config/account"
import { audit } from "@/lib/audit"
import { guard, json } from "@/lib/guard"
import { docSet } from "@/lib/store"
import { getWorkspace } from "@/lib/workspaces"

export async function POST(req: Request) {
  const g = await guard(req, true); if ("res" in g) return g.res
  const b = (await req.json().catch(() => ({}))) as { id?: string; plan?: string }
  const plan = plans.find(p => p.id === b.plan)
  if (!plan) return json({ error: "Choose one of the available plans." }, 400)
  try {
    const w = await getWorkspace(String(b.id ?? ""))
    if (!w) return json({ error: "That workspace no longer exists." }, 404)
    if (w.plan === plan.id) return json({ plan: w.plan })
    await docSet("workspaces", w.id, { ...w, plan: plan.id })
    await audit(g.session, "Changed a workspace plan", `${w.group.name} (${w.id}): ${w.plan} → ${plan.id}`)
    return json({ plan: plan.id })
  } catch (e) { return json({ error: e instanceof Error ? e.message : "Couldn't change the plan." }, 500) }
}
