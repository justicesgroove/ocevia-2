import { randomUUID } from "crypto"
import { revalidatePath, revalidateTag } from "next/cache"
import { audit } from "@/lib/audit"
import { guard, json } from "@/lib/guard"
import { listAnnouncements, saveAnnouncement } from "@/lib/store"
import { freshActors } from "@/lib/live-profiles"
import { announcementLimits } from "@/config/announcements"


export async function GET(req: Request) {
  const g = await guard(req); if ("res" in g) return g.res
  try { return json({ announcements: await freshActors(await listAnnouncements()) }) } catch (e) { return json({ error: e instanceof Error ? e.message : "Something went wrong." }, 500) }
}

export async function POST(req: Request) {
  const g = await guard(req, true); if ("res" in g) return g.res
  const b = (await req.json().catch(() => ({}))) as { message?: unknown }
  const message = typeof b.message === "string" ? b.message.replace(/\s+/g, " ").trim() : ""
  if (!message) return json({ error: "Write a message first." }, 400)
  if (message.length > announcementLimits.message) return json({ error: `Keep it under ${announcementLimits.message} characters.` }, 400)
  try {
    if ((await listAnnouncements()).length >= announcementLimits.active) return json({ error: `Only ${announcementLimits.active} announcements can be live at once. Remove one first.` }, 400)
    const s = g.session
    const a = { id: randomUUID(), message, author: { id: s.id, name: s.name, avatar: s.avatar }, createdAt: Date.now() }
    await saveAnnouncement(a)
    await audit(s, "Posted an announcement", message)
    revalidateTag("announcements"); revalidatePath("/", "layout")
    return json({ announcement: a }, 201)
  } catch (e) { return json({ error: e instanceof Error ? e.message : "Something went wrong." }, 500) }
}
