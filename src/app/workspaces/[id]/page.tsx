import type { Metadata } from "next"
import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import { ArrowLeft, Hammer } from "lucide-react"
import { GroupTile } from "@/components/workspaces-app"
import { WorkspaceShell } from "@/components/workspace-shell"
import { getUserSession } from "@/lib/user-session"
import { getWorkspace } from "@/lib/workspaces"

export const metadata: Metadata = { title: "Manage workspace · Ocevia", robots: { index: false, follow: false } }
export const dynamic = "force-dynamic"

export default async function ManageWorkspace({ params }: { params: Promise<{ id: string }> }) {
  const account = await getUserSession()
  if (!account) redirect("/login")
  const w = await getWorkspace((await params).id).catch(() => null)
  if (!w || w.ownerRobloxId !== account.roblox.id) notFound()
  return (
    <WorkspaceShell account={account}>
      <Link href="/workspaces" className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"><ArrowLeft aria-hidden className="size-4" />All workspaces</Link>
      <section className="mt-5 flex flex-col items-center rounded-3xl border bg-surface/80 px-6 py-20 text-center">
        <GroupTile name={w.group.name} icon={w.group.icon} className="size-16 text-2xl" />
        <h1 className="mt-5 text-2xl font-extrabold tracking-[-0.045em]">{w.group.name}</h1>
        <p className="mt-1 font-mono text-xs text-muted-foreground">Workspace ID: {w.id}</p>
        <span className="mt-8 grid size-12 place-items-center rounded-2xl bg-primary/70 text-brand"><Hammer aria-hidden className="size-5" /></span>
        <p className="mt-4 text-xl font-bold tracking-[-0.03em]">Coming Soon</p>
        <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted-foreground">Workspace management is being built. Your workspace is saved and will be waiting for you.</p>
      </section>
    </WorkspaceShell>
  )
}
