"use client"
/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { AlertCircle, Check, CheckCircle2, ChevronRight, FolderPlus, Layers, Plus, ShieldCheck, Sparkles, Trash2, Waves, LogOut } from "lucide-react"
import { plans, workspacesConfig, workspacesCopy as copy } from "@/config/account"
import { DiscordIcon } from "@/components/brand-icons"
import { RobloxAvatar, WorkspaceShell, signOutAndGoHome } from "@/components/workspace-shell"
import { cn } from "@/lib/utils"
import type { Account } from "@/lib/user-session"
import type { WorkspaceView } from "@/lib/workspaces"

const notices: Record<string, { ok: boolean; text: string }> = {
  linked: { ok: true, text: "Discord is connected. Your Roblox and Discord accounts are now linked." },
  cancelled: { ok: false, text: "Discord connection was cancelled." },
  expired: { ok: false, text: "That link expired. Please try connecting Discord again." },
  error: { ok: false, text: "Discord didn't answer. Please try again in a moment." },
  config: { ok: false, text: "Discord connection isn't set up yet." },
  created: { ok: true, text: "Your workspace is ready." },
}

const card = "rounded-3xl border bg-surface/80"
const chip = "inline-flex h-7 items-center gap-1.5 rounded-full border px-2.5 text-xs"

function Stat({ icon: I, label, value, href, hint }: { icon: typeof Layers; label: string; value: string; href?: string; hint?: string }) {
  const body = (<>
    <span className="grid size-11 place-items-center rounded-2xl bg-primary/70 text-brand"><I aria-hidden className="size-5" /></span>
    <p className="mt-5 font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">{label}</p>
    <p className="mt-1.5 text-[1.7rem] font-extrabold leading-none tracking-[-0.04em]">{value}</p>
    {hint && <p className="mt-2 truncate text-xs text-muted-foreground">{hint}</p>}
  </>)
  const base = cn(card, "block min-w-0 bg-gradient-to-br from-primary/20 via-surface/80 to-surface/80 p-5")
  return href ? <a href={href} className={cn(base, "transition-colors hover:border-brand/40 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none")}>{body}</a> : <div className={base}>{body}</div>
}

export function GroupTile({ name, icon, className }: { name: string; icon?: string; className?: string }) {
  return icon ? <img src={icon} alt="" className={cn("shrink-0 rounded-2xl border bg-muted object-cover", className)} />
    : <span aria-hidden className={cn("grid shrink-0 place-items-center rounded-2xl border bg-muted font-bold text-muted-foreground", className)}>{name.trim().slice(0, 1).toUpperCase() || "?"}</span>
}

function WorkspaceCard({ w, onDeleted }: { w: WorkspaceView; onDeleted: () => void }) {
  const [sure, setSure] = useState(false), [busy, setBusy] = useState(false)
  const del = async () => { setBusy(true); try { await fetch(`/api/workspaces/${w.id}`, { method: "DELETE" }); onDeleted() } finally { setBusy(false); setSure(false) } }
  return (
    <article className={cn(card, "p-5 sm:p-6")}>
      <div className="flex items-start gap-4">
        <GroupTile name={w.group.name} icon={w.group.icon} className="size-14 text-xl" />
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-lg font-bold tracking-[-0.03em]">{w.group.name}</h3>
          <p className="truncate text-sm text-muted-foreground">Roblox Group Workspace</p>
        </div>
        {sure ? (
          <button onClick={del} disabled={busy} onBlur={() => setSure(false)} autoFocus className="flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-[#f2879b]/40 px-3 text-xs text-[#f6a9b8] hover:bg-[#f2879b]/10"><Check aria-hidden className="size-3.5" />Confirm delete</button>
        ) : (
          <button onClick={() => setSure(true)} aria-label={`Delete ${w.group.name} workspace`} className="grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-white/[0.07] hover:text-foreground"><Trash2 aria-hidden className="size-4" /></button>
        )}
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <span className={cn(chip, "border-brand/30 bg-primary/40 text-brand")}><ShieldCheck aria-hidden className="size-3.5" />{w.isOwner ? "Owner" : w.role.name}</span>
        <span className={cn(chip, "text-muted-foreground")}><span aria-hidden className="size-1.5 rounded-full bg-brand" />Active</span>
        <span className={cn(chip, "text-muted-foreground")}><Sparkles aria-hidden className="size-3.5" />{w.plan}</span>
        {w.discord && <span className={cn(chip, "max-w-full text-muted-foreground")}><DiscordIcon className="size-3.5 shrink-0" /><span className="truncate">{w.discord.name}</span></span>}
      </div>
      <Link href={`/workspaces/${w.id}`} className="mt-4 flex h-12 items-center justify-between rounded-full border border-brand/25 bg-primary/35 px-5 text-[15px] font-semibold text-brand transition-colors hover:bg-primary/60">
        <span className="flex items-center gap-2.5"><ShieldCheck aria-hidden className="size-[18px]" />Manage Workspace</span><ChevronRight aria-hidden className="size-4" />
      </Link>
      <p className="mt-4 font-mono text-xs text-muted-foreground/70">Workspace ID: {w.id}</p>
    </article>
  )
}

export function WorkspacesApp({ account, discordStatus, age, workspaces: initial }: { account: Account; discordStatus?: string; age: string; workspaces: WorkspaceView[] }) {
  const router = useRouter()
  const r = account.roblox, d = account.discord
  const [notice] = useState(discordStatus ? notices[discordStatus] ?? null : null)
  const [today, setToday] = useState("")
  const workspaces = initial
  const order = plans.map(p => p.id as string)
  const bestPlan = workspaces.reduce((best, w) => (order.indexOf(w.plan) > order.indexOf(best) ? w.plan : best), copy.plan)
  const full = workspaces.length >= workspacesConfig.maxPerPerson

  useEffect(() => {
    setToday(new Intl.DateTimeFormat("en-US", { dateStyle: "full" }).format(new Date()))
    if (discordStatus) window.history.replaceState(null, "", "/workspaces")
  }, [discordStatus])

  return (
    <WorkspaceShell account={account}>
      {notice && (
        <p role="status" className={cn("mb-6 flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-sm", notice.ok ? "border-brand/30 bg-brand/10" : "border-[#f2879b]/30 bg-[#f2879b]/10 text-[#f6a9b8]")}>
          {notice.ok ? <CheckCircle2 aria-hidden className="mt-0.5 size-4 shrink-0 text-brand" /> : <AlertCircle aria-hidden className="mt-0.5 size-4 shrink-0" />}{notice.text}
        </p>
      )}

      <section className={cn(card, "flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-7")}>
        <div className="flex min-w-0 items-center gap-4">
          <RobloxAvatar account={account} className="size-14 shrink-0 rounded-2xl border" />
          <div className="min-w-0">
            <h1 className="text-balance text-2xl font-extrabold leading-tight tracking-[-0.045em] md:text-[1.75rem]">Welcome back, <span className="break-all text-brand">{r.displayName}</span></h1>
            <p className="mt-0.5 min-h-5 text-sm text-muted-foreground">{today}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 self-start sm:self-auto">
          <span className="flex items-center gap-2 text-sm text-muted-foreground"><span aria-hidden className="size-2 rounded-full bg-brand" />{workspaces.length} workspace{workspaces.length === 1 ? "" : "s"}</span>
          <button type="button" onClick={signOutAndGoHome} className="flex h-10 items-center gap-2 rounded-full border bg-surface px-4 text-sm text-muted-foreground transition-colors hover:border-brand/40 hover:text-foreground"><LogOut aria-hidden className="size-4" />Sign out</button>
        </div>
      </section>

      <section aria-label="Account overview" className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat icon={Layers} label="Account age" value={age} />
        <Stat icon={Waves} label="Workspaces" value={String(workspaces.length)} />
        <Stat icon={Sparkles} label="Plan" value={bestPlan} />
        <Stat icon={DiscordIcon as typeof Layers} label="Discord linked" value={d ? "Yes" : "No"} href={d ? undefined : "/api/auth/discord/link"} hint={d ? `@${d.username}` : "Click to connect"} />
      </section>

      <section aria-labelledby="all" className="mt-9">
        <div className="flex items-center gap-2.5 text-muted-foreground">
          <ShieldCheck aria-hidden className="size-4" />
          <h2 id="all" className="font-mono text-xs font-medium uppercase tracking-[0.16em]">All workspaces</h2>
          <span className="rounded-full bg-muted px-2 py-0.5 font-mono text-xs">{workspaces.length}</span>
        </div>
        {workspaces.length === 0 ? (
          <div className="mt-4 flex flex-col items-center gap-2 rounded-3xl border border-dashed bg-surface/40 px-6 py-12 text-center">
            <span className="grid size-11 place-items-center rounded-2xl border bg-surface"><FolderPlus aria-hidden className="size-5 text-brand" /></span>
            <p className="mt-1 font-semibold tracking-[-0.02em]">{copy.emptyTitle}</p>
            <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">{copy.emptyText}</p>
          </div>
        ) : (
          <div className="mt-4 grid gap-4 md:grid-cols-2">{workspaces.map(w => <WorkspaceCard key={w.id} w={w} onDeleted={() => router.refresh()} />)}</div>
        )}
      </section>

      {full ? (
        <div aria-disabled="true" className="mt-5 flex h-28 cursor-not-allowed items-center justify-center gap-2.5 rounded-3xl border border-dashed bg-surface/30 text-[15px] font-semibold text-muted-foreground opacity-50 select-none">
          <Plus aria-hidden className="size-5" />Workspace limit reached ({workspacesConfig.maxPerPerson})
        </div>
      ) : (
        <Link href="/workspaces/new" className="mt-5 flex h-28 items-center justify-center gap-2.5 rounded-3xl border border-dashed border-brand/35 bg-primary/20 text-[15px] font-semibold text-brand transition-colors hover:border-brand/60 hover:bg-primary/35">
          <Plus aria-hidden className="size-5" />{copy.createLabel}
        </Link>
      )}
    </WorkspaceShell>
  )
}
