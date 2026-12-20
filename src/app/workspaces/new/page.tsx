import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { NewWorkspace } from "@/components/new-workspace"
import { getUserSession } from "@/lib/user-session"

export const metadata: Metadata = { title: "Create a workspace · Ocevia", robots: { index: false, follow: false } }
export const dynamic = "force-dynamic"

export default async function NewWorkspacePage({ searchParams }: { searchParams: Promise<{ discord?: string }> }) {
  const account = await getUserSession()
  if (!account) redirect("/login")
  return <NewWorkspace account={account} discordStatus={(await searchParams).discord} />
}
