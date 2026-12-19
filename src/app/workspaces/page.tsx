import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { WorkspacesApp } from "@/components/workspaces-app"
import { getUserSession } from "@/lib/user-session"

export const metadata: Metadata = { title: "Workspaces · Ocevia", robots: { index: false, follow: false } }
export const dynamic = "force-dynamic"

export default async function WorkspacesPage({ searchParams }: { searchParams: Promise<{ discord?: string }> }) {
  const account = await getUserSession()
  if (!account) redirect("/login")
  return <WorkspacesApp account={account} discordStatus={(await searchParams).discord} />
}
