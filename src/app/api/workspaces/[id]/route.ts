import { json, userGuard } from "@/lib/guard"
import { deleteWorkspace, getWorkspace } from "@/lib/workspaces"

export const dynamic = "force-dynamic"

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const g = await userGuard(req, true); if ("res" in g) return g.res
  const w = await getWorkspace((await params).id)
  if (!w || w.ownerRobloxId !== g.account.roblox.id) return json({ error: "Workspace not found." }, 404)
  await deleteWorkspace(w.id)
  return json({ ok: true })
}
