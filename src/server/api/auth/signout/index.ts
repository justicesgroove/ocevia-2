import { destroyUserSession } from "@/lib/user-session"
import { json } from "@/lib/guard"

export async function POST() { await destroyUserSession(); return json({ ok: true }) }
