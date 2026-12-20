"use client"
import { useEffect, useState } from "react"
import { CheckCircle2, CircleOff, Clock, RefreshCw, Users } from "lucide-react"

type Live = { bot: "Online" | "Restarting" | "Offline"; uptime: string | null; workspaces: number | null }

/** The three tiles on the home-page dashboard. Workspaces starts from the server's count; the rest load right after. */
export function DashboardStats({ workspaces }: { workspaces: number | null }) {
  const [live, setLive] = useState<Live | null>(null)
  useEffect(() => {
    let on = true
    const load = () => fetch("/api/public-status", { cache: "no-store" }).then(r => (r.ok ? r.json() : null)).then(j => { if (on && j) setLive(j) }).catch(() => {})
    load(); const t = setInterval(load, 30_000)
    return () => { on = false; clearInterval(t) }
  }, [])

  const count = live ? live.workspaces : workspaces
  const bot = live?.bot
  const Icon = bot === "Online" ? CheckCircle2 : bot === "Restarting" ? RefreshCw : CircleOff
  const tiles = [
    { label: "Status", value: bot ?? "—", icon: <Icon className={`size-4 ${bot === "Online" ? "text-brand" : bot === "Restarting" ? "animate-spin text-[#e7c76a] [animation-duration:3s]" : ""}`} /> },
    { label: "Workspaces", value: count === null || count === undefined ? "—" : count.toLocaleString("en-US"), icon: <Users className="size-4" /> },
    { label: "Uptime", value: live ? live.uptime ?? "Unknown" : "—", icon: <Clock className="size-4" /> },
  ]
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {tiles.map(t => (
        <div key={t.label} className="rounded-3xl border border-white/[.08] bg-[#111113] p-5">
          <div className="flex items-center justify-between text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground">{t.label}{t.icon}</div>
          <p className="mt-3 text-[1.7rem] font-extrabold tracking-[-0.04em]" aria-live="polite">{t.value}</p>
        </div>
      ))}
    </div>
  )
}
