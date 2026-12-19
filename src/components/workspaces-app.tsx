"use client"
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { DropdownMenu, Popover } from "radix-ui"
import { AlertCircle, Bell, CheckCircle2, ChevronsUpDown, FolderPlus, LifeBuoy, Lightbulb, LogOut, Plus, RefreshCw, Search, Unlink } from "lucide-react"
import { site } from "@/config/site"
import { Button } from "@/components/ui/button"
import { DiscordIcon } from "@/components/brand-icons"
import { cn } from "@/lib/utils"
import type { Account } from "@/lib/user-session"

const iconBtn = "grid size-10 place-items-center rounded-full border bg-surface/60 text-muted-foreground transition-colors hover:border-brand/35 hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
const panel = "z-50 w-72 rounded-xl border bg-surface p-4 text-sm shadow-[0_20px_60px_-20px_rgba(0,0,0,.8)] data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95"

const notices: Record<string, { ok: boolean; text: string }> = {
  linked: { ok: true, text: "Discord is connected. Your Roblox and Discord accounts are now linked." },
  cancelled: { ok: false, text: "Discord connection was cancelled." },
  expired: { ok: false, text: "That link expired. Please try connecting Discord again." },
  error: { ok: false, text: "Discord didn't answer. Please try again in a moment." },
  config: { ok: false, text: "Discord connection isn't set up yet." },
}

export function WorkspacesApp({ account, discordStatus }: { account: Account; discordStatus?: string }) {
  const router = useRouter()
  const r = account.roblox, d = account.discord
  const search = useRef<HTMLInputElement>(null)
  const [spin, setSpin] = useState(false)
  const [notice] = useState(discordStatus ? notices[discordStatus] ?? null : null)

  useEffect(() => {
    if (discordStatus) window.history.replaceState(null, "", "/workspaces")
    const k = (e: KeyboardEvent) => { if (e.altKey && e.code === "KeyS") { e.preventDefault(); search.current?.focus() } }
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k)
  }, [discordStatus])

  const post = async (url: string) => { await fetch(url, { method: "POST" }) }
  const signOut = async () => { await post("/api/auth/signout"); window.location.href = "/" }
  const unlink = async () => { await post("/api/auth/discord/unlink"); router.refresh() }
  const refresh = () => { setSpin(true); router.refresh(); setTimeout(() => setSpin(false), 700) }

  const avatar = (cls: string) => r.avatar ? <img src={r.avatar} alt="" className={cn("object-cover bg-muted", cls)} /> : <span className={cn("grid place-items-center bg-muted text-sm", cls)}>{r.username.slice(0, 1).toUpperCase()}</span>

  return (
    <div className="min-h-svh">
      <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[74rem] items-center gap-3 px-4 sm:px-6">
          <Link href="/" aria-label="Ocevia home" className="shrink-0"><img src={site.logo} alt="" className="size-8" /></Link>
          <span aria-hidden className="text-muted-foreground/40">/</span>
          <span className="flex items-center gap-1.5 text-[15px] font-medium">Workspaces<ChevronsUpDown aria-hidden className="size-3.5 text-muted-foreground" /></span>

          <div className="ml-auto flex items-center gap-2">
            <label className="relative hidden md:block">
              <span className="sr-only">Search workspaces</span>
              <Search aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input ref={search} placeholder="Search workspaces…" className="h-10 w-64 rounded-full border bg-surface/60 pl-10 pr-20 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-brand/50 focus-visible:ring-[3px] focus-visible:ring-ring/30 lg:w-80" />
              <span aria-hidden className="pointer-events-none absolute right-3 top-1/2 flex -translate-y-1/2 gap-1 text-[10.5px] text-muted-foreground"><kbd className="rounded bg-muted px-1.5 py-0.5 font-sans">Alt</kbd><kbd className="rounded bg-muted px-1.5 py-0.5 font-sans">S</kbd></span>
            </label>

            <Popover.Root><Popover.Trigger className={iconBtn} aria-label="Tips"><Lightbulb aria-hidden className="size-[18px]" /></Popover.Trigger>
              <Popover.Portal><Popover.Content align="end" sideOffset={10} className={panel}>
                <p className="font-medium">Getting started</p>
                <p className="mt-1.5 leading-relaxed text-muted-foreground">Open your profile menu and connect Discord so Ocevia knows who you are on both platforms. Workspaces open soon.</p>
              </Popover.Content></Popover.Portal></Popover.Root>
            <Popover.Root><Popover.Trigger className={iconBtn} aria-label="Notifications"><Bell aria-hidden className="size-[18px]" /></Popover.Trigger>
              <Popover.Portal><Popover.Content align="end" sideOffset={10} className={panel}>
                <p className="font-medium">Notifications</p>
                <p className="mt-1.5 text-muted-foreground">You&apos;re all caught up.</p>
              </Popover.Content></Popover.Portal></Popover.Root>
            <button type="button" className={iconBtn} aria-label="Refresh" onClick={refresh}><RefreshCw aria-hidden className={cn("size-[18px]", spin && "animate-spin")} /></button>

            <DropdownMenu.Root>
              <DropdownMenu.Trigger aria-label="Account menu" className="size-10 overflow-hidden rounded-full border-2 border-transparent outline-none transition-colors hover:border-brand/40 focus-visible:border-brand data-[state=open]:border-brand/60">{avatar("size-full")}</DropdownMenu.Trigger>
              <DropdownMenu.Portal>
                <DropdownMenu.Content align="end" sideOffset={10} className={cn(panel, "w-72 p-2")}>
                  <div className="flex items-center gap-3 px-2.5 py-2.5">
                    {avatar("size-10 shrink-0 rounded-full")}
                    <div className="min-w-0"><p className="truncate font-medium">{r.displayName}</p><p className="truncate text-xs text-muted-foreground">@{r.username}</p></div>
                  </div>
                  <DropdownMenu.Separator className="my-1.5 h-px bg-border" />
                  {d ? (<>
                    <div className="flex items-center gap-2.5 px-2.5 py-2 text-[13px]">
                      {d.avatar ? <img src={d.avatar} alt="" className="size-5 rounded-full" /> : <DiscordIcon className="size-4" />}
                      <span className="min-w-0 flex-1 truncate">Discord · @{d.username}</span><CheckCircle2 aria-hidden className="size-4 text-brand" />
                    </div>
                    <DropdownMenu.Item onSelect={unlink} className="flex h-10 cursor-pointer items-center gap-2.5 rounded-lg px-2.5 text-[13px] text-muted-foreground outline-none data-[highlighted]:bg-white/[0.06] data-[highlighted]:text-foreground"><Unlink aria-hidden className="size-4" />Disconnect Discord</DropdownMenu.Item>
                  </>) : (
                    <DropdownMenu.Item asChild>
                      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
                      <a href="/api/auth/discord/link" className="flex h-10 cursor-pointer items-center gap-2.5 rounded-lg px-2.5 text-[13px] outline-none data-[highlighted]:bg-white/[0.06]"><DiscordIcon className="size-4 text-brand" />Connect With Discord</a>
                    </DropdownMenu.Item>
                  )}
                  <DropdownMenu.Item onSelect={signOut} className="flex h-10 cursor-pointer items-center gap-2.5 rounded-lg px-2.5 text-[13px] text-muted-foreground outline-none data-[highlighted]:bg-white/[0.06] data-[highlighted]:text-foreground"><LogOut aria-hidden className="size-4" />Sign out</DropdownMenu.Item>
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[74rem] px-4 pb-32 pt-12 sm:px-6 md:pt-16">
        {notice && (
          <p role="status" className={cn("mb-8 flex items-start gap-2.5 rounded-lg border px-4 py-3 text-sm", notice.ok ? "border-brand/30 bg-brand/10" : "border-[#f2879b]/30 bg-[#f2879b]/10 text-[#f6a9b8]")}>
            {notice.ok ? <CheckCircle2 aria-hidden className="mt-0.5 size-4 shrink-0 text-brand" /> : <AlertCircle aria-hidden className="mt-0.5 size-4 shrink-0" />}{notice.text}
          </p>
        )}

        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-5">
            {avatar("size-[4.5rem] shrink-0 rounded-2xl border sm:size-20")}
            <div className="min-w-0">
              <h1 className="text-balance text-3xl font-medium leading-tight tracking-[-0.04em] md:text-[2.5rem]">Welcome home, <span className="break-all text-brand">{r.displayName}</span>.</h1>
              <p className="mt-1.5 text-[15px] text-muted-foreground">0 workspaces</p>
            </div>
          </div>
          <Button disabled title="Workspace creation opens soon" className="h-11 shrink-0 self-start border-border bg-muted px-5 text-muted-foreground opacity-60 shadow-none sm:self-auto"><Plus aria-hidden />New workspace</Button>
        </div>

        <section aria-labelledby="mine" className="mt-14">
          <div className="flex items-center gap-2.5"><h2 id="mine" className="text-xl font-medium tracking-[-0.03em]">Your workspaces</h2><span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">0</span></div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="flex min-h-56 flex-col items-center justify-center gap-3 rounded-2xl border border-dashed bg-surface/40 p-6 text-center sm:col-span-2">
              <span className="grid size-11 place-items-center rounded-xl border bg-surface"><FolderPlus aria-hidden className="size-5 text-brand" /></span>
              <p className="font-medium">No workspaces yet</p>
              <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">Workspace creation opens soon. Your Roblox account is signed in and ready for when it does.</p>
            </div>
            <div aria-disabled="true" title="Workspace creation opens soon" className="flex min-h-56 cursor-not-allowed flex-col items-center justify-center gap-3 rounded-2xl border bg-surface/60 opacity-50">
              <span className="grid size-14 place-items-center rounded-full bg-muted"><Plus aria-hidden className="size-6" /></span>
              <span className="font-medium">New workspace</span>
            </div>
          </div>
        </section>
      </main>

      <Link href="/contact" className="fixed bottom-5 right-5 z-30 flex h-12 items-center gap-2.5 rounded-full border bg-surface/90 pl-3.5 pr-5 text-sm font-medium shadow-[0_10px_40px_-10px_rgba(0,0,0,.8)] backdrop-blur transition-colors hover:border-brand/40">
        <span className="grid size-7 place-items-center rounded-lg bg-primary"><LifeBuoy aria-hidden className="size-4 text-brand" /></span>Chat with Support
      </Link>
    </div>
  )
}
