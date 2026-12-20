import { randomUUID } from "crypto"
import { audit } from "@/lib/audit"
import { guard, json } from "@/lib/guard"
import { docSet } from "@/lib/store"
import { NS, freshSenders, listNotices, senderFor } from "@/lib/notifications"
import { notificationLimits } from "@/config/announcements"

export async function GET(req: Request) {
  const g = await guard(req); if ("res" in g) return g.res
  try {
    const [list, me] = await Promise.all([listNotices(), senderFor(g.session)])
    const [fresh, [mine]] = await Promise.all([freshSenders(list), freshSenders([{ sender: me }])])
    return json({ notifications: fresh, me: mine.sender })
  } catch (e) { return json({ error: e instanceof Error ? e.message : "Something went wrong." }, 500) }
}

export async function POST(req: Request) {
  const g = await guard(req, true); if ("res" in g) return g.res
  const b = (await req.json().catch(() => ({}))) as { message?: unknown }
  const message = typeof b.message === "string" ? b.message.replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim() : ""
  if (!message) return json({ error: "Write a message first." }, 400)
  if (message.length > notificationLimits.message) return json({ error: `Keep it under ${notificationLimits.message} characters.` }, 400)
  try {
    if ((await listNotices()).length >= notificationLimits.active) return json({ error: `Only ${notificationLimits.active} notifications can be live at once. Remove an old one first.` }, 400)
    const n = { id: randomUUID(), message, createdAt: Date.now(), sender: await senderFor(g.session) }
    await docSet(NS, n.id, n)
    await audit(g.session, "Sent a notification", message)
    return json({ notification: n }, 201)
  } catch (e) { return json({ error: e instanceof Error ? e.message : "Something went wrong." }, 500) }
}
