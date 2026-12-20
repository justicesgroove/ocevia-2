import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { WorkspacesApp } from "@/components/workspaces-app"
import { accountAge } from "@/lib/account-age"
import { robloxCreated } from "@/lib/roblox"
import { getUserSession } from "@/lib/user-session"
import { listWorkspaces, toView } from "@/lib/workspaces"

export const metadata: Metadata = { title: "Workspaces · Ocevia", robots: { index: false, follow: false } }
export const dynamic = "force-dynamic"

export default async function WorkspacesPage({ searchParams }: { searchParams: Promise<{ discord?: string; created?: string }> }) {
  const account = await getUserSession()
  if (!account) redirect("/login")
  const q = await searchParams
  // Sessions created before account age was stored don't have it yet, so look it up.
  const created = account.roblox.created ?? (await robloxCreated(account.roblox.id))
  const workspaces = (await listWorkspaces(account.roblox.id).catch(() => [])).map(toView)
  return <WorkspacesApp account={account} discordStatus={q.created ? "created" : q.discord} age={accountAge(created)} workspaces={workspaces} />
}
