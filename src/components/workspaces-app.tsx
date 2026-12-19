"use client"
/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { DropdownMenu } from "radix-ui"
import { AlertCircle, Bell, CheckCircle2, ChevronDown, FolderPlus, Layers, LogOut, Plus, ShieldCheck, Sparkles, Unlink, Waves } from "lucide-react"
import { site } from "@/config/site"
import { workspacesCopy as copy } from "@/config/account"
import { DiscordIcon } from "@/components/brand-icons"
import { cn } from "@/lib/utils"
import type { Account } from "@/lib/user-session"

const notices: Record<string, { ok: boolean; text: string }> = {
  linked: { ok: true, text: "Discord is connected. Your Roblox and Discord accounts are now linked." },
  cancelled: { ok: false, text: "Discord connection was cancelled." },
  expired: { ok: false, text: "That link expired. Please try connecting Discord again." },
  error: { ok: false, text: "Discord didn't answer. Please try again in a moment." },
  config: { ok: false, text: "Discord connection isn't set up yet." },
}

const card = "rounded-3xl border bg-surface/80"
const menuItem = "flex h-10 cursor-pointer items-center gap-2.5 rounded-xl px-3 text-[13px] outline-none data-[highlighted]:bg-white/[0.07]"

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

export function WorkspacesApp({ account, discordStatus, age }: { account: Account; discordStatus?: string; age: string }) {
  const router = useRouter()
  const r = account.roblox, d = account.discord
  const [notice] = useState(discordStatus ? notices[discordStatus] ?? null : null)
  const [today, setToday] = useState("")
  const workspaces: unknown[] = [] // no workspaces exist yet

  useEffect(() => {
    setToday(new Intl.DateTimeFormat("en-US", { dateStyle: "full" }).format(new Date()))
    if (discordStatus) window.history.replaceState(null, "", "/workspaces")
  }, [discordStatus])

  const post = async (url: string) => { await fetch(url, { method: "POST" }) }
  const signOut = async () => { await post("/api/auth/signout"); window.location.href = "/" }
  const unlink = async () => { await post("/api/auth/discord/unlink"); router.refresh() }

  const avatar = (cls: string) => r.avatar ? <img src={r.avatar} alt="" className={cn("object-cover bg-muted", cls)} /> : <span className={cn("grid place-items-center bg-muted text-sm", cls)}>{r.username.slice(0, 1).toUpperCase()}</span>

  return (
    <div className="min-h-svh">
      <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[68rem] items-center gap-3 px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5 text-[15px] font-semibold"><img src={site.logo} alt="" className="size-9 rounded-full" />{site.name}</Link>
          <div className="ml-auto flex items-center gap-2">
            <DropdownMenu.Root>
              <DropdownMenu.Trigger aria-label="Notifications" className="grid size-10 place-items-center rounded-full border bg-surface/70 text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"><Bell aria-hidden className="size-[18px]" /></DropdownMenu.Trigger>
              <DropdownMenu.Portal><DropdownMenu.Content align="end" sideOffset={10} className="z-50 w-72 rounded-3xl border bg-popover p-4 text-sm shadow-[0_20px_60px_-20px_#000]">
                <p className="font-semibold">Notifications</p><p className="mt-1 text-muted-foreground">You&apos;re all caught up.</p>
              </DropdownMenu.Content></DropdownMenu.Portal>
            </DropdownMenu.Root>

            <DropdownMenu.Root>
              <DropdownMenu.Trigger aria-label="Account menu" className="flex h-10 items-center gap-2.5 rounded-full border bg-surface/70 pl-1.5 pr-3.5 text-sm outline-none transition-colors hover:border-brand/40 focus-visible:ring-[3px] focus-visible:ring-ring/50 data-[state=open]:border-brand/50">
                {avatar("size-7 rounded-full")}<span className="max-w-28 truncate font-medium">{r.username}</span><ChevronDown aria-hidden className="size-3.5 text-muted-foreground" />
              </DropdownMenu.Trigger>
              <DropdownMenu.Portal>
                <DropdownMenu.Content align="end" sideOffset={10} className="z-50 w-72 rounded-3xl border bg-popover p-2 text-sm shadow-[0_20px_60px_-20px_#000]">
                  <div className="flex items-center gap-3 px-3 py-2.5">
                    {avatar("size-10 shrink-0 rounded-full")}
                    <div className="min-w-0"><p className="truncate font-semibold">{r.displayName}</p><p className="truncate text-xs text-muted-foreground">@{r.username}</p></div>
                  </div>
                  <DropdownMenu.Separator className="my-1.5 h-px bg-border" />
                  {d ? (<>
                    <div className="flex items-center gap-2.5 px-3 py-2 text-[13px]">
                      {d.avatar ? <img src={d.avatar} alt="" className="size-5 rounded-full" /> : <DiscordIcon className="size-4" />}
                      <span className="min-w-0 flex-1 truncate">Discord · @{d.username}</span><CheckCircle2 aria-hidden className="size-4 text-brand" />
                    </div>
                    <DropdownMenu.Item onSelect={unlink} className={cn(menuItem, "text-muted-foreground data-[highlighted]:text-foreground")}><Unlink aria-hidden className="size-4" />Disconnect Discord</DropdownMenu.Item>
                  </>) : (
                    <DropdownMenu.Item asChild>
                      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
                      <a href="/api/auth/discord/link" className={menuItem}><DiscordIcon className="size-4 text-brand" />Connect With Discord</a>
                    </DropdownMenu.Item>
                  )}
                  <DropdownMenu.Item onSelect={signOut} className={cn(menuItem, "text-muted-foreground data-[highlighted]:text-foreground")}><LogOut aria-hidden className="size-4" />Sign out</DropdownMenu.Item>
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[68rem] px-4 pb-24 pt-8 sm:px-6 md:pt-10">
        {notice && (
          <p role="status" className={cn("mb-6 flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-sm", notice.ok ? "border-brand/30 bg-brand/10" : "border-[#f2879b]/30 bg-[#f2879b]/10 text-[#f6a9b8]")}>
            {notice.ok ? <CheckCircle2 aria-hidden className="mt-0.5 size-4 shrink-0 text-brand" /> : <AlertCircle aria-hidden className="mt-0.5 size-4 shrink-0" />}{notice.text}
          </p>
        )}

        <section className={cn(card, "flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-7")}>
          <div className="flex min-w-0 items-center gap-4">
            {avatar("size-14 shrink-0 rounded-2xl border")}
            <div className="min-w-0">
              <h1 className="text-balance text-2xl font-extrabold leading-tight tracking-[-0.045em] md:text-[1.75rem]">Welcome back, <span className="break-all text-brand">{r.displayName}</span></h1>
              <p className="mt-0.5 min-h-5 text-sm text-muted-foreground">{today}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 self-start sm:self-auto">
            <span className="flex items-center gap-2 text-sm text-muted-foreground"><span aria-hidden className="size-2 rounded-full bg-brand" />{workspaces.length} workspace{workspaces.length === 1 ? "" : "s"}</span>
            <button type="button" onClick={signOut} className="flex h-10 items-center gap-2 rounded-full border bg-surface px-4 text-sm text-muted-foreground transition-colors hover:border-brand/40 hover:text-foreground"><LogOut aria-hidden className="size-4" />Sign out</button>
          </div>
        </section>

        <section aria-label="Account overview" className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <Stat icon={Layers} label="Account age" value={age} />
          <Stat icon={Waves} label="Workspaces" value={String(workspaces.length)} />
          <Stat icon={Sparkles} label="Plan" value={copy.plan} />
          <Stat icon={DiscordIcon as typeof Layers} label="Discord linked" value={d ? "Yes" : "No"} href={d ? undefined : "/api/auth/discord/link"} hint={d ? `@${d.username}` : "Click to connect"} />
        </section>

        <section aria-labelledby="all" className="mt-9">
          <div className="flex items-center gap-2.5 text-muted-foreground">
            <ShieldCheck aria-hidden className="size-4" />
            <h2 id="all" className="font-mono text-xs font-medium uppercase tracking-[0.16em]">All workspaces</h2>
            <span className="rounded-full bg-muted px-2 py-0.5 font-mono text-xs">{workspaces.length}</span>
          </div>
          {workspaces.length === 0 && (
            <div className="mt-4 flex flex-col items-center gap-2 rounded-3xl border border-dashed bg-surface/40 px-6 py-12 text-center">
              <span className="grid size-11 place-items-center rounded-2xl border bg-surface"><FolderPlus aria-hidden className="size-5 text-brand" /></span>
              <p className="mt-1 font-semibold tracking-[-0.02em]">{copy.emptyTitle}</p>
              <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">{copy.emptyText}</p>
            </div>
          )}
        </section>

        <div aria-disabled="true" title="Workspaces open soon" className="mt-5 flex h-28 cursor-not-allowed items-center justify-center gap-2.5 rounded-3xl border border-dashed bg-surface/30 text-[15px] font-semibold text-muted-foreground opacity-50 select-none">
          <Plus aria-hidden className="size-5" />{copy.createLabel}
        </div>
      </div>
    </div>
  )
}
