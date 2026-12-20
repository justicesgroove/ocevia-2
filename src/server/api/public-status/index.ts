import { NextResponse } from "next/server"
import { botStatus, statusBanner, uptime30d } from "@/lib/platform-health"
import { workspaceCount } from "@/lib/platform-stats"

/** Public numbers for the home page and the status bar. Nothing private in here. */
export async function GET() {
  const [bot, uptime, banner, workspaces] = await Promise.all([botStatus(), uptime30d(), statusBanner(), workspaceCount()])
  return NextResponse.json({ bot: bot.status, uptime, banner, workspaces }, { headers: { "Cache-Control": "public, max-age=0, s-maxage=15" } })
}
