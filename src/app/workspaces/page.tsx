import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { WorkspacesApp } from "@/components/workspaces-app"
import { accountAge } from "@/lib/account-age"
import { robloxCreated } from "@/lib/roblox"
import { getUserSession } from "@/lib/user-session"

export const metadata: Metadata = { title: "Workspaces · Ocevia", robots: { index: false, follow: false } }
export const dynamic = "force-dynamic"

export default async function WorkspacesPage({ searchParams }: { searchParams: Promise<{ discord?: string }> }) {
  const account = await getUserSession()
  if (!account) redirect("/login")
  // Sessions created before account age was stored don't have it yet, so look it up.
  const created = account.roblox.created ?? (await robloxCreated(account.roblox.id))
  return <WorkspacesApp account={account} discordStatus={(await searchParams).discord} age={accountAge(created)} />
}
