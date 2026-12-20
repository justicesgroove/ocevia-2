import { audit } from "@/lib/audit"
import { guard, json } from "@/lib/guard"
import { docDel, docGet } from "@/lib/store"
import { NS, type Notice } from "@/lib/notifications"

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const g = await guard(req, true); if ("res" in g) return g.res
  const { id } = await params
  try {
    const n = await docGet<Notice>(NS, id)
    await docDel(NS, id)
    await audit(g.session, "Removed a notification", n?.message)
    return json({ ok: true })
  } catch (e) { return json({ error: e instanceof Error ? e.message : "Something went wrong." }, 500) }
}
