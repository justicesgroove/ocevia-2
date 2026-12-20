import { json } from "@/lib/guard"
import { getUserSession } from "@/lib/user-session"

export async function GET() { return json({ account: await getUserSession() }) }
