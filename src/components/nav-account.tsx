"use client"
/* eslint-disable @next/next/no-img-element */
import Link from "next/link"
import { LogIn } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useAccount } from "@/components/use-account"
import { cn } from "@/lib/utils"

/** "Get started" for guests; the player's Roblox avatar and username once signed in. */
export function NavAccount({ signup, className, block }: { signup: { label: string; href: string }; className?: string; block?: boolean }) {
  const { loaded, account } = useAccount()
  if (!loaded) return <span aria-hidden className={cn("h-9 w-28", block && "mt-6 h-11 w-full", className)} />
  if (!account) return <Button asChild className={cn("h-9", block && "mt-6 h-11", className)}><Link href={signup.href}>{signup.label}</Link></Button>
  const r = account.roblox
  return (
    <Link href="/workspaces" aria-label={`Open your dashboard as ${r.username}`}
      className={cn("flex h-10 items-center gap-2.5 rounded-full border border-white/10 bg-white/[.05] py-1 pl-1 pr-3.5 text-sm font-semibold text-foreground/90 transition-colors hover:border-brand/35 hover:bg-white/[0.04] focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none", block && "mt-6 h-12 w-full justify-center", className)}>
      {r.avatar ? <img src={r.avatar} alt="" className="size-7 rounded-full bg-muted object-cover" /> : <span className="grid size-7 place-items-center rounded-full bg-muted text-xs">{r.username.slice(0, 1).toUpperCase()}</span>}
      <span className="max-w-[5.5rem] truncate sm:max-w-32">{r.username}</span>
      <LogIn aria-hidden className="size-3.5 text-muted-foreground" />
    </Link>
  )
}
