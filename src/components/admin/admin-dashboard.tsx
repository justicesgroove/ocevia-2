"use client"
/* eslint-disable @next/next/no-img-element */
import { useCallback, useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { AlertCircle, Bell, ArrowDown, ArrowUp, Check, CheckCircle2, ExternalLink, Loader2, Pencil, Plus, RefreshCw, Trash2, UserPlus, Users, XCircle, Plug, LogOut, Megaphone, ScrollText, Building2, BarChart3, Activity, KeyRound } from "lucide-react"
import { badges as catalog, limits, teams } from "@/config/team"
import { icon } from "@/components/icons"
import { Avatar, Badges } from "@/components/team-card"
import { DiscordIcon, RobloxIcon } from "@/components/brand-icons"
import { Button } from "@/components/ui/button"
import { ActivityPanel, LookupPanel, SecurityPanel, ToolsPanel } from "@/components/admin/panels"
import { NotificationsPanel } from "@/components/admin/notifications-panel"
import { AnnouncementsPanel } from "@/components/admin/announcements-panel"
import { LogbookPanel } from "@/components/admin/logbook-panel"
import { adminApi } from "@/components/admin/shared"
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet"
import { cn } from "@/lib/utils"
import type { Member, TeamId } from "@/lib/types"
import type { Session } from "@/lib/auth"

type Lookup = { discord: null | { ok: boolean; verified?: boolean; error?: string; username?: string; displayName?: string; avatar?: string }; roblox: null | { ok: boolean; error?: string; username?: string; displayName?: string; avatar?: string; id?: number } }
type Check = { id: string; label: string; ok: boolean; detail: string }
type Form = { id?: string; discord: string; roblox: string; team: TeamId; description: string; badges: string[] }
const blank: Form = { discord: "", roblox: "", team: "crew", description: "", badges: [] }

type Tab = "staff" | "announcements" | "notifications" | "lookup" | "tools" | "activity" | "security" | "logbook" | "connections"
const tabs: readonly (readonly [Tab, string, typeof Users])[] = [
  ["staff", "Team Management", Users], ["announcements", "Announcements", Megaphone], ["notifications", "Notifications", Bell], ["lookup", "Workspace Lookup", Building2], ["tools", "Tools", BarChart3],
  ["activity", "My Activity", Activity], ["security", "Security", KeyRound], ["logbook", "Logbook", ScrollText], ["connections", "Connections", Plug],
]

const api = adminApi

const field = "h-10 w-full rounded-lg border bg-background px-3 text-sm outline-none transition-colors placeholder:text-muted-foreground/60 focus-visible:border-brand/50 focus-visible:ring-[3px] focus-visible:ring-ring/30"

export function AdminDashboard({ session, initial, storage, storageError }: { session: Session; initial: Member[]; storage: "kv" | "file" | "none"; storageError: string }) {
  const [tab, setTab] = useState<Tab>("staff")
  const [members, setMembers] = useState(initial)
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(storageError ? { ok: false, text: storageError } : null)
  const [busy, setBusy] = useState<string | null>(null)
  const [form, setForm] = useState<Form | null>(null)
  const [confirm, setConfirm] = useState<string | null>(null)

  const say = (ok: boolean, text: string) => setNotice({ ok, text })
  useEffect(() => { if (!notice?.ok) return; const t = setTimeout(() => setNotice(null), 4000); return () => clearTimeout(t) }, [notice])

  const run = async (key: string, fn: () => Promise<void>) => {
    setBusy(key)
    try { await fn() } catch (e) { say(false, e instanceof Error ? e.message : "Something went wrong.") } finally { setBusy(null) }
  }

  const move = (m: Member, dir: "up" | "down") => run(`move-${m.id}`, async () => {
    setMembers((await api<{ members: Member[] }>("POST", `/api/admin/team/${m.id}/move`, { dir })).members)
  })
  const remove = (m: Member) => run(`del-${m.id}`, async () => {
    await api("DELETE", `/api/admin/team/${m.id}`)
    setMembers(x => x.filter(y => y.id !== m.id)); setConfirm(null); say(true, `${m.roblox.displayName} was removed.`)
  })
  const refresh = () => run("refresh", async () => {
    const j = await api<{ members: Member[]; updated: number }>("POST", "/api/admin/team/refresh")
    setMembers(j.members); say(true, `Refreshed ${j.updated} profile${j.updated === 1 ? "" : "s"} from Discord and Roblox.`)
  })

  const me = members.find(m => m.discord.id === session.id)
  const groups = useMemo(() => teams.map(t => ({ ...t, people: members.filter(m => m.team === t.id) })), [members])

  return (
    <div className="px-3 pb-24 pt-8 sm:px-6">
      <div className="mx-auto max-w-[74rem]">
        <header className="flex flex-col gap-5 border-b pb-7 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-[13px] text-muted-foreground">Admin desk{me && <> · {teams.find(t => t.id === me.team)?.label}</>}</p>
            <h1 className="mt-1 text-3xl font-medium tracking-[-0.04em] md:text-4xl">{tabs.find(t => t[0] === tab)?.[1]}</h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2.5 rounded-full border py-1.5 pl-1.5 pr-4 text-[13px]">
              {session.avatar ? <img src={session.avatar} alt="" className="size-7 rounded-full" /> : <span className="size-7 rounded-full bg-muted" />}
              <span className="max-w-40 truncate">{session.name}</span>
            </div>
            <form action="/api/auth/logout" method="post">
              <Button variant="outline" size="default" type="submit"><LogOut aria-hidden />Sign out</Button>
            </form>
          </div>
        </header>

        <div role="tablist" aria-label="Admin sections" className="mt-6 flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none]">
          {tabs.map(([id, label, I]) => (
            <button key={id} role="tab" aria-selected={tab === id} onClick={() => { setTab(id); setNotice(null) }}
              className={cn("inline-flex h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-sm transition-colors", tab === id ? "border-brand/35 bg-primary text-primary-foreground" : "text-muted-foreground hover:border-brand/25 hover:text-foreground")}>
              <I aria-hidden className="size-4" />{label}
            </button>
          ))}
        </div>

        {notice && (
          <p role="status" className={cn("mt-5 flex items-start gap-2.5 rounded-lg border px-4 py-3 text-sm", notice.ok ? "border-brand/30 bg-brand/10 text-foreground" : "border-[#f2879b]/30 bg-[#f2879b]/10 text-[#f6a9b8]")}>
            {notice.ok ? <CheckCircle2 aria-hidden className="mt-0.5 size-4 shrink-0 text-brand" /> : <AlertCircle aria-hidden className="mt-0.5 size-4 shrink-0" />}{notice.text}
          </p>
        )}

        {tab === "announcements" ? <AnnouncementsPanel session={session} /> : tab === "notifications" ? <NotificationsPanel /> : tab === "lookup" ? <LookupPanel /> : tab === "tools" ? <ToolsPanel members={members} /> : tab === "activity" ? <ActivityPanel session={session} /> : tab === "security" ? <SecurityPanel /> : tab === "logbook" ? <LogbookPanel /> : tab === "staff" ? (
          <div className="mt-6">
            {storage === "none" && (
              <p className="mb-5 rounded-lg border border-[#e7c76a]/30 bg-[#e7c76a]/10 px-4 py-3 text-sm text-[#ecd58f]">Team storage isn&apos;t connected, so changes can&apos;t be saved yet. Open the Connections tab to finish setup.</p>
            )}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">{members.length} {members.length === 1 ? "person" : "people"} on the team page · <Link href="/team" target="_blank" className="inline-flex items-center gap-1 hover:text-brand">View page<ExternalLink aria-hidden className="size-3" /></Link></p>
              <div className="flex gap-2">
                <Button variant="outline" onClick={refresh} disabled={!!busy || !members.length}>{busy === "refresh" ? <Loader2 className="animate-spin" /> : <RefreshCw aria-hidden />}Refresh profiles</Button>
                <Button onClick={() => setForm(blank)}><Plus aria-hidden />Add member</Button>
              </div>
            </div>

            <div className="mt-6 space-y-8">
              {groups.map(g => (
                <section key={g.id} aria-labelledby={`g-${g.id}`}>
                  <div className="flex items-baseline justify-between"><h2 id={`g-${g.id}`} className="text-lg font-medium tracking-[-0.025em]">{g.label}</h2><span className="text-xs text-muted-foreground">{g.people.length}</span></div>
                  {g.people.length === 0 ? (
                    <button onClick={() => setForm({ ...blank, team: g.id })} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed py-8 text-sm text-muted-foreground transition-colors hover:border-brand/40 hover:text-foreground"><UserPlus aria-hidden className="size-4" />Add the first person to {g.label}</button>
                  ) : (
                    <ul className="mt-3 divide-y divide-dashed overflow-hidden rounded-xl border bg-surface">
                      {g.people.map((m, i) => (
                        <li key={m.id} className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
                          <div className="flex min-w-0 flex-1 items-center gap-4">
                            <Avatar m={m} size="sm" />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-medium">{m.roblox.displayName} <span className="font-normal text-muted-foreground">· @{m.roblox.username}</span></p>
                              <p className="mt-0.5 flex items-center gap-1.5 truncate text-[13px] text-muted-foreground"><DiscordIcon className="size-3.5 shrink-0" />@{m.discord.username}{!m.discord.id && <span className="rounded bg-muted px-1.5 py-0.5 text-[10.5px]">unverified</span>}</p>
                              <div className="mt-2"><Badges ids={m.badges} /></div>
                            </div>
                          </div>
                          <div className="flex shrink-0 items-center gap-1.5">
                            <Button variant="ghost" size="icon" aria-label="Move up" disabled={i === 0 || !!busy} onClick={() => move(m, "up")}><ArrowUp aria-hidden /></Button>
                            <Button variant="ghost" size="icon" aria-label="Move down" disabled={i === g.people.length - 1 || !!busy} onClick={() => move(m, "down")}><ArrowDown aria-hidden /></Button>
                            <Button variant="outline" onClick={() => setForm({ id: m.id, discord: m.discord.username, roblox: m.roblox.username, team: m.team, description: m.description, badges: m.badges })}><Pencil aria-hidden />Edit</Button>
                            {confirm === m.id ? (
                              <Button variant="outline" className="border-[#f2879b]/40 text-[#f6a9b8] hover:bg-[#f2879b]/10" onClick={() => remove(m)} disabled={!!busy}>{busy === `del-${m.id}` ? <Loader2 className="animate-spin" /> : <Check aria-hidden />}Confirm</Button>
                            ) : (
                              <Button variant="ghost" size="icon" aria-label={`Remove ${m.roblox.displayName}`} onClick={() => setConfirm(m.id)} onBlur={() => setConfirm(null)}><Trash2 aria-hidden /></Button>
                            )}
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              ))}
            </div>
          </div>
        ) : <Connections />}
      </div>

      <Sheet open={!!form} onOpenChange={o => { if (!o) setForm(null) }}>
        <SheetContent className="w-[min(30rem,100vw)] gap-0 p-0">
          <SheetTitle className="sr-only">{form?.id ? "Edit team member" : "Add team member"}</SheetTitle>
          {form && <MemberForm key={form.id ?? "new"} start={form} onClose={() => setForm(null)} onSaved={(m, edited) => {
            setMembers(x => edited ? x.map(y => y.id === m.id ? m : y) : [...x, m]); setForm(null); say(true, edited ? "Changes saved." : `${m.roblox.displayName} was added to the team page.`)
          }} />}
        </SheetContent>
      </Sheet>
    </div>
  )
}

function MemberForm({ start, onClose, onSaved }: { start: Form; onClose: () => void; onSaved: (m: Member, edited: boolean) => void }) {
  const [f, setF] = useState(start)
  const [look, setLook] = useState<Lookup | null>(null)
  const [looking, setLooking] = useState(false)
  const [saving, setSaving] = useState(false)
  const [err, setErr] = useState("")
  const set = <K extends keyof Form>(k: K, v: Form[K]) => { setF(x => ({ ...x, [k]: v })); if (k === "discord" || k === "roblox") setLook(null) }

  const doLookup = useCallback(async () => {
    if (!f.discord.trim() && !f.roblox.trim()) return
    setLooking(true); setErr("")
    try { setLook(await api<Lookup>("POST", "/api/admin/team/lookup", { discord: f.discord, roblox: f.roblox })) }
    catch (e) { setErr(e instanceof Error ? e.message : "Lookup failed.") } finally { setLooking(false) }
  }, [f.discord, f.roblox])

  const toggle = (id: string) => setF(x => x.badges.includes(id) ? { ...x, badges: x.badges.filter(b => b !== id) } : x.badges.length >= limits.badges ? x : { ...x, badges: [...x.badges, id] })

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true); setErr("")
    try {
      const body = { discord: f.discord, roblox: f.roblox, team: f.team, description: f.description, badges: f.badges }
      const j = f.id ? await api<{ member: Member }>("PUT", `/api/admin/team/${f.id}`, body) : await api<{ member: Member }>("POST", "/api/admin/team", body)
      onSaved(j.member, !!f.id)
    } catch (e) { setErr(e instanceof Error ? e.message : "Couldn't save.") } finally { setSaving(false) }
  }

  return (
    <form onSubmit={submit} className="flex h-full flex-col">
      <div className="border-b px-6 py-5"><h2 className="text-lg font-medium tracking-[-0.02em]">{f.id ? "Edit team member" : "Add team member"}</h2><p className="mt-1 text-[13px] text-muted-foreground">Ocevia pulls their name and avatar from Discord and Roblox.</p></div>
      <div className="flex-1 space-y-6 overflow-y-auto px-6 py-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-[13px]"><span className="mb-1.5 flex items-center gap-1.5 text-muted-foreground"><DiscordIcon className="size-3.5" />Discord username</span>
            <input className={field} value={f.discord} onChange={e => set("discord", e.target.value)} placeholder="username" autoComplete="off" spellCheck={false} required /></label>
          <label className="block text-[13px]"><span className="mb-1.5 flex items-center gap-1.5 text-muted-foreground"><RobloxIcon className="size-3.5" />Roblox username</span>
            <input className={field} value={f.roblox} onChange={e => set("roblox", e.target.value)} placeholder="username" autoComplete="off" spellCheck={false} required /></label>
        </div>

        <div>
          <Button type="button" variant="outline" onClick={doLookup} disabled={looking}>{looking ? <Loader2 className="animate-spin" /> : <RefreshCw aria-hidden />}Look up profiles</Button>
          {look && (
            <ul className="mt-3 space-y-2 text-[13px]">
              {look.discord && <Result ok={look.discord.ok} icon={<DiscordIcon className="size-4" />} image={look.discord.ok ? look.discord.avatar : undefined}
                text={look.discord.ok ? (look.discord.verified ? `${look.discord.displayName ?? look.discord.username} (@${look.discord.username}) found in the server` : `@${look.discord.username} will be saved without verification (no bot connected)`) : look.discord.error ?? ""} />}
              {look.roblox && <Result ok={look.roblox.ok} icon={<RobloxIcon className="size-4" />} image={look.roblox.ok ? look.roblox.avatar : undefined}
                text={look.roblox.ok ? `${look.roblox.displayName} (@${look.roblox.username}) · ID ${look.roblox.id}` : look.roblox.error ?? ""} />}
            </ul>
          )}
        </div>

        <fieldset>
          <legend className="mb-2 text-[13px] text-muted-foreground">Team</legend>
          <div className="grid gap-2">
            {teams.map(t => (
              <label key={t.id} className={cn("flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition-colors has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/40", f.team === t.id ? "border-brand/40 bg-primary/40" : "hover:border-brand/25")}>
                <input type="radio" name="team" value={t.id} checked={f.team === t.id} onChange={() => set("team", t.id)} className="sr-only" />
                <span aria-hidden className={cn("mt-0.5 grid size-4 shrink-0 place-items-center rounded-full border", f.team === t.id && "border-brand")}>{f.team === t.id && <span className="size-2 rounded-full bg-brand" />}</span>
                <span><span className="block text-sm">{t.label}</span><span className="block text-xs text-muted-foreground">{t.description}</span></span>
              </label>
            ))}
          </div>
        </fieldset>

        <label className="block text-[13px]">
          <span className="mb-1.5 flex justify-between text-muted-foreground"><span>Description</span><span className={f.description.length > limits.description ? "text-[#f6a9b8]" : ""}>{f.description.length}/{limits.description}</span></span>
          <textarea className={cn(field, "h-28 resize-none py-2.5 leading-relaxed")} value={f.description} onChange={e => set("description", e.target.value)} placeholder="A sentence or two about what they do." maxLength={limits.description + 40} />
        </label>

        <fieldset>
          <legend className="mb-2 flex w-full justify-between text-[13px] text-muted-foreground"><span>Badges</span><span>{f.badges.length}/{limits.badges}</span></legend>
          <div className="flex flex-wrap gap-2">
            {catalog.map(b => {
              const I = icon(b.icon), on = f.badges.includes(b.id)
              return (
                <button key={b.id} type="button" aria-pressed={on} onClick={() => toggle(b.id)}
                  className={cn("inline-flex h-9 items-center gap-2 rounded-full border px-3 text-[13px] transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/40 focus-visible:outline-none", on ? "text-foreground" : "text-muted-foreground hover:text-foreground")}
                  style={on ? { borderColor: `${b.tone}66`, background: `${b.tone}1c` } : undefined}>
                  <I aria-hidden className="size-3.5" style={{ color: b.tone }} />{b.label}{on && <Check aria-hidden className="size-3.5" />}
                </button>
              )
            })}
          </div>
        </fieldset>
        {err && <p role="alert" className="flex items-start gap-2.5 rounded-lg border border-[#f2879b]/30 bg-[#f2879b]/10 px-3.5 py-3 text-[13px] text-[#f6a9b8]"><AlertCircle aria-hidden className="mt-px size-4 shrink-0" />{err}</p>}
      </div>
      <div className="flex justify-end gap-2 border-t px-6 py-4">
        <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
        <Button type="submit" disabled={saving}>{saving && <Loader2 className="animate-spin" />}{f.id ? "Save changes" : "Add to team page"}</Button>
      </div>
    </form>
  )
}

function Result({ ok, icon, text, image }: { ok: boolean; icon: React.ReactNode; text: string; image?: string }) {
  return (
    <li className={cn("flex items-center gap-2.5 rounded-lg border px-3 py-2", ok ? "bg-background/60" : "border-[#f2879b]/30 bg-[#f2879b]/10 text-[#f6a9b8]")}>
      {image ? <img src={image} alt="" className="size-7 rounded-md object-cover" /> : <span className="grid size-7 place-items-center text-muted-foreground">{icon}</span>}
      <span className="min-w-0 flex-1 break-words">{text}</span>
      {ok ? <CheckCircle2 aria-hidden className="size-4 shrink-0 text-brand" /> : <XCircle aria-hidden className="size-4 shrink-0" />}
    </li>
  )
}

function Connections() {
  const [data, setData] = useState<{ checks: Check[]; redirectUri: string; robloxRedirectUri: string } | null>(null)
  const [err, setErr] = useState("")
  const [copied, setCopied] = useState(false)
  const load = useCallback(() => { setData(null); setErr(""); api<{ checks: Check[]; redirectUri: string; robloxRedirectUri: string }>("GET", "/api/admin/status").then(setData).catch(e => setErr(e.message)) }, [])
  useEffect(() => { load() }, [load])
  return (
    <div className="mt-6 max-w-3xl">
      <div className="flex items-center justify-between"><p className="text-sm text-muted-foreground">Live checks for Discord, Roblox and storage.</p>
        <Button variant="outline" onClick={load}><RefreshCw aria-hidden />Re-check</Button></div>
      {err && <p className="mt-4 text-sm text-[#f6a9b8]">{err}</p>}
      {!data && !err && <p className="mt-6 flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="size-4 animate-spin" />Checking…</p>}
      {data && (
        <>
          <ul className="mt-4 divide-y divide-dashed overflow-hidden rounded-xl border bg-surface">
            {data.checks.map(c => (
              <li key={c.id} className="flex items-start gap-3 p-4">
                {c.ok ? <CheckCircle2 aria-hidden className="mt-0.5 size-5 shrink-0 text-brand" /> : <XCircle aria-hidden className="mt-0.5 size-5 shrink-0 text-[#f2879b]" />}
                <div><p className="text-sm font-medium">{c.label}</p><p className="mt-0.5 text-[13px] leading-relaxed text-muted-foreground">{c.detail}</p></div>
              </li>
            ))}
          </ul>
          <div className="mt-6 rounded-xl border bg-surface p-4">
            <p className="text-sm font-medium">Discord redirect URI</p>
            <p className="mt-1 text-[13px] text-muted-foreground">Add this exact address under OAuth2 → Redirects in the Discord developer portal.</p>
            <div className="mt-3 flex items-center gap-2">
              <code className="min-w-0 flex-1 truncate rounded-lg border bg-background px-3 py-2 text-xs">{data.redirectUri}</code>
              <Button variant="outline" onClick={() => { navigator.clipboard?.writeText(data.redirectUri).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1800) }, () => {}) }}>{copied ? <Check aria-hidden /> : null}{copied ? "Copied" : "Copy"}</Button>
            </div>
          </div>
          <div className="mt-4 rounded-xl border bg-surface p-4">
            <p className="text-sm font-medium">Roblox redirect URL</p>
            <p className="mt-1 text-[13px] text-muted-foreground">Add this under Redirect URLs in your Roblox OAuth 2.0 app (Creator Hub → Credentials).</p>
            <code className="mt-3 block truncate rounded-lg border bg-background px-3 py-2 text-xs">{data.robloxRedirectUri}</code>
          </div>
        </>
      )}
    </div>
  )
}
