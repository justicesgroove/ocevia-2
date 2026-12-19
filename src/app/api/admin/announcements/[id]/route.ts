import { revalidatePath, revalidateTag } from "next/cache"
import { audit } from "@/lib/audit"
import { guard, json } from "@/lib/guard"
import { deleteAnnouncement, listAnnouncements } from "@/lib/store"

export const dynamic = "force-dynamic"

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const g = await guard(req, true); if ("res" in g) return g.res
  const { id } = await params
  try {
    const a = (await listAnnouncements()).find(x => x.id === id)
    await deleteAnnouncement(id)
    await audit(g.session, "Removed an announcement", a?.message)
    revalidateTag("announcements"); revalidatePath("/", "layout")
    return json({ ok: true })
  } catch (e) { return json({ error: e instanceof Error ? e.message : "Something went wrong." }, 500) }
}
