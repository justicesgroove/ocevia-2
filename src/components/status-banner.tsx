"use client"
import { useEffect, useState } from "react"
import { AlertTriangle, Info, X } from "lucide-react"
import type { Banner } from "@/lib/platform-health"

const DISMISSED = "ocevia.status-dismissed"
const tone = {
  critical: { bar: "border-[#ff4d4f]/25 bg-[#2a1011] ", icon: "bg-[#e5484d] text-white", Icon: AlertTriangle },
  warning: { bar: "border-[#e7c76a]/25 bg-[#2a2210]", icon: "bg-[#d9a734] text-black", Icon: AlertTriangle },
  info: { bar: "border-brand/25 bg-primary/60", icon: "bg-brand text-black", Icon: Info },
} as const

/** Shows the Better Stack status page's current incident or maintenance above every page. Hidden when everything is fine. */
export function StatusBanner() {
  const [b, setB] = useState<Banner | null>(null)
  const [hidden, setHidden] = useState<string | null>(null)
  useEffect(() => {
    try { setHidden(sessionStorage.getItem(DISMISSED)) } catch {}
    let on = true
    const load = () => fetch("/api/public-status", { cache: "no-store" }).then(r => (r.ok ? r.json() : null)).then(j => { if (on && j) setB(j.banner ?? null) }).catch(() => {})
    load(); const t = setInterval(load, 60_000)
    return () => { on = false; clearInterval(t) }
  }, [])
  if (!b || hidden === b.id) return null
  const t = tone[b.level]
  const close = () => { setHidden(b.id); try { sessionStorage.setItem(DISMISSED, b.id) } catch {} }
  return (
    <div role="status" className={`relative z-[60] border-b ${t.bar} animate-in fade-in slide-in-from-top-2 duration-500`}>
      <div className="mx-auto flex max-w-[74rem] items-center gap-3 px-4 py-2.5 pr-12 sm:justify-center sm:px-6">
        <span aria-hidden className={`grid size-7 shrink-0 place-items-center rounded-lg ${t.icon}`}><t.Icon className="size-4" /></span>
        <p className="min-w-0 text-[13.5px] leading-snug">
          <span className="font-semibold text-foreground">{b.title}</span>
          {b.more > 0 && <span className="text-muted-foreground"> (+{b.more} more)</span>}
          <span aria-hidden className="mx-2 text-muted-foreground/50">·</span>
          <span className="text-muted-foreground">Follow the <a href={b.url} target="_blank" rel="noopener noreferrer" className="text-foreground/90 underline decoration-foreground/40 underline-offset-[3px] hover:decoration-foreground">status page</a> for updates</span>
        </p>
      </div>
      <button type="button" onClick={close} aria-label="Dismiss" className="absolute right-3 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full text-muted-foreground transition-colors hover:text-foreground"><X aria-hidden className="size-4" /></button>
    </div>
  )
}
