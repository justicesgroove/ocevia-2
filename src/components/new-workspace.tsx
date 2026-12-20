"use client"
import { useCallback, useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { AlertCircle, ArrowLeft, Check, ChevronRight, ExternalLink, Loader2, Lock, Search, Users } from "lucide-react"
import { workspacesConfig } from "@/config/account"
import { DiscordIcon } from "@/components/brand-icons"
import { GroupTile } from "@/components/workspaces-app"
import { WorkspaceShell } from "@/components/workspace-shell"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { Account } from "@/lib/user-session"

type Group = { id: number; name: string; members: number; role: string; rank: number; icon?: string; eligible: boolean; taken: boolean }
type Server = { id: string; name: string; icon?: string; owner: boolean }
type Servers = { linked: boolean; discord?: string; needsRefresh?: boolean; servers: Server[] }
type Role = { id: number; name: string; rank: number; members: number }
type Bot = { inviteUrl: string; checkable: boolean; present: boolean }

const STEPS = ["Choose group", "Discord server", "Ranks", "API key", "Invite bot"]
const STORE = "ocevia.workspace-setup"
const input = "h-12 w-full rounded-full border bg-background px-5 text-sm outline-none transition-colors placeholder:text-muted-foreground/60 focus-visible:border-brand/50 focus-visible:ring-[3px] focus-visible:ring-ring/30"

async function call<T>(method: string, url: string, body?: unknown): Promise<T> {
  const r = await fetch(url, { method, headers: body ? { "Content-Type": "application/json" } : undefined, body: body ? JSON.stringify(body) : undefined })
  const j = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error((j as { error?: string }).error ?? "Something went wrong.")
  return j as T
}

function Stepper({ step }: { step: number }) {
  return (
    <ol aria-label="Setup progress" className="mt-6 flex items-center gap-2 sm:gap-3">
      {STEPS.map((label, i) => (
        <li key={label} aria-current={i === step ? "step" : undefined} className="flex items-center gap-2 sm:gap-3">
          <span className={cn("grid size-8 shrink-0 place-items-center rounded-full border text-[13px] font-bold transition-colors", i === step ? "border-white bg-white text-black" : i < step ? "border-brand/40 bg-primary text-brand" : "text-muted-foreground")}>
            {i < step ? <Check aria-hidden className="size-4" /> : i + 1}
          </span>
          <span className={cn("text-sm", i === step ? "inline text-foreground" : "hidden text-muted-foreground sm:inline")}>{label}</span>
          {i < STEPS.length - 1 && <span aria-hidden className="hidden h-px w-6 bg-border sm:block lg:w-12" />}
        </li>
      ))}
    </ol>
  )
}

function StepCard({ title, desc, children, footer }: { title: string; desc: string; children: React.ReactNode; footer: React.ReactNode }) {
  return (
    <section className="mt-6 overflow-hidden rounded-3xl border bg-surface/80">
      <div className="border-b px-6 py-5 sm:px-8">
        <h2 className="text-xl font-bold tracking-[-0.035em]">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{desc}</p>
      </div>
      <div className="px-6 py-6 sm:px-8">{children}</div>
      <div className="flex flex-wrap items-center justify-end gap-2 border-t px-6 py-4 sm:px-8">{footer}</div>
    </section>
  )
}

function Err({ text }: { text: string }) {
  return <p role="alert" className="mt-4 flex items-start gap-2.5 rounded-2xl border border-[#f2879b]/30 bg-[#f2879b]/10 px-4 py-3 text-sm text-[#f6a9b8]"><AlertCircle aria-hidden className="mt-0.5 size-4 shrink-0" />{text}</p>
}

function Row({ selected, disabled, onClick, tile, title, meta, note }: { selected: boolean; disabled?: boolean; onClick: () => void; tile: React.ReactNode; title: string; meta?: React.ReactNode; note?: string }) {
  return (
    <button type="button" disabled={disabled} aria-pressed={selected} onClick={onClick}
      className={cn("flex w-full items-center gap-4 rounded-2xl border p-3.5 text-left transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none sm:p-4",
        selected ? "border-brand/55 bg-primary/35" : "bg-background/40 hover:border-brand/30 hover:bg-white/[0.03]", disabled && "cursor-not-allowed opacity-45 hover:border-border hover:bg-background/40")}>
      {tile}
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[15px] font-semibold tracking-[-0.02em]">{title}</span>
        <span className="mt-0.5 flex flex-wrap items-center gap-x-3 text-[13px] text-muted-foreground">{note ?? meta}</span>
      </span>
      {selected ? <span className="grid size-6 shrink-0 place-items-center rounded-full bg-brand text-black"><Check aria-hidden className="size-3.5" /></span> : <ChevronRight aria-hidden className="size-4 shrink-0 text-muted-foreground" />}
    </button>
  )
}

export function NewWorkspace({ account, discordStatus }: { account: Account; discordStatus?: string }) {
  const router = useRouter()
  const [step, setStep] = useState(0)
  const [groups, setGroups] = useState<Group[] | null>(null)
  const [groupErr, setGroupErr] = useState("")
  const [q, setQ] = useState("")
  const [groupId, setGroupId] = useState<number | null>(null)
  const [servers, setServers] = useState<Servers | null>(null)
  const [guildId, setGuildId] = useState<string | null>(null)
  const [apiKey, setApiKey] = useState("")
  const [bot, setBot] = useState<Bot | null>(null)
  const [roles, setRoles] = useState<Role[] | null>(null)
  const [roleIds, setRoleIds] = useState<number[]>([])
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState("")
  const [ready, setReady] = useState(false)

  // Come back to where you were (Discord sign-in leaves the page and returns).
  useEffect(() => {
    try {
      const s = JSON.parse(sessionStorage.getItem(STORE) ?? "null") as { step: number; groupId: number | null; guildId: string | null; roleIds?: number[] } | null
      if (s) { setStep(Math.min(Math.max(s.step, 0), 4)); setGroupId(s.groupId); setGuildId(s.guildId); setRoleIds(s.roleIds ?? []) }
    } catch {}
    if (discordStatus) window.history.replaceState(null, "", "/workspaces/new")
    setReady(true)
  }, [discordStatus])
  useEffect(() => { if (ready) try { sessionStorage.setItem(STORE, JSON.stringify({ step, groupId, guildId, roleIds })) } catch {} }, [ready, step, groupId, guildId, roleIds])

  useEffect(() => { call<{ groups: Group[] }>("GET", "/api/workspaces/groups").then(j => setGroups(j.groups)).catch(e => { setGroupErr(e.message); setGroups([]) }) }, [])
  useEffect(() => { if ((step === 1 || step === 4) && !servers) call<Servers>("GET", "/api/workspaces/servers").then(setServers).catch(e => { setErr(e.message); setServers({ linked: false, servers: [] }) }) }, [step, servers])
  useEffect(() => {
    if (step !== 4 || !guildId) return
    setBot(null); call<Bot>("GET", `/api/workspaces/bot?guildId=${guildId}`).then(setBot).catch(e => setErr(e.message))
  }, [step, guildId])

    useEffect(() => {
    if (step !== 2 || !groupId) return
    setRoles(null); setErr("")
    call<{ roles: Role[] }>("GET", `/api/workspaces/roles?groupId=${groupId}`).then(j => {
      setRoles(j.roles); setRoleIds(cur => { const keep = cur.filter(id => j.roles.some(r => r.id === id)); return keep.length ? keep : j.roles.filter(r => r.rank >= workspacesConfig.minRank).map(r => r.id) })
    }).catch(e => { setErr(e.message); setRoles([]) })
  }, [step, groupId])
  const toggleRole = (id: number) => setRoleIds(c => (c.includes(id) ? c.filter(x => x !== id) : [...c, id]))
  const group = groups?.find(g => g.id === groupId) ?? null
  useEffect(() => { if (ready && groups && step > 0 && !group) setStep(0) }, [ready, groups, step, group])
  const server = servers?.servers.find(s => s.id === guildId) ?? null
  const shown = useMemo(() => (groups ?? []).filter(g => g.name.toLowerCase().includes(q.trim().toLowerCase())).sort((a, b) => Number(b.eligible && !b.taken) - Number(a.eligible && !a.taken)), [groups, q])
  const go = (n: number) => { setErr(""); setStep(n) }
  const skip = workspacesConfig.allowSkip
  const goDiscord = () => { try { sessionStorage.setItem(STORE, JSON.stringify({ step: 1, groupId, guildId, roleIds })) } catch {}; window.location.href = "/api/auth/discord/link?next=wizard" }

  const create = useCallback(async (withBotCheck: boolean) => {
    if (!group) return
    setBusy(true); setErr("")
    try {
      if (withBotCheck && guildId && bot?.checkable && !bot.present) {
        const fresh = await call<Bot>("GET", `/api/workspaces/bot?guildId=${guildId}`); setBot(fresh)
        if (!fresh.present) throw new Error(`The bot isn't in ${server?.name ?? "that server"} yet. Add it with the button above, then try again.`)
      }
      await call("POST", "/api/workspaces", { groupId: group.id, guildId: guildId ?? undefined, apiKey: apiKey.trim() || undefined, roleIds })
      try { sessionStorage.removeItem(STORE) } catch {}
      router.push("/workspaces?created=1"); router.refresh()
    } catch (e) { setErr(e instanceof Error ? e.message : "Couldn't create the workspace."); setBusy(false) }
  }, [group, guildId, bot, server, apiKey, roleIds, router])

  const checkKey = async () => {
    if (!group) return
    setBusy(true); setErr("")
    try { await call("POST", "/api/workspaces/verify-key", { groupId: group.id, apiKey: apiKey.trim() }); go(4) }
    catch (e) { setErr(e instanceof Error ? e.message : "Couldn't check that key.") } finally { setBusy(false) }
  }

  const back = (to: number) => <Button variant="ghost" onClick={() => go(to)} disabled={busy}><ArrowLeft aria-hidden />Back</Button>
  const skipBtn = (onClick: () => void) => skip ? <Button variant="outline" onClick={onClick} disabled={busy}>Skip For Now</Button> : null

  return (
    <WorkspaceShell account={account}>
      <Link href="/workspaces" className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"><ArrowLeft aria-hidden className="size-4" />Cancel and go back</Link>
      <h1 className="mt-4 text-balance text-3xl font-extrabold leading-tight tracking-[-0.05em] md:text-4xl">Create an Ocevia workspace</h1>
      <Stepper step={step} />

      {step === 0 && (
        <StepCard title="Choose a Roblox group" desc="Select the group you want to set up. You must be an admin or owner."
          footer={<Button size="lg" disabled={!group} onClick={() => go(1)}>Continue<ChevronRight aria-hidden /></Button>}>
          <div className="relative">
            <Search aria-hidden className="pointer-events-none absolute left-5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search groups…" aria-label="Search groups" className={cn(input, "pl-12")} />
          </div>
          {groups === null ? <p className="mt-6 flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="size-4 animate-spin" />Loading your groups…</p>
            : groupErr ? <Err text={groupErr} />
            : shown.length === 0 ? <p className="mt-4 rounded-2xl border border-dashed px-6 py-10 text-center text-sm text-muted-foreground">{groups.length ? "No groups match that search." : "You aren't in any Roblox groups yet."}</p>
            : (
              <ul className="mt-4 space-y-3">
                {shown.map(g => {
                  const off = !g.eligible || g.taken
                  return (
                    <li key={g.id}><Row selected={groupId === g.id} disabled={off} onClick={() => setGroupId(g.id)}
                      tile={<GroupTile name={g.name} icon={g.icon} className="size-12 text-lg" />} title={g.name}
                      note={g.taken ? "Already has an Ocevia workspace" : !g.eligible ? `${g.role} · admin or owner required` : undefined}
                      meta={<><span className="inline-flex items-center gap-1.5"><Users aria-hidden className="size-3.5" />{g.members.toLocaleString()}</span><span>{g.role}</span></>} /></li>
                  )
                })}
              </ul>
            )}
        </StepCard>
      )}

      {step === 1 && (
        <StepCard title="Choose a Discord server" desc="Pick the server Ocevia will work in. You need the Manage Server permission."
          footer={<>{back(0)}{skipBtn(() => { setGuildId(null); go(2) })}<Button size="lg" disabled={!server} onClick={() => go(2)}>Continue<ChevronRight aria-hidden /></Button></>}>
          {servers === null ? <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="size-4 animate-spin" />Loading your servers…</p>
            : !servers.linked || servers.needsRefresh || servers.servers.length === 0 ? (
              <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed px-6 py-12 text-center">
                <span className="grid size-12 place-items-center rounded-2xl bg-primary/70 text-brand"><DiscordIcon className="size-6" /></span>
                <p className="text-lg font-bold tracking-[-0.03em]">{!servers.linked ? "Connect your Discord" : servers.needsRefresh ? "Reconnect Discord to load your servers" : "No servers found"}</p>
                <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
                  {!servers.linked ? "Ocevia needs your Discord account to list the servers you manage."
                    : servers.needsRefresh ? "Your Discord was linked before server lists existed. Reconnect once and they'll show up here."
                    : "You don't own or manage any Discord servers. Create one, or ask a server owner for the Manage Server permission, then reconnect."}
                </p>
                <Button size="lg" onClick={goDiscord} className="mt-1"><DiscordIcon className="size-4" />{servers.linked ? "Reconnect Discord" : "Connect Discord"}</Button>
              </div>
            ) : (
              <ul className="space-y-3">
                {servers.servers.map(s => (
                  <li key={s.id}><Row selected={guildId === s.id} onClick={() => setGuildId(s.id)}
                    tile={<GroupTile name={s.name} icon={s.icon} className="size-12 text-lg" />} title={s.name} meta={<span>{s.owner ? "Owner" : "Manage Server"}</span>} /></li>
                ))}
              </ul>
            )}
          {err && <Err text={err} />}
        </StepCard>
      )}

      {step === 2 && (
        <StepCard title="Choose who can view the portal" desc={`Pick the ranks in ${group?.name ?? "your group"} that should be able to open this workspace's portal. The group owner always can.`}
          footer={<>{back(1)}{skipBtn(() => { setRoleIds([]); go(3) })}<Button size="lg" disabled={roleIds.length === 0} onClick={() => go(3)}>Continue<ChevronRight aria-hidden /></Button></>}>
          {roles === null ? <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="size-4 animate-spin" />Loading ranks…</p>
            : roles.length === 0 ? <p className="rounded-2xl border border-dashed px-6 py-10 text-center text-sm text-muted-foreground">This group has no ranks to choose from.</p>
            : (<>
              <div className="mb-3 flex items-center justify-between text-[13px] text-muted-foreground">
                <span>{roleIds.length} of {roles.length} selected</span>
                <button type="button" onClick={() => setRoleIds(roleIds.length === roles.length ? [] : roles.map(r => r.id))} className="rounded-full px-3 py-1 text-brand transition-colors hover:bg-white/[0.07]">{roleIds.length === roles.length ? "Clear all" : "Select all"}</button>
              </div>
              <ul className="space-y-2.5">
                {roles.map(r => { const on = roleIds.includes(r.id); return (
                  <li key={r.id}>
                    <button type="button" role="checkbox" aria-checked={on} onClick={() => toggleRole(r.id)}
                      className={cn("flex w-full items-center gap-4 rounded-2xl border p-3.5 text-left transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none", on ? "border-brand/55 bg-primary/35" : "bg-background/40 hover:border-brand/30 hover:bg-white/[0.03]")}>
                      <span className={cn("grid size-6 shrink-0 place-items-center rounded-lg border", on && "border-brand bg-brand text-black")}>{on && <Check aria-hidden className="size-3.5" />}</span>
                      <span className="min-w-0 flex-1"><span className="block truncate text-[15px] font-semibold tracking-[-0.02em]">{r.name}</span>
                        <span className="text-[13px] text-muted-foreground">Rank {r.rank}{r.rank >= 255 ? " · Owner" : ""} · {r.members.toLocaleString()} member{r.members === 1 ? "" : "s"}</span></span>
                    </button>
                  </li>) })}
              </ul>
            </>)}
          {err && <Err text={err} />}
        </StepCard>
      )}

      {step === 3 && (
        <StepCard title="Create a Roblox API key" desc="Ocevia uses an Open Cloud API key to manage ranks in your group. It's stored encrypted."
          footer={<>{back(2)}{skipBtn(() => { setApiKey(""); go(4) })}<Button size="lg" disabled={busy || apiKey.trim().length < 20} onClick={checkKey}>{busy && <Loader2 className="animate-spin" />}Continue<ChevronRight aria-hidden /></Button></>}>
          <ol className="space-y-3.5 text-sm leading-relaxed">
            {[
              <>Open <a href="https://create.roblox.com/dashboard/credentials" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-medium text-brand hover:underline">Creator Hub → API Keys<ExternalLink aria-hidden className="size-3" /></a> and click <b>Create API Key</b>.</>,
              <>Name it <b>Ocevia</b>.</>,
              <>Under <b>Access Permissions</b>, add the <b>Groups</b> API, then add <b>{group?.name ?? "your group"}</b> with <b>Read</b> and <b>Write</b> access.</>,
              <>Leave <b>Accepted IP Addresses</b> as <code className="rounded bg-muted px-1.5 py-0.5 text-xs">0.0.0.0/0</code>, because our servers don&apos;t have a fixed address.</>,
              <>Click <b>Save &amp; Generate Key</b>, copy the key and paste it below.</>,
            ].map((t, i) => (
              <li key={i} className="flex gap-3.5"><span className="mt-px grid size-6 shrink-0 place-items-center rounded-full border font-mono text-xs text-muted-foreground">{i + 1}</span><span className="text-muted-foreground [&_b]:font-semibold [&_b]:text-foreground">{t}</span></li>
            ))}
          </ol>
          <label className="mt-6 block text-[13px] text-muted-foreground"><span className="mb-1.5 flex items-center gap-1.5"><Lock aria-hidden className="size-3.5" />Roblox API key</span>
            <input type="password" value={apiKey} onChange={e => { setApiKey(e.target.value); setErr("") }} autoComplete="off" spellCheck={false} placeholder="Paste your API key" className={input} /></label>
          <p className="mt-2 text-xs text-muted-foreground">Roblox may rename things in Creator Hub from time to time. If a label looks different, look for the closest match.</p>
          {err && <Err text={err} />}
        </StepCard>
      )}

      {step === 4 && (
        <StepCard title="Invite the Ocevia bot" desc={server ? `Add the bot to ${server.name} so it can manage roles and post messages.` : "Add the bot to your Discord server so it can manage roles and post messages."}
          footer={<>{back(3)}{skipBtn(() => create(false))}<Button size="lg" disabled={busy || !group} onClick={() => create(true)}>{busy && <Loader2 className="animate-spin" />}{server ? "Finish setup" : "Create workspace"}</Button></>}>
          {server ? (
            <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed px-6 py-10 text-center">
              <GroupTile name={server.name} icon={server.icon} className="size-14 text-xl" />
              <p className="text-lg font-bold tracking-[-0.03em]">{server.name}</p>
              {bot === null && !err ? <Loader2 aria-label="Loading" className="size-5 animate-spin text-muted-foreground" />
                : bot?.present ? <p className="flex items-center gap-2 text-sm text-brand"><Check aria-hidden className="size-4" />The bot is already in this server.</p>
                : bot?.inviteUrl ? <>
                    <Button size="lg" asChild><a href={bot.inviteUrl} target="_blank" rel="noopener noreferrer"><DiscordIcon className="size-4" />Add bot to server<ExternalLink aria-hidden className="size-3.5" /></a></Button>
                    <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">Discord opens in a new tab. Approve the bot, then come back here and press <b className="text-foreground">Finish setup</b>.</p>
                  </> : bot ? <p className="text-sm text-muted-foreground">The bot invite isn&apos;t configured yet.</p> : null}
            </div>
          ) : (
            <p className="rounded-2xl border border-dashed px-6 py-10 text-center text-sm leading-relaxed text-muted-foreground">You skipped choosing a Discord server, so there&apos;s no bot to invite yet. You can finish now.</p>
          )}
          {err && <Err text={err} />}
        </StepCard>
      )}
    </WorkspaceShell>
  )
}
