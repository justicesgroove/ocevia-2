"use client"
/* eslint-disable @next/next/no-img-element */
import Link from "next/link"
import { useRouter } from "next/navigation"
import { DropdownMenu } from "radix-ui"
import { Bell, CheckCircle2, ChevronDown, LogOut, Unlink } from "lucide-react"
import { site } from "@/config/site"
import { DiscordIcon } from "@/components/brand-icons"
import { cn } from "@/lib/utils"
import type { Account } from "@/lib/user-session"

const menuItem = "flex h-10 cursor-pointer items-center gap-2.5 rounded-xl px-3 text-[13px] outline-none data-[highlighted]:bg-white/[0.07]"

export function RobloxAvatar({ account, className }: { account: Account; className?: string }) {
  const r = account.roblox
  return r.avatar ? <img src={r.avatar} alt="" className={cn("bg-muted object-cover", className)} /> : <span className={cn("grid place-items-center bg-muted text-sm", className)}>{r.username.slice(0, 1).toUpperCase()}</span>
}

export async function signOutAndGoHome() { await fetch("/api/auth/signout", { method: "POST" }); window.location.href = "/" }

/** Top bar and page frame shared by every signed-in workspace page. */
export function WorkspaceShell({ account, children }: { account: Account; children: React.ReactNode }) {
  const router = useRouter()
  const r = account.roblox, d = account.discord
  const avatar = (cls: string) => <RobloxAvatar account={account} className={cls} />
  const unlink = async () => { await fetch("/api/auth/discord/unlink", { method: "POST" }); router.refresh() }
  const signOut = signOutAndGoHome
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

      <div className="mx-auto max-w-[68rem] px-4 pb-24 pt-8 sm:px-6 md:pt-10">{children}</div>
    </div>
  )
}
