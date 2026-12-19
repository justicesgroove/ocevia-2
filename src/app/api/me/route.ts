import { json } from "@/lib/guard"
import { getUserSession } from "@/lib/user-session"

export const dynamic = "force-dynamic"
export async function GET() { return json({ account: await getUserSession() }) }
