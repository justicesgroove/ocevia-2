"use client"
/* eslint-disable @next/next/no-img-element */
import { useEffect, useMemo, useState, type ReactNode } from "react"
import { BarChart3, Building2, KeyRound, Loader2, Lock, Search, SearchX, Activity as ActivityIcon } from "lucide-react"
import { badges as catalog, teams } from "@/config/team"
import { icon } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { adminApi, fmtTime } from "@/components/admin/shared"
import { cn } from "@/lib/utils"
import type { LogEntry, Member } from "@/lib/types"
import type { Session } from "@/lib/auth"

/** Rounded card with an icon title, a short description and a divider, shared by the simple admin tabs. */
export function PanelCard({ icon: I, title, desc, children }: { icon: typeof Lock; title: string; desc: string; children: ReactNode }) {
  return (
    <section className="mt-6 overflow-hidden rounded-xl border bg-surface">
      <div className="border-b px-5 py-4 sm:px-6">
        <h2 className="flex items-center gap-2.5 text-base font-medium tracking-[-0.02em]"><I aria-hidden className="size-[18px] text-muted-foreground" />{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{desc}</p>
      </div>
      <div className="px-5 py-5 sm:px-6">{children}</div>
    </section>
  )
}

const eyebrow = "font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground"
const empty = "flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed bg-background/40 px-6 py-12 text-center text-sm text-muted-foreground"

export function LookupPanel() {
  const [id, setId] = useState("")
  const [state, setState] = useState<"idle" | "bad" | "none">("idle")
  const submit = (e: React.FormEvent) => { e.preventDefault(); setState(/^\d{6}$/.test(id.trim()) ? "none" : "bad") }
  return (
    <PanelCard icon={Building2} title="Workspace Lookup" desc="Look up any workspace by its ID for support purposes.">
      <form onSubmit={submit} className="flex flex-col gap-3 sm:flex-row">
        <input value={id} onChange={e => { setId(e.target.value.replace(/\D/g, "").slice(0, 6)); setState("idle") }} inputMode="numeric" autoComplete="off" aria-label="Workspace ID" placeholder="Workspace ID (6 digits)…"
          className="h-11 min-w-0 flex-1 rounded-lg border bg-background px-3.5 text-sm outline-none transition-colors placeholder:text-muted-foreground/60 focus-visible:border-brand/50 focus-visible:ring-[3px] focus-visible:ring-ring/30" />
        <Button type="submit" className="h-11 sm:px-7"><Search aria-hidden />Search</Button>
      </form>
      {state === "bad" && <p role="alert" className="mt-3 text-[13px] text-[#f6a9b8]">Workspace IDs are exactly 6 digits.</p>}
      {state === "none" && (
        <div className={cn(empty, "mt-5")}>
          <SearchX aria-hidden className="size-6" /><p className="font-semibold text-foreground">No workspace found</p>
          <p className="max-w-sm">Workspaces haven&apos;t launched yet, so there&apos;s nothing to look up. Results will appear here once they do.</p>
        </div>
      )}
    </PanelCard>
  )
}

function Num({ label, value, hint }: { label: string; value: string | number; hint?: string }) {
  return (
    <div className="rounded-xl border bg-background/60 p-4">
      <p className={eyebrow}>{label}</p>
      <p className="mt-2 text-2xl font-medium leading-none tracking-[-0.03em]">{value}</p>
      {hint && <p className="mt-1.5 truncate text-xs text-muted-foreground">{hint}</p>}
    </div>
  )
}

export function ToolsPanel({ members }: { members: Member[] }) {
  const byTeam = useMemo(() => teams.map(t => ({ label: t.label, n: members.filter(m => m.team === t.id).length })), [members])
  const byBadge = useMemo(() => catalog.map(b => ({ ...b, n: members.filter(m => m.badges.includes(b.id)).length })).filter(b => b.n > 0).sort((a, b) => b.n - a.n), [members])
  const newest = [...members].sort((a, b) => b.createdAt - a.createdAt)[0]
  const max = Math.max(1, ...byBadge.map(b => b.n))
  return (
    <PanelCard icon={BarChart3} title="Staffing Analytics" desc="Overview of the Ocevia staff roster.">
      {members.length === 0 ? (
        <div className={empty}><BarChart3 aria-hidden className="size-6" /><p className="font-semibold text-foreground">No staff yet</p><p>Add people in Team Management and their numbers show up here.</p></div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Num label="Total staff" value={members.length} />
            {byTeam.slice(0, 3).map(t => <Num key={t.label} label={t.label} value={t.n} />)}
          </div>
          <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
            <div>
              <p className={eyebrow}>Badges awarded</p>
              {byBadge.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">No badges assigned yet.</p> : (
                <ul className="mt-3 space-y-3">
                  {byBadge.map(b => { const I = icon(b.icon); return (
                    <li key={b.id} className="flex items-center gap-3 text-sm">
                      <span className="flex w-36 shrink-0 items-center gap-2 truncate"><I aria-hidden className="size-4 shrink-0" style={{ color: b.tone }} /><span className="truncate">{b.label}</span></span>
                      <span className="h-2 flex-1 overflow-hidden rounded-full bg-muted"><span className="block h-full rounded-full" style={{ width: `${(b.n / max) * 100}%`, background: b.tone }} /></span>
                      <span className="w-6 text-right font-mono text-xs text-muted-foreground">{b.n}</span>
                    </li>) })}
                </ul>
              )}
            </div>
            {newest && (
              <div>
                <p className={eyebrow}>Latest addition</p>
                <div className="mt-3 flex items-center gap-3 rounded-xl border bg-background/60 p-4">
                  {newest.roblox.avatar ? <img src={newest.roblox.avatar} alt="" className="size-11 rounded-xl object-cover" /> : <span className="size-11 rounded-xl bg-muted" />}
                  <div className="min-w-0"><p className="truncate text-sm font-semibold">{newest.roblox.displayName}</p><p className="truncate text-xs text-muted-foreground">{teams.find(t => t.id === newest.team)?.label} · {fmtTime(newest.createdAt)}</p></div>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </PanelCard>
  )
}

const TEAM_ACTIONS = /^(Added|Edited|Removed) a staff|^Reordered|^Refreshed staff/
const ANN_ACTIONS = /announcement/i

export function ActivityPanel({ session }: { session: Session }) {
  const [log, setLog] = useState<LogEntry[] | null>(null)
  const [err, setErr] = useState("")
  useEffect(() => { adminApi<{ log: LogEntry[] }>("GET", "/api/admin/log").then(j => setLog(j.log)).catch(e => { setErr(e.message); setLog([]) }) }, [])
  const mine = useMemo(() => (log ?? []).filter(e => e.actor.id === session.id), [log, session.id])
  return (
    <PanelCard icon={ActivityIcon} title="My Activity" desc="Actions taken across the Admin Portal.">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Num label="Team actions" value={log ? mine.filter(e => TEAM_ACTIONS.test(e.action)).length : "–"} />
        <Num label="Announcements" value={log ? mine.filter(e => ANN_ACTIONS.test(e.action)).length : "–"} />
        <Num label="Sign-ins" value={log ? mine.filter(e => /Signed in/.test(e.action)).length : "–"} />
        <Num label="All actions" value={log ? mine.length : "–"} />
      </div>
      <p className={cn(eyebrow, "mb-3 mt-7")}>Recent actions</p>
      {err && <p className="mb-3 text-sm text-[#f6a9b8]">{err}</p>}
      {log === null ? <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="size-4 animate-spin" />Loading…</p>
        : mine.length === 0 ? <div className={empty}>No recorded actions yet.</div>
        : (
          <ul className="divide-y divide-dashed overflow-hidden rounded-xl border bg-background/40">
            {mine.slice(0, 8).map(e => (
              <li key={e.id} className="flex items-start justify-between gap-4 px-4 py-3.5">
                <div className="min-w-0"><p className="text-sm">{e.action}</p>{e.detail && <p className="mt-0.5 truncate text-[13px] text-muted-foreground">{e.detail}</p>}</div>
                <time dateTime={new Date(e.at).toISOString()} className="shrink-0 text-xs text-muted-foreground">{fmtTime(e.at)}</time>
              </li>
            ))}
          </ul>
        )}
    </PanelCard>
  )
}

export function SecurityPanel() {
  return (
    <PanelCard icon={KeyRound} title="Two-Factor Authentication" desc="Extra verification for sensitive actions (promotions, premium changes, deletions).">
      <div className={empty}>
        <Lock aria-hidden className="size-6" />
        <p>2FA is not enabled on your account.</p>
        <Button disabled className="mt-2 cursor-not-allowed opacity-50" title="Two-factor setup is coming soon">Set Up 2FA</Button>
        <p className="text-xs">Two-factor setup is coming soon.</p>
      </div>
    </PanelCard>
  )
}
